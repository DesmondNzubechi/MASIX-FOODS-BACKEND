import request from 'supertest';
import app from '../App';
import mongoose from 'mongoose';
import { config } from 'dotenv';

config({ path: './config.env' });

describe('Google OAuth Routes', () => {
  beforeAll(async () => {
    // Connect to test database
    const testDbUrl = process.env.DATABASE_URL || 'mongodb://localhost:27017/test';
    await mongoose.connect(testDbUrl);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('GET /api/v1/auth/google', () => {
    it('should redirect to Google OAuth', async () => {
      const response = await request(app)
        .get('/api/v1/auth/google')
        .expect(302); // Should redirect to Google

      expect(response.header.location).toContain('accounts.google.com');
    });
  });

  describe('GET /api/v1/auth/google/failure', () => {
    it('should return authentication failure error', async () => {
      const response = await request(app)
        .get('/api/v1/auth/google/failure')
        .expect(401);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Google authentication failed');
    });
  });
}); 