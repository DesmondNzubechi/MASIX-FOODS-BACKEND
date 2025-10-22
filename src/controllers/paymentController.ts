import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import Order from '../models/orderModel';
import Payment from '../models/paymentModel';
import { AppResponse } from '../utils/appResponse';
import catchAsync from '../utils/catchAsync';
import { NotificationService } from '../services/notificationService';

export const paystackWebhook = catchAsync(async (req: Request, res: Response) => {
  const secret = process.env.PAYSTACK_SECRET_KEY!;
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
    
    // Find the payment record first
    const payment = await Payment.findOne({ paymentReference: reference });
    if (!payment) return res.status(404).send('Payment not found');
    
    // Find the associated order
    const order = await Order.findById(payment.order);
    if (!order) return res.status(404).send('Order not found');
    
    // Check if already processed
    if (payment.status === 'completed' && order.paymentStatus === 'completed') {
      return res.status(200).send('Already confirmed');
    }
    
    // Update payment status
    payment.status = 'completed';
    payment.paymentProviderReference = event.data.reference;
    await payment.save();
    
    // Update order status
    order.paymentStatus = 'completed';
    order.status = 'confirmed';
    await order.save();

    // Create payment success notification (only for authenticated users)
    if (order.user) {
      try {
        await NotificationService.createPaymentNotification(
          order.user,
          payment._id,
          order._id,
          'completed',
          order.totalAmount
        );
      } catch (error) {
        console.error('Failed to create payment notification:', error);
      }
    }

    return res.status(200).send('Payment confirmed and order updated');
  }

  if (event.event === 'charge.failed') {
    const reference = event.data.reference;
    
    // Find the payment record
    const payment = await Payment.findOne({ paymentReference: reference });
    if (!payment) return res.status(404).send('Payment not found');
    
    // Find the associated order
    const order = await Order.findById(payment.order);
    if (!order) return res.status(404).send('Order not found');
    
    // Update payment status
    payment.status = 'failed';
    await payment.save();
    
    // Update order status
    order.paymentStatus = 'failed';
    order.status = 'cancelled';
    await order.save();

    // Create payment failure notification (only for authenticated users)
    if (order.user) {
      try {
        await NotificationService.createPaymentNotification(
          order.user,
          payment._id,
          order._id,
          'failed',
          order.totalAmount
        );
      } catch (error) {
        console.error('Failed to create payment notification:', error);
      }
    }

    return res.status(200).send('Payment failed and order cancelled');
  }

  res.status(200).send('Unhandled event type');
});

// Verify payment status
export const verifyPayment = catchAsync(async (req: Request, res: Response) => {
  const { reference } = req.params;

  const payment = await Payment.findOne({ paymentReference: reference })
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
}); 