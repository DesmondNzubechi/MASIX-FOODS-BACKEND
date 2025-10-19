import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import Order from '../models/orderModel';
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
    const order = await Order.findOne({ paymentReference: reference });
    if (!order) return res.status(404).send('Order not found');
    if (order.paymentStatus === 'completed')
      return res.status(200).send('Already confirmed');
    order.paymentStatus = 'completed';
    await order.save();

    // Create payment success notification
    try {
      await NotificationService.createPaymentNotification(
        order.user,
        event.data.reference, // Using reference as payment ID for now
        order._id,
        'completed',
        order.totalAmount
      );
    } catch (error) {
      console.error('Failed to create payment notification:', error);
    }

    // Optionally, send confirmation email, etc.
    return res.status(200).send('Payment confirmed and order updated');
  }

  res.status(200).send('Unhandled event type');
}); 