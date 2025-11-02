"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const validationMiddleware_1 = require("../middleware/validationMiddleware");
const userController_1 = require("../controllers/userController");
const imageUploadController_1 = require("../controllers/imageUploadController");
const router = express_1.default.Router();
/**
 * @swagger
 * /api/v1/user/createUser:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Invalid input or validation error
 */
router
    .route("/createUser")
    .post(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_1.createUserValidationRules), userController_1.createAUser);
/**
 * @swagger
 * /api/v1/user/getAUser:
 *   get:
 *     summary: Get a specific user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User data retrieved successfully
 *       404:
 *         description: User not found
 */
router
    .route("/getAUser")
    .get(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), userController_1.getAUser);
/**
 * @swagger
 * /api/v1/user/getAllUser:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router
    .route("/getAllUser")
    .get(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), userController_1.getAllUser);
/**
 * @swagger
 * /api/v1/user/deleteAUser:
 *   patch:
 *     summary: Delete a user account
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 description: User ID
 *     responses:
 *       204:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 */
router
    .route("/deleteAUser")
    .patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), userController_1.deleteAUser);
/**
 * @swagger
 * /api/v1/user/updateAUser:
 *   patch:
 *     summary: Update a user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: User profile updated successfully
 *       400:
 *         description: Validation error
 */
router
    .route("/updateUser/:id")
    .patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), userController_1.updateUser);
/**
 * @swagger
 * /api/v1/user/{id}/profile-image:
 *   put:
 *     summary: Update user profile image
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Profile image (max 5MB)
 *     responses:
 *       200:
 *         description: Profile image updated successfully
 *       400:
 *         description: No image provided or invalid image
 *       404:
 *         description: User not found
 */
router
    .route("/:id/profile-image")
    .patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(["admin"]), imageUploadController_1.handleImageUpload, userController_1.updateUserProfileImage);
/**
 * @swagger
 * /api/v1/user/delivery-addresses:
 *   get:
 *     summary: Get user's delivery addresses
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Delivery addresses retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router
    .route("/delivery-addresses")
    .get(authController_1.protectedRoute, userController_1.getDeliveryAddresses);
/**
 * @swagger
 * /api/v1/user/delivery-addresses:
 *   post:
 *     summary: Add a new delivery address
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - street
 *               - city
 *               - state
 *               - country
 *               - zipCode
 *               - phoneNumber
 *             properties:
 *               street:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               country:
 *                 type: string
 *               zipCode:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               deliveryInstructions:
 *                 type: string
 *               isDefault:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Delivery address added successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router
    .route("/delivery-addresses")
    .post(authController_1.protectedRoute, (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_1.createDeliveryAddressValidationRules), userController_1.addDeliveryAddress);
/**
 * @swagger
 * /api/v1/user/delivery-addresses/{addressId}:
 *   patch:
 *     summary: Update a delivery address
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *         description: Delivery address ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               street:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               country:
 *                 type: string
 *               zipCode:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               deliveryInstructions:
 *                 type: string
 *               isDefault:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Delivery address updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Address not found
 */
router
    .route("/delivery-addresses/:addressId")
    .patch(authController_1.protectedRoute, (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_1.updateDeliveryAddressValidationRules), userController_1.updateDeliveryAddress);
/**
 * @swagger
 * /api/v1/user/delivery-addresses/{addressId}:
 *   delete:
 *     summary: Delete a delivery address
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *         description: Delivery address ID
 *     responses:
 *       200:
 *         description: Delivery address deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Address not found
 */
router
    .route("/delivery-addresses/:addressId")
    .delete(authController_1.protectedRoute, userController_1.deleteDeliveryAddress);
exports.default = router;
