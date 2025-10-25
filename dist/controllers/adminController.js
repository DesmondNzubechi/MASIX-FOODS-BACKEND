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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInventoryStatusData = exports.getCustomerDemographicsData = exports.getSalesByCategoryData = exports.getTopMenuItemsData = exports.getMonthlySalesData = exports.getAnalytics = exports.getReviews = exports.updateUserRole = exports.getUsers = exports.getOrders = exports.deleteMenuItem = exports.updateMenuItem = exports.createMenuItem = exports.getMenuItems = exports.getDashboardOverview = void 0;
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = require("../errors/appError");
const orderModel_1 = __importDefault(require("../models/orderModel"));
const menuModel_1 = __importDefault(require("../models/menuModel"));
const userModel_1 = __importDefault(require("../models/userModel"));
const reviewModel_1 = __importDefault(require("../models/reviewModel"));
const date_fns_1 = require("date-fns");
const uploadService_1 = require("../services/uploadService");
const analyticsService_1 = require("../services/analyticsService");
// Dashboard Overview
exports.getDashboardOverview = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // Get date range for analytics
    const today = new Date();
    const lastWeek = (0, date_fns_1.subDays)(today, 7);
    // Get sales overview
    const [todaySales, weeklySales, totalSales] = yield Promise.all([
        orderModel_1.default.aggregate([
            {
                $match: {
                    createdAt: { $gte: (0, date_fns_1.startOfDay)(today) },
                    status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$totalAmount' },
                    count: { $sum: 1 },
                },
            },
        ]),
        orderModel_1.default.aggregate([
            {
                $match: {
                    createdAt: { $gte: lastWeek },
                    status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$totalAmount' },
                    count: { $sum: 1 },
                },
            },
        ]),
        orderModel_1.default.aggregate([
            {
                $match: {
                    status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$totalAmount' },
                },
            },
        ]),
    ]);
    // Get recent orders
    const recentOrders = yield orderModel_1.default.find()
        .populate('user', 'fullName email')
        .sort('-createdAt')
        .limit(5);
    // Get inventory warnings (menu items with low stock)
    const lowStockMenuItems = yield menuModel_1.default.find({ stock: { $lt: 10 } })
        .select('name stock price')
        .limit(5);
    // Get pending reviews
    const pendingReviews = yield reviewModel_1.default.find({ status: 'pending' })
        .populate('user', 'fullName')
        .populate('menuItem', 'name')
        .sort('-createdAt')
        .limit(5);
    res.status(200).json({
        status: 'success',
        data: {
            sales: {
                today: todaySales[0] || { total: 0, count: 0 },
                weekly: weeklySales[0] || { total: 0, count: 0 },
                total: ((_a = totalSales[0]) === null || _a === void 0 ? void 0 : _a.total) || 0,
            },
            recentOrders,
            lowStockMenuItems,
            pendingReviews,
        },
    });
}));
// Menu Management
exports.getMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, search, category } = req.query;
    const query = {};
    if (search) {
        query.name = { $regex: search, $options: 'i' };
    }
    if (category) {
        query.category = category;
    }
    const menuItems = yield menuModel_1.default.find(query)
        .sort('-createdAt')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    const total = yield menuModel_1.default.countDocuments(query);
    res.status(200).json({
        status: 'success',
        results: menuItems.length,
        total,
        data: {
            menuItems,
        },
    });
}));
exports.createMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const _b = req.body, { images } = _b, menuItemData = __rest(_b, ["images"]);
    // Upload images if provided
    let uploadedImages = [];
    if (req.files && Array.isArray(req.files)) {
        uploadedImages = yield Promise.all(req.files.map((file) => (0, uploadService_1.uploadImage)(file)));
    }
    const menuItem = yield menuModel_1.default.create(Object.assign(Object.assign({}, menuItemData), { images: uploadedImages.map(img => ({
            url: img.url,
            publicId: img.publicId,
        })) }));
    res.status(201).json({
        status: 'success',
        data: {
            menuItem,
        },
    });
}));
exports.updateMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const _c = req.body, { images } = _c, updateData = __rest(_c, ["images"]);
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        throw new appError_1.AppError('No menu item found with that ID', 404);
    }
    // Handle image updates
    if (req.files && Array.isArray(req.files)) {
        const uploadedImages = yield Promise.all(req.files.map((file) => (0, uploadService_1.uploadImage)(file)));
        // Delete old images if specified
        const imagesArray = Array.isArray(menuItem.images) ? menuItem.images : [];
        const imagesPublicIds = Array.isArray(images) ? images : [];
        const imagesToDelete = imagesArray.filter((img) => {
            if (typeof img === 'object' && img !== null && 'publicId' in img) {
                return !imagesPublicIds.includes(img.publicId);
            }
            return false;
        });
        yield Promise.all(imagesToDelete.map((img) => {
            if (typeof img === 'object' && img !== null && 'publicId' in img) {
                return (0, uploadService_1.deleteImage)(img.publicId);
            }
            return Promise.resolve();
        }));
        // Add new images
        updateData.images = [
            ...imagesPublicIds.map((publicId) => {
                const found = imagesArray.find((img) => typeof img === 'object' && img !== null && 'publicId' in img && img.publicId === publicId);
                return {
                    url: found && typeof found === 'object' && 'url' in found ? found.url : '',
                    publicId,
                };
            }),
            ...uploadedImages.map((img) => ({ url: img.url, publicId: img.publicId })),
        ];
    }
    const updatedMenuItem = yield menuModel_1.default.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        status: 'success',
        data: {
            menuItem: updatedMenuItem,
        },
    });
}));
exports.deleteMenuItem = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const menuItem = yield menuModel_1.default.findById(req.params.id);
    if (!menuItem) {
        throw new appError_1.AppError('No menu item found with that ID', 404);
    }
    // Delete all menu item images
    const imagesArray = Array.isArray(menuItem.images) ? menuItem.images : [];
    const imagesToDelete = imagesArray.filter((img) => {
        if (typeof img === 'object' && img !== null && 'publicId' in img) {
            return true;
        }
        return false;
    });
    yield Promise.all(imagesToDelete.map((img) => {
        if (typeof img === 'object' && img !== null && 'publicId' in img) {
            return (0, uploadService_1.deleteImage)(img.publicId);
        }
        return Promise.resolve();
    }));
    yield menuModel_1.default.findByIdAndDelete(req.params.id);
    res.status(204).json({
        status: 'success',
        data: null,
    });
}));
// Order Management
exports.getOrders = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, status, startDate, endDate, customer } = req.query;
    const query = {};
    if (status) {
        query.status = status;
    }
    if (startDate && endDate) {
        query.createdAt = {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
        };
    }
    if (customer) {
        query.user = customer;
    }
    const orders = yield orderModel_1.default.find(query)
        .populate('user', 'fullName email')
        .sort('-createdAt')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    const total = yield orderModel_1.default.countDocuments(query);
    res.status(200).json({
        status: 'success',
        results: orders.length,
        total,
        data: {
            orders,
        },
    });
}));
// User Management
exports.getUsers = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, search } = req.query;
    const query = {};
    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];
    }
    const users = yield userModel_1.default.find(query)
        .select('-password')
        .sort('-createdAt')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    const total = yield userModel_1.default.countDocuments(query);
    res.status(200).json({
        status: 'success',
        results: users.length,
        total,
        data: {
            users,
        },
    });
}));
exports.updateUserRole = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { role } = req.body;
    const user = yield userModel_1.default.findByIdAndUpdate(req.params.id, { role }, {
        new: true,
        runValidators: true,
    }).select('-password');
    if (!user) {
        throw new appError_1.AppError('No user found with that ID', 404);
    }
    res.status(200).json({
        status: 'success',
        data: {
            user,
        },
    });
}));
// Review Management
exports.getReviews = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, status } = req.query;
    const query = {};
    if (status) {
        query.status = status;
    }
    const reviews = yield reviewModel_1.default.find(query)
        .populate('user', 'fullName')
        .populate('menuItem', 'name')
        .sort('-createdAt')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    const total = yield reviewModel_1.default.countDocuments(query);
    res.status(200).json({
        status: 'success',
        results: reviews.length,
        total,
        data: {
            reviews,
        },
    });
}));
// Analytics endpoints
exports.getAnalytics = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const [monthlySales, topMenuItems, salesByCategory, customerDemographics, inventoryStatus,] = yield Promise.all([
        (0, analyticsService_1.getMonthlySales)(),
        (0, analyticsService_1.getTopMenuItems)(),
        (0, analyticsService_1.getSalesByCategory)(),
        (0, analyticsService_1.getCustomerDemographics)(),
        (0, analyticsService_1.getInventoryStatus)(),
    ]);
    res.status(200).json({
        status: 'success',
        data: {
            monthlySales,
            topMenuItems,
            salesByCategory,
            customerDemographics,
            inventoryStatus,
        },
    });
}));
// Get specific analytics
exports.getMonthlySalesData = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const monthlySales = yield (0, analyticsService_1.getMonthlySales)();
    res.status(200).json({
        status: 'success',
        data: {
            monthlySales,
        },
    });
}));
exports.getTopMenuItemsData = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { limit } = req.query;
    const topMenuItems = yield (0, analyticsService_1.getTopMenuItems)(Number(limit) || 10);
    res.status(200).json({
        status: 'success',
        data: {
            topMenuItems,
        },
    });
}));
exports.getSalesByCategoryData = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const salesByCategory = yield (0, analyticsService_1.getSalesByCategory)();
    res.status(200).json({
        status: 'success',
        data: {
            salesByCategory,
        },
    });
}));
exports.getCustomerDemographicsData = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const customerDemographics = yield (0, analyticsService_1.getCustomerDemographics)();
    res.status(200).json({
        status: 'success',
        data: {
            customerDemographics,
        },
    });
}));
exports.getInventoryStatusData = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const inventoryStatus = yield (0, analyticsService_1.getInventoryStatus)();
    res.status(200).json({
        status: 'success',
        data: {
            inventoryStatus,
        },
    });
}));
