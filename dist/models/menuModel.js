"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const menuSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, "Menu item name is required"],
        trim: true,
    },
    description: {
        type: String,
        required: [true, "Menu item description is required"],
    },
    price: {
        type: Number,
        required: [true, "Menu item price is required"],
        min: [0, "Price cannot be negative"],
    },
    category: {
        type: String,
        required: [true, "Menu item category is required"],
    },
    images: [{
            type: String,
            required: [true, "At least one menu item image is required"],
        }],
    availability: {
        type: Boolean,
        required: [true, "Menu item availability is required"],
        default: true,
    },
    ratings: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
    },
    numReviews: {
        type: Number,
        default: 0,
    },
    reviews: [{
            user: {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: "User",
                required: true,
            },
            name: {
                type: String,
                required: true,
            },
            rating: {
                type: Number,
                required: true,
                min: 1,
                max: 5,
            },
            comment: {
                type: String,
                required: true,
            },
        }],
    featured: {
        type: Boolean,
        default: false,
    },
    discount: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    published: {
        type: Boolean,
        default: false,
    },
    // preparationTime: {
    //   type: Number,
    //   required: [true, "Preparation time is required"],
    //   min: [1, "Preparation time must be at least 1 minute"],
    //   default: 15,
    // },
    // allergens: [{
    //   type: String,
    // }],
    // isVegetarian: {
    //   type: Boolean,
    //   default: false,
    // },
    // isVegan: {
    //   type: Boolean,
    //   default: false,
    // },
    // isSpicy: {
    //   type: Boolean,
    //   default: false,
    // },
    // calories: {
    //   type: Number,
    //   min: 0,
    //},
}, {
    timestamps: true,
});
const Menu = (0, mongoose_1.model)("Menu", menuSchema);
exports.default = Menu;
