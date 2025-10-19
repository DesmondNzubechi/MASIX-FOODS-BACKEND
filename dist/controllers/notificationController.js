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
exports.deleteNotification = exports.markAllAsRead = exports.markAsRead = exports.getUnreadCount = exports.getUserNotifications = void 0;
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = require("../errors/appError");
const notificationService_1 = require("../services/notificationService");
const verifyTokenAndGetUser_1 = require("../utils/verifyTokenAndGetUser");
// Get user notifications
exports.getUserNotifications = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const unreadOnly = req.query.unreadOnly === 'true';
    const skip = (page - 1) * limit;
    const { notifications, total } = yield notificationService_1.NotificationService.getUserNotifications(user._id, limit, skip, unreadOnly);
    const totalPages = Math.ceil(total / limit);
    res.status(200).json({
        status: 'success',
        data: {
            notifications,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems: total,
                itemsPerPage: limit,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            },
        },
    });
}));
// Get unread notification count
exports.getUnreadCount = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const count = yield notificationService_1.NotificationService.getUnreadCount(user._id);
    res.status(200).json({
        status: 'success',
        data: {
            unreadCount: count,
        },
    });
}));
// Mark notification as read
exports.markAsRead = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const notification = yield notificationService_1.NotificationService.markAsRead(req.params.id, user._id);
    if (!notification) {
        return next(new appError_1.AppError('Notification not found', 404));
    }
    res.status(200).json({
        status: 'success',
        data: {
            notification,
        },
    });
}));
// Mark all notifications as read
exports.markAllAsRead = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const result = yield notificationService_1.NotificationService.markAllAsRead(user._id);
    res.status(200).json({
        status: 'success',
        data: {
            modifiedCount: result.modifiedCount,
        },
    });
}));
// Delete notification
exports.deleteNotification = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const deleted = yield notificationService_1.NotificationService.deleteNotification(req.params.id, user._id);
    if (!deleted) {
        return next(new appError_1.AppError('Notification not found', 404));
    }
    res.status(200).json({
        status: 'success',
        message: 'Notification deleted successfully',
    });
}));
