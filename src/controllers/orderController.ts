import { AuthenticatedRequest } from '../types/types';
import { Response } from 'express';
import mongoose from 'mongoose';
import Order from '../models/orderModel';
import { IOrder } from '../interfaces/order.interface';
import catchAsync from '../utils/catchAsync';
import { AppError } from '../errors/appError';
import { initializePaystackPayment } from '../services/paystackService';
import { 
  sendOrderConfirmation, 
  sendNewOrderNotification, 
  sendOrderProcessing, 
  sendOrderShipped, 
  sendOrderDelivered, 
  sendOrderCancelled, 
  sendOrderPending,
  sendOrderReadyForPickup,
  sendOrderReadyForDelivery,
  sendOrderPickedUp
} from '../services/emailService';
import { verifyTokenAndGetUser } from '../utils/verifyTokenAndGetUser';
import { NotificationService } from '../services/notificationService';
import crypto from 'crypto';
import Payment from '../models/paymentModel';
import User from '../models/userModel';

// Create a new order (supports both authenticated and unauthenticated users)
export const createOrder = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const { items, deliveryAddress, paymentMethod, orderType, deliveryFee, customerInfo } = req.body;

  // Calculate total amount including delivery fee
  const itemsTotal = items.reduce(
    (sum: number, item: any) => sum + item.price * item.quantity,
    0 
  );
  const totalAmount = itemsTotal + (deliveryFee || 0);
  
  // Check if user is authenticated
  const token = req.cookies.jwt;
  let user = null;
  let customerData = null;

  if (token) {
    // Authenticated user
    user = await verifyTokenAndGetUser(token, next);
    if (!user) {
      return next(new AppError("Invalid authentication token. Please try again", 401));
    }
    
    // Use user data or provided customer info
    customerData = {
      fullName: customerInfo?.fullName || user.fullName,
      email: customerInfo?.email || user.email,
      phoneNumber: customerInfo?.phoneNumber || user.phoneNumber || deliveryAddress.phoneNumber,
    };
  } else {
    // Unauthenticated user - customer info is required
    if (!customerInfo) {
      return next(new AppError("Customer information is required for unauthenticated users", 400));
    }
    
    customerData = {
      fullName: customerInfo.fullName,
      email: customerInfo.email,
      phoneNumber: customerInfo.phoneNumber,
    };
  }

  // Generate a temporary order ID for metadata
  const tempOrderId = new mongoose.Types.ObjectId();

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
        value: items.map((item: any) => {
          return `${item.quantity}x ${item.name} (₦${item.price})`;
        }).join(', ')
      },
      { display_name: 'Time Ordered', variable_name: 'timeOrdered', value: new Date().toISOString() },
    ],
  };

  // Initialize payment with Paystack first
  const paystackSecret = process.env.PAYSTACK_SECRET_KEY!;
  const callback_url = process.env.ORIGIN_URL!;
  
  let paystackResponse;
  try {
    paystackResponse = await initializePaystackPayment(
      customerData.email,
      totalAmount,
      metadata,
      paystackSecret, 
      callback_url
    );
  } catch (error) {
    console.error('Paystack payment initialization failed:', error);
    return next(new AppError("Failed to initialize payment. Please try again.", 400));
  }

  // Only create the order if payment initialization was successful
  const orderData: any = {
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

  const order = await Order.create(orderData);

  if (!order) {
    return next(new AppError("Failed to create order. Please try again.", 400));
  }

  // Create payment record
  const payment = await Payment.create({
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
  } catch (error) {
    console.error('Failed to update payment metadata:', error);
  }

  // Populate items with menu item details
  const populatedOrder = await Order.findById(order._id).populate('items.menuItem');

  // Create notification for order creation (only for authenticated users)
  if (user) {
  try {
    await NotificationService.createOrderNotification(
        user._id,
      order,
      'order_created'
    );
  } catch (error) {
    console.error('Failed to create order notification:', error);
    }
  }

  // Send order confirmation email
  try {
    if (user) {
      await sendOrderConfirmation(populatedOrder!, user);
    } else {
      // For unauthenticated users, send email to customer info
      await sendOrderConfirmation(populatedOrder!, customerData);
    }
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
    // Don't return error, just log it to prevent breaking the order flow
  } 
 
  // Notify admin about new order
  try {
    await sendNewOrderNotification(populatedOrder!, process.env.ADMIN_EMAIL || 'admin@example.com');
  } catch (error) {
    console.error('Failed to send admin notification:', error);
  }

  // After order is created and populatedOrder is available, send pending email
  try {
    await sendOrderPending(populatedOrder!, user!);
  } catch (error) {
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
});

// Get all orders for the logged-in user
export const getMyOrders = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }
  const orders = await Order.find({ user: user!._id })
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
});
  
// Get a single order
export const getOrder = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {

  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }
  const order = await Order.findOne({
    _id: req.params.id,
    user: user!._id,
  }).populate('items.product');

  if (!order) {
    throw new AppError('No order found with that ID', 404);
  }
 
  res.status(200).json({
    status: 'success',
    data: {
      order,
    },
  });
});

// Update order status (admin only)
export const updateOrderStatus = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { status } = req.body;

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    {
      new: true,
      runValidators: true,
    }
  ).populate('user').populate('items.product'); 

  if (!order) {
    throw new AppError('No order found with that ID', 404);
  }

  // Ensure user is populated
  // let user = order.user;
  // if (!user || !user.email) {
  //   user = await User.findById(order.user);
  // }
  let user = order.user as any;
if (!user || typeof user !== 'object' || !('email' in user)) {
  user = await User.findById(order.user);
}

  // Send appropriate email based on status change
  try {
    switch (status) {
      case 'confirmed':
        await sendOrderConfirmation(order, user);
        break;
      case 'preparing':
        await sendOrderProcessing(order, user);
        break;
      case 'ready':
        if (order.orderType === 'pickup') {
          await sendOrderReadyForPickup(order, user);
        } else {
          await sendOrderReadyForDelivery(order, user);
        }
        break;
      case 'delivered':
        await sendOrderDelivered(order, user);
        break;
      case 'picked_up':
        await sendOrderPickedUp(order, user);
        break;
      case 'cancelled':
        await sendOrderCancelled(order, user);
        break;
    }
  } catch (error) {
    console.error('Failed to send status update email:', error);
  }

  // Create order status update notification (only for authenticated users)
  if (order.user) {
    try {
      await NotificationService.createOrderNotification(
        order.user._id,
        order,
        'order_status_updated'
      );
    } catch (error) {
      console.error('Failed to create order status notification:', error);
    }
  }

  res.status(200).json({
    status: 'success',
    data: {
      order,
    },
  });
});

// Cancel an order
export const cancelOrder = catchAsync(async (req: AuthenticatedRequest, res: Response, next) => {

  const token = req.cookies.jwt;

  if (!token) {
    return next(
      new AppError("You are not authorised to access this route", 401)
    );
  }

  const user = await verifyTokenAndGetUser(token, next);

  if (!user) {
    return next(new AppError("An error occured. Please try again", 400));
  }
  const order = await Order.findOne({
    _id: req.params.id,
    user: user!._id,
  });

  if (!order) {
    throw new AppError('No order found with that ID', 404);
  }

  if (order.status !== 'pending') {
    throw new AppError('Can only cancel pending orders', 400);
  }

  order.status = 'cancelled';
  await order.save();

  // Send order cancellation email
  try {
    await sendOrderCancelled(order, user!);
  } catch (error) {
    console.error('Failed to send order cancellation email:', error);
  }

  // Create order cancellation notification
  try {
    await NotificationService.createOrderNotification(
      user!._id,
      order,
      'order_cancelled'
    );
  } catch (error) {
    console.error('Failed to create order cancellation notification:', error);
  }

  res.status(200).json({
    status: 'success',
    data: {
      order,
    },
  });
});

// Get all orders (admin only)
export const getAllOrders = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const orders = await Order.find()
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
});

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

export const paystackOrderWebhook = catchAsync(async (req, res, next) => {
  const secret = process.env.PAYSTACK_SECRET_KEY;

  if (!secret) {
    throw new Error('PAYSTACK_SECRET_KEY is not defined in environment variables.');
  }

  const hash = crypto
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
    const theOrder = await Order.findOne({ paymentReference: reference });
    if (!theOrder) return res.status(404).send('Order not found');

    // Find the order
    // const order = await Order.findById(payment.order);
    // if (!order) return res.status(404).send('Order not found');
 
    if (/*theOrder.status === 'completed' && order.paymentStatus === 'completed' && order.status === 'confirmed'*/ theOrder.status === 'confirmed') {
      return res.status(200).send('Order already confirmed');
    }

    // Update payment and order status
    // payment.status = 'completed';
    // await payment.save();
 
    theOrder.paymentStatus = 'completed';
    theOrder.status = 'confirmed';
    await theOrder.save();

    // Fetch user details for email
    const user = await User.findById(theOrder.user);
    if (user) {
      await sendOrderConfirmation(theOrder, user);
    }

    return res.status(200).send('Order confirmed successfully');
  }

  res.status(200).send('Unhandled event type');
}); 