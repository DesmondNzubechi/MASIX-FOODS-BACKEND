"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const notificationService_1 = require("../services/notificationService");
const notificationModel_1 = __importDefault(require("../models/notificationModel"));
// Mock data
const mockUser = {
    _id: new mongoose_1.default.Types.ObjectId(),
    fullName: 'Test User',
    email: 'test@example.com',
};
const mockOrder = {
    _id: new mongoose_1.default.Types.ObjectId(),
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
    beforeAll(() => __awaiter(void 0, void 0, void 0, function* () {
        // Connect to test database
        yield mongoose_1.default.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/test');
    }));
    afterAll(() => __awaiter(void 0, void 0, void 0, function* () {
        yield mongoose_1.default.connection.close();
    }));
    beforeEach(() => __awaiter(void 0, void 0, void 0, function* () {
        // Clear notifications before each test
        yield notificationModel_1.default.deleteMany({});
    }));
    describe('createNotification', () => {
        it('should create a basic notification', () => __awaiter(void 0, void 0, void 0, function* () {
            const notificationData = {
                user: mockUser._id,
                title: 'Test Notification',
                message: 'This is a test notification',
                type: 'general',
            };
            const notification = yield notificationService_1.NotificationService.createNotification(notificationData);
            expect(notification).toBeDefined();
            expect(notification.title).toBe('Test Notification');
            expect(notification.message).toBe('This is a test notification');
            expect(notification.type).toBe('general');
            expect(notification.user.toString()).toBe(mockUser._id.toString());
            expect(notification.isRead).toBe(false);
        }));
    });
    describe('createOrderNotification', () => {
        it('should create an order created notification', () => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            const notification = yield notificationService_1.NotificationService.createOrderNotification(mockUser._id, mockOrder, 'order_created');
            expect(notification).toBeDefined();
            expect(notification.type).toBe('order_created');
            expect(notification.title).toBe('Order Placed Successfully');
            expect(notification.message).toContain('has been placed successfully');
            expect((_a = notification.relatedOrder) === null || _a === void 0 ? void 0 : _a.toString()).toBe(mockOrder._id.toString());
        }));
        it('should create an order status updated notification', () => __awaiter(void 0, void 0, void 0, function* () {
            const updatedOrder = Object.assign(Object.assign({}, mockOrder), { status: 'processing' });
            const notification = yield notificationService_1.NotificationService.createOrderNotification(mockUser._id, updatedOrder, 'order_status_updated');
            expect(notification).toBeDefined();
            expect(notification.type).toBe('order_status_updated');
            expect(notification.title).toBe('Order Status Updated - Processing');
            expect(notification.message).toContain('status has been updated to "processing"');
        }));
        it('should create an order cancelled notification', () => __awaiter(void 0, void 0, void 0, function* () {
            const cancelledOrder = Object.assign(Object.assign({}, mockOrder), { status: 'cancelled' });
            const notification = yield notificationService_1.NotificationService.createOrderNotification(mockUser._id, cancelledOrder, 'order_cancelled');
            expect(notification).toBeDefined();
            expect(notification.type).toBe('order_cancelled');
            expect(notification.title).toBe('Order Cancelled');
            expect(notification.message).toContain('has been cancelled successfully');
        }));
    });
    describe('createPaymentNotification', () => {
        it('should create a payment completed notification', () => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b;
            const paymentId = new mongoose_1.default.Types.ObjectId();
            const orderId = mockOrder._id;
            const amount = 1000;
            const notification = yield notificationService_1.NotificationService.createPaymentNotification(mockUser._id, paymentId.toString(), orderId.toString(), 'completed', amount);
            expect(notification).toBeDefined();
            expect(notification.type).toBe('payment_completed');
            expect(notification.title).toBe('Payment Completed');
            expect(notification.message).toContain('has been completed successfully');
            expect((_a = notification.relatedPayment) === null || _a === void 0 ? void 0 : _a.toString()).toBe(paymentId.toString());
            expect((_b = notification.relatedOrder) === null || _b === void 0 ? void 0 : _b.toString()).toBe(orderId.toString());
        }));
        it('should create a payment failed notification', () => __awaiter(void 0, void 0, void 0, function* () {
            const paymentId = new mongoose_1.default.Types.ObjectId();
            const orderId = mockOrder._id;
            const amount = 1000;
            const notification = yield notificationService_1.NotificationService.createPaymentNotification(mockUser._id, paymentId.toString(), orderId.toString(), 'failed', amount);
            expect(notification).toBeDefined();
            expect(notification.type).toBe('payment_failed');
            expect(notification.title).toBe('Payment Failed');
            expect(notification.message).toContain('has failed');
        }));
    });
    describe('getUserNotifications', () => {
        it('should get user notifications with pagination', () => __awaiter(void 0, void 0, void 0, function* () {
            // Create multiple notifications
            const notifications = [];
            for (let i = 0; i < 5; i++) {
                notifications.push({
                    user: mockUser._id,
                    title: `Notification ${i + 1}`,
                    message: `Message ${i + 1}`,
                    type: 'general',
                });
            }
            yield Promise.all(notifications.map(n => notificationService_1.NotificationService.createNotification(n)));
            const result = yield notificationService_1.NotificationService.getUserNotifications(mockUser._id, 3, 0);
            expect(result.notifications).toHaveLength(3);
            expect(result.total).toBe(5);
        }));
        it('should get only unread notifications', () => __awaiter(void 0, void 0, void 0, function* () {
            // Create notifications with different read status
            const notifications = [
                { user: mockUser._id, title: 'Unread 1', message: 'Message 1', type: 'general' },
                { user: mockUser._id, title: 'Unread 2', message: 'Message 2', type: 'general' },
                { user: mockUser._id, title: 'Read 1', message: 'Message 3', type: 'general' },
            ];
            const createdNotifications = yield Promise.all(notifications.map(n => notificationService_1.NotificationService.createNotification(n)));
            // Mark one as read
            yield notificationService_1.NotificationService.markAsRead(createdNotifications[2]._id.toString(), mockUser._id.toString());
            const result = yield notificationService_1.NotificationService.getUserNotifications(mockUser._id, 10, 0, true);
            expect(result.notifications).toHaveLength(2);
            expect(result.notifications.every(n => !n.isRead)).toBe(true);
        }));
    });
    describe('markAsRead', () => {
        it('should mark a notification as read', () => __awaiter(void 0, void 0, void 0, function* () {
            const notification = yield notificationService_1.NotificationService.createNotification({
                user: mockUser._id,
                title: 'Test',
                message: 'Test message',
                type: 'general',
            });
            expect(notification.isRead).toBe(false);
            const updatedNotification = yield notificationService_1.NotificationService.markAsRead(notification._id.toString(), mockUser._id);
            expect(updatedNotification).toBeDefined();
            expect(updatedNotification.isRead).toBe(true);
        }));
    });
    describe('getUnreadCount', () => {
        it('should return correct unread count', () => __awaiter(void 0, void 0, void 0, function* () {
            // Create notifications
            const notifications = [
                { user: mockUser._id, title: 'Unread 1', message: 'Message 1', type: 'general' },
                { user: mockUser._id, title: 'Unread 2', message: 'Message 2', type: 'general' },
                { user: mockUser._id, title: 'Read 1', message: 'Message 3', type: 'general' },
            ];
            const createdNotifications = yield Promise.all(notifications.map(n => notificationService_1.NotificationService.createNotification(n)));
            // Mark one as read
            yield notificationService_1.NotificationService.markAsRead(createdNotifications[2]._id.toString(), mockUser._id.toString());
            const count = yield notificationService_1.NotificationService.getUnreadCount(mockUser._id);
            expect(count).toBe(2);
        }));
    });
});
