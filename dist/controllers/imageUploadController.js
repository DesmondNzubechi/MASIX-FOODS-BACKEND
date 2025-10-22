"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadProfileImage = exports.uploadEventImages = exports.uploadMenuItemImages = exports.deleteImages = exports.uploadImages = exports.handleImageUpload = void 0;
const multer_1 = __importDefault(require("multer"));
const multiImageUpload_1 = require("../utils/multiImageUpload");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appResponse_1 = require("../utils/appResponse");
// Middleware to handle multiple image uploads
const handleImageUpload = (req, res, next) => {
    (0, multiImageUpload_1.uploadMultipleImages)(req, res, (err) => {
        if (err instanceof multer_1.default.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    status: 'error',
                    message: 'File too large. Maximum size is 5MB per file.'
                });
            }
            if (err.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({
                    status: 'error',
                    message: 'Too many files. Maximum 10 files allowed.'
                });
            }
            return res.status(400).json({
                status: 'error',
                message: err.message
            });
        }
        else if (err) {
            return res.status(400).json({
                status: 'error',
                message: err.message
            });
        }
        next();
    });
};
exports.handleImageUpload = handleImageUpload;
// Controller function to upload images
exports.uploadImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    const folder = req.body.folder || "products";
    if (!files || files.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "No images provided", null);
    }
    try {
        const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, folder);
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Images uploaded successfully", {
            count: uploadedUrls.length,
            urls: uploadedUrls,
            folder: folder
        });
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to upload images", null);
    }
}));
// Controller function to delete images
exports.deleteImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { imageUrls } = req.body;
    if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "No image URLs provided", null);
    }
    try {
        yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(imageUrls);
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Images deleted successfully", {
            deletedCount: imageUrls.length
        });
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to delete images", null);
    }
}));
// Controller function to upload images for products specifically
exports.uploadMenuItemImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    if (!files || files.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "No menu item images provided", null);
    }
    try {
        const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "products");
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu item images uploaded successfully", {
            count: uploadedUrls.length,
            urls: uploadedUrls
        });
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to upload menu item images", null);
    }
}));
// Controller function to upload images for events specifically
exports.uploadEventImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    if (!files || files.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "No event images provided", null);
    }
    try {
        const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "events");
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Event images uploaded successfully", {
            count: uploadedUrls.length,
            urls: uploadedUrls
        });
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to upload event images", null);
    }
}));
// Controller function to upload user profile images
exports.uploadProfileImage = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    if (!files || files.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "No profile image provided", null);
    }
    if (files.length > 1) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Only one profile image allowed", null);
    }
    try {
        const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "profiles");
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Profile image uploaded successfully", {
            url: uploadedUrls[0]
        });
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to upload profile image", null);
    }
}));
