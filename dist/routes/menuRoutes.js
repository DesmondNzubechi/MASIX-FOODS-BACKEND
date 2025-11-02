"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const validationMiddleware_1 = require("../middleware/validationMiddleware");
const menuController_1 = require("../controllers/menuController");
const authController_1 = require("../controllers/authController");
const imageUploadController_1 = require("../controllers/imageUploadController");
const router = express_1.default.Router();
/**
 * @swagger
 * components:
 *   schemas:
 *     MenuItem:
 *       type: object
 *       required:
 *         - name
 *         - description
 *         - price
 *         - category
 *       properties:
 *         name:
 *           type: string
 *           description: Name of the menu item
 *         description:
 *           type: string
 *           description: Detailed description of the menu item
 *         price:
 *           type: number
 *           description: Price of the menu item
 *         category:
 *           type: string
 *           description: Category of the menu item
 *         images:
 *           type: array
 *           items:
 *             type: string
 *           description: Array of menu item image URLs
 *         stock:
 *           type: number
 *           description: Available stock quantity
 *         featured:
 *           type: boolean
 *           description: Whether the menu item is featured
 */
/**
 * @swagger
 * /api/v1/menu:
 *   post:
 *     summary: Create a new menu item with image uploads
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - price
 *               - category
 *               - images
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the product
 *               description:
 *                 type: string
 *                 description: Detailed description of the product
 *               price:
 *                 type: number
 *                 description: Price of the product
 *               category:
 *                 type: string
 *                 description: Category of the product
 *               stock:
 *                 type: number
 *                 description: Available stock quantity
 *               featured:
 *                 type: boolean
 *                 description: Whether the product is featured
 *               discount:
 *                 type: number
 *                 description: Discount percentage
 *               published:
 *                 type: boolean
 *                 description: Whether the menu item is published (visible to users)
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Product images (max 10 files, 5MB each)
 *     responses:
 *       201:
 *         description: Product created successfully with images
 *       400:
 *         description: Bad request - validation error or no images provided
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router
    .route("/")
    .post(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), imageUploadController_1.handleImageUpload, (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_1.menuValidationRules), menuController_1.createMenuItemWithImages);
/**
 * @swagger
 * /api/v1/menu:
 *   get:
 *     summary: Get published menu items with filtering and pagination (Public)
 *     tags: [Menu Items]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for menu item name
 *     responses:
 *       200:
 *         description: List of menu items retrieved successfully
 */
router.route("/").get(menuController_1.getPublishedMenuItems);
/**
 * @swagger
 * /api/v1/menu/top:
 *   get:
 *     summary: Get top rated menu items
 *     tags: [Menu Items]
 *     responses:
 *       200:
 *         description: Top rated menu items retrieved successfully
 */
router.route("/top").get(menuController_1.getTopMenuItems);
/**
 * @swagger
 * /api/v1/menu/featured:
 *   get:
 *     summary: Get featured menu items
 *     tags: [Menu Items]
 *     responses:
 *       200:
 *         description: Featured menu items retrieved successfully
 */
router.route("/featured").get(menuController_1.getFeaturedMenuItems);
/**
 * @swagger
 * /api/v1/menu/published:
 *   get:
 *     summary: Get all published menu items
 *     tags: [Menu Items]
 *     responses:
 *       200:
 *         description: Published menu items retrieved successfully
 */
router.route("/published").get(menuController_1.getPublishedMenuItems);
/**
 * @swagger
 * /api/v1/menu/all:
 *   get:
 *     summary: Get all menu items including unpublished (Admin only)
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for menu item name
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: published
 *         schema:
 *           type: boolean
 *         description: Filter by published status
 *     responses:
 *       200:
 *         description: All menu items retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     menuItems:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MenuItem'
 *                     pagination:
 *                       type: object
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.route("/all").get(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), menuController_1.getAllMenuItems);
/**
 * @swagger
 * /api/v1/menu/{id}:
 *   get:
 *     summary: Get a specific menu item by ID
 *     tags: [Menu Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     responses:
 *       200:
 *         description: Menu item details retrieved successfully
 *       404:
 *         description: Menu item not found
 */
router.route("/:id").get(menuController_1.getMenuItem);
/**
 * @swagger
 * /api/v1/menu/{id}:
 *   patch:
 *     summary: Update a menu item (supports comprehensive image management)
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the menu item
 *               description:
 *                 type: string
 *                 description: Detailed description of the menu item
 *               price:
 *                 type: number
 *                 description: Price of the menu item
 *               category:
 *                 type: string
 *                 description: Category of the menu item
 *               stock:
 *                 type: number
 *                 description: Available stock quantity
 *               featured:
 *                 type: boolean
 *                 description: Whether the menu item is featured
 *               discount:
 *                 type: number
 *                 description: Discount percentage
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: New images to upload (file uploads in multipart/form-data) OR provide image URLs array in JSON body
 *               imagesToRemove:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of image URLs to remove
 *               keepExistingImages:
 *                 type: string
 *                 enum: [true, false, "true", "false"]
 *                 description: Set to "true" to keep existing images when adding new ones. Set to "false" or omit to replace all images
 *     responses:
 *       200:
 *         description: Menu item updated successfully
 *       400:
 *         description: Bad request - validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Menu item not found
 */
router
    .route("/:id")
    .patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), imageUploadController_1.handleImageUpload, menuController_1.updateMenuItem);
/**
 * @swagger
 * /api/v1/menu/{id}:
 *   delete:
 *     summary: Delete a menu item
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     responses:
 *       204:
 *         description: Menu item deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Menu item not found
 */
router
    .route("/:id")
    .delete(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), menuController_1.deleteMenuItem);
/**
 * @swagger
 * /api/v1/menu/{id}/reviews:
 *   post:
 *     summary: Create a menu item review
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *               - comment
 *             properties:
 *               rating:
 *                 type: number
 *                 description: Rating from 1 to 5
 *               comment:
 *                 type: string
 *                 description: Review comment
 *     responses:
 *       201:
 *         description: Review created successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Menu item not found
 */
router.route("/:id/reviews").post(authController_1.protectedRoute, menuController_1.createMenuItemReview);
/**
 * @swagger
 * /api/v1/menu/{id}/images:
 *   delete:
 *     summary: Delete specific images from a menu item
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - imageUrls
 *             properties:
 *               imageUrls:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of image URLs to delete
 *     responses:
 *       200:
 *         description: Menu item images deleted successfully
 *       400:
 *         description: Bad request - no image URLs provided or trying to delete all images
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Menu item not found
 */
router
    .route("/:id/images")
    .delete(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), menuController_1.deleteMenuItemImages);
/**
 * @swagger
 * /api/v1/menu/{id}/publish:
 *   patch:
 *     summary: Publish a menu item (admin only)
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     responses:
 *       200:
 *         description: Menu item published successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Menu item not found
 */
router.route("/:id/publish").patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), menuController_1.publishMenuItem);
/**
 * @swagger
 * /api/v1/menu/{id}/unpublish:
 *   patch:
 *     summary: Unpublish a menu item (admin only)
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     responses:
 *       200:
 *         description: Menu item unpublished successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Menu item not found
 */
router.route("/:id/unpublish").patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), menuController_1.unpublishMenuItem);
/**
 * @swagger
 * /api/v1/menu/{id}/toggle-publish:
 *   patch:
 *     summary: Toggle publish status of a menu item (admin only)
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Menu item ID
 *     responses:
 *       200:
 *         description: Menu item publish status toggled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Menu item not found
 */
router.route("/:id/toggle-publish").patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), menuController_1.togglePublishMenuItem);
exports.default = router;
