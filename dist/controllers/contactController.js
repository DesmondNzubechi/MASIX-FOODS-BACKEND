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
exports.getContactsByCategory = exports.getUnreadCount = exports.bulkUpdateContacts = exports.assignContact = exports.getContactStatistics = exports.markMultipleAsRead = exports.markAsRead = exports.deleteContact = exports.updateContact = exports.getContactById = exports.getAllContacts = exports.submitContactForm = void 0;
const contactModel_1 = __importDefault(require("../models/contactModel"));
const appResponse_1 = require("../utils/appResponse");
const appError_1 = require("../errors/appError");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const emailService_1 = require("../services/emailService");
/**
 * Submit a contact form
 */
exports.submitContactForm = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const contactData = {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        subject: req.body.subject,
        message: req.body.message,
        category: req.body.category || 'general',
        source: req.body.source || 'website',
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent')
    };
    // Validate required fields
    if (!contactData.name || !contactData.email || !contactData.subject || !contactData.message) {
        return next(new appError_1.AppError('Name, email, subject, and message are required', 400));
    }
    // Create contact record
    const contact = yield contactModel_1.default.create(contactData);
    // Send notification email to admin
    try {
        yield (0, emailService_1.sendContactFormNotification)(contact);
    }
    catch (error) {
        console.error('Failed to send admin notification:', error);
    }
    // Send confirmation email to user
    try {
        yield (0, emailService_1.sendContactFormConfirmation)(contact);
    }
    catch (error) {
        console.error('Failed to send user confirmation:', error);
    }
    return (0, appResponse_1.AppResponse)(res, 201, 'success', 'Contact form submitted successfully. We will get back to you soon!', {
        contactId: contact._id,
        status: contact.status,
        priority: contact.priority
    });
}));
/**
 * Get all contact forms (Admin only)
 */
exports.getAllContacts = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { status, priority, category, assignedTo, isRead, search, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', dateFrom, dateTo } = req.query;
    // Build filter object
    const filter = {};
    if (status)
        filter.status = status;
    if (priority)
        filter.priority = priority;
    if (category)
        filter.category = category;
    if (assignedTo)
        filter.assignedTo = assignedTo;
    if (isRead !== undefined)
        filter.isRead = String(isRead) === 'true';
    // Date range filter
    if (dateFrom || dateTo) {
        filter.createdAt = {};
        if (dateFrom)
            filter.createdAt.$gte = new Date(dateFrom);
        if (dateTo)
            filter.createdAt.$lte = new Date(dateTo);
    }
    // Text search
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { subject: { $regex: search, $options: 'i' } },
            { message: { $regex: search, $options: 'i' } }
        ];
    }
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    // Calculate pagination
    const skip = (Number(page) - 1) * Number(limit);
    // Execute query
    const contacts = yield contactModel_1.default.find(filter)
        .populate('assignedTo', 'fullName email')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = yield contactModel_1.default.countDocuments(filter);
    const totalPages = Math.ceil(total / Number(limit));
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contacts retrieved successfully', {
        contacts,
        pagination: {
            currentPage: Number(page),
            totalPages,
            totalContacts: total,
            hasNextPage: Number(page) < totalPages,
            hasPrevPage: Number(page) > 1
        }
    });
}));
/**
 * Get contact by ID (Admin only)
 */
exports.getContactById = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const contact = yield contactModel_1.default.findById(id)
        .populate('assignedTo', 'fullName email')
        .lean();
    if (!contact) {
        return next(new appError_1.AppError('Contact not found', 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contact retrieved successfully', contact);
}));
/**
 * Update contact (Admin only)
 */
exports.updateContact = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const updateData = req.body;
    // If response is provided, set response date
    if (updateData.response && !updateData.responseDate) {
        updateData.responseDate = new Date();
    }
    const contact = yield contactModel_1.default.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate('assignedTo', 'fullName email');
    if (!contact) {
        return next(new appError_1.AppError('Contact not found', 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contact updated successfully', contact);
}));
/**
 * Delete contact (Admin only)
 */
exports.deleteContact = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const contact = yield contactModel_1.default.findByIdAndDelete(id);
    if (!contact) {
        return next(new appError_1.AppError('Contact not found', 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contact deleted successfully', null);
}));
/**
 * Mark contact as read (Admin only)
 */
exports.markAsRead = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const contact = yield contactModel_1.default.findByIdAndUpdate(id, { isRead: true }, { new: true }).populate('assignedTo', 'fullName email');
    if (!contact) {
        return next(new appError_1.AppError('Contact not found', 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contact marked as read', contact);
}));
/**
 * Mark multiple contacts as read (Admin only)
 */
exports.markMultipleAsRead = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { contactIds } = req.body;
    if (!Array.isArray(contactIds) || contactIds.length === 0) {
        return next(new appError_1.AppError('Contact IDs array is required', 400));
    }
    const result = yield contactModel_1.default.updateMany({ _id: { $in: contactIds } }, { isRead: true });
    return (0, appResponse_1.AppResponse)(res, 200, 'success', `${result.modifiedCount} contacts marked as read`, { modifiedCount: result.modifiedCount });
}));
/**
 * Get contact statistics (Admin only)
 */
exports.getContactStatistics = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    // Get basic statistics
    const total = yield contactModel_1.default.countDocuments();
    const newCount = yield contactModel_1.default.countDocuments({ status: 'new' });
    const inProgressCount = yield contactModel_1.default.countDocuments({ status: 'in_progress' });
    const resolvedCount = yield contactModel_1.default.countDocuments({ status: 'resolved' });
    const closedCount = yield contactModel_1.default.countDocuments({ status: 'closed' });
    const urgentCount = yield contactModel_1.default.countDocuments({ priority: 'urgent' });
    const highCount = yield contactModel_1.default.countDocuments({ priority: 'high' });
    const unreadCount = yield contactModel_1.default.countDocuments({ isRead: false });
    const categoryStats = yield contactModel_1.default.aggregate([
        {
            $group: {
                _id: '$category',
                count: { $sum: 1 }
            }
        },
        { $sort: { count: -1 } }
    ]);
    const monthlyStats = yield contactModel_1.default.aggregate([
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' }
                },
                count: { $sum: 1 }
            }
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 }
    ]);
    const stats = {
        overview: {
            total,
            new: newCount,
            inProgress: inProgressCount,
            resolved: resolvedCount,
            closed: closedCount,
            urgent: urgentCount,
            high: highCount,
            unread: unreadCount
        },
        byCategory: categoryStats,
        monthlyTrend: monthlyStats
    };
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contact statistics retrieved successfully', stats);
}));
/**
 * Assign contact to admin (Admin only)
 */
exports.assignContact = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { assignedTo } = req.body;
    if (!assignedTo) {
        return next(new appError_1.AppError('Assigned user ID is required', 400));
    }
    const contact = yield contactModel_1.default.findByIdAndUpdate(id, { assignedTo, status: 'in_progress' }, { new: true, runValidators: true }).populate('assignedTo', 'fullName email');
    if (!contact) {
        return next(new appError_1.AppError('Contact not found', 404));
    }
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contact assigned successfully', contact);
}));
/**
 * Bulk update contacts (Admin only)
 */
exports.bulkUpdateContacts = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { contactIds, updateData } = req.body;
    if (!Array.isArray(contactIds) || contactIds.length === 0) {
        return next(new appError_1.AppError('Contact IDs array is required', 400));
    }
    if (!updateData || Object.keys(updateData).length === 0) {
        return next(new appError_1.AppError('Update data is required', 400));
    }
    const result = yield contactModel_1.default.updateMany({ _id: { $in: contactIds } }, updateData);
    return (0, appResponse_1.AppResponse)(res, 200, 'success', `${result.modifiedCount} contacts updated successfully`, { modifiedCount: result.modifiedCount });
}));
/**
 * Get unread contacts count (Admin only)
 */
exports.getUnreadCount = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const count = yield contactModel_1.default.countDocuments({ isRead: false });
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Unread count retrieved successfully', { unreadCount: count });
}));
/**
 * Get contacts by category (Admin only)
 */
exports.getContactsByCategory = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const contacts = yield contactModel_1.default.find({ category })
        .populate('assignedTo', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = yield contactModel_1.default.countDocuments({ category });
    const totalPages = Math.ceil(total / Number(limit));
    return (0, appResponse_1.AppResponse)(res, 200, 'success', 'Contacts by category retrieved successfully', {
        contacts,
        category,
        pagination: {
            currentPage: Number(page),
            totalPages,
            totalContacts: total,
            hasNextPage: Number(page) < totalPages,
            hasPrevPage: Number(page) > 1
        }
    });
}));
