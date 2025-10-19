"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const paymentSchema = new mongoose_1.default.Schema({
    order: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    currency: {
        type: String,
        default: 'NGN',
    },
    paymentMethod: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded'],
        default: 'pending',
    },
    paymentReference: {
        type: String,
        required: true,
        unique: true,
    },
    paymentProvider: {
        type: String,
        enum: ['paystack'],
        required: true,
    },
    paymentProviderReference: {
        type: String,
        required: true,
    },
    metadata: {
        type: Map,
        of: mongoose_1.default.Schema.Types.Mixed,
    },
}, {
    timestamps: true,
});
exports.default = mongoose_1.default.model('Payment', paymentSchema);
