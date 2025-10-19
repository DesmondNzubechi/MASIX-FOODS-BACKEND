import mongoose from 'mongoose';
import { NotificationService } from '../services/notificationService';
import Notification from '../models/notificationModel';

// Mock data
const mockUser = {
  _id: new mongoose.Types.ObjectId(),
  fullName: 'Test User',
  email: 'test@example.com',
};

const mockOrder = {
  _id: new mongoose.Types.ObjectId(),
  user: mockUser._id,
  status: 'pending',
  totalAmount: 1000,
  items: [],
  deliveryAddress: {
    street: 'Test Street',
    city: 'Test City',
    state: 'Test State',
    country: 'Test Country',
    zipCode: '12345',
    phoneNumber: '1234567890'
  },
  paymentMethod: 'paystack',
  orderType: 'delivery',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('NotificationService', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/test');
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear notifications before each test
    await Notification.deleteMany({});
  });

  describe('createNotification', () => {
    it('should create a basic notification', async () => {
      const notificationData = {
        user: mockUser._id,
        title: 'Test Notification',
        message: 'This is a test notification',
        type: 'general' as const,
      };

      const notification = await NotificationService.createNotification(notificationData);

      expect(notification).toBeDefined();
      expect(notification.title).toBe('Test Notification');
      expect(notification.message).toBe('This is a test notification');
      expect(notification.type).toBe('general');
      expect(notification.user.toString()).toBe(mockUser._id.toString());
      expect(notification.isRead).toBe(false);
    });
  });

  describe('createOrderNotification', () => {
    it('should create an order created notification', async () => {
      const notification = await NotificationService.createOrderNotification(
        mockUser._id,
        mockOrder as any,
        'order_created'
      );

      expect(notification).toBeDefined();
      expect(notification.type).toBe('order_created');
      expect(notification.title).toBe('Order Placed Successfully');
      expect(notification.message).toContain('has been placed successfully');
      expect(notification.relatedOrder?.toString()).toBe(mockOrder._id.toString());
    });

    it('should create an order status updated notification', async () => {
      const updatedOrder = { ...mockOrder, status: 'processing' };
      const notification = await NotificationService.createOrderNotification(
        mockUser._id,
        updatedOrder as any,
        'order_status_updated'
      );

      expect(notification).toBeDefined();
      expect(notification.type).toBe('order_status_updated');
      expect(notification.title).toBe('Order Status Updated - Processing');
      expect(notification.message).toContain('status has been updated to "processing"');
    });

    it('should create an order cancelled notification', async () => {
      const cancelledOrder = { ...mockOrder, status: 'cancelled' };
      const notification = await NotificationService.createOrderNotification(
        mockUser._id,
        cancelledOrder as any,
        'order_cancelled'
      );

      expect(notification).toBeDefined();
      expect(notification.type).toBe('order_cancelled');
      expect(notification.title).toBe('Order Cancelled');
      expect(notification.message).toContain('has been cancelled successfully');
    });
  });

  describe('createPaymentNotification', () => {
    it('should create a payment completed notification', async () => {
      const paymentId = new mongoose.Types.ObjectId();
      const orderId = mockOrder._id;
      const amount = 1000;

      const notification = await NotificationService.createPaymentNotification(
        mockUser._id,
        paymentId.toString(),
        orderId.toString(),
        'completed',
        amount
      );

      expect(notification).toBeDefined();
      expect(notification.type).toBe('payment_completed');
      expect(notification.title).toBe('Payment Completed');
      expect(notification.message).toContain('has been completed successfully');
      expect(notification.relatedPayment?.toString()).toBe(paymentId.toString());
      expect(notification.relatedOrder?.toString()).toBe(orderId.toString());
    });

    it('should create a payment failed notification', async () => {
      const paymentId = new mongoose.Types.ObjectId();
      const orderId = mockOrder._id;
      const amount = 1000;

      const notification = await NotificationService.createPaymentNotification(
        mockUser._id,
        paymentId.toString(),
        orderId.toString(),
        'failed',
        amount
      );

      expect(notification).toBeDefined();
      expect(notification.type).toBe('payment_failed');
      expect(notification.title).toBe('Payment Failed');
      expect(notification.message).toContain('has failed');
    });
  });

  describe('getUserNotifications', () => {
    it('should get user notifications with pagination', async () => {
      // Create multiple notifications
      const notifications = [];
      for (let i = 0; i < 5; i++) {
        notifications.push({
          user: mockUser._id,
          title: `Notification ${i + 1}`,
          message: `Message ${i + 1}`,
          type: 'general' as const,
        });
      }

      await Promise.all(notifications.map(n => NotificationService.createNotification(n)));

      const result = await NotificationService.getUserNotifications(mockUser._id, 3, 0);

      expect(result.notifications).toHaveLength(3);
      expect(result.total).toBe(5);
    });

    it('should get only unread notifications', async () => {
      // Create notifications with different read status
      const notifications = [
        { user: mockUser._id, title: 'Unread 1', message: 'Message 1', type: 'general' as const },
        { user: mockUser._id, title: 'Unread 2', message: 'Message 2', type: 'general' as const },
        { user: mockUser._id, title: 'Read 1', message: 'Message 3', type: 'general' as const },
      ];

      const createdNotifications = await Promise.all(
        notifications.map(n => NotificationService.createNotification(n))
      );

      // Mark one as read
      await NotificationService.markAsRead(createdNotifications[2]._id.toString(), mockUser._id.toString());

      const result = await NotificationService.getUserNotifications(mockUser._id, 10, 0, true);

      expect(result.notifications).toHaveLength(2);
      expect(result.notifications.every(n => !n.isRead)).toBe(true);
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      const notification = await NotificationService.createNotification({
        user: mockUser._id,
        title: 'Test',
        message: 'Test message',
        type: 'general',
      });

      expect(notification.isRead).toBe(false);

      const updatedNotification = await NotificationService.markAsRead(notification._id.toString(), mockUser._id);

      expect(updatedNotification).toBeDefined();
      expect(updatedNotification!.isRead).toBe(true);
    });
  });

  describe('getUnreadCount', () => {
    it('should return correct unread count', async () => {
      // Create notifications
      const notifications = [
        { user: mockUser._id, title: 'Unread 1', message: 'Message 1', type: 'general' as const },
        { user: mockUser._id, title: 'Unread 2', message: 'Message 2', type: 'general' as const },
        { user: mockUser._id, title: 'Read 1', message: 'Message 3', type: 'general' as const },
      ];

      const createdNotifications = await Promise.all(
        notifications.map(n => NotificationService.createNotification(n))
      );

      // Mark one as read
      await NotificationService.markAsRead(createdNotifications[2]._id.toString(), mockUser._id.toString());

      const count = await NotificationService.getUnreadCount(mockUser._id);

      expect(count).toBe(2);
    });
  });
}); 