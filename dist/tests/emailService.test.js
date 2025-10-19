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
Object.defineProperty(exports, "__esModule", { value: true });
exports.testEmailService = void 0;
const emailService_1 = require("../services/emailService");
// Mock order data for testing
const mockOrder = {
    _id: '507f1f77bcf86cd799439011',
    items: [
        {
            name: 'Test Product 1',
            quantity: 2,
            price: 1500,
        },
        {
            name: 'Test Product 2',
            quantity: 1,
            price: 2500,
        }
    ],
    totalAmount: 5500,
    status: 'pending',
    deliveryAddress: {
        street: '123 Test Street',
        city: 'Test City',
        state: 'Test State',
        country: 'Nigeria',
        zipCode: '12345',
        phoneNumber: '1234567890'
    },
    orderType: 'delivery',
    trackingNumber: 'TRK123456789',
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    createdAt: new Date(),
    paymentMethod: 'paystack'
};
const mockUser = {
    _id: '507f1f77bcf86cd799439012',
    fullName: 'John Doe',
    email: 'test@example.com'
};
describe('Email Service Tests', () => {
    describe('sendOrderConfirmation', () => {
        it('should send order confirmation email', () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, emailService_1.sendOrderConfirmation)(mockOrder, mockUser);
                console.log('✅ Order confirmation email sent successfully');
            }
            catch (error) {
                console.error('❌ Failed to send order confirmation email:', error);
                throw error;
            }
        }));
    });
    describe('sendOrderProcessing', () => {
        it('should send order processing email', () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, emailService_1.sendOrderProcessing)(mockOrder, mockUser);
                console.log('✅ Order processing email sent successfully');
            }
            catch (error) {
                console.error('❌ Failed to send order processing email:', error);
                throw error;
            }
        }));
    });
    describe('sendOrderShipped', () => {
        it('should send order shipped email', () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, emailService_1.sendOrderShipped)(mockOrder, mockUser);
                console.log('✅ Order shipped email sent successfully');
            }
            catch (error) {
                console.error('❌ Failed to send order shipped email:', error);
                throw error;
            }
        }));
    });
    describe('sendOrderDelivered', () => {
        it('should send order delivered email', () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, emailService_1.sendOrderDelivered)(mockOrder, mockUser);
                console.log('✅ Order delivered email sent successfully');
            }
            catch (error) {
                console.error('❌ Failed to send order delivered email:', error);
                throw error;
            }
        }));
    });
    describe('sendOrderCancelled', () => {
        it('should send order cancelled email', () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, emailService_1.sendOrderCancelled)(mockOrder, mockUser);
                console.log('✅ Order cancelled email sent successfully');
            }
            catch (error) {
                console.error('❌ Failed to send order cancelled email:', error);
                throw error;
            }
        }));
    });
});
// Export for manual testing
const testEmailService = () => __awaiter(void 0, void 0, void 0, function* () {
    console.log('🧪 Testing Email Service...\n');
    try {
        console.log('📧 Testing Order Confirmation Email...');
        yield (0, emailService_1.sendOrderConfirmation)(mockOrder, mockUser);
        console.log('✅ Order confirmation email sent successfully\n');
        console.log('📧 Testing Order Processing Email...');
        yield (0, emailService_1.sendOrderProcessing)(mockOrder, mockUser);
        console.log('✅ Order processing email sent successfully\n');
        console.log('📧 Testing Order Shipped Email...');
        yield (0, emailService_1.sendOrderShipped)(mockOrder, mockUser);
        console.log('✅ Order shipped email sent successfully\n');
        console.log('📧 Testing Order Delivered Email...');
        yield (0, emailService_1.sendOrderDelivered)(mockOrder, mockUser);
        console.log('✅ Order delivered email sent successfully\n');
        console.log('📧 Testing Order Cancelled Email...');
        yield (0, emailService_1.sendOrderCancelled)(mockOrder, mockUser);
        console.log('✅ Order cancelled email sent successfully\n');
        console.log('🎉 All email tests completed successfully!');
    }
    catch (error) {
        console.error('❌ Email test failed:', error);
        throw error;
    }
});
exports.testEmailService = testEmailService;
