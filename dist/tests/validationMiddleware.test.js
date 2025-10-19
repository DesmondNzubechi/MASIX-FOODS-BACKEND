"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const validationMiddleware_1 = require("../middleware/validationMiddleware");
const validationMiddleware_2 = require("../middleware/validationMiddleware");
// Mock request, response, and next function
const createMockRequest = (body) => ({
    body
});
const createMockResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
});
const createMockNext = () => jest.fn();
describe('Validation Middleware Tests', () => {
    let mockReq;
    let mockRes;
    let mockNext;
    beforeEach(() => {
        mockReq = createMockRequest({});
        mockRes = createMockResponse();
        mockNext = createMockNext();
    });
    describe('Product Validation', () => {
        it('should pass validation for valid product data', () => {
            mockReq.body = {
                name: 'Test Product',
                description: 'This is a test product description that is long enough',
                price: 99.99,
                category: 'Electronics',
                stock: 10,
                images: ['image1.jpg', 'image2.jpg'],
                featured: false,
                discount: 10
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.menuValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith();
        });
        it('should fail validation when required fields are missing', () => {
            mockReq.body = {
                name: 'Test Product',
                // Missing description, price, category, stock, images
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.menuValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Product description is required',
                statusCode: 400
            }));
        });
        it('should fail validation when price is negative', () => {
            mockReq.body = {
                name: 'Test Product',
                description: 'This is a test product description',
                price: -10,
                category: 'Electronics',
                stock: 10,
                images: ['image1.jpg']
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.menuValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Product price is required',
                statusCode: 400
            }));
        });
    });
    describe('User Registration Validation', () => {
        it('should pass validation for valid registration data', () => {
            mockReq.body = {
                fullName: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
                confirmPassword: 'password123'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.registerValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith();
        });
        it('should fail validation when email is invalid', () => {
            mockReq.body = {
                fullName: 'John Doe',
                email: 'invalid-email',
                password: 'password123',
                confirmPassword: 'password123'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.registerValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Please provide a valid email address',
                statusCode: 400
            }));
        });
        it('should fail validation when passwords do not match', () => {
            mockReq.body = {
                fullName: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
                confirmPassword: 'differentpassword'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.registerValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Password and confirm password must match',
                statusCode: 400
            }));
        });
    });
    describe('User Login Validation', () => {
        it('should pass validation for valid login data', () => {
            mockReq.body = {
                email: 'john@example.com',
                password: 'password123'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.loginValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith();
        });
        it('should fail validation when email is missing', () => {
            mockReq.body = {
                password: 'password123'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.loginValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Please provide a valid email address',
                statusCode: 400
            }));
        });
    });
    describe('Order Creation Validation', () => {
        it('should pass validation for valid order data', () => {
            mockReq.body = {
                items: [
                    {
                        product: 'productId123',
                        quantity: 2,
                        price: 50.00
                    }
                ],
                deliveryAddress: {
                    street: '123 Main Street',
                    city: 'New York',
                    state: 'NY',
                    country: 'USA',
                    zipCode: '10001',
                    phoneNumber: '1234567890'
                },
                paymentMethod: 'paystack',
                orderType: 'delivery'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.createOrderValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith();
        });
        it('should fail validation when items are missing', () => {
            mockReq.body = {
                deliveryAddress: {
                    street: '123 Main Street',
                    city: 'New York',
                    state: 'NY',
                    country: 'USA',
                    zipCode: '10001',
                    phoneNumber: '1234567890'
                },
                paymentMethod: 'paystack',
                orderType: 'delivery'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.createOrderValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Order items are required',
                statusCode: 400
            }));
        });
    });
    describe('Review Creation Validation', () => {
        it('should pass validation for valid review data', () => {
            mockReq.body = {
                productId: 'productId123',
                rating: 5,
                title: 'Great Product',
                comment: 'This is an excellent product that exceeded my expectations. Highly recommended!'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.createReviewValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith();
        });
        it('should fail validation when rating is out of range', () => {
            mockReq.body = {
                productId: 'productId123',
                rating: 6,
                title: 'Great Product',
                comment: 'This is an excellent product.'
            };
            const middleware = (0, validationMiddleware_1.validateRequestBody)(validationMiddleware_2.createReviewValidationRules);
            middleware(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Rating is required',
                statusCode: 400
            }));
        });
    });
});
