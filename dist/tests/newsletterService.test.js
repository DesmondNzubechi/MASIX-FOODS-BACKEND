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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const newsletterService_1 = require("../services/newsletterService");
const mongoose_1 = __importDefault(require("mongoose"));
// Mock the email service
jest.mock('../services/emailService', () => ({
    sendEmail: jest.fn().mockResolvedValue(true)
}));
describe('NewsletterService', () => {
    beforeAll(() => __awaiter(void 0, void 0, void 0, function* () {
        // Connect to test database
        yield mongoose_1.default.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/test');
    }));
    afterAll(() => __awaiter(void 0, void 0, void 0, function* () {
        yield mongoose_1.default.connection.close();
    }));
    beforeEach(() => __awaiter(void 0, void 0, void 0, function* () {
        // Clear all collections before each test
        const collections = mongoose_1.default.connection.collections;
        for (const key in collections) {
            const collection = collections[key];
            yield collection.deleteMany({});
        }
    }));
    describe('subscribeEmail', () => {
        it('should subscribe a new email successfully', () => __awaiter(void 0, void 0, void 0, function* () {
            const email = 'test@example.com';
            const firstName = 'John';
            const lastName = 'Doe';
            const result = yield newsletterService_1.NewsletterService.subscribeEmail(email, firstName, lastName);
            expect(result.email).toBe(email.toLowerCase());
            expect(result.firstName).toBe(firstName);
            expect(result.lastName).toBe(lastName);
            expect(result.isActive).toBe(true);
            expect(result.source).toBe('website');
        }));
        it('should reactivate an unsubscribed email', () => __awaiter(void 0, void 0, void 0, function* () {
            const email = 'test@example.com';
            // First subscribe
            yield newsletterService_1.NewsletterService.subscribeEmail(email);
            // Then unsubscribe
            yield newsletterService_1.NewsletterService.unsubscribeEmail(email);
            // Then resubscribe
            const result = yield newsletterService_1.NewsletterService.subscribeEmail(email, 'Jane', 'Smith');
            expect(result.email).toBe(email.toLowerCase());
            expect(result.firstName).toBe('Jane');
            expect(result.lastName).toBe('Smith');
            expect(result.isActive).toBe(true);
            expect(result.unsubscribedAt).toBeUndefined();
        }));
        it('should throw error for already subscribed email', () => __awaiter(void 0, void 0, void 0, function* () {
            const email = 'test@example.com';
            // First subscription
            yield newsletterService_1.NewsletterService.subscribeEmail(email);
            // Second subscription should fail
            yield expect(newsletterService_1.NewsletterService.subscribeEmail(email)).rejects.toThrow('Email is already subscribed to the newsletter');
        }));
    });
    describe('unsubscribeEmail', () => {
        it('should unsubscribe an email successfully', () => __awaiter(void 0, void 0, void 0, function* () {
            const email = 'test@example.com';
            // First subscribe
            yield newsletterService_1.NewsletterService.subscribeEmail(email);
            // Then unsubscribe
            const result = yield newsletterService_1.NewsletterService.unsubscribeEmail(email);
            expect(result).toBe(true);
        }));
        it('should throw error for non-existent email', () => __awaiter(void 0, void 0, void 0, function* () {
            const email = 'nonexistent@example.com';
            yield expect(newsletterService_1.NewsletterService.unsubscribeEmail(email)).rejects.toThrow('Email not found in newsletter subscribers');
        }));
    });
    describe('getActiveSubscribers', () => {
        it('should return only active subscribers', () => __awaiter(void 0, void 0, void 0, function* () {
            // Subscribe multiple emails
            yield newsletterService_1.NewsletterService.subscribeEmail('active1@example.com');
            yield newsletterService_1.NewsletterService.subscribeEmail('active2@example.com');
            yield newsletterService_1.NewsletterService.subscribeEmail('active3@example.com');
            // Unsubscribe one
            yield newsletterService_1.NewsletterService.unsubscribeEmail('active2@example.com');
            const subscribers = yield newsletterService_1.NewsletterService.getActiveSubscribers();
            expect(subscribers).toHaveLength(2);
            expect(subscribers.every(s => s.isActive)).toBe(true);
        }));
        it('should filter by tags when provided', () => __awaiter(void 0, void 0, void 0, function* () {
            // Subscribe emails with tags
            const subscriber1 = yield newsletterService_1.NewsletterService.subscribeEmail('tagged1@example.com');
            const subscriber2 = yield newsletterService_1.NewsletterService.subscribeEmail('tagged2@example.com');
            // Add tags
            yield newsletterService_1.NewsletterService.addTagsToSubscribers([subscriber1.email], ['premium']);
            yield newsletterService_1.NewsletterService.addTagsToSubscribers([subscriber2.email], ['basic']);
            const premiumSubscribers = yield newsletterService_1.NewsletterService.getActiveSubscribers(['premium']);
            expect(premiumSubscribers).toHaveLength(1);
            expect(premiumSubscribers[0].email).toBe('tagged1@example.com');
        }));
    });
    describe('getSubscriberStats', () => {
        it('should return correct statistics', () => __awaiter(void 0, void 0, void 0, function* () {
            // Subscribe multiple emails
            yield newsletterService_1.NewsletterService.subscribeEmail('stats1@example.com');
            yield newsletterService_1.NewsletterService.subscribeEmail('stats2@example.com');
            yield newsletterService_1.NewsletterService.subscribeEmail('stats3@example.com');
            // Unsubscribe one
            yield newsletterService_1.NewsletterService.unsubscribeEmail('stats2@example.com');
            const stats = yield newsletterService_1.NewsletterService.getSubscriberStats();
            expect(stats.totalSubscribers).toBe(3);
            expect(stats.activeSubscribers).toBe(2);
            expect(stats.unsubscribedCount).toBe(1);
            expect(stats.recentSubscriptions).toBe(3);
        }));
    });
    describe('sendBulkEmail', () => {
        it('should send bulk email to all active subscribers', () => __awaiter(void 0, void 0, void 0, function* () {
            // Subscribe multiple emails
            yield newsletterService_1.NewsletterService.subscribeEmail('bulk1@example.com');
            yield newsletterService_1.NewsletterService.subscribeEmail('bulk2@example.com');
            yield newsletterService_1.NewsletterService.subscribeEmail('bulk3@example.com');
            const bulkEmailData = {
                subject: 'Test Newsletter',
                message: 'This is a test newsletter message',
                htmlContent: '<h1>Test Newsletter</h1><p>This is a test newsletter message</p>'
            };
            const result = yield newsletterService_1.NewsletterService.sendBulkEmail(bulkEmailData);
            expect(result.totalSubscribers).toBe(3);
            expect(result.emailsSent).toBe(3);
            expect(result.emailsFailed).toBe(0);
            expect(result.success).toBe(true);
        }));
        it('should handle empty subscriber list', () => __awaiter(void 0, void 0, void 0, function* () {
            const bulkEmailData = {
                subject: 'Test Newsletter',
                message: 'This is a test newsletter message'
            };
            const result = yield newsletterService_1.NewsletterService.sendBulkEmail(bulkEmailData);
            expect(result.totalSubscribers).toBe(0);
            expect(result.emailsSent).toBe(0);
            expect(result.success).toBe(false);
            expect(result.message).toContain('No active subscribers found');
        }));
    });
    describe('tag management', () => {
        it('should add tags to subscribers', () => __awaiter(void 0, void 0, void 0, function* () {
            const email = 'tags@example.com';
            yield newsletterService_1.NewsletterService.subscribeEmail(email);
            const result = yield newsletterService_1.NewsletterService.addTagsToSubscribers([email], ['premium', 'vip']);
            expect(result.modifiedCount).toBe(1);
        }));
        it('should remove tags from subscribers', () => __awaiter(void 0, void 0, void 0, function* () {
            const email = 'tags@example.com';
            yield newsletterService_1.NewsletterService.subscribeEmail(email);
            // Add tags first
            yield newsletterService_1.NewsletterService.addTagsToSubscribers([email], ['premium', 'vip']);
            // Remove one tag
            const result = yield newsletterService_1.NewsletterService.removeTagsFromSubscribers([email], ['vip']);
            expect(result.modifiedCount).toBe(1);
        }));
    });
    describe('searchSubscribers', () => {
        it('should search subscribers by email', () => __awaiter(void 0, void 0, void 0, function* () {
            yield newsletterService_1.NewsletterService.subscribeEmail('search@example.com', 'John', 'Doe');
            const results = yield newsletterService_1.NewsletterService.searchSubscribers('search@example.com');
            expect(results).toHaveLength(1);
            expect(results[0].email).toBe('search@example.com');
        }));
        it('should search subscribers by name', () => __awaiter(void 0, void 0, void 0, function* () {
            yield newsletterService_1.NewsletterService.subscribeEmail('name@example.com', 'John', 'Doe');
            const results = yield newsletterService_1.NewsletterService.searchSubscribers('John');
            expect(results).toHaveLength(1);
            expect(results[0].firstName).toBe('John');
        }));
    });
});
