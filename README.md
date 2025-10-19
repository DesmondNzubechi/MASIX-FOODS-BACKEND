# Masixfoods Backend API

A robust, scalable backend API for Masixfoods restaurant ordering system. Built with **Node.js**, **Express**, and **TypeScript**, this API provides comprehensive functionality for user management, menu management, orders, payments, reviews, notifications, and more.

## 🚀 Features

### Core Functionality
- **🔐 Authentication & Authorization**
  - JWT-based authentication
  - OAuth integration (Google, Facebook, Apple)
  - Role-based access control (User, Admin, Super-Admin)
  - Email verification system
  - Password reset functionality

- **🍽️ Restaurant Features**
  - Menu item management with categories
  - Order management and tracking (delivery/pickup)
  - Order status management
  - Menu item reviews and ratings
  - Food recommendations
  - Delivery address management

- **💳 Payment Integration**
  - Paystack payment gateway
  - Multiple payment methods
  - Payment webhook handling
  - Order status management

- **📧 Communication**
  - Email notifications
  - Order confirmations
  - Password reset emails
  - Marketing communications
  - Newsletter subscription and broadcasts

- **🖼️ Media Management**
  - Cloudinary integration for image uploads
  - Multi-image upload support
  - Image optimization and CDN
  - Event image upload utilities

### Technical Features
- **📚 API Documentation** - Swagger/OpenAPI 3.0
- **🧪 Testing** - Jest and Supertest for unit and integration tests
- **🔒 Security** - CORS, rate limiting, input validation
- **📊 Analytics** - User behavior tracking and analytics
- **🚚 Delivery** - Delivery fee calculation and tracking
- **🔔 Notifications** - Real-time notification system
 - **🧾 Invoices** - PDF generation support (via PDFKit)

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT, Passport.js
- **File Upload**: Multer, Cloudinary
- **Payment**: Paystack
- **Email**: Nodemailer
- **Testing**: Jest, Supertest
- **Documentation**: Swagger/OpenAPI
 - **OAuth**: Passport (Google OAuth 2.0)

### Development Tools
- **Package Manager**: npm
- **Process Manager**: Nodemon (development)
- **Code Quality**: TypeScript compiler
- **Environment**: dotenv

## 📁 Project Structure

```
src/
├── App.ts                    # Main Express application setup
├── Server.ts                 # Server entry point and database connection
│
├── controllers/              # Business logic controllers
│   ├── adminController.ts    # Admin-specific operations
│   ├── authController.ts     # Authentication logic
│   ├── couponController.ts   # Coupon management
│   ├── orderController.ts    # Order processing
│   ├── paymentController.ts  # Payment handling
│   ├── productController.ts  # Product management
│   ├── reviewController.ts   # Review system
│   ├── userController.ts     # User management
│   └── wishlistController.ts # Wishlist operations
│
├── models/                   # Mongoose data models
│   ├── userModel.ts          # User schema
│   ├── productModel.ts       # Product schema
│   ├── orderModel.ts         # Order schema
│   ├── reviewModel.ts        # Review schema
│   ├── couponModel.ts        # Coupon schema
│   ├── paymentModel.ts       # Payment schema
│   ├── wishlistModel.ts      # Wishlist schema
│   └── notificationModel.ts  # Notification schema
│
├── routes/                   # API route definitions
│   ├── adminRoutes.ts        # Admin endpoints
│   ├── authRoute.ts          # Authentication routes
│   ├── orderRoute.ts         # Order management
│   ├── paymentRoutes.ts      # Payment processing
│   ├── productRoute.ts       # Product operations
│   ├── reviewRoutes.ts       # Review system
│   ├── userRoute.ts          # User management
│   └── wishlistRoutes.ts     # Wishlist operations
│
├── middleware/               # Custom middleware
│   ├── authMiddleware.ts     # Authentication middleware
│   └── validationMiddleware.ts # Input validation
│
├── services/                 # External service integrations
│   ├── emailService.ts       # Email functionality
│   ├── paymentService.ts     # Payment processing
│   ├── paystackService.ts    # Paystack integration
│   ├── uploadService.ts      # File upload handling
│   ├── notificationService.ts # Notification system
│   ├── newsletterService.ts  # Newsletter subscription & emails
│   └── recommendationService.ts # Product recommendations
│
├── utils/                    # Utility functions
│   ├── appResponse.ts        # Standardized API responses
│   ├── catchAsync.ts         # Error handling wrapper
│   ├── sendEmail.ts          # Email utilities
│   └── uploadToCloudinary.ts # Cloudinary integration
│
├── errors/                   # Error handling
│   ├── appError.ts           # Custom error classes
│   └── errorController.ts    # Global error handler
│
├── config/                   # Configuration files
│   └── passport.ts           # Passport authentication config
│
├── interfaces/               # TypeScript interfaces
├── types/                    # Type definitions
└── tests/                    # Test files
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MongoDB database
- Cloudinary account
- Paystack account (for payments)
 - Google Cloud Console project (for OAuth)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd UNISHOPPING-BACKEND
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `config.env` file in the project root (same level as `package.json`):
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # Database
   DATABASE_URL=mongodb://localhost:27017/unishopping
   
   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRES_IN=20d
   JWT_COOKIE_EXPIRES=10
   
   # Email Configuration
   EMAIL_USERNAME=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=465
   EMAIL_FROM=your_email@gmail.com
   
   # CORS
   ORIGIN_URL=http://localhost:3000
   
   # Cloudinary Configuration
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
   
   # Paystack Configuration
   PAYSTACK_SECRET_KEY=your_paystack_secret_key
   PAYSTACK_PUBLIC_KEY=your_paystack_public_key
    
    # Google OAuth Configuration
    GOOGLE_CLIENT_ID=your_google_client_id
    GOOGLE_CLIENT_SECRET=your_google_client_secret
    GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback
    
    # Session
    SESSION_SECRET=your_session_secret
    
    # Backend URL
    backendUrl=http://localhost:5000
   ```

4. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production build
   npm run build
   npm start
   ```

### Available Scripts

From `package.json`:

```bash
# Compile TypeScript to dist/
npm run build

# Start compiled server (expects dist/Server.js)
npm start

# Start in development with ts watching
npm run dev
 
# Clean build artifacts
npm run clean

# Run tests
npm test
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | User login |
| `POST` | `/auth/logout` | User logout |
| `PATCH` | `/auth/updateMe` | Update user profile |
| `PATCH` | `/auth/changePassword` | Change password |
| `POST` | `/auth/forgotPassword` | Request password reset |
| `PATCH` | `/auth/resetPassword/:token` | Reset password |
| `POST` | `/auth/verifyEmail` | Verify email address |

### Product Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/products` | Get all products (with filters) |
| `GET` | `/products/:id` | Get single product |
| `GET` | `/products/top` | Get top-rated products |
| `GET` | `/products/featured` | Get featured products |
| `POST` | `/products` | Create product (Admin) |
| `PATCH` | `/products/:id` | Update product (Admin) |
| `DELETE` | `/products/:id` | Delete product (Admin) |

### Order Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/orders` | Create new order |
| `GET` | `/orders/my-orders` | Get user's orders |
| `GET` | `/orders/:id` | Get single order |
| `PATCH` | `/orders/:id/status` | Update order status (Admin) |
| `PATCH` | `/orders/:id/payment` | Update payment status (Admin) |
| `PATCH` | `/orders/:id/cancel` | Cancel order |

### Payment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/payments/initialize` | Initialize payment |
| `POST` | `/payments/verify` | Verify payment |
| `POST` | `/payments/webhook` | Payment webhook |

### Wishlist Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/wishlist` | Add to wishlist |
| `GET`  | `/wishlist` | Get user's wishlist |
| `DELETE`| `/wishlist/:id` | Remove from wishlist |

### Newsletter Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/newsletter/subscribe` | Subscribe to newsletter |
| `POST` | `/newsletter/send` | Send newsletter (Admin) |
| `GET`  | `/newsletter` | List subscribers (Admin) |

### Notification Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/notifications` | List my notifications |
| `PATCH`| `/notifications/:id/read` | Mark as read |

### Contact Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/contact` | Submit contact form |
| `GET`  | `/contact` | List messages (Admin) |

### Image Upload Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/upload/images` | Upload one or more images (Cloudinary) |
| `POST` | `/upload/event-image` | Upload event image |

### Recommendation Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/recommendations` | Get personalized recommendations |

### Admin Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/users` | Get all users |
| `PATCH` | `/admin/users/:id` | Update user (Admin) |
| `DELETE` | `/admin/users/:id` | Delete user (Admin) |
| `POST` | `/admin/coupons` | Create coupon |
| `GET` | `/admin/coupons` | Get all coupons |
| `PATCH` | `/admin/coupons/:id` | Update coupon |
| `DELETE` | `/admin/coupons/:id` | Delete coupon |

### Review Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/products/:id/reviews` | Add product review |
| `GET` | `/products/:id/reviews` | Get product reviews |
| `PATCH` | `/reviews/:id` | Update review |
| `DELETE` | `/reviews/:id` | Delete review |

### Wishlist Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/wishlist` | Add to wishlist |
| `GET` | `/wishlist` | Get user's wishlist |
| `DELETE` | `/wishlist/:id` | Remove from wishlist |

## 🔐 Authentication

The API supports multiple authentication methods:

### JWT Authentication
```javascript
// Include JWT token in Authorization header
headers: {
  'Authorization': 'Bearer your_jwt_token_here'
}
```

### Cookie-based Authentication
```javascript
// Include credentials in requests
fetch('/api/v1/orders', {
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json'
  }
})
```

### OAuth Authentication
- Google OAuth 2.0

#### Dual Authentication System

UNISHOPPING supports both traditional email/password authentication and Google OAuth, allowing users to:

**1. Email/Password Registration & Login**
- Traditional registration with email verification
- Password-based login
- Password reset functionality
- Email verification system

**2. Google OAuth Authentication**
- One-click Google sign-in
- Automatic account creation for new users
- Account linking for existing users
- Profile picture integration

**3. Account Linking**
- Link Google account to existing email account
- Unlink Google account from email account
- Seamless switching between authentication methods

#### Google OAuth Implementation

**Frontend Integration:**
```javascript
// Redirect user to Google OAuth
const initiateGoogleLogin = () => {
  window.location.href = 'http://localhost:5000/api/v1/auth/google';
};

// Handle OAuth callback
const handleOAuthCallback = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const message = urlParams.get('message');
  
  if (message === 'Google login successful') {
    // User successfully authenticated
    console.log('Google login successful');
    // Redirect to dashboard or home page
    window.location.href = '/dashboard';
  } else if (message === 'Authentication failed') {
    // Handle authentication failure
    console.error('Google authentication failed');
    // Show error message to user
  }
};

// Link Google account to existing account
const linkGoogleAccount = async (email, password) => {
  try {
    const response = await fetch('/api/v1/auth/link-google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (response.ok) {
      // Proceed with Google OAuth
      window.location.href = 'http://localhost:5000/api/v1/auth/google';
    }
  } catch (error) {
    console.error('Failed to link account:', error);
  }
};

// Unlink Google account
const unlinkGoogleAccount = async () => {
  try {
    const response = await fetch('/api/v1/auth/unlink-google', {
      method: 'POST',
      credentials: 'include'
    });
    
    if (response.ok) {
      console.log('Google account unlinked successfully');
    }
  } catch (error) {
    console.error('Failed to unlink account:', error);
  }
};
```

**Backend Endpoints:**
- `POST /api/v1/auth/register` - Email/password registration
- `POST /api/v1/auth/login` - Email/password login
- `GET /api/v1/auth/google` - Initiate Google OAuth
- `GET /api/v1/auth/google/callback` - Google OAuth callback
- `GET /api/v1/auth/google/failure` - Google OAuth failure handler
- `POST /api/v1/auth/link-google` - Link Google account to existing account
- `POST /api/v1/auth/unlink-google` - Unlink Google account

**Environment Variables Required:**
```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback
```

For detailed steps, see: `GOOGLE_OAUTH_SETUP.md` and `DUAL_AUTHENTICATION_GUIDE.md`.

## 🧪 Testing

Run the test suite:
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- emailService.test.ts
```

The project uses Jest with TypeScript via `ts-jest`. See `jest.config.ts` for configuration. Integration tests use Supertest.

## 📖 API Documentation (Swagger)

Access the interactive API documentation:
```
http://localhost:5000/api-docs
```
The documentation is generated via `swagger-jsdoc` and served by `swagger-ui-express`. Static assets for Swagger UI are located in `src/public/api-docs/`.

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | Yes |
| `NODE_ENV` | Environment (development|production|test) | Yes |
| `DATABASE_URL` | MongoDB connection string | Yes |
| `ORIGIN_URL` | Allowed CORS origin | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `JWT_EXPIRES_IN` | JWT expiry duration (e.g. 20d) | Yes |
| `JWT_COOKIE_EXPIRES` | Cookie expiry in days | No |
| `EMAIL_USERNAME` | Email service username | Yes |
| `EMAIL_PASSWORD` | Email service password | Yes |
| `EMAIL_HOST` | SMTP host | Yes |
| `EMAIL_PORT` | SMTP port | Yes |
| `EMAIL_FROM` | Default From email | Yes |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Yes |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Yes |
| `CLOUD_NAME` | Cloudinary cloud name | Yes |
| `CLOUDINARY_URL` | Cloudinary connection URL | No |
| `PAYSTACK_SECRET_KEY` | Paystack secret key | Yes |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key | No |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Yes |
| `GOOGLE_CALLBACK_URL` | OAuth callback URL | Yes |
| `SESSION_SECRET` | Session secret for Passport | Yes |
| `backendUrl` | Base URL of this backend | Yes |

### Database Schema

The application uses MongoDB with the following main collections:
- **Users**: User accounts and profiles
- **Products**: Product catalog
- **Orders**: Order management
- **Reviews**: Product reviews
- **Coupons**: Discount codes
- **Payments**: Payment records
- **Wishlists**: User wishlists
- **Notifications**: System notifications

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production database
3. Set up SSL certificates
4. Configure reverse proxy (nginx)
5. Set up monitoring and logging

### Vercel Deployment

This repository includes `vercel.json` configured to deploy `dist/Server.js` using the Vercel Node runtime.

Steps:
1. Ensure a successful local production build: `npm run build` (generates `dist/`)
2. Create a Vercel project and link this repository
3. Set all required environment variables in Vercel Project Settings
4. Set the build command to `npm run build` and output uses `dist/Server.js`
5. Deploy

Note: `start` is not used on Vercel; Vercel handles the server via the build output and `vercel.json` routing.

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

Ensure you pass environment variables at runtime, e.g. with `--env-file ./config.env`.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write unit tests for new features
- Update API documentation
- Follow the existing code style
- Add proper error handling
 - Keep controllers thin; put integrations in `services/`
 - Reuse validators and middlewares where appropriate

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Desmond Nzubechukwu**

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact: [your-email@example.com]
- Documentation: [link-to-docs]

### Additional Guides

- Dual Authentication Guide: `DUAL_AUTHENTICATION_GUIDE.md`
- Google OAuth Setup: `GOOGLE_OAUTH_SETUP.md`
- Frontend Integration Guide: `FRONTEND_INTEGRATION_GUIDE.md`
- Newsletter Service Notes: `src/services/NEWSLETTER_README.md`
- Middleware Overview: `src/middleware/README.md`
- Services Overview: `src/services/README.md`
- Utils Overview: `src/utils/README.md`

## 🔄 Changelog

### Version 1.0.0
- Initial release
- Complete e-commerce functionality
- Payment integration
- User authentication system
- Admin dashboard
- API documentation
 - API documentation

## 🧩 Troubleshooting

- MongoDB connection error at startup
  - Verify `DATABASE_URL` and that MongoDB is running
- CORS errors in browser
  - Ensure `ORIGIN_URL` matches your frontend origin and CORS is enabled
- Cloudinary upload fails
  - Check `CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLOUDINARY_URL`
- Paystack webhook not firing
  - Expose a public URL (e.g. via ngrok) and set webhook to `/api/v1/payments/webhook`
- OAuth callback issues
  - Confirm `GOOGLE_CALLBACK_URL` matches configured redirect URI exactly

---
 
**UNISHOPPING Backend** - Powering modern e-commerce experiences with robust APIs and scalable architecture.
# MASIX-FOODS-BACKEND
