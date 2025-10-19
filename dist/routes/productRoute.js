"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const validationMiddleware_1 = require("../middleware/validationMiddleware");
const productController_1 = require("../controllers/productController");
const authController_1 = require("../controllers/authController");
const imageUploadController_1 = require("../controllers/imageUploadController");
const router = express_1.default.Router();
/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       required:
 *         - name
 *         - description
 *         - price
 *         - category
 *       properties:
 *         name:
 *           type: string
 *           description: Name of the product
 *         description:
 *           type: string
 *           description: Detailed description of the product
 *         price:
 *           type: number
 *           description: Price of the product
 *         category:
 *           type: string
 *           description: Category of the product
 *         images:
 *           type: array
 *           items:
 *             type: string
 *           description: Array of product image URLs
 *         stock:
 *           type: number
 *           description: Available stock quantity
 *         featured:
 *           type: boolean
 *           description: Whether the product is featured
 */
/**
 * @swagger
 * /api/v1/products:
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
    .post(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), imageUploadController_1.handleImageUpload, (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_1.productValidationRules), productController_1.createProductWithImages);
/**
 * @swagger
 * /api/v1/products:
 *   get:
 *     summary: Get all products with filtering and pagination
 *     tags: [Products]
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
 *         description: Search term for product name
 *     responses:
 *       200:
 *         description: List of products retrieved successfully
 */
router.route("/").get(productController_1.getProducts);
/**
 * @swagger
 * /api/v1/products/top:
 *   get:
 *     summary: Get top rated products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Top rated products retrieved successfully
 */
router.route("/top").get(productController_1.getTopProducts);
/**
 * @swagger
 * /api/v1/products/featured:
 *   get:
 *     summary: Get featured products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Featured products retrieved successfully
 */
router.route("/featured").get(productController_1.getFeaturedProducts);
/**
 * @swagger
 * /api/v1/products/{id}:
 *   get:
 *     summary: Get a specific product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product details retrieved successfully
 *       404:
 *         description: Product not found
 */
router.route("/:id").get(productController_1.getProduct);
/**
 * @swagger
 * /api/v1/products/{id}:
 *   patch:
 *     summary: Update a product with image uploads
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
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
 *               keepExistingImages:
 *                 type: string
 *                 description: "'true' to keep existing images, 'false' to replace all"
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: New product images (max 10 files, 5MB each)
 *     responses:
 *       200:
 *         description: Product updated successfully with images
 *       400:
 *         description: Bad request - validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Product not found
 */
router
    .route("/:id")
    .patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), imageUploadController_1.handleImageUpload, productController_1.updateProductWithImages);
/**
 * @swagger
 * /api/v1/products/{id}:
 *   delete:
 *     summary: Delete a product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       204:
 *         description: Product deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Product not found
 */
router
    .route("/:id")
    .delete(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), productController_1.deleteProduct);
/**
 * @swagger
 * /api/v1/products/{id}/reviews:
 *   post:
 *     summary: Create a product review
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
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
 *         description: Product not found
 */
router.route("/:id/reviews").post(authController_1.protectedRoute, productController_1.createProductReview);
/**
 * @swagger
 * /api/v1/products/{id}/images:
 *   delete:
 *     summary: Delete specific images from a product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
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
 *         description: Product images deleted successfully
 *       400:
 *         description: Bad request - no image URLs provided or trying to delete all images
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Product not found
 */
router
    .route("/:id/images")
    .delete(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), productController_1.deleteProductImages);
exports.default = router;
