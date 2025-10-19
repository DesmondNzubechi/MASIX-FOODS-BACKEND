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
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateImage = exports.deleteImage = exports.uploadImage = void 0;
const cloudinary_1 = require("cloudinary");
const appError_1 = require("../errors/appError");
// Configure Cloudinary
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const uploadImage = (file) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield cloudinary_1.v2.uploader.upload(file.path, {
            folder: 'masixfoods/menu',
            use_filename: true,
            unique_filename: true,
        });
        return {
            url: result.secure_url,
            publicId: result.public_id,
        };
    }
    catch (error) {
        throw new appError_1.AppError('Failed to upload image', 500);
    }
});
exports.uploadImage = uploadImage;
const deleteImage = (publicId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield cloudinary_1.v2.uploader.destroy(publicId);
    }
    catch (error) {
        throw new appError_1.AppError('Failed to delete image', 500);
    }
});
exports.deleteImage = deleteImage;
const updateImage = (file, oldPublicId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Delete old image
        yield (0, exports.deleteImage)(oldPublicId);
        // Upload new image
        const result = yield cloudinary_1.v2.uploader.upload(file.path, {
            folder: 'masixfoods/menu',
            use_filename: true,
            unique_filename: true,
        });
        return {
            url: result.secure_url,
            publicId: result.public_id,
        };
    }
    catch (error) {
        throw new appError_1.AppError('Failed to update image', 500);
    }
});
exports.updateImage = updateImage;
