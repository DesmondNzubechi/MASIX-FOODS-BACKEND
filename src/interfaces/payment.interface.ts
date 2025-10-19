import { Document, Types } from 'mongoose';

export interface IPayment extends Document {
  _id: Types.ObjectId;
  order: Types.ObjectId;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentReference: string;
  paymentProvider: 'paystack';
  paymentProviderReference: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
} 