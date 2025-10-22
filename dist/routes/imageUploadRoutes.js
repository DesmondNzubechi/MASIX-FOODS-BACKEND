"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const imageUploadController_1 = require("../controllers/imageUploadController");
const authController_1 = require("../controllers/authController");
const router = express_1.default.Router();
// General image upload route (protected)
router.post("/upload", authController_1.protectedRoute, imageUploadController_1.handleImageUpload, imageUploadController_1.uploadImages);
// Delete images route (protected)
router.delete("/delete", authController_1.protectedRoute, imageUploadController_1.deleteImages);
// Menu item-specific image upload (protected)
router.post("/menu-items", authController_1.protectedRoute, imageUploadController_1.handleImageUpload, imageUploadController_1.uploadMenuItemImages);
// Event-specific image upload (protected)
router.post("/events", authController_1.protectedRoute, imageUploadController_1.handleImageUpload, imageUploadController_1.uploadEventImages);
// Profile image upload (protected)
router.post("/profile", authController_1.protectedRoute, imageUploadController_1.handleImageUpload, imageUploadController_1.uploadProfileImage);
exports.default = router;
