"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPendingReviews = exports.deleteReview = exports.updateReviewStatus = exports.getProductReviews = exports.createReview = void 0;
const reviewModel_1 = __importDefault(require("../models/reviewModel"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = require("../errors/appError");
const emailService_1 = require("../services/emailService");
const verifyTokenAndGetUser_1 = require("../utils/verifyTokenAndGetUser");
// Create a new review
exports.createReview = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { productId, rating, title, comment } = req.body;
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("User not found. Please try again", 400));
    }
    const review = yield reviewModel_1.default.create({
        user: user._id,
        product: productId,
        rating,
        title,
        comment,
    });
    // Notify admin about new review (only if admin email is configured)
    if (process.env.ADMIN_EMAIL) {
        try {
            yield (0, emailService_1.sendEmail)({
                to: process.env.ADMIN_EMAIL,
                subject: 'New Review Submitted',
                text: `A new review has been submitted for product ${productId}.\nRating: ${rating}\nTitle: ${title}\nComment: ${comment}`,
            });
        }
        catch (emailError) {
            console.error('Failed to send admin notification email:', emailError);
            // Don't throw error, just log it - email failure shouldn't break the review creation
        }
    }
    res.status(201).json({
        status: 'success',
        data: {
            review,
        },
    });
}));
// Get all reviews for a product
exports.getProductReviews = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const reviews = yield reviewModel_1.default.find({
        product: req.params.productId,
        status: 'approved',
    })
        .populate('user', 'fullName')
        .sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: reviews.length,
        data: {
            reviews,
        },
    });
}));
// Update review status (admin only)
exports.updateReviewStatus = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { status } = req.body;
    const review = yield reviewModel_1.default.findByIdAndUpdate(req.params.id, { status }, {
        new: true,
        runValidators: true,
    }).populate('user', 'email fullName').populate("product");
    if (!review) {
        throw new appError_1.AppError('No review found with that ID', 404);
    }
    // Notify user about review status change (only if user email exists)
    if (review.user && typeof review.user === 'object' && 'email' in review.user) {
        try {
            yield (0, emailService_1.sendEmail)({
                to: review.user.email,
                subject: 'Your Review Status Has Been Updated',
                text: `Your review for the product : " ${review.product.name} "has been ${status}.`,
            });
        }
        catch (emailError) {
            console.error('Failed to send review status email:', emailError);
            // Don't throw error, just log it - email failure shouldn't break the review update
        }
    }
    res.status(200).json({
        status: 'success',
        data: {
            review,
        },
    });
}));
// Delete a review
exports.deleteReview = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const review = yield reviewModel_1.default.findOneAndDelete({
        _id: req.params.id,
        user: req.user._id,
    });
    if (!review) {
        throw new appError_1.AppError('No review found with that ID', 404);
    }
    res.status(204).json({
        status: 'success',
        data: null,
    });
}));
// Get all pending reviews (admin only)
exports.getPendingReviews = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const reviews = yield reviewModel_1.default.find()
        .populate('user', 'fullName')
        .populate('product', 'name')
        .sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: reviews.length,
        data: {
            reviews,
        },
    });
}));
