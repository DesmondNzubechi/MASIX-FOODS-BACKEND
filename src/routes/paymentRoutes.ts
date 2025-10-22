import express from 'express';
import { protectedRoute, restrictedRoute } from '../controllers/authController';
import {
  validateRequestBody,
  verifyPaymentValidationRules,
} from '../middleware/validationMiddleware';
import { paystackWebhook, verifyPayment } from '../controllers/paymentController';
  
const router = express.Router();
 
// Verify payment status
router.get('/verify/:reference', protectedRoute, verifyPayment);

// Webhook endpoint for payment notifications (no auth required)
router.post('/webhook', express.raw({ type: 'application/json' }), paystackWebhook);

export default router; 