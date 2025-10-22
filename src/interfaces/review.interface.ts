import { Document } from 'mongoose';

export interface IReview extends Document {
  user: string;
  menuItem: string; // Changed from product to menuItem
  rating: number;
  title: string;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
} 