import express from 'express';
import { protectedRoute } from '../controllers/authController';
import {
  getPopularMenuItems,
  getSimilarMenuItems,
  getPersonalizedRecommendations,
  getTrendingMenuItems,
} from '../controllers/recommendationController';

const router = express.Router();

/**
 * @swagger
 * /api/v1/recommendations/popular:
 *   get:
 *     summary: Get popular products
 *     tags: [Recommendations]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of menu items to return
 *     responses:
 *       200:
 *         description: Popular products retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MenuItem'
 */

/**
 * @swagger
 * /api/v1/recommendations/trending:
 *   get:
 *     summary: Get trending products
 *     tags: [Recommendations]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of menu items to return
 *     responses:
 *       200:
 *         description: Trending products retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MenuItem'
 */

/**
 * @swagger
 * /api/v1/recommendations/similar/{productId}:
 *   get:
 *     summary: Get similar products
 *     tags: [Recommendations]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID to find similar menu items for
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of menu items to return
 *     responses:
 *       200:
 *         description: Similar products retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MenuItem'
 */

/**
 * @swagger
 * /api/v1/recommendations/personalized:
 *   get:
 *     summary: Get personalized product recommendations
 *     tags: [Recommendations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of menu items to return
 *     responses:
 *       200:
 *         description: Personalized recommendations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MenuItem'
 */

// Public routes
router.get('/popular', getPopularMenuItems);
router.get('/trending', getTrendingMenuItems);
router.get('/similar/:menuItemId', getSimilarMenuItems);

// Protected routes
router.use(protectedRoute);
router.get('/personalized', getPersonalizedRecommendations);

export default router; 