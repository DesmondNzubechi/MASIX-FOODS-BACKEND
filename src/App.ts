import express, { Response, Request, NextFunction } from "express";
import globalErrorHandler from "./errors/errorController";
import authRoute from "./routes/authRoute";
import userRoute from "./routes/userRoute";
import menuRoutes from "./routes/menuRoutes";
import orderRoute from "./routes/orderRoute";
import paymentRoute from "./routes/paymentRoutes";
import reviewRoute from "./routes/reviewRoutes";
import adminRoute from "./routes/adminRoutes";
import recommendationRoute from "./routes/recommendationRoutes";
import imageUploadRoute from "./routes/imageUploadRoutes";
import notificationRoute from "./routes/notificationRoutes";
import newsletterRoute from "./routes/newsletterRoutes";
import contactRoute from "./routes/contactRoutes";
import cookieParser from "cookie-parser";
import cors from "cors";
import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import path from "path";
import session from "express-session";
import passport from "./config/passport";

import { config } from "dotenv";
 
config({ path: "./config.env" });

const { ORIGIN_URL } = process.env;

if (!ORIGIN_URL) {
  throw new Error("Make sure that the origin url and the port is defined");
}

const app = express();

// CORS configuration
const corsOptions = {
  origin: [ORIGIN_URL, 'http://localhost:3000', 'http://localhost:8080'],
  credentials: true,
  methods: "GET,POST,DELETE,PATCH",
  allowedHeaders: "Content-Type, Authorization, api_key",
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(cookieParser());

// Special handling for payment webhook
app.use('/api/v1/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'none' as const,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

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

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Routes
app.get("/", (req: Request, res: Response) => {
  res.send("Masixfoods API IS WORKING");
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/user", userRoute);
app.use("/api/v1/menu", menuRoutes);
app.use("/api/v1/orders", orderRoute);
app.use("/api/v1/payments", paymentRoute);
app.use("/api/v1/reviews", reviewRoute);
app.use("/api/v1/admin", adminRoute);
app.use("/api/v1/recommendations", recommendationRoute);
app.use("/api/v1/upload", imageUploadRoute);
app.use("/api/v1/notifications", notificationRoute);
app.use("/api/v1/newsletter", newsletterRoute);
app.use("/api/v1/contact", contactRoute);
  
// Error handling
app.all("*", (req: Request, res: Response, next: NextFunction) => {
  throw new Error("This route does not exist");
}); 

app.use(globalErrorHandler);

export default app;
