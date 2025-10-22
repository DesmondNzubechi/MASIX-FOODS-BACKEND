import mongoose from 'mongoose';
import { IReview } from '../interfaces/review.interface';

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Menu',
      required: true,
    },  
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);
 
// Prevent duplicate reviews from the same user for the same menu item
reviewSchema.index({ user: 1, menuItem: 1 }, { unique: true });

export default mongoose.model<IReview>('Review', reviewSchema); 