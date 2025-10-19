import express from 'express';
import { protectedRoute, restrictedRoute } from '../controllers/authController';
import {
  validateRequestBody,
  verifyPaymentValidationRules,
} from '../middleware/validationMiddleware';
//import { verifyOrderPayment } from '../controllers/orderController';
import { paystackWebhook } from '../controllers/paymentController';
  
const router = express.Router();
 
// Verify payment
//router.get('/verify/:reference', protect, verifyOrderPayment);

// Webhook endpoint for payment notifications
router.post('/webhook', express.raw({ type: 'application/json' }), paystackWebhook);

export default router; 