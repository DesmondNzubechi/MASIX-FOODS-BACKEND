"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const validationMiddleware_1 = require("../middleware/validationMiddleware");
const orderController_1 = require("../controllers/orderController");
const authController_1 = require("../controllers/authController");
const router = express_1.default.Router();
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
router.post('/', (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_1.createOrderValidationRules), orderController_1.createOrder);
// Test route to verify routing works
router.get('/test', (req, res) => {
    res.json({ status: 'success', message: 'Order routes are working!' });
});
// Protect all routes after this middleware
router.use(authController_1.protectedRoute);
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
router.get('/my-orders', orderController_1.getMyOrders);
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
router.get('/:id', orderController_1.getOrder);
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
router.patch('/:id/cancel', orderController_1.cancelOrder);
// Add Paystack webhook endpoint for orders
router.post('/webhook/paystack', express_1.default.raw({ type: 'application/json' }), orderController_1.paystackOrderWebhook);
// Admin only routes
router.use((0, authController_1.restrictedRoute)(['admin', 'super-admin']));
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
router.get('/', orderController_1.getAllOrders);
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
router.patch('/:id/status', (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_1.updateOrderStatusValidationRules), orderController_1.updateOrderStatus);
exports.default = router;
