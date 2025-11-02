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
exports.getAllMenuItems = exports.getPublishedMenuItems = exports.togglePublishMenuItem = exports.unpublishMenuItem = exports.publishMenuItem = exports.deleteMenuItemImages = exports.updateMenuItemWithImages = exports.createMenuItemWithImages = exports.getFeaturedMenuItems = exports.getTopMenuItems = exports.createMenuItemReview = exports.deleteMenuItem = exports.updateMenuItem = exports.getMenuItem = exports.getMenuItems = exports.createMenuItem = void 0;
const menuModel_1 = __importDefault(require("../models/menuModel"));
const appResponse_1 = require("../utils/appResponse");
const validateObjectId_1 = require("../utils/validateObjectId");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const multiImageUpload_1 = require("../utils/multiImageUpload");
// @desc    Create a new menuItem
// @route   POST /api/menu
// @access  Private/Admin
exports.createMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description, price, category, images, availability, featured, discount,
    // preparationTime,
    // allergens,
    // isVegetarian,
    // isVegan,
    // isSpicy,
    // calories,
     } = req.body;
    // Validate that images are provided and are URLs
    if (!images || !Array.isArray(images) || images.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "At least one menuItem image is required", null);
    }
    // Validate that all images are valid URLs
    const isValidUrl = (url) => {
        try {
            new URL(url);
            return true;
        }
        catch (_a) {
            return false;
        }
    };
    if (!images.every((img) => isValidUrl(img))) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "All images must be valid URLs", null);
    }
    const menuItem = yield menuModel_1.default.create({
        name,
        description,
        price,
        category,
        images,
        availability,
        featured,
        discount,
        published: false, // New menu items are unpublished by default
        // preparationTime,
        // allergens,
        // isVegetarian,
        // isVegan,
        // isSpicy,
        // calories,
    });
    return (0, appResponse_1.AppResponse)(res, 201, "success", "Menu created successfully", menuItem);
}));
// @desc    Get all menu items with filtering, sorting, and pagination
// @route   GET /api/menu
// @access  Public (shows only published items) / Admin (shows all items)
exports.getMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Build query
    const queryObj = Object.assign({}, req.query);
    const excludedFields = ["page", "sort", "limit", "fields"];
    excludedFields.forEach((el) => delete queryObj[el]);
    // Check if user is admin - if not, only show published items
    const isAdmin = req.user && req.user.role === 'admin';
    if (!isAdmin) {
        queryObj.published = true;
    }
    // Advanced filtering
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, (match) => `$${match}`);
    let query = menuModel_1.default.find(JSON.parse(queryStr));
    // Sorting
    if (req.query.sort) {
        const sortBy = req.query.sort.split(",").join(" ");
        query = query.sort(sortBy);
    }
    else {
        query = query.sort("-createdAt");
    }
    // Field limiting
    if (req.query.fields) {
        const fields = req.query.fields.split(",").join(" ");
        query = query.select(fields);
    }
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    query = query.skip(skip).limit(limit);
    const menu = yield query;
    const total = yield menuModel_1.default.countDocuments(JSON.parse(queryStr));
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Menus retrieved successfully", {
        menu,
        pagination: {
            count: menu.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
}));
// @desc    Get single menuItem
// @route   GET /api/menu/:id
// @access  Public
exports.getMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menuItem ID", null);
    }
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu retrieved successfully", menuItem);
}));
// @desc    Update menuItem
// @route   PUT /api/menu/:id
// @access  Private/Admin
exports.updateMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menuItem ID", null);
    }
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    const { name, description, price, category, images, // URLs provided in body
    imagesToRemove, // Array of image URLs to remove
    stock, featured, discount, keepExistingImages, // Flag to keep existing images when adding new ones
     } = req.body;
    const files = req.files;
    try {
        let finalImages = [...menuItem.images]; // Start with existing images
        // Handle removal of specific images
        if (imagesToRemove && Array.isArray(imagesToRemove) && imagesToRemove.length > 0) {
            // Validate that all images to remove are valid URLs
            const isValidUrl = (url) => {
                try {
                    new URL(url);
                    return true;
                }
                catch (_a) {
                    return false;
                }
            };
            if (!imagesToRemove.every((img) => isValidUrl(img))) {
                return (0, appResponse_1.AppResponse)(res, 400, "error", "All images to remove must be valid URLs", null);
            }
            // Remove specified images
            finalImages = finalImages.filter((img) => !imagesToRemove.includes(img));
            // Delete removed images from Cloudinary
            try {
                yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(imagesToRemove);
            }
            catch (deleteError) {
                console.error("Failed to delete images from Cloudinary:", deleteError);
                // Continue with update even if Cloudinary deletion fails
            }
        }
        // Handle new file uploads
        if (files && files.length > 0) {
            try {
                const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "menu");
                if (keepExistingImages === "true" || keepExistingImages === true) {
                    // Add new images to existing ones
                    finalImages = [...finalImages, ...uploadedUrls];
                }
                else {
                    // Replace all existing images with new ones
                    // Delete old images from Cloudinary
                    if (finalImages.length > 0) {
                        try {
                            yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(finalImages);
                        }
                        catch (deleteError) {
                            console.error("Failed to delete old images from Cloudinary:", deleteError);
                        }
                    }
                    finalImages = uploadedUrls;
                }
            }
            catch (uploadError) {
                return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to upload images to Cloudinary", null);
            }
        }
        // Handle URL-based image updates (when images are provided as URLs in body)
        if (images !== undefined) {
            if (!Array.isArray(images)) {
                return (0, appResponse_1.AppResponse)(res, 400, "error", "Images must be an array", null);
            }
            // Validate that all images are valid URLs
            const isValidUrl = (url) => {
                try {
                    new URL(url);
                    return true;
                }
                catch (_a) {
                    return false;
                }
            };
            if (images.length > 0 && !images.every((img) => isValidUrl(img))) {
                return (0, appResponse_1.AppResponse)(res, 400, "error", "All images must be valid URLs", null);
            }
            // Get list of images that were explicitly removed (to prevent re-adding them)
            const removedImageUrls = (imagesToRemove && Array.isArray(imagesToRemove)) ? imagesToRemove : [];
            // If images array is provided, it replaces all existing images (unless keepExistingImages is true)
            if (keepExistingImages === "true" || keepExistingImages === true) {
                // Merge URLs with existing images (avoid duplicates and don't re-add removed images)
                const newUrls = images.filter((url) => !finalImages.includes(url) && !removedImageUrls.includes(url));
                finalImages = [...finalImages, ...newUrls];
            }
            else {
                // Replace all images with provided URLs
                // Delete old images from Cloudinary (only Cloudinary URLs that aren't being kept)
                const cloudinaryUrlsToDelete = finalImages.filter((url) => (url.includes('cloudinary.com') || url.includes('res.cloudinary.com')) &&
                    !images.includes(url) // Don't delete images that are in the new list
                );
                if (cloudinaryUrlsToDelete.length > 0) {
                    try {
                        yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(cloudinaryUrlsToDelete);
                    }
                    catch (deleteError) {
                        console.error("Failed to delete old images from Cloudinary:", deleteError);
                    }
                }
                // Set final images to the provided URLs (imagesToRemove already handled above)
                finalImages = images.length > 0 ? images : [];
            }
        }
        // Ensure at least one image exists
        if (finalImages.length === 0) {
            return (0, appResponse_1.AppResponse)(res, 400, "error", "At least one menu item image is required", null);
        }
        // Prepare update data (only include fields that are provided)
        const updateData = {};
        if (name !== undefined)
            updateData.name = name;
        if (description !== undefined)
            updateData.description = description;
        if (price !== undefined)
            updateData.price = price;
        if (category !== undefined)
            updateData.category = category;
        if (stock !== undefined)
            updateData.stock = stock;
        if (featured !== undefined)
            updateData.featured = featured;
        if (discount !== undefined)
            updateData.discount = discount;
        // Always update images
        updateData.images = finalImages;
        const updatedMenuItem = yield menuModel_1.default.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true,
        });
        if (!updatedMenuItem) {
            return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
        }
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu item updated successfully", updatedMenuItem);
    }
    catch (error) {
        console.error("Error updating menu item:", error);
        return (0, appResponse_1.AppResponse)(res, 500, "error", error.message || "Failed to update menu item", null);
    }
}));
// @desc    Delete menuItem
// @route   DELETE /api/menu/:id
// @access  Private/Admin
exports.deleteMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menuItem ID", null);
    }
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    try {
        // Delete associated images from Cloudinary if they exist
        if (menuItem.images && menuItem.images.length > 0) {
            try {
                yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(menuItem.images);
            }
            catch (imgErr) {
                console.error("Cloudinary image deletion failed:", imgErr);
                // Optionally notify admin, but don't block menuItem deletion
            }
        }
        // Delete the menuItem
        yield menuModel_1.default.findByIdAndDelete(req.params.id);
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu deleted successfully", null);
    }
    catch (error) {
        console.error("Delete menuItem error:", error);
        const errMsg = error instanceof Error ? error.message : "Failed to delete menuItem";
        return (0, appResponse_1.AppResponse)(res, 500, "error", errMsg, null);
    }
}));
// @desc    Create new review
// @route   POST /api/menu/:id/reviews
// @access  Private
exports.createMenuItemReview = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { rating, comment } = req.body;
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menuItem ID", null);
    }
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    if (!req.user) {
        return (0, appResponse_1.AppResponse)(res, 401, "error", "User not authenticated", null);
    }
    const alreadyReviewed = menuItem.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Menu already reviewed", null);
    }
    const review = {
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment,
    };
    menuItem.reviews.push(review);
    menuItem.numReviews = menuItem.reviews.length;
    menuItem.ratings =
        menuItem.reviews.reduce((acc, item) => item.rating + acc, 0) /
            menuItem.reviews.length;
    yield menuItem.save();
    return (0, appResponse_1.AppResponse)(res, 201, "success", "Review added successfully", menuItem);
}));
// @desc    Get top rated menuItems
// @route   GET /api/menu/top
// @access  Public
exports.getTopMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const menu = yield menuModel_1.default.find({}).sort({ ratings: -1 }).limit(5);
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Top menu retrieved successfully", menu);
}));
// @desc    Get featured menuItems
// @route   GET /api/menu/featured
// @access  Public
exports.getFeaturedMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const menu = yield menuModel_1.default.find({ featured: true });
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Featured menu retrieved successfully", menu);
}));
// @desc    Create a new menuItem with image uploads
// @route   POST /api/menu
// @access  Private/Admin
exports.createMenuItemWithImages = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description, price, category, stock, featured, discount } = req.body;
    const files = req.files;
    if (!files || files.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "At least one menuItem image is required", null);
    }
    try {
        // Upload images to Cloudinary
        const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "menu");
        // Create menuItem with uploaded image URLs
        const menuItem = yield menuModel_1.default.create({
            name,
            description,
            price,
            category,
            images: uploadedUrls,
            stock,
            featured,
            discount,
            published: false, // New menu items are unpublished by default
        });
        return (0, appResponse_1.AppResponse)(res, 201, "success", "Menu created successfully with images", menuItem);
    }
    catch (error) {
        // If menuItem creation fails, delete uploaded images
        if (req.files) {
            const files = req.files;
            try {
                const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "menu");
                yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(uploadedUrls);
            }
            catch (deleteError) {
                console.error("Failed to delete images after menuItem creation error:", deleteError);
            }
        }
        console.log(`The error why we could not create menuItem ${error}`);
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to create menuItem", null);
    }
}));
// @desc    Update menuItem with new images
// @route   PUT /api/menu/:id
// @access  Private/Admin
exports.updateMenuItemWithImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menuItem ID", null);
    }
    const { name, description, price, category, stock, featured, discount, keepExistingImages, } = req.body;
    const files = req.files;
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    try {
        let imageUrls = menuItem.images;
        // If new images are uploaded
        if (files && files.length > 0) {
            const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "menu");
            // If keepExistingImages is true, combine with existing images
            if (keepExistingImages === "true") {
                imageUrls = [...menuItem.images, ...uploadedUrls];
            }
            else {
                // Delete old images if not keeping them
                if (menuItem.images.length > 0) {
                    yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(menuItem.images);
                }
                imageUrls = uploadedUrls;
            }
        }
        // Update menuItem
        const updatedMenu = yield menuModel_1.default.findByIdAndUpdate(req.params.id, {
            name,
            description,
            price,
            category,
            images: imageUrls,
            stock,
            featured,
            discount,
        }, {
            new: true,
            runValidators: true,
        });
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu updated successfully", updatedMenu);
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to update menuItem", null);
    }
}));
// @desc    Delete menuItem images
// @route   DELETE /api/menu/:id/images
// @access  Private/Admin
exports.deleteMenuItemImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menuItem ID", null);
    }
    const { imageUrls } = req.body;
    if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "No image URLs provided", null);
    }
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    try {
        // Delete images from Cloudinary
        yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(imageUrls);
        // Remove deleted image URLs from menuItem
        const updatedImages = menuItem.images.filter((img) => !imageUrls.includes(img));
        if (updatedImages.length === 0) {
            return (0, appResponse_1.AppResponse)(res, 400, "error", "Cannot delete all menuItem images. At least one image is required.", null);
        }
        const updatedMenu = yield menuModel_1.default.findByIdAndUpdate(req.params.id, { images: updatedImages }, { new: true });
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu images deleted successfully", updatedMenu);
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to delete menuItem images", null);
    }
}));
// @desc    Publish a menu item (admin only)
// @route   PATCH /api/menu/:id/publish
// @access  Private/Admin
exports.publishMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menu item ID", null);
    }
    const menuItem = yield menuModel_1.default.findByIdAndUpdate(req.params.id, { published: true }, { new: true, runValidators: true });
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu item published successfully", menuItem);
}));
// @desc    Unpublish a menu item (admin only)
// @route   PATCH /api/menu/:id/unpublish
// @access  Private/Admin
exports.unpublishMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menu item ID", null);
    }
    const menuItem = yield menuModel_1.default.findByIdAndUpdate(req.params.id, { published: false }, { new: true, runValidators: true });
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Menu item unpublished successfully", menuItem);
}));
// @desc    Toggle publish status of a menu item (admin only)
// @route   PATCH /api/menu/:id/toggle-publish
// @access  Private/Admin
exports.togglePublishMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid menu item ID", null);
    }
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Menu item not found", null);
    }
    menuItem.published = !menuItem.published;
    yield menuItem.save();
    const status = menuItem.published ? "published" : "unpublished";
    return (0, appResponse_1.AppResponse)(res, 200, "success", `Menu item ${status} successfully`, menuItem);
}));
// @desc    Get all published menu items (public)
// @route   GET /api/menu/published
// @access  Public
exports.getPublishedMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Build query
    const queryObj = Object.assign(Object.assign({}, req.query), { published: true });
    const excludedFields = ["page", "sort", "limit", "fields"];
    excludedFields.forEach((el) => delete queryObj[el]);
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
    let query = menuModel_1.default.find(JSON.parse(queryStr));
    // Sorting
    if (req.query.sort) {
        const sortBy = req.query.sort.split(",").join(" ");
        query = query.sort(sortBy);
    }
    else {
        query = query.sort("-createdAt");
    }
    // Field limiting
    if (req.query.fields) {
        const fields = req.query.fields.split(",").join(" ");
        query = query.select(fields);
    }
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    query = query.skip(skip).limit(limit);
    const menuItems = yield query;
    const total = yield menuModel_1.default.countDocuments({ published: true });
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Published menu items retrieved successfully", {
        menuItems,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: limit,
            hasNextPage: page < Math.ceil(total / limit),
            hasPrevPage: page > 1,
        },
    });
}));
// @desc    Get all menu items (admin only - includes published and unpublished)
// @route   GET /api/menu/all
// @access  Private/Admin
exports.getAllMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Build query
    const queryObj = Object.assign({}, req.query);
    const excludedFields = ["page", "sort", "limit", "fields"];
    excludedFields.forEach((el) => delete queryObj[el]);
    // Advanced filtering
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, (match) => `$${match}`);
    let query = menuModel_1.default.find(JSON.parse(queryStr));
    // Sorting
    if (req.query.sort) {
        const sortBy = req.query.sort.split(",").join(" ");
        query = query.sort(sortBy);
    }
    else {
        query = query.sort("-createdAt");
    }
    // Field limiting
    if (req.query.fields) {
        const fields = req.query.fields.split(",").join(" ");
        query = query.select(fields);
    }
    else {
        query = query.select("-__v");
    }
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    query = query.skip(skip).limit(limit);
    const menuItems = yield query;
    const total = yield menuModel_1.default.countDocuments(JSON.parse(queryStr));
    return (0, appResponse_1.AppResponse)(res, 200, "success", "All menu items retrieved successfully", {
        menuItems,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: limit,
            hasNextPage: page < Math.ceil(total / limit),
            hasPrevPage: page > 1,
        },
    });
}));
