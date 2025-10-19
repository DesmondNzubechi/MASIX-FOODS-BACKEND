import { AuthenticatedRequest } from '../types/types';
import { Response } from 'express';
import Review from '../models/reviewModel';
import catchAsync from '../utils/catchAsync';
import { AppError } from '../errors/appError';
import { sendEmail } from '../services/emailService';
import { verifyTokenAndGetUser } from '../utils/verifyTokenAndGetUser';

// Create a new review
export const createReview = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const { productId, rating, title, comment } = req.body;
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("User not found. Please try again", 400));
  }

  const review = await Review.create({
    user: user._id,
    product: productId,
    rating,
    title,
    comment,
  });  
  
  // Notify admin about new review (only if admin email is configured)
  if (process.env.ADMIN_EMAIL) {
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: 'New Review Submitted',
        text: `A new review has been submitted for product ${productId}.\nRating: ${rating}\nTitle: ${title}\nComment: ${comment}`,
      });
    } catch (emailError) {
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
});

// Get all reviews for a product
export const getProductReviews = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const reviews = await Review.find({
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
});
 
// Update review status (admin only)
export const updateReviewStatus = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { status } = req.body;

  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { status },
    { 
      new: true,
      runValidators: true,
    }
  ).populate('user', 'email fullName').populate("product");

  if (!review) {
    throw new AppError('No review found with that ID', 404);
  }

  // Notify user about review status change (only if user email exists)
  if (review.user && typeof review.user === 'object' && 'email' in review.user) {
    try {
      await sendEmail({
        to: (review.user as any).email,
        subject: 'Your Review Status Has Been Updated',
        text: `Your review for the product : " ${(review.product as any).name} "has been ${status}.`,
      });
    } catch (emailError) {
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
});

// Delete a review
export const deleteReview = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const review = await Review.findOneAndDelete({
    _id: req.params.id,
    user: req.user!._id,
  });

  if (!review) {
    throw new AppError('No review found with that ID', 404);
  }

  res.status(204).json({
    status: 'success',
    data: null,
  }); 
});

// Get all pending reviews (admin only)
export const getPendingReviews = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const reviews = await Review.find()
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
});  