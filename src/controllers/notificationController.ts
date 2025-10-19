import { AuthenticatedRequest } from '../types/types';
import { Response } from 'express';
import catchAsync from '../utils/catchAsync';
import { AppError } from '../errors/appError';
import { NotificationService } from '../services/notificationService';
import { verifyTokenAndGetUser } from '../utils/verifyTokenAndGetUser';

// Get user notifications
export const getUserNotifications = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const unreadOnly = req.query.unreadOnly === 'true';
  
  const skip = (page - 1) * limit;

  const { notifications, total } = await NotificationService.getUserNotifications(
    user!._id,
    limit,
    skip,
    unreadOnly
  );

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
});

// Get unread notification count
export const getUnreadCount = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }

  const count = await NotificationService.getUnreadCount(user!._id);

  res.status(200).json({
    status: 'success',
    data: {
      unreadCount: count,
    },
  });
});

// Mark notification as read
export const markAsRead = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }

  const notification = await NotificationService.markAsRead(req.params.id, user!._id);

  if (!notification) {
    return next(new AppError('Notification not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      notification,
    },
  });
});

// Mark all notifications as read
export const markAllAsRead = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }

  const result = await NotificationService.markAllAsRead(user!._id);

  res.status(200).json({
    status: 'success',
    data: {
      modifiedCount: result.modifiedCount,
    },
  });
});

// Delete notification
export const deleteNotification = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }

  const deleted = await NotificationService.deleteNotification(req.params.id, user!._id);

  if (!deleted) {
    return next(new AppError('Notification not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Notification deleted successfully',
  });
}); 