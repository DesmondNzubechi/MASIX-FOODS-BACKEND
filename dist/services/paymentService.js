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
exports.handleWebhook = exports.verifyPayment = exports.initializePayment = void 0;
const axios_1 = __importDefault(require("axios"));
const crypto_1 = __importDefault(require("crypto"));
const paymentModel_1 = __importDefault(require("../models/paymentModel"));
const orderModel_1 = __importDefault(require("../models/orderModel"));
const appError_1 = require("../errors/appError");
const emailService_1 = require("./emailService");
const notificationService_1 = require("./notificationService");
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_PUBLIC_KEY = process.env.PAYSTACK_PUBLIC_KEY;
if (!PAYSTACK_SECRET_KEY || !PAYSTACK_PUBLIC_KEY) {
    throw new Error('Paystack keys are not configured');
}
const initializePayment = (orderId, amount, email) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const response = yield axios_1.default.post('https://api.paystack.co/transaction/initialize', {
            amount: amount * 100, // Convert to kobo
            email,
            callback_url: `${process.env.FRONTEND_URL}/payment/verify/${orderId}`,
            currency: 'NGN',
        }, {
            headers: {
                Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
                'Content-Type': 'application/json',
            },
        });
        const { reference, authorization_url } = response.data.data;
        // Create payment record
        yield paymentModel_1.default.create({
            order: orderId,
            amount,
            paymentMethod: 'card',
            paymentReference: reference,
            paymentProvider: 'paystack',
            paymentProviderReference: reference,
            status: 'pending',
        });
        return { authorization_url, reference };
    }
    catch (error) {
        throw new appError_1.AppError('Failed to initialize payment', 500);
    }
});
exports.initializePayment = initializePayment;
const verifyPayment = (reference) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const response = yield axios_1.default.get(`https://api.paystack.co/transaction/verify/${reference}`, {
            headers: {
                Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
            },
        });
        const { status, data } = response.data;
        if (status === 'success' && data.status === 'success') {
            const payment = yield paymentModel_1.default.findOne({ paymentReference: reference });
            if (!payment) {
                throw new appError_1.AppError('Payment record not found', 404);
            }
            payment.status = 'completed';
            yield payment.save();
            // Create payment success notification
            try {
                // Get the order to find the user
                const order = yield orderModel_1.default.findById(payment.order);
                if (order && order.user) {
                    yield notificationService_1.NotificationService.createPaymentNotification(order.user, payment._id, payment.order, 'completed', payment.amount);
                }
            }
            catch (error) {
                console.error('Failed to create payment notification:', error);
            }
            // Send confirmation email
            yield (0, emailService_1.sendEmail)({
                to: data.customer.email,
                subject: 'Payment Successful',
                text: `Your payment of ${data.amount / 100} NGN has been confirmed.`,
            });
            return { success: true, payment };
        }
        return { success: false, message: 'Payment verification failed' };
    }
    catch (error) {
        throw new appError_1.AppError('Failed to verify payment', 500);
    }
});
exports.verifyPayment = verifyPayment;
const handleWebhook = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const payload = req.body;
        const signature = req.headers['x-paystack-signature'];
        // Verify webhook signature
        const hash = crypto_1.default
            .createHmac('sha512', PAYSTACK_SECRET_KEY)
            .update(JSON.stringify(payload))
            .digest('hex');
        if (hash !== signature) {
            res.status(400).json({ message: 'Invalid webhook signature' });
            return;
        }
        const { event, data } = payload;
        switch (event) {
            case 'charge.success':
                yield handleSuccessfulCharge(data);
                break;
            case 'charge.failed':
                yield handleFailedCharge(data);
                break;
            case 'transfer.success':
                yield handleSuccessfulTransfer(data);
                break;
            case 'transfer.failed':
                yield handleFailedTransfer(data);
                break;
            default:
                console.log(`Unhandled event: ${event}`);
        }
        res.status(200).json({ received: true });
        return;
    }
    catch (error) {
        next(error);
    }
});
exports.handleWebhook = handleWebhook;
const handleSuccessfulCharge = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield paymentModel_1.default.findOne({
        paymentProviderReference: data.reference,
    });
    if (payment) {
        payment.status = 'completed';
        yield payment.save();
        // Create payment success notification
        try {
            // Get the order to find the user
            const order = yield orderModel_1.default.findById(payment.order);
            if (order && order.user) {
                yield notificationService_1.NotificationService.createPaymentNotification(order.user, payment._id, payment.order, 'completed', payment.amount);
            }
        }
        catch (error) {
            console.error('Failed to create payment notification:', error);
        }
    }
});
const handleFailedCharge = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield paymentModel_1.default.findOne({
        paymentProviderReference: data.reference,
    });
    if (payment) {
        payment.status = 'failed';
        yield payment.save();
        // Create payment failure notification
        try {
            // Get the order to find the user
            const order = yield orderModel_1.default.findById(payment.order);
            if (order && order.user) {
                yield notificationService_1.NotificationService.createPaymentNotification(order.user, payment._id, payment.order, 'failed', payment.amount);
            }
        }
        catch (error) {
            console.error('Failed to create payment failure notification:', error);
        }
    }
});
const handleSuccessfulTransfer = (data) => __awaiter(void 0, void 0, void 0, function* () {
    // Handle successful transfer to merchant
    console.log('Transfer successful:', data);
});
const handleFailedTransfer = (data) => __awaiter(void 0, void 0, void 0, function* () {
    // Handle failed transfer to merchant
    console.log('Transfer failed:', data);
});
