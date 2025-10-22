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
exports.paystackOrderWebhook = exports.getAllOrders = exports.cancelOrder = exports.updateOrderStatus = exports.getOrder = exports.getMyOrders = exports.createOrder = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const orderModel_1 = __importDefault(require("../models/orderModel"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = require("../errors/appError");
const paystackService_1 = require("../services/paystackService");
const emailService_1 = require("../services/emailService");
const verifyTokenAndGetUser_1 = require("../utils/verifyTokenAndGetUser");
const notificationService_1 = require("../services/notificationService");
const crypto_1 = __importDefault(require("crypto"));
const paymentModel_1 = __importDefault(require("../models/paymentModel"));
const userModel_1 = __importDefault(require("../models/userModel"));
// Create a new order (supports both authenticated and unauthenticated users)
exports.createOrder = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { items, deliveryAddress, paymentMethod, orderType, deliveryFee, customerInfo } = req.body;
    // Calculate total amount including delivery fee
    const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalAmount = itemsTotal + (deliveryFee || 0);
    // Check if user is authenticated
    const token = req.cookies.jwt;
    let user = null;
    let customerData = null;
    if (token) {
        // Authenticated user
        user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
        if (!user) {
            return next(new appError_1.AppError("Invalid authentication token. Please try again", 401));
        }
        // Use user data or provided customer info
        customerData = {
            fullName: (customerInfo === null || customerInfo === void 0 ? void 0 : customerInfo.fullName) || user.fullName,
            email: (customerInfo === null || customerInfo === void 0 ? void 0 : customerInfo.email) || user.email,
            phoneNumber: (customerInfo === null || customerInfo === void 0 ? void 0 : customerInfo.phoneNumber) || user.phoneNumber || deliveryAddress.phoneNumber,
        };
    }
    else {
        // Unauthenticated user - customer info is required
        if (!customerInfo) {
            return next(new appError_1.AppError("Customer information is required for unauthenticated users", 400));
        }
        customerData = {
            fullName: customerInfo.fullName,
            email: customerInfo.email,
            phoneNumber: customerInfo.phoneNumber,
        };
    }
    // Generate a temporary order ID for metadata
    const tempOrderId = new mongoose_1.default.Types.ObjectId();
    // Prepare metadata for Paystack payment initialization
    const metadata = {
        custom_fields: [
            { display_name: 'Full Name', variable_name: 'fullname', value: customerData.fullName },
            { display_name: 'Email', variable_name: 'email', value: customerData.email },
            { display_name: 'Phone Number', variable_name: 'phoneNumber', value: customerData.phoneNumber },
            { display_name: 'Order ID', variable_name: 'orderId', value: tempOrderId.toString() },
            { display_name: 'Delivery Street', variable_name: 'deliveryStreet', value: deliveryAddress.street },
            { display_name: 'Delivery City', variable_name: 'deliveryCity', value: deliveryAddress.city },
            { display_name: 'Delivery State', variable_name: 'deliveryState', value: deliveryAddress.state },
            { display_name: 'Delivery Country', variable_name: 'deliveryCountry', value: deliveryAddress.country },
            { display_name: 'Delivery Zip', variable_name: 'deliveryZip', value: deliveryAddress.zipCode },
            { display_name: 'Delivery Phone', variable_name: 'deliveryPhone', value: deliveryAddress.phoneNumber },
            { display_name: 'Payment Method', variable_name: 'paymentMethod', value: paymentMethod },
            { display_name: 'Order Type', variable_name: 'orderType', value: orderType },
            { display_name: 'Total Amount', variable_name: 'totalAmount', value: totalAmount },
            {
                display_name: 'Items',
                variable_name: 'items',
                value: items.map((item) => {
                    return `${item.quantity}x ${item.name} (₦${item.price})`;
                }).join(', ')
            },
            { display_name: 'Time Ordered', variable_name: 'timeOrdered', value: new Date().toISOString() },
        ],
    };
    // Initialize payment with Paystack first
    const paystackSecret = process.env.PAYSTACK_SECRET_KEY;
    const callback_url = process.env.ORIGIN_URL;
    let paystackResponse;
    try {
        paystackResponse = yield (0, paystackService_1.initializePaystackPayment)(customerData.email, totalAmount, metadata, paystackSecret, callback_url);
    }
    catch (error) {
        console.error('Paystack payment initialization failed:', error);
        return next(new appError_1.AppError("Failed to initialize payment. Please try again.", 400));
    }
    // Only create the order if payment initialization was successful
    const orderData = {
        items,
        totalAmount: totalAmount,
        deliveryAddress,
        orderType,
        paymentMethod,
        deliveryFee: deliveryFee || 0,
        status: 'pending',
        paymentReference: paystackResponse.reference,
    };
    // Add user ID if authenticated
    if (user) {
        orderData.user = user._id;
    }
    // Add customer info for unauthenticated users or when provided
    if (!user || customerInfo) {
        orderData.customerInfo = customerData;
    }
    const order = yield orderModel_1.default.create(orderData);
    if (!order) {
        return next(new appError_1.AppError("Failed to create order. Please try again.", 400));
    }
    // Create payment record
    const payment = yield paymentModel_1.default.create({
        order: order._id,
        amount: totalAmount,
        currency: 'NGN',
        paymentMethod,
        status: 'pending',
        paymentReference: paystackResponse.reference,
        paymentProvider: 'paystack',
        paymentProviderReference: paystackResponse.reference,
        metadata: {
            orderType,
            deliveryFee: deliveryFee || 0,
            itemsCount: items.length,
        },
    });
    // Update the payment metadata with the actual order ID
    try {
        // Note: Paystack doesn't allow updating metadata after initialization
        // The tempOrderId in metadata will be replaced with actual order ID in the database
        console.log(`Order created with ID: ${order._id}, Payment Reference: ${paystackResponse.reference}`);
    }
    catch (error) {
        console.error('Failed to update payment metadata:', error);
    }
    // Populate items with menu item details
    const populatedOrder = yield orderModel_1.default.findById(order._id).populate('items.menuItem');
    // Create notification for order creation (only for authenticated users)
    if (user) {
        try {
            yield notificationService_1.NotificationService.createOrderNotification(user._id, order, 'order_created');
        }
        catch (error) {
            console.error('Failed to create order notification:', error);
        }
    }
    // Send order confirmation email
    try {
        if (user) {
            yield (0, emailService_1.sendOrderConfirmation)(populatedOrder, user);
        }
        else {
            // For unauthenticated users, send email to customer info
            yield (0, emailService_1.sendOrderConfirmation)(populatedOrder, customerData);
        }
    }
    catch (error) {
        console.error('Failed to send order confirmation email:', error);
        // Don't return error, just log it to prevent breaking the order flow
    }
    // Notify admin about new order
    try {
        yield (0, emailService_1.sendNewOrderNotification)(populatedOrder, process.env.ADMIN_EMAIL || 'admin@example.com');
    }
    catch (error) {
        console.error('Failed to send admin notification:', error);
    }
    // After order is created and populatedOrder is available, send pending email
    try {
        yield (0, emailService_1.sendOrderPending)(populatedOrder, user);
    }
    catch (error) {
        console.error('Failed to send order pending email:', error);
    }
    res.status(201).json({
        status: 'success',
        data: {
            order,
            payment: {
                authorizationUrl: paystackResponse.authorization_url,
                reference: paystackResponse.reference,
            },
        },
    });
}));
// Get all orders for the logged-in user
exports.getMyOrders = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const orders = yield orderModel_1.default.find({ user: user._id })
        .populate('items.menuItem')
        .populate("user")
        .sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: orders.length,
        data: {
            orders,
        },
    });
}));
// Get a single order
exports.getOrder = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const order = yield orderModel_1.default.findOne({
        _id: req.params.id,
        user: user._id,
    }).populate('items.product');
    if (!order) {
        throw new appError_1.AppError('No order found with that ID', 404);
    }
    res.status(200).json({
        status: 'success',
        data: {
            order,
        },
    });
}));
// Update order status (admin only)
exports.updateOrderStatus = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { status } = req.body;
    const order = yield orderModel_1.default.findByIdAndUpdate(req.params.id, { status }, {
        new: true,
        runValidators: true,
    }).populate('user').populate('items.product');
    if (!order) {
        throw new appError_1.AppError('No order found with that ID', 404);
    }
    // Ensure user is populated
    // let user = order.user;
    // if (!user || !user.email) {
    //   user = await User.findById(order.user);
    // }
    let user = order.user;
    if (!user || typeof user !== 'object' || !('email' in user)) {
        user = yield userModel_1.default.findById(order.user);
    }
    // Send appropriate email based on status change
    try {
        switch (status) {
            case 'confirmed':
                yield (0, emailService_1.sendOrderConfirmation)(order, user);
                break;
            case 'preparing':
                yield (0, emailService_1.sendOrderProcessing)(order, user);
                break;
            case 'ready':
                if (order.orderType === 'pickup') {
                    yield (0, emailService_1.sendOrderReadyForPickup)(order, user);
                }
                else {
                    yield (0, emailService_1.sendOrderReadyForDelivery)(order, user);
                }
                break;
            case 'delivered':
                yield (0, emailService_1.sendOrderDelivered)(order, user);
                break;
            case 'picked_up':
                yield (0, emailService_1.sendOrderPickedUp)(order, user);
                break;
            case 'cancelled':
                yield (0, emailService_1.sendOrderCancelled)(order, user);
                break;
        }
    }
    catch (error) {
        console.error('Failed to send status update email:', error);
    }
    // Create order status update notification (only for authenticated users)
    if (order.user) {
        try {
            yield notificationService_1.NotificationService.createOrderNotification(order.user._id, order, 'order_status_updated');
        }
        catch (error) {
            console.error('Failed to create order status notification:', error);
        }
    }
    res.status(200).json({
        status: 'success',
        data: {
            order,
        },
    });
}));
// Cancel an order
exports.cancelOrder = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const token = req.cookies.jwt;
    if (!token) {
        return next(new appError_1.AppError("You are not authorised to access this route", 401));
    }
    const user = yield (0, verifyTokenAndGetUser_1.verifyTokenAndGetUser)(token, next);
    if (!user) {
        return next(new appError_1.AppError("An error occured. Please try again", 400));
    }
    const order = yield orderModel_1.default.findOne({
        _id: req.params.id,
        user: user._id,
    });
    if (!order) {
        throw new appError_1.AppError('No order found with that ID', 404);
    }
    if (order.status !== 'pending') {
        throw new appError_1.AppError('Can only cancel pending orders', 400);
    }
    order.status = 'cancelled';
    yield order.save();
    // Send order cancellation email
    try {
        yield (0, emailService_1.sendOrderCancelled)(order, user);
    }
    catch (error) {
        console.error('Failed to send order cancellation email:', error);
    }
    // Create order cancellation notification
    try {
        yield notificationService_1.NotificationService.createOrderNotification(user._id, order, 'order_cancelled');
    }
    catch (error) {
        console.error('Failed to create order cancellation notification:', error);
    }
    res.status(200).json({
        status: 'success',
        data: {
            order,
        },
    });
}));
// Get all orders (admin only)
exports.getAllOrders = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const orders = yield orderModel_1.default.find()
        .populate('user')
        .populate('items.menuItem')
        .sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: orders.length,
        data: {
            orders,
        },
    });
}));
// Verify payment
// export const verifyOrderPayment = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
//   const { reference } = req.params;
//   //const result = await verifyPayment(reference);
//   if (result.success && result.payment && typeof result.payment.order === 'string') {
//     const order = await Order.findOne({ _id: result.payment.order });
//     if (order) {
//       order.paymentStatus = 'completed';
//       await order.save();
//     }
//   }
//   res.status(200).json({
//     status: 'success',
//     data: result,
//   });
// });  
exports.paystackOrderWebhook = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
        throw new Error('PAYSTACK_SECRET_KEY is not defined in environment variables.');
    }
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
        // Find the payment record
        const theOrder = yield orderModel_1.default.findOne({ paymentReference: reference });
        if (!theOrder)
            return res.status(404).send('Order not found');
        // Find the order
        // const order = await Order.findById(payment.order);
        // if (!order) return res.status(404).send('Order not found');
        if ( /*theOrder.status === 'completed' && order.paymentStatus === 'completed' && order.status === 'confirmed'*/theOrder.status === 'confirmed') {
            return res.status(200).send('Order already confirmed');
        }
        // Update payment and order status
        // payment.status = 'completed';
        // await payment.save();
        theOrder.paymentStatus = 'completed';
        theOrder.status = 'confirmed';
        yield theOrder.save();
        // Fetch user details for email
        const user = yield userModel_1.default.findById(theOrder.user);
        if (user) {
            yield (0, emailService_1.sendOrderConfirmation)(theOrder, user);
        }
        return res.status(200).send('Order confirmed successfully');
    }
    res.status(200).send('Unhandled event type');
}));
