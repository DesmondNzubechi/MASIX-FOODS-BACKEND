import { Document } from 'mongoose';

export interface IReview extends Document {
  user: string;
  product: string;
  rating: number;
  title: string;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
} 