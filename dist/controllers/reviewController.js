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
exports.getAllReviews = exports.getPendingReviews = exports.deleteReview = exports.updateReviewStatus = exports.updateReview = exports.getMenuItemReviews = exports.createReview = void 0;
const reviewModel_1 = __importDefault(require("../models/reviewModel"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = require("../errors/appError");
const emailService_1 = require("../services/emailService");
const verifyTokenAndGetUser_1 = require("../utils/verifyTokenAndGetUser");
const menuModel_1 = __importDefault(require("../models/menuModel"));
// Create a new review
exports.createReview = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { menuItemId, rating, comment } = req.body;
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("User not found. Please try again", 404));
    }
    const theMenu = yield menuModel_1.default.findById(menuItemId);
    if (!theMenu) {
        return next(new appError_1.AppError("Menu item not found. Please try again", 404));
    }
    // Check if user has already reviewed this menu item
    const existingReview = yield reviewModel_1.default.findOne({
        user: user._id,
        menuItem: menuItemId,
    });
    if (existingReview) {
        return next(new appError_1.AppError("You have already reviewed this menu item. You can only review each item once.", 400));
    }
    let review;
    try {
        review = yield reviewModel_1.default.create({
            user: user._id,
            menuItem: menuItemId,
            rating,
            comment,
        });
    }
    catch (error) {
        // Handle duplicate key error as a fallback
        if (error.code === 11000) {
            return next(new appError_1.AppError("You have already reviewed this menu item. You can only review each item once.", 400));
        }
        throw error; // Re-throw other errors
    }
    // Add review to menu item's embedded reviews array
    const menuReview = {
        user: user._id,
        name: user.fullName,
        rating: Number(rating),
        comment,
    };
    theMenu.reviews.push(menuReview);
    theMenu.numReviews = theMenu.reviews.length;
    // Recalculate average rating
    const totalRating = theMenu.reviews.reduce((acc, review) => acc + review.rating, 0);
    theMenu.ratings = totalRating / theMenu.reviews.length;
    yield theMenu.save();
    // Notify admin about new review (only if admin email is configured)
    if (process.env.ADMIN_EMAIL) {
        try {
            yield (0, emailService_1.sendEmail)({
                to: process.env.ADMIN_EMAIL,
                subject: 'New Review Submitted',
                text: `A new review has been submitted for menu item ${theMenu.name}.\nRating: ${rating}\nComment: ${comment}`,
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
// Get all reviews for a menu item
exports.getMenuItemReviews = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const reviews = yield reviewModel_1.default.find({
        menuItem: req.params.menuItemId,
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
// Update user's own review
exports.updateReview = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { rating, comment } = req.body;
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("User not found. Please try again", 404));
    }
    const review = yield reviewModel_1.default.findOne({
        _id: req.params.id,
        user: user._id,
    });
    if (!review) {
        return next(new appError_1.AppError("Review not found or you don't have permission to update it", 404));
    }
    // Update review
    review.rating = rating;
    review.comment = comment;
    review.status = 'pending'; // Reset to pending when updated
    yield review.save();
    // Update the embedded review in menu item
    const menuItem = yield menuModel_1.default.findById(review.menuItem);
    if (menuItem) {
        const reviewIndex = menuItem.reviews.findIndex((r) => r.user.toString() === review.user.toString());
        if (reviewIndex > -1) {
            menuItem.reviews[reviewIndex].rating = rating;
            menuItem.reviews[reviewIndex].comment = comment;
        }
        // Recalculate average rating
        const totalRating = menuItem.reviews.reduce((acc, review) => acc + review.rating, 0);
        menuItem.ratings = totalRating / menuItem.reviews.length;
        yield menuItem.save();
    }
    res.status(200).json({
        status: 'success',
        data: {
            review,
        },
    });
}));
// Update review status (admin only)
exports.updateReviewStatus = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { status } = req.body;
    const review = yield reviewModel_1.default.findByIdAndUpdate(req.params.id, { status }, {
        new: true,
        runValidators: true,
    }).populate('user', 'email fullName').populate("menuItem");
    if (!review) {
        throw new appError_1.AppError('No review found with that ID', 404);
    }
    // Update menu item's embedded reviews based on status change
    const menuItem = yield menuModel_1.default.findById(review.menuItem);
    if (menuItem) {
        if (status === 'approved') {
            // Add review to menu item's embedded reviews array if not already there
            const existingReview = menuItem.reviews.find((r) => r.user.toString() === review.user.toString());
            if (!existingReview) {
                const menuReview = {
                    user: review.user,
                    name: review.user.fullName || 'Anonymous',
                    rating: review.rating,
                    comment: review.comment,
                };
                menuItem.reviews.push(menuReview);
            }
        }
        else if (status === 'rejected' || status === 'pending') {
            // Remove review from menu item's embedded reviews array
            const reviewIndex = menuItem.reviews.findIndex((r) => r.user.toString() === review.user.toString());
            if (reviewIndex > -1) {
                menuItem.reviews.splice(reviewIndex, 1);
            }
        }
        // Update counts and ratings
        menuItem.numReviews = menuItem.reviews.length;
        if (menuItem.reviews.length > 0) {
            const totalRating = menuItem.reviews.reduce((acc, review) => acc + review.rating, 0);
            menuItem.ratings = totalRating / menuItem.reviews.length;
        }
        else {
            menuItem.ratings = 0;
        }
        yield menuItem.save();
    }
    // Notify user about review status change (only if user email exists)
    if (review.user && typeof review.user === 'object' && 'email' in review.user) {
        try {
            yield (0, emailService_1.sendEmail)({
                to: review.user.email,
                subject: 'Your Review Status Has Been Updated',
                text: `Your review for the menu item : " ${review.menuItem.name} "has been ${status}.`,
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
    // Remove review from menu item's embedded reviews array
    const menuItem = yield menuModel_1.default.findById(review.menuItem);
    if (menuItem) {
        const reviewIndex = menuItem.reviews.findIndex((r) => r.user.toString() === review.user.toString());
        if (reviewIndex > -1) {
            menuItem.reviews.splice(reviewIndex, 1);
        }
        menuItem.numReviews = menuItem.reviews.length;
        // Recalculate average rating
        if (menuItem.reviews.length > 0) {
            const totalRating = menuItem.reviews.reduce((acc, review) => acc + review.rating, 0);
            menuItem.ratings = totalRating / menuItem.reviews.length;
        }
        else {
            menuItem.ratings = 0;
        }
        yield menuItem.save();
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
        .populate('menuItem', 'name')
        .sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: reviews.length,
        data: {
            reviews,
        },
    });
}));
// Get all reviews including rejected, approved, and pending (admin only)
exports.getAllReviews = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, status, menuItemId, userId } = req.query;
    // Build query
    const query = {};
    if (status) {
        query.status = status;
    }
    if (menuItemId) {
        query.menuItem = menuItemId;
    }
    if (userId) {
        query.user = userId;
    }
    // Calculate pagination
    const skip = (Number(page) - 1) * Number(limit);
    const reviews = yield reviewModel_1.default.find(query)
        .populate('user', 'fullName email')
        .populate('menuItem', 'name price images')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit));
    const total = yield reviewModel_1.default.countDocuments(query);
    res.status(200).json({
        status: 'success',
        results: reviews.length,
        total,
        pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            totalItems: total,
            itemsPerPage: Number(limit),
            hasNextPage: Number(page) < Math.ceil(total / Number(limit)),
            hasPrevPage: Number(page) > 1,
        },
        data: {
            reviews,
        },
    });
}));
