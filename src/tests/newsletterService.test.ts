import { NewsletterService } from '../services/newsletterService';
import mongoose from 'mongoose';

// Mock the email service
jest.mock('../services/emailService', () => ({
  sendEmail: jest.fn().mockResolvedValue(true)
}));

describe('NewsletterService', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/test');
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear all collections before each test
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  describe('subscribeEmail', () => {
    it('should subscribe a new email successfully', async () => {
      const email = 'test@example.com';
      const firstName = 'John';
      const lastName = 'Doe';

      const result = await NewsletterService.subscribeEmail(email, firstName, lastName);

      expect(result.email).toBe(email.toLowerCase());
      expect(result.firstName).toBe(firstName);
      expect(result.lastName).toBe(lastName);
      expect(result.isActive).toBe(true);
      expect(result.source).toBe('website');
    });

    it('should reactivate an unsubscribed email', async () => {
      const email = 'test@example.com';
      
      // First subscribe
      await NewsletterService.subscribeEmail(email);
      
      // Then unsubscribe
      await NewsletterService.unsubscribeEmail(email);
      
      // Then resubscribe
      const result = await NewsletterService.subscribeEmail(email, 'Jane', 'Smith');

      expect(result.email).toBe(email.toLowerCase());
      expect(result.firstName).toBe('Jane');
      expect(result.lastName).toBe('Smith');
      expect(result.isActive).toBe(true);
      expect(result.unsubscribedAt).toBeUndefined();
    });

    it('should throw error for already subscribed email', async () => {
      const email = 'test@example.com';
      
      // First subscription
      await NewsletterService.subscribeEmail(email);
      
      // Second subscription should fail
      await expect(NewsletterService.subscribeEmail(email)).rejects.toThrow('Email is already subscribed to the newsletter');
    });
  });

  describe('unsubscribeEmail', () => {
    it('should unsubscribe an email successfully', async () => {
      const email = 'test@example.com';
      
      // First subscribe
      await NewsletterService.subscribeEmail(email);
      
      // Then unsubscribe
      const result = await NewsletterService.unsubscribeEmail(email);
      
      expect(result).toBe(true);
    });

    it('should throw error for non-existent email', async () => {
      const email = 'nonexistent@example.com';
      
      await expect(NewsletterService.unsubscribeEmail(email)).rejects.toThrow('Email not found in newsletter subscribers');
    });
  });

  describe('getActiveSubscribers', () => {
    it('should return only active subscribers', async () => {
      // Subscribe multiple emails
      await NewsletterService.subscribeEmail('active1@example.com');
      await NewsletterService.subscribeEmail('active2@example.com');
      await NewsletterService.subscribeEmail('active3@example.com');
      
      // Unsubscribe one
      await NewsletterService.unsubscribeEmail('active2@example.com');
      
      const subscribers = await NewsletterService.getActiveSubscribers();
      
      expect(subscribers).toHaveLength(2);
      expect(subscribers.every(s => s.isActive)).toBe(true);
    });

    it('should filter by tags when provided', async () => {
      // Subscribe emails with tags
      const subscriber1 = await NewsletterService.subscribeEmail('tagged1@example.com');
      const subscriber2 = await NewsletterService.subscribeEmail('tagged2@example.com');
      
      // Add tags
      await NewsletterService.addTagsToSubscribers([subscriber1.email], ['premium']);
      await NewsletterService.addTagsToSubscribers([subscriber2.email], ['basic']);
      
      const premiumSubscribers = await NewsletterService.getActiveSubscribers(['premium']);
      expect(premiumSubscribers).toHaveLength(1);
      expect(premiumSubscribers[0].email).toBe('tagged1@example.com');
    });
  });

  describe('getSubscriberStats', () => {
    it('should return correct statistics', async () => {
      // Subscribe multiple emails
      await NewsletterService.subscribeEmail('stats1@example.com');
      await NewsletterService.subscribeEmail('stats2@example.com');
      await NewsletterService.subscribeEmail('stats3@example.com');
      
      // Unsubscribe one
      await NewsletterService.unsubscribeEmail('stats2@example.com');
      
      const stats = await NewsletterService.getSubscriberStats();
      
      expect(stats.totalSubscribers).toBe(3);
      expect(stats.activeSubscribers).toBe(2);
      expect(stats.unsubscribedCount).toBe(1);
      expect(stats.recentSubscriptions).toBe(3);
    });
  });

  describe('sendBulkEmail', () => {
    it('should send bulk email to all active subscribers', async () => {
      // Subscribe multiple emails
      await NewsletterService.subscribeEmail('bulk1@example.com');
      await NewsletterService.subscribeEmail('bulk2@example.com');
      await NewsletterService.subscribeEmail('bulk3@example.com');
      
      const bulkEmailData = {
        subject: 'Test Newsletter',
        message: 'This is a test newsletter message',
        htmlContent: '<h1>Test Newsletter</h1><p>This is a test newsletter message</p>'
      };
      
      const result = await NewsletterService.sendBulkEmail(bulkEmailData);
      
      expect(result.totalSubscribers).toBe(3);
      expect(result.emailsSent).toBe(3);
      expect(result.emailsFailed).toBe(0);
      expect(result.success).toBe(true);
    });

    it('should handle empty subscriber list', async () => {
      const bulkEmailData = {
        subject: 'Test Newsletter',
        message: 'This is a test newsletter message'
      };
      
      const result = await NewsletterService.sendBulkEmail(bulkEmailData);
      
      expect(result.totalSubscribers).toBe(0);
      expect(result.emailsSent).toBe(0);
      expect(result.success).toBe(false);
      expect(result.message).toContain('No active subscribers found');
    });
  });

  describe('tag management', () => {
    it('should add tags to subscribers', async () => {
      const email = 'tags@example.com';
      await NewsletterService.subscribeEmail(email);
      
      const result = await NewsletterService.addTagsToSubscribers([email], ['premium', 'vip']);
      
      expect(result.modifiedCount).toBe(1);
    });

    it('should remove tags from subscribers', async () => {
      const email = 'tags@example.com';
      await NewsletterService.subscribeEmail(email);
      
      // Add tags first
      await NewsletterService.addTagsToSubscribers([email], ['premium', 'vip']);
      
      // Remove one tag
      const result = await NewsletterService.removeTagsFromSubscribers([email], ['vip']);
      
      expect(result.modifiedCount).toBe(1);
    });
  });

  describe('searchSubscribers', () => {
    it('should search subscribers by email', async () => {
      await NewsletterService.subscribeEmail('search@example.com', 'John', 'Doe');
      
      const results = await NewsletterService.searchSubscribers('search@example.com');
      
      expect(results).toHaveLength(1);
      expect(results[0].email).toBe('search@example.com');
    });

    it('should search subscribers by name', async () => {
      await NewsletterService.subscribeEmail('name@example.com', 'John', 'Doe');
      
      const results = await NewsletterService.searchSubscribers('John');
      
      expect(results).toHaveLength(1);
      expect(results[0].firstName).toBe('John');
    });
  });
});
