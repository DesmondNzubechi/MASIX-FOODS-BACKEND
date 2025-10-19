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
exports.getTrendingMenuItems = exports.getPersonalizedRecommendations = exports.getSimilarMenuItems = exports.getPopularMenuItems = void 0;
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const recommendationService_1 = require("../services/recommendationService");
// Get popular menu items
exports.getPopularMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { limit } = req.query;
    const menuItems = yield (0, recommendationService_1.getPopularMenuItems)(Number(limit) || 10);
    res.status(200).json({
        status: 'success',
        results: menuItems.length,
        data: {
            menuItems,
        },
    });
}));
// Get similar menu items
exports.getSimilarMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { menuItemId } = req.params;
    const { limit } = req.query;
    const menuItems = yield (0, recommendationService_1.getSimilarMenuItems)(menuItemId, Number(limit) || 5);
    res.status(200).json({
        status: 'success',
        results: menuItems.length,
        data: {
            menuItems,
        },
    });
}));
// Get personalized recommendations
exports.getPersonalizedRecommendations = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { limit } = req.query;
    const menuItems = yield (0, recommendationService_1.getPersonalizedRecommendations)(String(req.user._id), Number(limit) || 10);
    res.status(200).json({
        status: 'success',
        results: menuItems.length,
        data: {
            menuItems,
        },
    });
}));
// Get trending menu items
exports.getTrendingMenuItems = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { limit } = req.query;
    const menuItems = yield (0, recommendationService_1.getTrendingMenuItems)(Number(limit) || 10);
    res.status(200).json({
        status: 'success',
        results: menuItems.length,
        data: {
            menuItems,
        },
    });
}));
