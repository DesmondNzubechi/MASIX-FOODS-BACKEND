import express from "express";
import { protectedRoute, restrictedRoute } from "../controllers/authController";
import {
  validateRequestBody,
  createUserValidationRules,
  updateUserValidationRules,
  createDeliveryAddressValidationRules,
  updateDeliveryAddressValidationRules,
} from "../middleware/validationMiddleware";
import {
  createAUser,
  deleteAUser,
  getAllUser,
  getAUser,
  updateUser,
  updateUserProfileImage,
  getDeliveryAddresses,
  addDeliveryAddress,
  updateDeliveryAddress,
  deleteDeliveryAddress,
} from "../controllers/userController";
import { handleImageUpload } from "../controllers/imageUploadController";

const router = express.Router();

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
  .post(protectedRoute, restrictedRoute(["admin"]), validateRequestBody(createUserValidationRules), createAUser);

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
  .get(protectedRoute, restrictedRoute(["admin"]), getAUser);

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
  .get(protectedRoute, restrictedRoute(["admin"]), getAllUser);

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
  .patch(protectedRoute, restrictedRoute(["admin"]), deleteAUser);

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
  .patch(protectedRoute, restrictedRoute(["admin"]),  updateUser);
  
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
  .patch(
    protectedRoute, 
    restrictedRoute(["admin"]), 
    handleImageUpload,
    updateUserProfileImage
  );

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
  .get(protectedRoute, getDeliveryAddresses);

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
  .post(protectedRoute, validateRequestBody(createDeliveryAddressValidationRules), addDeliveryAddress);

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
  .patch(protectedRoute, validateRequestBody(updateDeliveryAddressValidationRules), updateDeliveryAddress);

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
  .delete(protectedRoute, deleteDeliveryAddress);

export default router;
