import mongoose, { Schema } from 'mongoose';
import { INotification } from '../interfaces/notification.interface';

const notificationSchema = new Schema<INotification>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'users',
      required: [true, 'Notification must belong to a user'],
    },
    title: {
      type: String,
      required: [true, 'Notification must have a title'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Notification must have a message'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['order_created', 'order_status_updated', 'order_cancelled', 'payment_completed', 'payment_failed', 'shipment_created', 'delivery_completed', 'general'],
      required: [true, 'Notification must have a type'],
    },
    relatedOrder: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
    },
    relatedPayment: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    metadata: {
      type: Map,
      of: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Add indexes for better query performance
notificationSchema.index({ user: 1 });
notificationSchema.index({ isRead: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ type: 1 });

const Notification = mongoose.model<INotification>('Notification', notificationSchema);

export default Notification; 