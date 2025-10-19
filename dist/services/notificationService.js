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
exports.NotificationService = void 0;
const notificationModel_1 = __importDefault(require("../models/notificationModel"));
class NotificationService {
    /**
     * Create a new notification
     */
    static createNotification(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const notification = yield notificationModel_1.default.create(data);
            return notification;
        });
    }
    /**
     * Create order-related notifications
     */
    static createOrderNotification(user, order, type, additionalData) {
        return __awaiter(this, void 0, void 0, function* () {
            const notificationData = {
                user,
                relatedOrder: order._id,
                type,
                metadata: Object.assign({ orderId: order._id, orderStatus: order.status, totalAmount: order.totalAmount }, additionalData),
            };
            switch (type) {
                case 'order_created':
                    return yield this.createNotification(Object.assign(Object.assign({}, notificationData), { title: 'Order Placed Successfully', message: `Your order #${order._id} has been placed successfully. We're processing it and will notify you of any updates.` }));
                case 'order_status_updated':
                    const statusMessages = {
                        pending: 'Your order is pending confirmation',
                        confirmed: 'Your order has been confirmed and is being processed',
                        processing: 'Your order is being processed and prepared for shipping',
                        shipped: 'Your order has been shipped and is on its way to you',
                        delivered: 'Your order has been delivered successfully',
                        cancelled: 'Your order has been cancelled',
                    };
                    return yield this.createNotification(Object.assign(Object.assign({}, notificationData), { title: `Order Status Updated - ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}`, message: `Your order #${order._id} status has been updated to "${order.status}". ${statusMessages[order.status] || ''}` }));
                case 'order_cancelled':
                    return yield this.createNotification(Object.assign(Object.assign({}, notificationData), { title: 'Order Cancelled', message: `Your order #${order._id} has been cancelled successfully.` }));
                default:
                    throw new Error(`Unknown notification type: ${type}`);
            }
        });
    }
    /**
     * Create payment-related notifications
     */
    static createPaymentNotification(user, paymentId, orderId, status, amount) {
        return __awaiter(this, void 0, void 0, function* () {
            const type = status === 'completed' ? 'payment_completed' : 'payment_failed';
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
                return yield this.createNotification(Object.assign(Object.assign({}, notificationData), { title: 'Payment Completed', message: `Your payment of ₦${amount.toLocaleString()} for order #${orderId} has been completed successfully.` }));
            }
            else {
                return yield this.createNotification(Object.assign(Object.assign({}, notificationData), { title: 'Payment Failed', message: `Your payment of ₦${amount.toLocaleString()} for order #${orderId} has failed. Please try again or contact support.` }));
            }
        });
    }
    /**
     * Create shipment notification
     */
    static createShipmentNotification(user, order, trackingNumber, estimatedDelivery) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.createNotification({
                user,
                relatedOrder: order._id,
                type: 'shipment_created',
                title: 'Order Shipped',
                message: `Your order #${order._id} has been shipped! Tracking number: ${trackingNumber}. Estimated delivery: ${estimatedDelivery.toLocaleDateString()}`,
                metadata: {
                    orderId: order._id,
                    trackingNumber,
                    estimatedDelivery,
                },
            });
        });
    }
    /**
     * Create delivery completion notification
     */
    static createDeliveryNotification(user, order) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.createNotification({
                user,
                relatedOrder: order._id,
                type: 'delivery_completed',
                title: 'Order Delivered',
                message: `Your order #${order._id} has been delivered successfully! Thank you for ordering with us.`,
                metadata: {
                    orderId: order._id,
                    deliveredAt: new Date(),
                },
            });
        });
    }
    /**
     * Get notifications for a user
     */
    static getUserNotifications(userId, limit = 20, skip = 0, unreadOnly = false) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = { user: userId };
            if (unreadOnly) {
                query.isRead = false;
            }
            const [notifications, total] = yield Promise.all([
                notificationModel_1.default.find(query)
                    .sort({ createdAt: -1 })
                    .limit(limit)
                    .skip(skip)
                    .populate('relatedOrder', 'status totalAmount')
                    .populate('relatedPayment', 'amount status'),
                notificationModel_1.default.countDocuments(query),
            ]);
            return { notifications, total };
        });
    }
    /**
     * Mark notification as read
     */
    static markAsRead(notificationId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield notificationModel_1.default.findOneAndUpdate({ _id: notificationId, user: userId }, { isRead: true }, { new: true });
        });
    }
    /**
     * Mark all notifications as read for a user
     */
    static markAllAsRead(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield notificationModel_1.default.updateMany({ user: userId, isRead: false }, { isRead: true });
            return { modifiedCount: result.modifiedCount };
        });
    }
    /**
     * Get unread notification count for a user
     */
    static getUnreadCount(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield notificationModel_1.default.countDocuments({ user: userId, isRead: false });
        });
    }
    /**
     * Delete a notification
     */
    static deleteNotification(notificationId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield notificationModel_1.default.deleteOne({ _id: notificationId, user: userId });
            return result.deletedCount > 0;
        });
    }
}
exports.NotificationService = NotificationService;
