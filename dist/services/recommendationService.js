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
exports.getTrendingMenuItems = exports.getTrendingProducts = exports.getPersonalizedRecommendations = exports.getSimilarMenuItems = exports.getPopularMenuItems = void 0;
const menuModel_1 = __importDefault(require("../models/menuModel"));
const orderModel_1 = __importDefault(require("../models/orderModel"));
const appError_1 = require("../errors/appError");
// Get popular menu items based on sales
const getPopularMenuItems = (limit = 10) => __awaiter(void 0, void 0, void 0, function* () {
    const popularMenuItems = yield orderModel_1.default.aggregate([
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.product',
                totalSold: { $sum: '$items.quantity' },
            },
        },
        { $sort: { totalSold: -1 } },
        { $limit: limit },
        {
            $lookup: {
                from: 'menus',
                localField: '_id',
                foreignField: '_id',
                as: 'product',
            },
        },
        { $unwind: '$product' },
        {
            $project: {
                _id: '$product._id',
                name: '$product.name',
                price: '$product.price',
                images: '$product.images',
                totalSold: 1,
            },
        },
    ]);
    return popularMenuItems;
});
exports.getPopularMenuItems = getPopularMenuItems;
// Get similar menu items based on category and price range
const getSimilarMenuItems = (menuItemId, limit = 5) => __awaiter(void 0, void 0, void 0, function* () {
    const menuItem = yield menuModel_1.default.findById(menuItemId);
    if (!menuItem) {
        throw new appError_1.AppError('Menu item not found', 404);
    }
    const similarMenuItems = yield menuModel_1.default.find({
        _id: { $ne: menuItemId },
        category: menuItem.category,
        price: {
            $gte: menuItem.price * 0.7,
            $lte: menuItem.price * 1.3,
        },
    })
        .limit(limit)
        .select('name price images category');
    return similarMenuItems;
});
exports.getSimilarMenuItems = getSimilarMenuItems;
// Get personalized recommendations based on user's order history
const getPersonalizedRecommendations = (userId, limit = 10) => __awaiter(void 0, void 0, void 0, function* () {
    // Get user's order history
    const userOrders = yield orderModel_1.default.find({ user: userId })
        .populate('items.product');
    if (userOrders.length === 0) {
        // If no order history, return popular menus
        return (0, exports.getPopularMenuItems)(limit);
    }
    // Extract categories from user's orders
    const userCategories = new Set();
    userOrders.forEach(order => {
        order.items.forEach(item => {
            if (typeof item.product === 'object' && item.product !== null && 'category' in item.product) {
                userCategories.add(item.product.category);
            }
        });
    });
    // Get menus from user's preferred categories
    const recommendations = yield menuModel_1.default.find({
        category: { $in: Array.from(userCategories) },
        _id: {
            $nin: userOrders.flatMap(order => order.items.map(item => (typeof item.product === 'object' && item.product !== null && '_id' in item.product ? item.product._id : undefined))),
        },
    })
        .sort('-createdAt')
        .limit(limit)
        .select('name price images category');
    return recommendations;
});
exports.getPersonalizedRecommendations = getPersonalizedRecommendations;
// Get trending menus (menus with recent sales)
const getTrendingProducts = (limit = 10) => __awaiter(void 0, void 0, void 0, function* () {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const trendingProducts = yield orderModel_1.default.aggregate([
        {
            $match: {
                createdAt: { $gte: thirtyDaysAgo },
                status: { $ne: 'cancelled' },
            },
        },
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.product',
                recentSales: { $sum: '$items.quantity' },
            },
        },
        { $sort: { recentSales: -1 } },
        { $limit: limit },
        {
            $lookup: {
                from: 'menus',
                localField: '_id',
                foreignField: '_id',
                as: 'product',
            },
        },
        { $unwind: '$product' },
        {
            $project: {
                _id: '$product._id',
                name: '$product.name',
                price: '$product.price',
                images: '$product.images',
                recentSales: 1,
            },
        },
    ]);
    return trendingProducts;
});
exports.getTrendingProducts = getTrendingProducts;
// Get trending menu items based on recent sales
const getTrendingMenuItems = (limit = 10) => __awaiter(void 0, void 0, void 0, function* () {
    const trendingMenuItems = yield orderModel_1.default.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                }
            }
        },
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.product',
                recentSales: { $sum: '$items.quantity' }
            }
        },
        {
            $lookup: {
                from: 'menus',
                localField: '_id',
                foreignField: '_id',
                as: 'product'
            }
        },
        { $unwind: '$product' },
        {
            $project: {
                _id: '$product._id',
                name: '$product.name',
                price: '$product.price',
                images: '$product.images',
                recentSales: 1,
            },
        },
        { $sort: { recentSales: -1 } },
        { $limit: limit }
    ]);
    return trendingMenuItems;
});
exports.getTrendingMenuItems = getTrendingMenuItems;
