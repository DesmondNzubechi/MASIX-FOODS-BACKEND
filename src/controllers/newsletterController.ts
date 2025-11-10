import { Request, Response, NextFunction } from 'express';
import { NewsletterService } from '../services/newsletterService';
import { AppResponse } from '../utils/appResponse';
import { AppError } from '../errors/appError';
import catchAsync from '../utils/catchAsync';

/**
 * Subscribe an email to the newsletter
 */
export const subscribeToNewsletter = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { email, firstName, lastName, source } = req.body;

  if (!email) {
    return next(new AppError('Email is required', 400));
  }

  const subscriber = await NewsletterService.subscribeEmail(email, firstName, lastName, source);

  return AppResponse(
    res,
    201, 
    'success',
    'Successfully subscribed to newsletter',
    subscriber
  );
});

/**
 * Unsubscribe an email from the newsletter
 */
export const unsubscribeFromNewsletter = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.body;
 
  if (!email) {
    return next(new AppError('Email is required', 400));
  }

  await NewsletterService.unsubscribeEmail(email);

  return AppResponse(
    res,
    200,
    'success',
    'Successfully unsubscribed from newsletter',
    null
  );
});

/**
 * Get all active subscribers (Admin only)
 */
export const getAllSubscribers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { tags, page = 1, limit = 50 } = req.query;
  
  let tagArray: string[] | undefined;
  if (tags) {
    if (Array.isArray(tags)) {
      tagArray = tags as string[];
    } else {
      tagArray = [tags as string];
    }
  }

  const subscribers = await NewsletterService.getActiveSubscribers(tagArray);

  return AppResponse(
    res,
    200,
    'success',
    'Subscribers retrieved successfully',
    {
      subscribers,
      total: subscribers.length,
      page: Number(page),
      limit: Number(limit)
    }
  );
});

/**
 * Get subscriber statistics (Admin only)
 */
export const getSubscriberStats = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const stats = await NewsletterService.getSubscriberStats();

  return AppResponse(
    res,
    200,
    'success',
    'Subscriber statistics retrieved successfully',
    stats
  );
});

/**
 * Send bulk email to subscribers and registered users (Admin only)
 */
export const sendBulkEmail = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { subject, message, htmlContent, tags, scheduledFor, companyName, companyWebsite } = req.body;

  if (!subject || !message) {
    return next(new AppError('Subject and message are required', 400));
  }
 
  // If scheduled for future, you could implement a job queue here
  if (scheduledFor && new Date(scheduledFor) > new Date()) {
    return next(new AppError('Scheduled emails not yet implemented', 400));
  }

  const result = await NewsletterService.sendBulkEmail({
    subject,
    message,
    htmlContent,
    tags,
    companyName: companyName || 'MASIX FOODS LTD.',
    companyWebsite: companyWebsite || process.env.ORIGIN_URL || 'https://masixfoods.com'
  });

  return AppResponse( 
    res, 
    200,
    'success',
    'Bulk email operation completed',
    result
  );
});

/**
 * Add tags to subscribers (Admin only)
 */
export const addTagsToSubscribers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { emails, tags } = req.body;

  if (!emails || !tags || !Array.isArray(emails) || !Array.isArray(tags)) {
    return next(new AppError('Emails and tags arrays are required', 400));
  }

  const result = await NewsletterService.addTagsToSubscribers(emails, tags);

  return AppResponse(
    res,
    200,
    'success',
    'Tags added to subscribers successfully',
    result
  );
});

/**
 * Remove tags from subscribers (Admin only)
 */
export const removeTagsFromSubscribers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { emails, tags } = req.body;

  if (!emails || !tags || !Array.isArray(emails) || !Array.isArray(tags)) {
    return next(new AppError('Emails and tags arrays are required', 400));
  }

  const result = await NewsletterService.removeTagsFromSubscribers(emails, tags);

  return AppResponse(
    res,
    200,
    'success',
    'Tags removed from subscribers successfully',
    result
  );
});

/**
 * Delete a subscriber (Admin only)
 */
export const deleteSubscriber = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.params;

  if (!email) {
    return next(new AppError('Email is required', 400));
  }

  const deleted = await NewsletterService.deleteSubscriber(email);

  if (!deleted) {
    return next(new AppError('Subscriber not found', 404));
  }

  return AppResponse(
    res,
    200,
    'success',
    'Subscriber deleted successfully',
    null
  );
});

/**
 * Search subscribers (Admin only)
 */
export const searchSubscribers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { q, limit = 50 } = req.query;

  if (!q) {
    return next(new AppError('Search query is required', 400));
  }

  const subscribers = await NewsletterService.searchSubscribers(q as string, Number(limit));

  return AppResponse(
    res,
    200,
    'success',
    'Subscribers search completed',
    {
      subscribers,
      total: subscribers.length,
      query: q
    }
  );
});

/**
 * Get subscriber by email (Admin only)
 */
export const getSubscriberByEmail = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.params;

  if (!email) {
    return next(new AppError('Email is required', 400));
  }

  const subscriber = await NewsletterService.searchSubscribers(email, 1);
  
  if (subscriber.length === 0) {
    return next(new AppError('Subscriber not found', 404));
  }

  return AppResponse(
    res,
    200,
    'success',
    'Subscriber retrieved successfully',
    subscriber[0]
  );
});

/**
 * Update subscriber information (Admin only)
 */
export const updateSubscriber = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { email } = req.params;
  const { firstName, lastName, tags, source } = req.body;

  if (!email) {
    return next(new AppError('Email is required', 400));
  }

  const subscriber = await NewsletterService.searchSubscribers(email, 1);
  
  if (subscriber.length === 0) {
    return next(new AppError('Subscriber not found', 404));
  }

  const updateData: any = {};
  if (firstName !== undefined) updateData.firstName = firstName;
  if (lastName !== undefined) updateData.lastName = lastName;
  if (tags !== undefined) updateData.tags = tags;
  if (source !== undefined) updateData.source = source;

  const updatedSubscriber = await NewsletterService.updateSubscriber(email, updateData);

  return AppResponse(
    res,
    200,
    'success',
    'Subscriber updated successfully',
    updatedSubscriber
  );
});
