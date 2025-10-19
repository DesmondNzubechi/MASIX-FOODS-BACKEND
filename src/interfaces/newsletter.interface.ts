import { Document } from 'mongoose';

export interface INewsletterSubscriber extends Document {
  email: string;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  subscribedAt: Date;
  unsubscribedAt?: Date;
  lastEmailSent?: Date;
  tags?: string[];
  source?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBulkEmail {
  subject: string;
  message: string;
  htmlContent?: string;
  tags?: string[];
  scheduledFor?: Date;
  companyName?: string;
  companyWebsite?: string;
}

export interface IBulkEmailResult {
  totalSubscribers: number;
  emailsSent: number;
  emailsFailed: number;
  failedEmails: string[];
  success: boolean;
  message: string;
}
