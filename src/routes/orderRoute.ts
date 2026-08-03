import express from 'express';
import {
  validateRequestBody,
  updateOrderStatusValidationRules,
  createOrderValidationRules,
} from '../middleware/validationMiddleware';
import {
  createOrder,
  getMyOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  getAllOrders,
  paystackOrderWebhook,
} from '../controllers/orderController';
import { protectedRoute, restrictedRoute } from '../controllers/authController';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       required:
 *         - items
 *         - deliveryAddress
 *         - paymentMethod
 *       properties:
 *         items:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               menuItem:
 *                 type: string
 *               quantity:
 *                 type: number
 *               price:
 *                 type: number
 *         customerInfo:
 *           type: object
 *           description: Customer information (required for unauthenticated users, optional for authenticated users)
 *           properties:
 *             fullName:
 *               type: string
 *             email:
 *               type: string
 *             phoneNumber:
 *               type: string
 *         deliveryAddress:
 *           type: object
 *           properties:
 *             street:
 *               type: string
 *             city:
 *               type: string
 *             state:
 *               type: string
 *             country:
 *               type: string
 *             zipCode:
 *               type: string
 *             phoneNumber:
 *               type: string
 *             deliveryInstructions:
 *               type: string
 *         orderType:
 *           type: string
 *           enum: [delivery, pickup]
 *         deliveryFee:
 *           type: number
 *         paymentMethod:
 *           type: string
 *           enum: [paystack, cash_on_delivery]
 */



/**
 * @swagger
 * /api/v1/orders:
 *   post:
 *     summary: Create a new order (supports both authenticated and unauthenticated users)
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Order'
 *     responses:
 *       201:
 *         description: Order created successfully
 */ 
router.post('/', validateRequestBody(createOrderValidationRules), createOrder);

// Test route to verify routing works
router.get('/test', (req, res) => {
  res.json({ status: 'success', message: 'Order routes are working!' });
});

// Protect all routes after this middleware
router.use(protectedRoute);
  
/**
 * @swagger
 * /api/v1/orders/my-orders:
 *   get:
 *     summary: Get all orders for the logged-in user
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: List of user's orders
 */
router.get('/my-orders', getMyOrders);

/**
 * @swagger
 * /api/v1/orders/{id}:
 *   get:
 *     summary: Get a single order
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 */
router.get('/:id', getOrder);

/**
 * @swagger
 * /api/v1/orders/{id}/cancel:
 *   patch:
 *     summary: Cancel an order
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 */
router.patch('/:id/cancel', cancelOrder);

// Add Paystack webhook endpoint for orders
router.post('/webhook/paystack', express.raw({ type: 'application/json' }), paystackOrderWebhook);
 
// Admin only routes
router.use(restrictedRoute(['admin', 'super-admin']));

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     summary: Get all orders (admin only)
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: List of all orders
 */
router.get('/', getAllOrders);

/**
 * @swagger
 * /api/v1/orders/{id}/status:
 *   patch:
 *     summary: Update order status (admin only)
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending_payment, confirmed, preparing, ready, delivered, picked_up, cancelled]
 *     responses:
 *       200:
 *         description: Order status updated successfully
 */
router.patch('/:id/status', validateRequestBody(updateOrderStatusValidationRules), updateOrderStatus);

export default router;  