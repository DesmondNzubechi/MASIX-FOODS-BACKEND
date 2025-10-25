import { AuthenticatedRequest } from '../types/types';
import { Response } from 'express';
import Review from '../models/reviewModel';
import catchAsync from '../utils/catchAsync';
import { AppError } from '../errors/appError';
import { sendEmail } from '../services/emailService';
import { verifyTokenAndGetUser } from '../utils/verifyTokenAndGetUser';
import Menu from '../models/menuModel';
 
// Create a new review
export const createReview = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const { menuItemId, rating, comment } = req.body;
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("User not found. Please try again", 404));
  }

  const theMenu = await Menu.findById(menuItemId);

  if (!theMenu) {
    return next(new AppError("Menu item not found. Please try again", 404));
  }

  // Check if user has already reviewed this menu item
  const existingReview = await Review.findOne({
    user: user._id,
    menuItem: menuItemId,
  });

  if (existingReview) {
    return next(new AppError("You have already reviewed this menu item. You can only review each item once.", 400));
  }

  let review;
  try {
    review = await Review.create({
      user: user._id,
      menuItem: menuItemId,
      rating,
      comment,
    });
  } catch (error: any) {
    // Handle duplicate key error as a fallback
    if (error.code === 11000) {
      return next(new AppError("You have already reviewed this menu item. You can only review each item once.", 400));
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
  
  await theMenu.save();
  
  // Notify admin about new review (only if admin email is configured)
  if (process.env.ADMIN_EMAIL) {
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: 'New Review Submitted',
        text: `A new review has been submitted for menu item ${theMenu.name}.\nRating: ${rating}\nComment: ${comment}`,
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

// Get all reviews for a menu item
export const getMenuItemReviews = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const reviews = await Review.find({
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
});

// Update user's own review
export const updateReview = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const { rating, comment } = req.body;
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("User not found. Please try again", 404));
  }

  const review = await Review.findOne({
    _id: req.params.id,
    user: user._id,
  });

  if (!review) {
    return next(new AppError("Review not found or you don't have permission to update it", 404));
  }

  // Update review
  review.rating = rating;
  review.comment = comment;
  review.status = 'pending'; // Reset to pending when updated
  await review.save();

  // Update the embedded review in menu item
  const menuItem = await Menu.findById(review.menuItem);
  if (menuItem) {
    const reviewIndex = menuItem.reviews.findIndex(
      (r) => r.user.toString() === review.user.toString()
    );
    if (reviewIndex > -1) {
      menuItem.reviews[reviewIndex].rating = rating;
      menuItem.reviews[reviewIndex].comment = comment;
    }
    
    // Recalculate average rating
    const totalRating = menuItem.reviews.reduce((acc, review) => acc + review.rating, 0);
    menuItem.ratings = totalRating / menuItem.reviews.length;
    
    await menuItem.save();
  }

  res.status(200).json({
    status: 'success',
    data: {
      review,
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
  ).populate('user', 'email fullName').populate("menuItem");

  if (!review) {
    throw new AppError('No review found with that ID', 404);
  }

  // Update menu item's embedded reviews based on status change
  const menuItem = await Menu.findById(review.menuItem);
  if (menuItem) {
    if (status === 'approved') {
      // Add review to menu item's embedded reviews array if not already there
      const existingReview = menuItem.reviews.find(
        (r) => r.user.toString() === review.user.toString()
      );
      
      if (!existingReview) {
        const menuReview = {
          user: review.user,
          name: (review.user as any).fullName || 'Anonymous',
          rating: review.rating,
          comment: review.comment,
        };
        menuItem.reviews.push(menuReview);
      }
    } else if (status === 'rejected' || status === 'pending') {
      // Remove review from menu item's embedded reviews array
      const reviewIndex = menuItem.reviews.findIndex(
        (r) => r.user.toString() === review.user.toString()
      );
      if (reviewIndex > -1) {
        menuItem.reviews.splice(reviewIndex, 1);
      }
    }
    
    // Update counts and ratings
    menuItem.numReviews = menuItem.reviews.length;
    if (menuItem.reviews.length > 0) {
      const totalRating = menuItem.reviews.reduce((acc, review) => acc + review.rating, 0);
      menuItem.ratings = totalRating / menuItem.reviews.length;
    } else {
      menuItem.ratings = 0;
    }
    
    await menuItem.save();
  }

  // Notify user about review status change (only if user email exists)
  if (review.user && typeof review.user === 'object' && 'email' in review.user) {
    try {
      await sendEmail({
        to: (review.user as any).email,
        subject: 'Your Review Status Has Been Updated',
        text: `Your review for the menu item : " ${(review.menuItem as any).name} "has been ${status}.`,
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

  // Remove review from menu item's embedded reviews array
  const menuItem = await Menu.findById(review.menuItem);
  if (menuItem) {
    const reviewIndex = menuItem.reviews.findIndex(
      (r) => r.user.toString() === review.user.toString()
    );
    if (reviewIndex > -1) {
      menuItem.reviews.splice(reviewIndex, 1);
    }
    menuItem.numReviews = menuItem.reviews.length;
    
    // Recalculate average rating
    if (menuItem.reviews.length > 0) {
      const totalRating = menuItem.reviews.reduce((acc, review) => acc + review.rating, 0);
      menuItem.ratings = totalRating / menuItem.reviews.length;
    } else {
      menuItem.ratings = 0;
    }
    
    await menuItem.save();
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
    .populate('menuItem', 'name')
    .sort('-createdAt');
  res.status(200).json({
    status: 'success',
    results: reviews.length,
    data: {
      reviews,
    },
  });
});

// Get all reviews including rejected, approved, and pending (admin only)
export const getAllReviews = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { page = 1, limit = 10, status, menuItemId, userId } = req.query;
  
  // Build query
  const query: any = {};
  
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

  const reviews = await Review.find(query)
    .populate('user', 'fullName email')
    .populate('menuItem', 'name price images')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  const total = await Review.countDocuments(query);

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
});  