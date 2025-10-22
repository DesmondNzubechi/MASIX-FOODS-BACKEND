import express from "express";
import {
  handleImageUpload,
  uploadImages,
  deleteImages,
  uploadMenuItemImages,
  uploadEventImages,
  uploadProfileImage
} from "../controllers/imageUploadController";
import { protectedRoute } from "../controllers/authController";

const router = express.Router();

// General image upload route (protected)
router.post("/upload", protectedRoute, handleImageUpload, uploadImages);

// Delete images route (protected)
router.delete("/delete", protectedRoute, deleteImages);

// Menu item-specific image upload (protected)
router.post("/menu-items", protectedRoute, handleImageUpload, uploadMenuItemImages);

// Event-specific image upload (protected)
router.post("/events", protectedRoute, handleImageUpload, uploadEventImages);

// Profile image upload (protected)
router.post("/profile", protectedRoute, handleImageUpload, uploadProfileImage);

export default router; 