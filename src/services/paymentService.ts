import axios from 'axios';
import crypto from 'crypto';
import Payment from '../models/paymentModel';
import Order from '../models/orderModel';
import { AppError } from '../errors/appError';
import { sendEmail } from './emailService';
import { Request, Response, NextFunction } from 'express';
import { NotificationService } from './notificationService';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_PUBLIC_KEY = process.env.PAYSTACK_PUBLIC_KEY;

if (!PAYSTACK_SECRET_KEY || !PAYSTACK_PUBLIC_KEY) {
  throw new Error('Paystack keys are not configured');
}

export const initializePayment = async (orderId: string, amount: number, email: string) => {
  try {
    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        amount: amount * 100, // Convert to kobo
        email,
        callback_url: `${process.env.FRONTEND_URL}/payment/verify/${orderId}`,
        currency: 'NGN',
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const { reference, authorization_url } = response.data.data;

    // Create payment record
    await Payment.create({
      order: orderId,
      amount,
      paymentMethod: 'card',
      paymentReference: reference,
      paymentProvider: 'paystack',
      paymentProviderReference: reference,
      status: 'pending',
    });

    return { authorization_url, reference };
  } catch (error) {
    throw new AppError('Failed to initialize payment', 500);
  }
};

export const verifyPayment = async (reference: string) => {
  try {
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const { status, data } = response.data;

    if (status === 'success' && data.status === 'success') {
      const payment = await Payment.findOne({ paymentReference: reference });
      if (!payment) {
        throw new AppError('Payment record not found', 404);
      }

      payment.status = 'completed';
      await payment.save();

      // Create payment success notification
      try {
        // Get the order to find the user
        const order = await Order.findById(payment.order);
        if (order && order.user) {
          await NotificationService.createPaymentNotification(
            order.user,
            payment._id,
            payment.order,
            'completed',
            payment.amount
          );
        }
      } catch (error) {
        console.error('Failed to create payment notification:', error);
      }

      // Send confirmation email
      await sendEmail({
        to: data.customer.email,
        subject: 'Payment Successful',
        text: `Your payment of ${data.amount / 100} NGN has been confirmed.`,
      });

      return { success: true, payment };
    }

    return { success: false, message: 'Payment verification failed' };
  } catch (error) {
    throw new AppError('Failed to verify payment', 500);
  }
};

export const handleWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body;
    const signature = req.headers['x-paystack-signature'] as string;
    // Verify webhook signature
    const hash = crypto
      .createHmac('sha512', PAYSTACK_SECRET_KEY!)
      .update(JSON.stringify(payload))
      .digest('hex');
    if (hash !== signature) {
      res.status(400).json({ message: 'Invalid webhook signature' });
      return;
    }
    const { event, data } = payload;
    switch (event) {
      case 'charge.success':
        await handleSuccessfulCharge(data);
        break;
      case 'charge.failed':
        await handleFailedCharge(data);
        break;
      case 'transfer.success':
        await handleSuccessfulTransfer(data);
        break;
      case 'transfer.failed':
        await handleFailedTransfer(data);
        break;
      default:
        console.log(`Unhandled event: ${event}`);
    }
    res.status(200).json({ received: true });
    return;
  } catch (error) {
    next(error);
  }
};

const handleSuccessfulCharge = async (data: any) => {
  const payment = await Payment.findOne({
    paymentProviderReference: data.reference,
  });

  if (payment) {
    payment.status = 'completed';
    await payment.save();

    // Create payment success notification
    try {
      // Get the order to find the user
      const order = await Order.findById(payment.order);
      if (order && order.user) {
        await NotificationService.createPaymentNotification(
          order.user,
          payment._id,
          payment.order,
          'completed',
          payment.amount
        );
      }
    } catch (error) {
      console.error('Failed to create payment notification:', error);
    }
  }
};

const handleFailedCharge = async (data: any) => {
  const payment = await Payment.findOne({
    paymentProviderReference: data.reference,
  });

  if (payment) {
    payment.status = 'failed';
    await payment.save();

    // Create payment failure notification
    try {
      // Get the order to find the user
      const order = await Order.findById(payment.order);
      if (order && order.user) {
        await NotificationService.createPaymentNotification(
          order.user,
          payment._id,
          payment.order,
          'failed',
          payment.amount
        );
      }
    } catch (error) {
      console.error('Failed to create payment failure notification:', error);
    }
  }
};

const handleSuccessfulTransfer = async (data: any) => {
  // Handle successful transfer to merchant
  console.log('Transfer successful:', data);
};

const handleFailedTransfer = async (data: any) => {
  // Handle failed transfer to merchant
  console.log('Transfer failed:', data);
}; 