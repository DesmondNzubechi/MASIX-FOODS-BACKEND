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
exports.updateSubscriber = exports.getSubscriberByEmail = exports.searchSubscribers = exports.deleteSubscriber = exports.removeTagsFromSubscribers = exports.addTagsToSubscribers = exports.sendBulkEmail = exports.getSubscriberStats = exports.getAllSubscribers = exports.unsubscribeFromNewsletter = exports.subscribeToNewsletter = void 0;
const newsletterService_1 = require("../services/newsletterService");
const appResponse_1 = require("../utils/appResponse");
const appError_1 = require("../errors/appError");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
/**
 * Subscribe an email to the newsletter
 */
exports.subscribeToNewsletter = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, firstName, lastName, source } = req.body;
    if (!email) {
        return next(new appError_1.AppError('Email is required', 400));
    }
    const subscriber = yield newsletterService_1.NewsletterService.subscribeEmail(email, firstName, lastName, source);
    return (0, appResponse_1.AppResponse)(res, 201, 'success', 'Successfully subscribed to newsletter', subscriber);
}));
/**
 * Unsubscribe an email from the newsletter
 */
exports.unsubscribeFromNewsletter = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.body;
    if (!email) {
        return next(new appError_1.AppError('Email is required', 400));
    }
    yield newsletterService_1.NewsletterService.unsubscribeEmail(email);
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Successfully unsubscribed from newsletter', null);
}));
/**
 * Get all active subscribers (Admin only)
 */
exports.getAllSubscribers = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { tags, page = 1, limit = 50 } = req.query;
    let tagArray;
    if (tags) {
        if (Array.isArray(tags)) {
            tagArray = tags;
        }
        else {
            tagArray = [tags];
        }
    }
    const subscribers = yield newsletterService_1.NewsletterService.getActiveSubscribers(tagArray);
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Subscribers retrieved successfully', {
        subscribers,
        total: subscribers.length,
        page: Number(page),
        limit: Number(limit)
    });
}));
/**
 * Get subscriber statistics (Admin only)
 */
exports.getSubscriberStats = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const stats = yield newsletterService_1.NewsletterService.getSubscriberStats();
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Subscriber statistics retrieved successfully', stats);
}));
/**
 * Send bulk email to subscribers and registered users (Admin only)
 */
exports.sendBulkEmail = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { subject, message, htmlContent, tags, scheduledFor, companyName, companyWebsite } = req.body;
    if (!subject || !message) {
        return next(new appError_1.AppError('Subject and message are required', 400));
    }
    // If scheduled for future, you could implement a job queue here
    if (scheduledFor && new Date(scheduledFor) > new Date()) {
        return next(new appError_1.AppError('Scheduled emails not yet implemented', 400));
    }
    const result = yield newsletterService_1.NewsletterService.sendBulkEmail({
        subject,
        message,
        htmlContent,
        tags,
        companyName: companyName || 'MASIX FOODS LTD.',
        companyWebsite: companyWebsite || process.env.ORIGIN_URL || 'https://masixfoods.com'
    });
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Bulk email operation completed', result);
}));
/**
 * Add tags to subscribers (Admin only)
 */
exports.addTagsToSubscribers = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { emails, tags } = req.body;
    if (!emails || !tags || !Array.isArray(emails) || !Array.isArray(tags)) {
        return next(new appError_1.AppError('Emails and tags arrays are required', 400));
    }
    const result = yield newsletterService_1.NewsletterService.addTagsToSubscribers(emails, tags);
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Tags added to subscribers successfully', result);
}));
/**
 * Remove tags from subscribers (Admin only)
 */
exports.removeTagsFromSubscribers = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { emails, tags } = req.body;
    if (!emails || !tags || !Array.isArray(emails) || !Array.isArray(tags)) {
        return next(new appError_1.AppError('Emails and tags arrays are required', 400));
    }
    const result = yield newsletterService_1.NewsletterService.removeTagsFromSubscribers(emails, tags);
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Tags removed from subscribers successfully', result);
}));
/**
 * Delete a subscriber (Admin only)
 */
exports.deleteSubscriber = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.params;
    if (!email) {
        return next(new appError_1.AppError('Email is required', 400));
    }
    const deleted = yield newsletterService_1.NewsletterService.deleteSubscriber(email);
    if (!deleted) {
        return next(new appError_1.AppError('Subscriber not found', 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Subscriber deleted successfully', null);
}));
/**
 * Search subscribers (Admin only)
 */
exports.searchSubscribers = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { q, limit = 50 } = req.query;
    if (!q) {
        return next(new appError_1.AppError('Search query is required', 400));
    }
    const subscribers = yield newsletterService_1.NewsletterService.searchSubscribers(q, Number(limit));
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Subscribers search completed', {
        subscribers,
        total: subscribers.length,
        query: q
    });
}));
/**
 * Get subscriber by email (Admin only)
 */
exports.getSubscriberByEmail = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.params;
    if (!email) {
        return next(new appError_1.AppError('Email is required', 400));
    }
    const subscriber = yield newsletterService_1.NewsletterService.searchSubscribers(email, 1);
    if (subscriber.length === 0) {
        return next(new appError_1.AppError('Subscriber not found', 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Subscriber retrieved successfully', subscriber[0]);
}));
/**
 * Update subscriber information (Admin only)
 */
exports.updateSubscriber = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.params;
    const { firstName, lastName, tags, source } = req.body;
    if (!email) {
        return next(new appError_1.AppError('Email is required', 400));
    }
    const subscriber = yield newsletterService_1.NewsletterService.searchSubscribers(email, 1);
    if (subscriber.length === 0) {
        return next(new appError_1.AppError('Subscriber not found', 404));
    }
    const updateData = {};
    if (firstName !== undefined)
        updateData.firstName = firstName;
    if (lastName !== undefined)
        updateData.lastName = lastName;
    if (tags !== undefined)
        updateData.tags = tags;
    if (source !== undefined)
        updateData.source = source;
    const updatedSubscriber = yield newsletterService_1.NewsletterService.updateSubscriber(email, updateData);
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Subscriber updated successfully', updatedSubscriber);
}));
