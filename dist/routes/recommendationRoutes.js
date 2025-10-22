"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const recommendationController_1 = require("../controllers/recommendationController");
const router = express_1.default.Router();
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
router.get('/popular', recommendationController_1.getPopularMenuItems);
router.get('/trending', recommendationController_1.getTrendingMenuItems);
router.get('/similar/:menuItemId', recommendationController_1.getSimilarMenuItems);
// Protected routes
router.use(authController_1.protectedRoute);
router.get('/personalized', recommendationController_1.getPersonalizedRecommendations);
exports.default = router;
