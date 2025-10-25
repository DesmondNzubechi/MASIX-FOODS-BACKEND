import { Request, Response, NextFunction } from 'express';
import Contact from '../models/contactModel';
import { IContact } from '../interfaces/contact.interface';
import { AppResponse } from '../utils/appResponse';
import { AppError } from '../errors/appError';
import catchAsync from '../utils/catchAsync';
import { IContactCreate, IContactUpdate, IContactQuery } from '../interfaces/contact.interface';
import { sendContactFormNotification, sendContactFormConfirmation } from '../services/emailService';

/**
 * Submit a contact form
 */
export const submitContactForm = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const contactData: IContactCreate = {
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
    return next(new AppError('Name, email, subject, and message are required', 400));
  }

  // Create contact record
  const contact = await Contact.create(contactData);

  // Send notification email to admin
  try {
    await sendContactFormNotification(contact);
  } catch (error) {
    console.error('Failed to send admin notification:', error);
  }

  // Send confirmation email to user
  try {
    await sendContactFormConfirmation(contact);
  } catch (error) {
    console.error('Failed to send user confirmation:', error);
  }

  return AppResponse(
    res,
    201,
    'success',
    'Contact form submitted successfully. We will get back to you soon!',
    {
      contactId: contact._id,
      status: contact.status,
      priority: contact.priority
    }
  );
});

/** 
 * Get all contact forms (Admin only)
 */
export const getAllContacts = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const {
    status,
    priority,
    category,
    assignedTo,
    isRead,
    search,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    dateFrom,
    dateTo
  } = req.query as IContactQuery;

  // Build filter object
  const filter: any = {};

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (assignedTo) filter.assignedTo = assignedTo;
  if (isRead !== undefined) filter.isRead = String(isRead) === 'true';

  // Date range filter
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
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
  const sort: any = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

  // Calculate pagination
  const skip = (Number(page) - 1) * Number(limit);

  // Execute query
  const contacts = await Contact.find(filter)
    .populate('assignedTo', 'fullName email')
    .sort(sort)
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await Contact.countDocuments(filter);
  const totalPages = Math.ceil(total / Number(limit));

  return AppResponse(
    res,
    200,
    'success',
    'Contacts retrieved successfully',
    {
      contacts,
      pagination: {
        currentPage: Number(page),
        totalPages,
        totalContacts: total,
        hasNextPage: Number(page) < totalPages,
        hasPrevPage: Number(page) > 1
      }
    }
  );
});

/**
 * Get contact by ID (Admin only)
 */
export const getContactById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const contact = await Contact.findById(id)
    .populate('assignedTo', 'fullName email')
    .lean();

  if (!contact) {
    return next(new AppError('Contact not found', 404));
  }

  return AppResponse(
    res,
    200,
    'success',
    'Contact retrieved successfully',
    contact
  );
});

/**
 * Update contact (Admin only)
 */
export const updateContact = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const updateData: IContactUpdate = req.body;

  // If response is provided, set response date
  if (updateData.response && !updateData.responseDate) {
    updateData.responseDate = new Date();
  }

  const contact = await Contact.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('assignedTo', 'fullName email');

  if (!contact) {
    return next(new AppError('Contact not found', 404));
  }

  return AppResponse(
    res,
    200,
    'success',
    'Contact updated successfully',
    contact
  );
});

/**
 * Delete contact (Admin only)
 */
export const deleteContact = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const contact = await Contact.findByIdAndDelete(id);

  if (!contact) {
    return next(new AppError('Contact not found', 404));
  }

  return AppResponse(
    res,
    200,
    'success',
    'Contact deleted successfully',
    null
  );
});

/**
 * Mark contact as read (Admin only)
 */
export const markAsRead = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const contact = await Contact.findByIdAndUpdate(
    id,
    { isRead: true },
    { new: true }
  ).populate('assignedTo', 'fullName email');

  if (!contact) {
    return next(new AppError('Contact not found', 404));
  }

  return AppResponse(
    res,
    200,
    'success',
    'Contact marked as read',
    contact
  );
});

/**
 * Mark multiple contacts as read (Admin only)
 */
export const markMultipleAsRead = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { contactIds } = req.body;

  if (!Array.isArray(contactIds) || contactIds.length === 0) {
    return next(new AppError('Contact IDs array is required', 400));
  }

  const result = await Contact.updateMany(
    { _id: { $in: contactIds } },
    { isRead: true }
  );

  return AppResponse(
    res,
    200,
    'success',
    `${result.modifiedCount} contacts marked as read`,
    { modifiedCount: result.modifiedCount }
  );
});

/**
 * Get contact statistics (Admin only)
 */
export const getContactStatistics = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  // Get basic statistics
  const total = await Contact.countDocuments();
  const newCount = await Contact.countDocuments({ status: 'new' });
  const inProgressCount = await Contact.countDocuments({ status: 'in_progress' });
  const resolvedCount = await Contact.countDocuments({ status: 'resolved' });
  const closedCount = await Contact.countDocuments({ status: 'closed' });
  const urgentCount = await Contact.countDocuments({ priority: 'urgent' });
  const highCount = await Contact.countDocuments({ priority: 'high' });
  const unreadCount = await Contact.countDocuments({ isRead: false });

  const categoryStats = await Contact.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ]);

  const monthlyStats = await Contact.aggregate([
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

  return AppResponse(
    res,
    200,
    'success',
    'Contact statistics retrieved successfully',
    stats
  );
});

/**
 * Assign contact to admin (Admin only)
 */
export const assignContact = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { assignedTo } = req.body;

  if (!assignedTo) {
    return next(new AppError('Assigned user ID is required', 400));
  }

  const contact = await Contact.findByIdAndUpdate(
    id,
    { assignedTo, status: 'in_progress' },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'fullName email');

  if (!contact) {
    return next(new AppError('Contact not found', 404));
  }

  return AppResponse(
    res,
    200,
    'success',
    'Contact assigned successfully',
    contact
  );
});

/**
 * Bulk update contacts (Admin only)
 */
export const bulkUpdateContacts = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { contactIds, updateData } = req.body;

  if (!Array.isArray(contactIds) || contactIds.length === 0) {
    return next(new AppError('Contact IDs array is required', 400));
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    return next(new AppError('Update data is required', 400));
  }

  const result = await Contact.updateMany(
    { _id: { $in: contactIds } },
    updateData
  );

  return AppResponse(
    res,
    200,
    'success',
    `${result.modifiedCount} contacts updated successfully`,
    { modifiedCount: result.modifiedCount }
  );
});

/**
 * Get unread contacts count (Admin only)
 */
export const getUnreadCount = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const count = await Contact.countDocuments({ isRead: false });

  return AppResponse(
    res,
    200,
    'success',
    'Unread count retrieved successfully',
    { unreadCount: count }
  );
});

/**
 * Get contacts by category (Admin only)
 */
export const getContactsByCategory = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { category } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const skip = (Number(page) - 1) * Number(limit);

  const contacts = await Contact.find({ category })
    .populate('assignedTo', 'fullName email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await Contact.countDocuments({ category });
  const totalPages = Math.ceil(total / Number(limit));

  return AppResponse(
    res,
    200,
    'success',
    'Contacts by category retrieved successfully',
    {
      contacts,
      category,
      pagination: {
        currentPage: Number(page),
        totalPages,
        totalContacts: total,
        hasNextPage: Number(page) < totalPages,
        hasPrevPage: Number(page) > 1
      }
    }
  );
});
