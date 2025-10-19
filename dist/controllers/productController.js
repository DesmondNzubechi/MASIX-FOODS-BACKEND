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
exports.deleteProductImages = exports.updateProductWithImages = exports.createProductWithImages = exports.getFeaturedProducts = exports.getTopProducts = exports.createProductReview = exports.deleteProduct = exports.updateProduct = exports.getProduct = exports.getProducts = exports.createProduct = void 0;
const productModel_1 = __importDefault(require("../models/productModel"));
const appResponse_1 = require("../utils/appResponse");
const validateObjectId_1 = require("../utils/validateObjectId");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const multiImageUpload_1 = require("../utils/multiImageUpload");
// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description, price, category, images, availability, featured, discount, preparationTime, allergens, isVegetarian, isVegan, isSpicy, calories, } = req.body;
    // Validate that images are provided and are URLs
    if (!images || !Array.isArray(images) || images.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "At least one product image is required", null);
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
    const product = yield productModel_1.default.create({
        name,
        description,
        price,
        category,
        images,
        availability,
        featured,
        discount,
        preparationTime,
        allergens,
        isVegetarian,
        isVegan,
        isSpicy,
        calories,
    });
    return (0, appResponse_1.AppResponse)(res, 201, "success", "Product created successfully", product);
}));
// @desc    Get all products with filtering, sorting, and pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Build query
    const queryObj = Object.assign({}, req.query);
    const excludedFields = ["page", "sort", "limit", "fields"];
    excludedFields.forEach((el) => delete queryObj[el]);
    // Advanced filtering
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, (match) => `$${match}`);
    let query = productModel_1.default.find(JSON.parse(queryStr));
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
    const products = yield query;
    const total = yield productModel_1.default.countDocuments(JSON.parse(queryStr));
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Products retrieved successfully", {
        products,
        pagination: {
            count: products.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
}));
// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid product ID", null);
    }
    const product = yield productModel_1.default.findById(req.params.id);
    if (!product) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Product not found", null);
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Product retrieved successfully", product);
}));
// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid product ID", null);
    }
    const { name, description, price, category, images, stock, featured, discount, } = req.body;
    // Validate that images are provided and are URLs if they are being updated
    if (images !== undefined) {
        if (!Array.isArray(images) || images.length === 0) {
            return (0, appResponse_1.AppResponse)(res, 400, "error", "At least one product image is required", null);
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
    }
    const product = yield productModel_1.default.findByIdAndUpdate(req.params.id, {
        name,
        description,
        price,
        category,
        images,
        stock,
        featured,
        discount,
    }, {
        new: true,
        runValidators: true,
    });
    if (!product) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Product not found", null);
    }
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Product updated successfully", product);
}));
// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid product ID", null);
    }
    const product = yield productModel_1.default.findById(req.params.id);
    if (!product) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Product not found", null);
    }
    try {
        // Delete associated images from Cloudinary if they exist
        if (product.images && product.images.length > 0) {
            try {
                yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(product.images);
            }
            catch (imgErr) {
                console.error("Cloudinary image deletion failed:", imgErr);
                // Optionally notify admin, but don't block product deletion
            }
        }
        // Delete the product
        yield productModel_1.default.findByIdAndDelete(req.params.id);
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Product deleted successfully", null);
    }
    catch (error) {
        console.error("Delete product error:", error);
        const errMsg = error instanceof Error ? error.message : "Failed to delete product";
        return (0, appResponse_1.AppResponse)(res, 500, "error", errMsg, null);
    }
}));
// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
exports.createProductReview = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { rating, comment } = req.body;
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid product ID", null);
    }
    const product = yield productModel_1.default.findById(req.params.id);
    if (!product) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Product not found", null);
    }
    if (!req.user) {
        return (0, appResponse_1.AppResponse)(res, 401, "error", "User not authenticated", null);
    }
    const alreadyReviewed = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Product already reviewed", null);
    }
    const review = {
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment,
    };
    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.ratings =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
            product.reviews.length;
    yield product.save();
    return (0, appResponse_1.AppResponse)(res, 201, "success", "Review added successfully", product);
}));
// @desc    Get top rated products
// @route   GET /api/products/top
// @access  Public
exports.getTopProducts = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const products = yield productModel_1.default.find({}).sort({ ratings: -1 }).limit(5);
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Top products retrieved successfully", products);
}));
// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const products = yield productModel_1.default.find({ featured: true });
    return (0, appResponse_1.AppResponse)(res, 200, "success", "Featured products retrieved successfully", products);
}));
// @desc    Create a new product with image uploads
// @route   POST /api/products
// @access  Private/Admin
exports.createProductWithImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description, price, category, stock, featured, discount } = req.body;
    const files = req.files;
    if (!files || files.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "At least one product image is required", null);
    }
    try {
        // Upload images to Cloudinary
        const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "products");
        // Create product with uploaded image URLs
        const product = yield productModel_1.default.create({
            name,
            description,
            price,
            category,
            images: uploadedUrls,
            stock,
            featured,
            discount,
        });
        return (0, appResponse_1.AppResponse)(res, 201, "success", "Product created successfully with images", product);
    }
    catch (error) {
        // If product creation fails, delete uploaded images
        if (req.files) {
            const files = req.files;
            try {
                const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "products");
                yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(uploadedUrls);
            }
            catch (deleteError) {
                console.error("Failed to delete images after product creation error:", deleteError);
            }
        }
        console.log(`The error why we could not create product ${error}`);
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to create product", null);
    }
}));
// @desc    Update product with new images
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProductWithImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid product ID", null);
    }
    const { name, description, price, category, stock, featured, discount, keepExistingImages, } = req.body;
    const files = req.files;
    const product = yield productModel_1.default.findById(req.params.id);
    if (!product) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Product not found", null);
    }
    try {
        let imageUrls = product.images;
        // If new images are uploaded
        if (files && files.length > 0) {
            const uploadedUrls = yield (0, multiImageUpload_1.uploadImagesToCloudinary)(files, "products");
            // If keepExistingImages is true, combine with existing images
            if (keepExistingImages === "true") {
                imageUrls = [...product.images, ...uploadedUrls];
            }
            else {
                // Delete old images if not keeping them
                if (product.images.length > 0) {
                    yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(product.images);
                }
                imageUrls = uploadedUrls;
            }
        }
        // Update product
        const updatedProduct = yield productModel_1.default.findByIdAndUpdate(req.params.id, {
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
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Product updated successfully", updatedProduct);
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to update product", null);
    }
}));
// @desc    Delete product images
// @route   DELETE /api/products/:id/images
// @access  Private/Admin
exports.deleteProductImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, validateObjectId_1.validateObjectId)(req.params.id)) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "Invalid product ID", null);
    }
    const { imageUrls } = req.body;
    if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
        return (0, appResponse_1.AppResponse)(res, 400, "error", "No image URLs provided", null);
    }
    const product = yield productModel_1.default.findById(req.params.id);
    if (!product) {
        return (0, appResponse_1.AppResponse)(res, 404, "error", "Product not found", null);
    }
    try {
        // Delete images from Cloudinary
        yield (0, multiImageUpload_1.deleteImagesFromCloudinary)(imageUrls);
        // Remove deleted image URLs from product
        const updatedImages = product.images.filter((img) => !imageUrls.includes(img));
        if (updatedImages.length === 0) {
            return (0, appResponse_1.AppResponse)(res, 400, "error", "Cannot delete all product images. At least one image is required.", null);
        }
        const updatedProduct = yield productModel_1.default.findByIdAndUpdate(req.params.id, { images: updatedImages }, { new: true });
        return (0, appResponse_1.AppResponse)(res, 200, "success", "Product images deleted successfully", updatedProduct);
    }
    catch (error) {
        return (0, appResponse_1.AppResponse)(res, 500, "error", "Failed to delete product images", null);
    }
}));
