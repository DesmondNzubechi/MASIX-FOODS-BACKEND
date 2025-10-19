"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const notificationSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'users',
        required: [true, 'Notification must belong to a user'],
    },
    title: {
        type: String,
        required: [true, 'Notification must have a title'],
        trim: true,
    },
    message: {
        type: String,
        required: [true, 'Notification must have a message'],
        trim: true,
    },
    type: {
        type: String,
        enum: ['order_created', 'order_status_updated', 'order_cancelled', 'payment_completed', 'payment_failed', 'shipment_created', 'delivery_completed', 'general'],
        required: [true, 'Notification must have a type'],
    },
    relatedOrder: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Order',
    },
    relatedPayment: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Payment',
    },
    isRead: {
        type: Boolean,
        default: false,
    },
    metadata: {
        type: Map,
        of: mongoose_1.Schema.Types.Mixed,
    },
}, {
    timestamps: true,
});
// Add indexes for better query performance
notificationSchema.index({ user: 1 });
notificationSchema.index({ isRead: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ type: 1 });
const Notification = mongoose_1.default.model('Notification', notificationSchema);
exports.default = Notification;
