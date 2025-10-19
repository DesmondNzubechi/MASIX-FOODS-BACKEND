import { Request, Response, NextFunction } from 'express';
import { validateRequestBody } from '../middleware/validationMiddleware';
import { 
  menuValidationRules, 
  registerValidationRules, 
  loginValidationRules,
  createOrderValidationRules,
  createReviewValidationRules
} from '../middleware/validationMiddleware';

// Mock request, response, and next function
const createMockRequest = (body: any): Partial<Request> => ({
  body
});

const createMockResponse = (): Partial<Response> => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

const createMockNext = (): NextFunction => jest.fn();

describe('Validation Middleware Tests', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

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

      const middleware = validateRequestBody(menuValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should fail validation when required fields are missing', () => {
      mockReq.body = {
        name: 'Test Product',
        // Missing description, price, category, stock, images
      };

      const middleware = validateRequestBody(menuValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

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

      const middleware = validateRequestBody(menuValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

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

      const middleware = validateRequestBody(registerValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should fail validation when email is invalid', () => {
      mockReq.body = {
        fullName: 'John Doe',
        email: 'invalid-email',
        password: 'password123',
        confirmPassword: 'password123'
      };

      const middleware = validateRequestBody(registerValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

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

      const middleware = validateRequestBody(registerValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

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

      const middleware = validateRequestBody(loginValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should fail validation when email is missing', () => {
      mockReq.body = {
        password: 'password123'
      };

      const middleware = validateRequestBody(loginValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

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

      const middleware = validateRequestBody(createOrderValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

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

      const middleware = validateRequestBody(createOrderValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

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

      const middleware = validateRequestBody(createReviewValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should fail validation when rating is out of range', () => {
      mockReq.body = {
        productId: 'productId123',
        rating: 6,
        title: 'Great Product',
        comment: 'This is an excellent product.'
      };

      const middleware = validateRequestBody(createReviewValidationRules);
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Rating is required',
        statusCode: 400
      }));
    });
  });

}); 