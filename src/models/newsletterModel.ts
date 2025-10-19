import mongoose, { Schema } from 'mongoose';
import { INewsletterSubscriber } from '../interfaces/newsletter.interface';

const newsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    }, 
    firstName: {
      type: String,
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    isActive: {
      type: Boolean,
      default: true
    },
    subscribedAt: {
      type: Date,
      default: Date.now
    },
    unsubscribedAt: {
      type: Date
    },
    lastEmailSent: {
      type: Date
    },
    tags: [{  
      type: String,
      trim: true 
    }],
    source: { 
      type: String,
      enum: ['website', 'signup_form', 'admin_import', 'api', 'other'],
      default: 'website'
    }
  },
  {
    timestamps: true
  }
);

// Indexes for better query performance
newsletterSubscriberSchema.index({ email: 1 });
newsletterSubscriberSchema.index({ isActive: 1 });
newsletterSubscriberSchema.index({ tags: 1 });
newsletterSubscriberSchema.index({ subscribedAt: -1 });

// Virtual for full name
newsletterSubscriberSchema.virtual('fullName').get(function() {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.firstName || this.email;
});

// Ensure virtual fields are serialized
newsletterSubscriberSchema.set('toJSON', { virtuals: true });
newsletterSubscriberSchema.set('toObject', { virtuals: true });

const NewsletterSubscriber = mongoose.model<INewsletterSubscriber>('NewsletterSubscriber', newsletterSubscriberSchema);

export default NewsletterSubscriber;
