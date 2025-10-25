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
exports.getInventoryStatus = exports.getCustomerDemographics = exports.getSalesByCategory = exports.getTopMenuItemsData = exports.getTopMenuItems = exports.getMonthlySales = void 0;
const orderModel_1 = __importDefault(require("../models/orderModel"));
const menuModel_1 = __importDefault(require("../models/menuModel"));
const date_fns_1 = require("date-fns");
// Get sales data for the last 12 months
const getMonthlySales = () => __awaiter(void 0, void 0, void 0, function* () {
    const twelveMonthsAgo = (0, date_fns_1.subMonths)(new Date(), 11);
    const startDate = (0, date_fns_1.startOfMonth)(twelveMonthsAgo);
    const monthlySales = yield orderModel_1.default.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate },
                status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
            },
        },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                },
                totalSales: { $sum: '$totalAmount' },
                orderCount: { $sum: 1 },
            },
        },
        {
            $sort: {
                '_id.year': 1,
                '_id.month': 1,
            },
        },
    ]);
    return monthlySales.map(sale => ({
        month: (0, date_fns_1.format)(new Date(sale._id.year, sale._id.month - 1), 'MMM yyyy'),
        totalSales: sale.totalSales,
        orderCount: sale.orderCount,
    }));
});
exports.getMonthlySales = getMonthlySales;
// Get top selling menu items
const getTopMenuItems = (limit = 10) => __awaiter(void 0, void 0, void 0, function* () {
    const topMenuItems = yield orderModel_1.default.aggregate([
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.menuItem',
                totalSold: { $sum: '$items.quantity' },
                totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
            },
        },
        { $sort: { totalSold: -1 } },
        { $limit: limit },
        {
            $lookup: {
                from: 'menus',
                localField: '_id',
                foreignField: '_id',
                as: 'menuItem',
            },
        },
        { $unwind: '$menuItem' },
        {
            $project: {
                _id: '$menuItem._id',
                name: '$menuItem.name',
                totalSold: 1,
                totalRevenue: 1,
            },
        },
    ]);
    return topMenuItems;
});
exports.getTopMenuItems = getTopMenuItems;
// Get top menu items data for admin dashboard
const getTopMenuItemsData = () => __awaiter(void 0, void 0, void 0, function* () {
    return yield (0, exports.getTopMenuItems)(10);
});
exports.getTopMenuItemsData = getTopMenuItemsData;
// Get sales by category
const getSalesByCategory = () => __awaiter(void 0, void 0, void 0, function* () {
    const salesByCategory = yield orderModel_1.default.aggregate([
        { $unwind: '$items' },
        {
            $lookup: {
                from: 'menus',
                localField: 'items.product',
                foreignField: '_id',
                as: 'menuItem',
            },
        },
        { $unwind: '$menuItem' },
        {
            $group: {
                _id: '$product.category',
                totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
                totalItems: { $sum: '$items.quantity' },
            },
        },
        { $sort: { totalSales: -1 } },
    ]);
    return salesByCategory;
});
exports.getSalesByCategory = getSalesByCategory;
// Get customer demographics
const getCustomerDemographics = () => __awaiter(void 0, void 0, void 0, function* () {
    const customerDemographics = yield orderModel_1.default.aggregate([
        {
            $lookup: {
                from: 'users',
                localField: 'user',
                foreignField: '_id',
                as: 'user',
            },
        },
        { $unwind: '$user' },
        {
            $group: {
                _id: {
                    country: '$shippingAddress.country',
                    city: '$shippingAddress.city',
                },
                customerCount: { $addToSet: '$user._id' },
                totalOrders: { $sum: 1 },
                totalSpent: { $sum: '$totalAmount' },
            },
        },
        {
            $project: {
                _id: 0,
                country: '$_id.country',
                city: '$_id.city',
                customerCount: { $size: '$customerCount' },
                totalOrders: 1,
                totalSpent: 1,
            },
        },
        { $sort: { totalSpent: -1 } },
    ]);
    return customerDemographics;
});
exports.getCustomerDemographics = getCustomerDemographics;
// Get inventory status
const getInventoryStatus = () => __awaiter(void 0, void 0, void 0, function* () {
    const inventoryStatus = yield menuModel_1.default.aggregate([
        {
            $group: {
                _id: '$category',
                totalMenuItems: { $sum: 1 },
                lowStock: {
                    $sum: {
                        $cond: [{ $lt: ['$stock', 10] }, 1, 0],
                    },
                },
                outOfStock: {
                    $sum: {
                        $cond: [{ $eq: ['$stock', 0] }, 1, 0],
                    },
                },
                totalValue: { $sum: { $multiply: ['$price', '$stock'] } },
            },
        },
        {
            $project: {
                _id: 0,
                category: '$_id',
                totalMenuItems: 1,
                lowStock: 1,
                outOfStock: 1,
                totalValue: 1,
            },
        },
        { $sort: { totalValue: -1 } },
    ]);
    return inventoryStatus;
});
exports.getInventoryStatus = getInventoryStatus;
