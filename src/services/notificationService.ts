import Notification from '../models/notificationModel';
import { INotification } from '../interfaces/notification.interface';
import { IOrder } from '../interfaces/order.interface';
import { IUser } from '../interfaces/user.interface';
import mongoose from 'mongoose';

export interface CreateNotificationData {
  user: string | mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: INotification['type'];
  relatedOrder?: string | mongoose.Types.ObjectId;
  relatedPayment?: string | mongoose.Types.ObjectId;
  metadata?: Record<string, any>;
}

export class NotificationService {
  /**
   * Create a new notification
   */
  static async createNotification(data: CreateNotificationData): Promise<INotification> {
    const notification = await Notification.create(data);
    return notification;
  }

  /**
   * Create order-related notifications
   */
  static async createOrderNotification(
    user: string | mongoose.Types.ObjectId,
    order: IOrder,
    type: 'order_created' | 'order_status_updated' | 'order_cancelled' | 'payment_status_updated',
    additionalData?: Record<string, any>
  ): Promise<INotification> {
    const notificationData = {
      user,
      relatedOrder: order._id as string | mongoose.Types.ObjectId,
      type,
      metadata: {
        orderId: order._id,
        orderStatus: order.status,
        totalAmount: order.totalAmount,
        ...additionalData,
      },
    };

    switch (type) {
      case 'order_created':
        return await this.createNotification({
          ...notificationData,
          title: 'Order Placed Successfully',
          message: `Your order #${order._id} has been placed successfully. We're processing it and will notify you of any updates.`,
        });

      case 'order_status_updated':
        const statusMessages = {
          pending: 'Your order is pending confirmation',
          confirmed: 'Your order has been confirmed and is being processed',
          processing: 'Your order is being processed and prepared for shipping',
          shipped: 'Your order has been shipped and is on its way to you',
          delivered: 'Your order has been delivered successfully',
          cancelled: 'Your order has been cancelled',
        };
        
        return await this.createNotification({
          ...notificationData,
          title: `Order Status Updated - ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}`,
          message: `Your order #${order._id} status has been updated to "${order.status}". ${statusMessages[order.status as keyof typeof statusMessages] || ''}`,
        });

      case 'order_cancelled':
        return await this.createNotification({
          ...notificationData,
          title: 'Order Cancelled',
          message: `Your order #${order._id} has been cancelled successfully.`,
        });

      default:
        throw new Error(`Unknown notification type: ${type}`);
    }
  }

  /**
   * Create payment-related notifications
   */
  static async createPaymentNotification(
    user: string | mongoose.Types.ObjectId,
    paymentId: string | mongoose.Types.ObjectId,
    orderId: string | mongoose.Types.ObjectId,
    status: 'completed' | 'failed',
    amount: number
  ): Promise<INotification> {
    const type: 'payment_completed' | 'payment_failed' = status === 'completed' ? 'payment_completed' : 'payment_failed';
    
    const notificationData = {
      user,
      relatedPayment: paymentId,
      relatedOrder: orderId,
      type,
      metadata: {
        paymentId,
        orderId,
        amount,
        status,
      },
    };

    if (status === 'completed') {
      return await this.createNotification({
        ...notificationData,
        title: 'Payment Completed',
        message: `Your payment of ₦${amount.toLocaleString()} for order #${orderId} has been completed successfully.`,
      });
    } else {
      return await this.createNotification({
        ...notificationData,
        title: 'Payment Failed',
        message: `Your payment of ₦${amount.toLocaleString()} for order #${orderId} has failed. Please try again or contact support.`,
      });
    }
  }

  /**
   * Create shipment notification
   */
  static async createShipmentNotification(
    user: string | mongoose.Types.ObjectId,
    order: IOrder,
    trackingNumber: string,
    estimatedDelivery: Date
  ): Promise<INotification> {
    return await this.createNotification({
      user,
      relatedOrder: order._id as string | mongoose.Types.ObjectId,
      type: 'shipment_created',
      title: 'Order Shipped',
      message: `Your order #${order._id} has been shipped! Tracking number: ${trackingNumber}. Estimated delivery: ${estimatedDelivery.toLocaleDateString()}`,
      metadata: {
        orderId: order._id,
        trackingNumber,
        estimatedDelivery,
      },
    });
  }

  /**
   * Create delivery completion notification
   */
  static async createDeliveryNotification(
    user: string | mongoose.Types.ObjectId,
    order: IOrder
  ): Promise<INotification> {
    return await this.createNotification({
      user,
      relatedOrder: order._id as string | mongoose.Types.ObjectId,
      type: 'delivery_completed',
      title: 'Order Delivered',
      message: `Your order #${order._id} has been delivered successfully! Thank you for ordering with us.`,
      metadata: {
        orderId: order._id,
        deliveredAt: new Date(),
      },
    });
  }

  /**
   * Get notifications for a user
   */
  static async getUserNotifications(
    userId: string | mongoose.Types.ObjectId,
    limit: number = 20,
    skip: number = 0,
    unreadOnly: boolean = false
  ): Promise<{ notifications: INotification[]; total: number }> {
    const query: any = { user: userId };
    
    if (unreadOnly) {
      query.isRead = false;
    }

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip)
        .populate('relatedOrder', 'status totalAmount')
        .populate('relatedPayment', 'amount status'),
      Notification.countDocuments(query),
    ]);

    return { notifications, total };
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string, userId: string | mongoose.Types.ObjectId): Promise<INotification | null> {
    return await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { isRead: true },
      { new: true }
    );
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: string | mongoose.Types.ObjectId): Promise<{ modifiedCount: number }> {
    const result = await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true }
    );
    
    return { modifiedCount: result.modifiedCount };
  }

  /**
   * Get unread notification count for a user
   */
  static async getUnreadCount(userId: string | mongoose.Types.ObjectId): Promise<number> {
    return await Notification.countDocuments({ user: userId, isRead: false });
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(notificationId: string, userId: string | mongoose.Types.ObjectId): Promise<boolean> {
    const result = await Notification.deleteOne({ _id: notificationId, user: userId });
    return result.deletedCount > 0;
  }
} 