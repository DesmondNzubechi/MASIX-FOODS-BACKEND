import express from 'express';
import { protectedRoute, restrictedRoute } from '../controllers/authController';
import {
  validateRequestBody,
  createReviewValidationRules,
} from '../middleware/validationMiddleware';
import {
  createReview,
  getProductReviews, 
  updateReviewStatus,
  deleteReview,
  getPendingReviews,
} from '../controllers/reviewController';

const router = express.Router();

// Protect all routes
router.use(protectedRoute);
 
/**
 * @swagger  
 * /api/v1/reviews/product/{productId}:  
 *   get:
 *     summary: Get all reviews for a product
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: List of reviews for the product
 *       401:
 *         description: Unauthorized
 */
router.get('/product/:productId', getProductReviews);

/**
 * @swagger
 * /api/v1/reviews:
 *   post:
 *     summary: Create a review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - rating
 *               - comment
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Product ID
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Rating (1-5)
 *               comment:
 *                 type: string
 *                 description: Review comment
 *     responses:
 *       201:
 *         description: Review created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', validateRequestBody(createReviewValidationRules), createReview);
 
/**
 * @swagger
 * /api/v1/reviews/{id}:
 *   delete:
 *     summary: Delete a review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Review not found
 */
router.delete('/:id', deleteReview);

// Admin only routes
router.use(restrictedRoute(['admin']));

/**
 * @swagger
 * /api/v1/reviews/pending:
 *   get:
 *     summary: Get all pending reviews (admin only)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending reviews
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/pending', getPendingReviews);

/**
 * @swagger
 * /api/v1/reviews/{id}/status:
 *   patch:
 *     summary: Update review status (admin only)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, approved, rejected]
 *                 description: New status for the review
 *     responses:
 *       200:
 *         description: Review status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Review not found
 */
router.patch('/:id/status', updateReviewStatus);

export default router; 