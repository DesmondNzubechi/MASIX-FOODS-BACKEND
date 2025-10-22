"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const errorController_1 = __importDefault(require("./errors/errorController"));
const authRoute_1 = __importDefault(require("./routes/authRoute"));
const userRoute_1 = __importDefault(require("./routes/userRoute"));
const menuRoutes_1 = __importDefault(require("./routes/menuRoutes"));
const orderRoute_1 = __importDefault(require("./routes/orderRoute"));
const paymentRoutes_1 = __importDefault(require("./routes/paymentRoutes"));
const reviewRoutes_1 = __importDefault(require("./routes/reviewRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const recommendationRoutes_1 = __importDefault(require("./routes/recommendationRoutes"));
const imageUploadRoutes_1 = __importDefault(require("./routes/imageUploadRoutes"));
const notificationRoutes_1 = __importDefault(require("./routes/notificationRoutes"));
const newsletterRoutes_1 = __importDefault(require("./routes/newsletterRoutes"));
const contactRoutes_1 = __importDefault(require("./routes/contactRoutes"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const express_session_1 = __importDefault(require("express-session"));
const passport_1 = __importDefault(require("./config/passport"));
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)({ path: "./config.env" });
const { ORIGIN_URL } = process.env;
if (!ORIGIN_URL) {
    throw new Error("Make sure that the origin url and the port is defined");
}
const app = (0, express_1.default)();
// CORS configuration
const corsOptions = {
    origin: [ORIGIN_URL, 'http://localhost:3000', 'http://localhost:8080'],
    credentials: true,
    methods: "GET,POST,DELETE,PATCH",
    allowedHeaders: "Content-Type, Authorization, api_key",
};
app.use((0, cors_1.default)(corsOptions));
app.options("*", (0, cors_1.default)(corsOptions));
app.use((0, cookie_parser_1.default)());
// Special handling for payment webhook
app.use('/api/v1/payments/webhook', express_1.default.raw({ type: 'application/json' }));
app.use(express_1.default.json());
// Session configuration
app.use((0, express_session_1.default)({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'none',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));
// Initialize Passport
app.use(passport_1.default.initialize());
app.use(passport_1.default.session());
// Swagger configuration
const swaggerOptions = {
    swaggerDefinition: {
        openapi: "3.0.0",
        info: {
            title: "Masixfoods API",
            version: "1.0.0",
            description: "API for Masixfoods restaurant ordering system",
        },
        servers: [
            {
                url: process.env.backendUrl,
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'User ID',
                        },
                        name: {
                            type: 'string',
                            description: 'User name',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email',
                        },
                        role: {
                            type: 'string',
                            enum: ['user', 'admin', 'super-admin'],
                            description: 'User role',
                        },
                        isEmailVerified: {
                            type: 'boolean',
                            description: 'Email verification status',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Account creation date',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Last update date',
                        },
                    },
                },
                MenuItem: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Menu item ID',
                        },
                        name: {
                            type: 'string',
                            description: 'Menu item name',
                        },
                        description: {
                            type: 'string',
                            description: 'Menu item description',
                        },
                        price: {
                            type: 'number',
                            description: 'Menu item price',
                        },
                        category: {
                            type: 'string',
                            description: 'Menu item category',
                        },
                        stock: {
                            type: 'integer',
                            description: 'Available stock',
                        },
                        images: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    url: {
                                        type: 'string',
                                        description: 'Image URL',
                                    },
                                    publicId: {
                                        type: 'string',
                                        description: 'Cloudinary public ID',
                                    },
                                },
                            },
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Menu item creation date',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Last update date',
                        },
                    },
                },
                Order: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Order ID',
                        },
                        user: {
                            type: 'string',
                            description: 'User ID',
                        },
                        items: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    product: {
                                        type: 'string',
                                        description: 'Menu item ID',
                                    },
                                    quantity: {
                                        type: 'integer',
                                        description: 'Quantity ordered',
                                    },
                                    price: {
                                        type: 'number',
                                        description: 'Price at time of order',
                                    },
                                },
                            },
                        },
                        totalAmount: {
                            type: 'number',
                            description: 'Total order amount',
                        },
                        status: {
                            type: 'string',
                            enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
                            description: 'Order status',
                        },
                        paymentStatus: {
                            type: 'string',
                            enum: ['pending', 'paid', 'failed'],
                            description: 'Payment status',
                        },
                        shippingAddress: {
                            type: 'object',
                            properties: {
                                street: {
                                    type: 'string',
                                    description: 'Street address',
                                },
                                city: {
                                    type: 'string',
                                    description: 'City',
                                },
                                state: {
                                    type: 'string',
                                    description: 'State/Province',
                                },
                                country: {
                                    type: 'string',
                                    description: 'Country',
                                },
                                zipCode: {
                                    type: 'string',
                                    description: 'Postal/ZIP code',
                                },
                            },
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Order creation date',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Last update date',
                        },
                    },
                },
                Review: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Review ID',
                        },
                        user: {
                            type: 'string',
                            description: 'User ID',
                        },
                        product: {
                            type: 'string',
                            description: 'Menu item ID',
                        },
                        rating: {
                            type: 'integer',
                            minimum: 1,
                            maximum: 5,
                            description: 'Rating (1-5)',
                        },
                        comment: {
                            type: 'string',
                            description: 'Review comment',
                        },
                        status: {
                            type: 'string',
                            enum: ['pending', 'approved', 'rejected'],
                            description: 'Review status',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Review creation date',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Last update date',
                        },
                    },
                },
                Notification: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Notification ID',
                        },
                        user: {
                            type: 'string',
                            description: 'User ID',
                        },
                        title: {
                            type: 'string',
                            description: 'Notification title',
                        },
                        message: {
                            type: 'string',
                            description: 'Notification message',
                        },
                        type: {
                            type: 'string',
                            enum: ['order_created', 'order_status_updated', 'order_cancelled', 'payment_completed', 'payment_failed', 'shipment_created', 'delivery_completed', 'general'],
                            description: 'Notification type',
                        },
                        relatedOrder: {
                            type: 'string',
                            description: 'Related order ID',
                        },
                        relatedPayment: {
                            type: 'string',
                            description: 'Related payment ID',
                        },
                        isRead: {
                            type: 'boolean',
                            description: 'Whether notification is read',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Creation timestamp',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Last update timestamp',
                        },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ["./src/routes/*.ts"],
};
const swaggerDocs = (0, swagger_jsdoc_1.default)(swaggerOptions);
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swaggerDocs));
// Routes
app.get("/", (req, res) => {
    res.send("Masixfoods API IS WORKING");
});
app.use("/api/v1/auth", authRoute_1.default);
app.use("/api/v1/user", userRoute_1.default);
app.use("/api/v1/menu", menuRoutes_1.default);
app.use("/api/v1/orders", orderRoute_1.default);
app.use("/api/v1/payments", paymentRoutes_1.default);
app.use("/api/v1/reviews", reviewRoutes_1.default);
app.use("/api/v1/admin", adminRoutes_1.default);
app.use("/api/v1/recommendations", recommendationRoutes_1.default);
app.use("/api/v1/upload", imageUploadRoutes_1.default);
app.use("/api/v1/notifications", notificationRoutes_1.default);
app.use("/api/v1/newsletter", newsletterRoutes_1.default);
app.use("/api/v1/contact", contactRoutes_1.default);
// Error handling
app.all("*", (req, res, next) => {
    throw new Error("This route does not exist");
});
app.use(errorController_1.default);
exports.default = app;
