import NewsletterSubscriber from '../models/newsletterModel';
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
   * Send bulk emails to all active subscribers
   */
  static async sendBulkEmail(bulkEmailData: IBulkEmail): Promise<IBulkEmailResult> {
    try {
      const { subject, message, htmlContent, tags, companyName, companyWebsite } = bulkEmailData;
      
      // Get subscribers based on tags
      const subscribers = await this.getActiveSubscribers(tags);
      
      if (subscribers.length === 0) {
        return {
          totalSubscribers: 0,
          emailsSent: 0,
          emailsFailed: 0,
          failedEmails: [],
          success: false,
          message: 'No active subscribers found'
        };
      }

      let emailsSent = 0;
      let emailsFailed = 0;
      const failedEmails: string[] = [];

      // Send emails in batches to avoid overwhelming the email service
      const batchSize = 50;
      const batches = Math.ceil(subscribers.length / batchSize);

      for (let i = 0; i < batches; i++) {
        const start = i * batchSize;
        const end = Math.min(start + batchSize, subscribers.length);
        const batch = subscribers.slice(start, end);

        // Process batch concurrently
        const batchPromises = batch.map(async (subscriber) => {
          try {
            // Use professional newsletter template
            await sendProfessionalNewsletter(subscriber, {
              subject,
              message,
              htmlContent,
              companyName: companyName || 'MasixFoods',
              companyWebsite: companyWebsite || process.env.ORIGIN_URL || 'https://masixfoods.com'
            });

            // Update last email sent timestamp
            await NewsletterSubscriber.findByIdAndUpdate(subscriber._id, {
              lastEmailSent: new Date()
            });

            emailsSent++;
            return { success: true, email: subscriber.email };
          } catch (error) {
            emailsFailed++;
            failedEmails.push(subscriber.email);
            return { success: false, email: subscriber.email, error: error instanceof Error ? error.message : 'Unknown error' };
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
        totalSubscribers: subscribers.length,
        emailsSent,
        emailsFailed,
        failedEmails,
        success: emailsFailed === 0,
        message: `Bulk email completed. ${emailsSent} emails sent successfully, ${emailsFailed} failed.`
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
