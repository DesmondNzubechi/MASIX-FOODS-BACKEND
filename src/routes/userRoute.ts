import express from "express";
import { protectedRoute, restrictedRoute } from "../controllers/authController";
import {
  validateRequestBody,
  createUserValidationRules,
  updateUserValidationRules,
} from "../middleware/validationMiddleware";
import {
  createAUser,
  deleteAUser,
  getAllUser,
  getAUser,
  updateUser,
  updateUserProfileImage,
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

export default router;
