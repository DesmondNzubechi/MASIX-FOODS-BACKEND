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
exports.verifyPayment = exports.paystackWebhook = void 0;
const crypto_1 = __importDefault(require("crypto"));
const orderModel_1 = __importDefault(require("../models/orderModel"));
const paymentModel_1 = __importDefault(require("../models/paymentModel"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const notificationService_1 = require("../services/notificationService");
exports.paystackWebhook = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    const hash = crypto_1.default
        .createHmac('sha512', secret)
        .update(JSON.stringify(req.body))
        .digest('hex');
    if (hash !== req.headers['x-paystack-signature']) {
        return res.status(400).send('Invalid signature');
    }
    const event = req.body;
    if (event.event === 'charge.success') {
        const reference = event.data.reference;
        // Find the payment record first
        const payment = yield paymentModel_1.default.findOne({ paymentReference: reference });
        if (!payment)
            return res.status(404).send('Payment not found');
        // Find the associated order
        const order = yield orderModel_1.default.findById(payment.order);
        if (!order)
            return res.status(404).send('Order not found');
        // Check if already processed
        if (payment.status === 'completed' && order.paymentStatus === 'completed') {
            return res.status(200).send('Already confirmed');
        }
        // Update payment status
        payment.status = 'completed';
        payment.paymentProviderReference = event.data.reference;
        yield payment.save();
        // Update order status
        order.paymentStatus = 'completed';
        order.status = 'confirmed';
        yield order.save();
        // Create payment success notification (only for authenticated users)
        if (order.user) {
            try {
                yield notificationService_1.NotificationService.createPaymentNotification(order.user, payment._id, order._id, 'completed', order.totalAmount);
            }
            catch (error) {
                console.error('Failed to create payment notification:', error);
            }
        }
        return res.status(200).send('Payment confirmed and order updated');
    }
    if (event.event === 'charge.failed') {
        const reference = event.data.reference;
        // Find the payment record
        const payment = yield paymentModel_1.default.findOne({ paymentReference: reference });
        if (!payment)
            return res.status(404).send('Payment not found');
        // Find the associated order
        const order = yield orderModel_1.default.findById(payment.order);
        if (!order)
            return res.status(404).send('Order not found');
        // Update payment status
        payment.status = 'failed';
        yield payment.save();
        // Update order status
        order.paymentStatus = 'failed';
        order.status = 'cancelled';
        yield order.save();
        // Create payment failure notification (only for authenticated users)
        if (order.user) {
            try {
                yield notificationService_1.NotificationService.createPaymentNotification(order.user, payment._id, order._id, 'failed', order.totalAmount);
            }
            catch (error) {
                console.error('Failed to create payment notification:', error);
            }
        }
        return res.status(200).send('Payment failed and order cancelled');
    }
    res.status(200).send('Unhandled event type');
}));
// Verify payment status
exports.verifyPayment = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { reference } = req.params;
    const payment = yield paymentModel_1.default.findOne({ paymentReference: reference })
        .populate('order', 'user totalAmount status paymentStatus');
    if (!payment) {
        return res.status(404).json({
            status: 'error',
            message: 'Payment not found',
        });
    }
    res.status(200).json({
        status: 'success',
        data: {
            payment: {
                _id: payment._id,
                amount: payment.amount,
                currency: payment.currency,
                status: payment.status,
                paymentMethod: payment.paymentMethod,
                paymentReference: payment.paymentReference,
                createdAt: payment.createdAt,
                order: payment.order,
            },
        },
    });
}));
