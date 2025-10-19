import { Document } from 'mongoose';

export interface IContact extends Document {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: 'general' | 'support' | 'sales' | 'complaint' | 'suggestion' | 'technical';
  assignedTo?: string; // Admin user ID
  response?: string; // Admin response
  responseDate?: Date;
  tags?: string[];
  source: 'website' | 'mobile' | 'email' | 'phone';
  ipAddress?: string;
  userAgent?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IContactCreate {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  category?: 'general' | 'support' | 'sales' | 'complaint' | 'suggestion' | 'technical';
  source?: 'website' | 'mobile' | 'email' | 'phone';
  ipAddress?: string;
  userAgent?: string;
}

export interface IContactUpdate {
  status?: 'new' | 'in_progress' | 'resolved' | 'closed';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string;
  response?: string;
  responseDate?: Date;
  tags?: string[];
  isRead?: boolean;
}

export interface IContactQuery {
  status?: string;
  priority?: string;
  category?: string;
  assignedTo?: string;
  isRead?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  dateFrom?: string;
  dateTo?: string;
}
