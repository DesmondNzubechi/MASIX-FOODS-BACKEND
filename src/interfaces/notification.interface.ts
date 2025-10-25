import { Document, Types } from 'mongoose';

export interface INotification extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  title: string;
  message: string;
  type: 'order_created' | 'order_status_updated' | 'order_cancelled' | 'payment_status_updated' | 'payment_completed' | 'payment_failed' | 'shipment_created' | 'delivery_completed' | 'general';
  relatedOrder?: Types.ObjectId;
  relatedPayment?: Types.ObjectId;
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
} 