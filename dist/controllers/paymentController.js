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
exports.paystackWebhook = void 0;
const crypto_1 = __importDefault(require("crypto"));
const orderModel_1 = __importDefault(require("../models/orderModel"));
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
        const order = yield orderModel_1.default.findOne({ paymentReference: reference });
        if (!order)
            return res.status(404).send('Order not found');
        if (order.paymentStatus === 'completed')
            return res.status(200).send('Already confirmed');
        order.paymentStatus = 'completed';
        yield order.save();
        // Create payment success notification
        try {
            yield notificationService_1.NotificationService.createPaymentNotification(order.user, event.data.reference, // Using reference as payment ID for now
            order._id, 'completed', order.totalAmount);
        }
        catch (error) {
            console.error('Failed to create payment notification:', error);
        }
        // Optionally, send confirmation email, etc.
        return res.status(200).send('Payment confirmed and order updated');
    }
    res.status(200).send('Unhandled event type');
}));
