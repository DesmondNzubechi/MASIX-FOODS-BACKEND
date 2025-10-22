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
const orderSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'users',
        required: false, // Made optional for unauthenticated users
    },
    customerInfo: {
        fullName: {
            type: String,
            required: function () { return !this.user; }, // Required only if no user
        },
        email: {
            type: String,
            required: function () { return !this.user; }, // Required only if no user
            lowercase: true,
        },
        phoneNumber: {
            type: String,
            required: function () { return !this.user; }, // Required only if no user
        },
    },
    items: [
        {
            menuItem: {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: 'Menu',
                required: [true, 'Order item must have a menu item'],
            },
            quantity: {
                type: Number,
                required: [true, 'Order item must have a quantity'],
                min: [1, 'Quantity must be at least 1'],
            },
            price: {
                type: Number,
                required: [true, 'Order item must have a name'],
                min: [0, 'Price cannot be negative'],
            },
            name: {
                type: String,
                required: [true, 'Order item must have a name'],
            },
            specialInstructions: {
                type: String,
            },
        },
    ],
    totalAmount: {
        type: Number,
        required: [true, 'Order must have a total amount'],
        min: [0, 'Total amount cannot be negative'],
    },
    deliveryAddress: {
        street: {
            type: String,
            required: [true, 'Delivery address must have a street'],
        },
        city: {
            type: String,
            required: [true, 'Delivery address must have a city'],
        },
        state: {
            type: String,
            required: [true, 'Delivery address must have a state'],
        },
        country: {
            type: String,
            required: [true, 'Delivery address must have a country'],
        },
        zipCode: {
            type: String,
            required: [true, 'Delivery address must have a zip code'],
        },
        phoneNumber: {
            type: String,
            required: [true, 'Delivery address must have a phone number'],
        },
        deliveryInstructions: {
            type: String,
        },
    },
    orderType: {
        type: String,
        enum: ['delivery', 'pickup'],
        required: [true, 'Order must have an order type'],
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'picked_up', 'cancelled'],
        default: 'pending',
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending',
    },
    paymentMethod: {
        type: String,
        enum: ['paystack', 'cash_on_delivery'],
        required: [true, 'Order must have a payment method'],
    },
    deliveryFee: {
        type: Number,
        required: [true, 'Order must have a delivery fee'],
        min: [0, 'Delivery fee cannot be negative'],
        default: 0,
    },
    estimatedDelivery: {
        type: Date,
    },
    estimatedPickup: {
        type: Date,
    },
    paymentReference: {
        type: String,
        index: true,
    },
}, {
    timestamps: true,
});
//indexes for better query performance
orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
const Order = mongoose_1.default.model('Order', orderSchema);
exports.default = Order;
