import NewsletterSubscriber from '../models/newsletterModel';
import User from '../models/userModel';
import { sendEmail, sendProfessionalNewsletter } from './emailService';
import { IBulkEmail, IBulkEmailResult } from '../interfaces/newsletter.interface';
import { AppError } from '../errors/appError';

export class NewsletterService {
  /**
   * Subscribe a new email to the newsletter
   */
  static async subscribeEmail(email: string, firstName?: string, lastName?: string, source: string = 'website'): Promise<any> {
    try {
      // Check if email already exists
      const existingSubscriber = await NewsletterSubscriber.findOne({ email: email.toLowerCase() });
      
      if (existingSubscriber) {
        if (existingSubscriber.isActive) {
          throw new AppError('Email is already subscribed to the newsletter', 400);
        } else {
          // Reactivate unsubscribed email
          existingSubscriber.isActive = true;
          existingSubscriber.unsubscribedAt = undefined;
          existingSubscriber.subscribedAt = new Date();
          existingSubscriber.firstName = firstName || existingSubscriber.firstName;
          existingSubscriber.lastName = lastName || existingSubscriber.lastName;
          existingSubscriber.source = source;
          
          await existingSubscriber.save();
          return existingSubscriber;
        }
      }

      // Create new subscriber
      const subscriber = await NewsletterSubscriber.create({
        email: email.toLowerCase(),
        firstName,
        lastName,
        source,
        isActive: true,
        subscribedAt: new Date()
      });

      return subscriber;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Unsubscribe an email from the newsletter
   */
  static async unsubscribeEmail(email: string): Promise<boolean> {
    try {
      const subscriber = await NewsletterSubscriber.findOne({ email: email.toLowerCase() });
      
      if (!subscriber) {
        throw new AppError('Email not found in newsletter subscribers', 404);
      }

      if (!subscriber.isActive) {
        throw new AppError('Email is already unsubscribed', 400);
      }

      subscriber.isActive = false;
      subscriber.unsubscribedAt = new Date();
      await subscriber.save();

      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all registered users for bulk email
   */
  static async getRegisteredUsers(): Promise<any[]> {
    try {
      const users = await User.find({})
        .select('email fullName firstName lastName')
        .sort({ createdAt: -1 });

      // Transform users to match subscriber format
      return users.map(user => ({
        _id: user._id,
        email: user.email,
        firstName: user.firstName || user.fullName?.split(' ')[0],
        lastName: user.lastName || user.fullName?.split(' ').slice(1).join(' '),
        fullName: user.fullName,
        isActive: true,
        subscribedAt: user.createdAt,
        source: 'registered_user',
        tags: ['registered_user']
      }));
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all recipients for bulk email (newsletter subscribers + registered users)
   */
  static async getAllEmailRecipients(tags?: string[]): Promise<any[]> {
    try {
      // Get newsletter subscribers
      const subscribers = await this.getActiveSubscribers(tags);
      
      // Get registered users
      const registeredUsers = await this.getRegisteredUsers();
      
      // Combine both lists and remove duplicates based on email
      const allRecipients = [...subscribers];
      const subscriberEmails = new Set(subscribers.map(s => s.email.toLowerCase()));
      
      // Add registered users who are not already newsletter subscribers
      registeredUsers.forEach(user => {
        if (!subscriberEmails.has(user.email.toLowerCase())) {
          allRecipients.push(user);
        }
      });
      
      return allRecipients;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all active subscribers
   */
  static async getActiveSubscribers(tags?: string[]): Promise<any[]> {
    try {
      let query: any = { isActive: true };
      
      if (tags && tags.length > 0) {
        query.tags = { $in: tags };
      }

      const subscribers = await NewsletterSubscriber.find(query)
        .select('-__v')
        .sort({ subscribedAt: -1 });

      return subscribers;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get subscriber statistics
   */
  static async getSubscriberStats(): Promise<any> {
    try {
      const totalSubscribers = await NewsletterSubscriber.countDocuments();
      const activeSubscribers = await NewsletterSubscriber.countDocuments({ isActive: true });
      const unsubscribedCount = await NewsletterSubscriber.countDocuments({ isActive: false });
      
      // Get recent subscriptions (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const recentSubscriptions = await NewsletterSubscriber.countDocuments({
        subscribedAt: { $gte: thirtyDaysAgo }
      });

      // Get source distribution
      const sourceStats = await NewsletterSubscriber.aggregate([
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      return {
        totalSubscribers,
        activeSubscribers,
        unsubscribedCount,
        recentSubscriptions,
        sourceStats
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Send bulk emails to all active subscribers and registered users
   */
  static async sendBulkEmail(bulkEmailData: IBulkEmail): Promise<IBulkEmailResult> {
    try {
      const { subject, message, htmlContent, tags, companyName, companyWebsite } = bulkEmailData;
      
      // Get all recipients (newsletter subscribers + registered users)
      const recipients = await this.getAllEmailRecipients(tags);
      
      if (recipients.length === 0) {
        return { 
          totalSubscribers: 0,
          emailsSent: 0,
          emailsFailed: 0,
          failedEmails: [],
          success: false,
          message: 'No recipients found'
        };
      }

      let emailsSent = 0;
      let emailsFailed = 0;
      const failedEmails: string[] = [];

      // Send emails in batches to avoid overwhelming the email service
      const batchSize = 50;
      const batches = Math.ceil(recipients.length / batchSize);

      for (let i = 0; i < batches; i++) {
        const start = i * batchSize;
        const end = Math.min(start + batchSize, recipients.length);
        const batch = recipients.slice(start, end);

        // Process batch concurrently
        const batchPromises = batch.map(async (recipient) => {
          try {
            // Use professional newsletter template
            await sendProfessionalNewsletter(recipient, {
              subject,
              message,
              htmlContent,
              companyName: companyName || 'MASIX FOODS LTD.',
              companyWebsite: companyWebsite || process.env.ORIGIN_URL || 'https://masixfoods.com'
            });

            // Update last email sent timestamp for newsletter subscribers only
            if (recipient.source !== 'registered_user') {
              await NewsletterSubscriber.findByIdAndUpdate(recipient._id, {
                lastEmailSent: new Date()
              });
            }

            emailsSent++;
            return { success: true, email: recipient.email };
          } catch (error) {
            emailsFailed++;
            failedEmails.push(recipient.email);
            return { success: false, email: recipient.email, error: error instanceof Error ? error.message : 'Unknown error' };
          }
        });

        // Wait for batch to complete before proceeding to next batch
        await Promise.allSettled(batchPromises);

        // Add small delay between batches to be respectful to email service
        if (i < batches - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      return {
        totalSubscribers: recipients.length,
        emailsSent,
        emailsFailed,
        failedEmails,
        success: emailsSent > 0,
        message: `Bulk email sent successfully. ${emailsSent} emails sent, ${emailsFailed} failed.`
      };

    } catch (error) {
      throw error;
    }
  }

  /**
   * Add tags to subscribers
   */
  static async addTagsToSubscribers(emails: string[], tags: string[]): Promise<any> {
    try {
      const result = await NewsletterSubscriber.updateMany(
        { email: { $in: emails.map(email => email.toLowerCase()) } },
        { $addToSet: { tags: { $each: tags } } }
      );

      return result;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Remove tags from subscribers
   */
  static async removeTagsFromSubscribers(emails: string[], tags: string[]): Promise<any> {
    try {
      const result = await NewsletterSubscriber.updateMany(
        { email: { $in: emails.map(email => email.toLowerCase()) } },
        { $pull: { tags: { $in: tags } } }
      );

      return result;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete a subscriber completely
   */
  static async deleteSubscriber(email: string): Promise<boolean> {
    try {
      const result = await NewsletterSubscriber.deleteOne({ email: email.toLowerCase() });
      return result.deletedCount > 0;
    } catch (error) {
      throw error;
    }
  }

    /**
   * Search subscribers
   */
   static async searchSubscribers(query: string, limit: number = 50): Promise<any[]> {
     try {
       const subscribers = await NewsletterSubscriber.find({
         $or: [
           { email: { $regex: query, $options: 'i' } },
           { firstName: { $regex: query, $options: 'i' } },
           { lastName: { $regex: query, $options: 'i' } }
         ]
       })
       .limit(limit)
       .sort({ subscribedAt: -1 });

       return subscribers;
     } catch (error) {
       throw error;
     }
   }

   /**
    * Update subscriber information
    */
   static async updateSubscriber(email: string, updateData: any): Promise<any> {
     try {
       const result = await NewsletterSubscriber.findOneAndUpdate(
         { email: email.toLowerCase() },
         { $set: updateData },
         { new: true, runValidators: true }
       );

       if (!result) {
         throw new AppError('Subscriber not found', 404);
       }

       return result;
     } catch (error) {
       throw error;
     }
   }
}
