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
exports.NewsletterService = void 0;
const newsletterModel_1 = __importDefault(require("../models/newsletterModel"));
const emailService_1 = require("./emailService");
const appError_1 = require("../errors/appError");
class NewsletterService {
    /**
     * Subscribe a new email to the newsletter
     */
    static subscribeEmail(email, firstName, lastName, source = 'website') {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Check if email already exists
                const existingSubscriber = yield newsletterModel_1.default.findOne({ email: email.toLowerCase() });
                if (existingSubscriber) {
                    if (existingSubscriber.isActive) {
                        throw new appError_1.AppError('Email is already subscribed to the newsletter', 400);
                    }
                    else {
                        // Reactivate unsubscribed email
                        existingSubscriber.isActive = true;
                        existingSubscriber.unsubscribedAt = undefined;
                        existingSubscriber.subscribedAt = new Date();
                        existingSubscriber.firstName = firstName || existingSubscriber.firstName;
                        existingSubscriber.lastName = lastName || existingSubscriber.lastName;
                        existingSubscriber.source = source;
                        yield existingSubscriber.save();
                        return existingSubscriber;
                    }
                }
                // Create new subscriber
                const subscriber = yield newsletterModel_1.default.create({
                    email: email.toLowerCase(),
                    firstName,
                    lastName,
                    source,
                    isActive: true,
                    subscribedAt: new Date()
                });
                return subscriber;
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Unsubscribe an email from the newsletter
     */
    static unsubscribeEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const subscriber = yield newsletterModel_1.default.findOne({ email: email.toLowerCase() });
                if (!subscriber) {
                    throw new appError_1.AppError('Email not found in newsletter subscribers', 404);
                }
                if (!subscriber.isActive) {
                    throw new appError_1.AppError('Email is already unsubscribed', 400);
                }
                subscriber.isActive = false;
                subscriber.unsubscribedAt = new Date();
                yield subscriber.save();
                return true;
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Get all active subscribers
     */
    static getActiveSubscribers(tags) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let query = { isActive: true };
                if (tags && tags.length > 0) {
                    query.tags = { $in: tags };
                }
                const subscribers = yield newsletterModel_1.default.find(query)
                    .select('-__v')
                    .sort({ subscribedAt: -1 });
                return subscribers;
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Get subscriber statistics
     */
    static getSubscriberStats() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const totalSubscribers = yield newsletterModel_1.default.countDocuments();
                const activeSubscribers = yield newsletterModel_1.default.countDocuments({ isActive: true });
                const unsubscribedCount = yield newsletterModel_1.default.countDocuments({ isActive: false });
                // Get recent subscriptions (last 30 days)
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                const recentSubscriptions = yield newsletterModel_1.default.countDocuments({
                    subscribedAt: { $gte: thirtyDaysAgo }
                });
                // Get source distribution
                const sourceStats = yield newsletterModel_1.default.aggregate([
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
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Send bulk emails to all active subscribers
     */
    static sendBulkEmail(bulkEmailData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { subject, message, htmlContent, tags, companyName, companyWebsite } = bulkEmailData;
                // Get subscribers based on tags
                const subscribers = yield this.getActiveSubscribers(tags);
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
                const failedEmails = [];
                // Send emails in batches to avoid overwhelming the email service
                const batchSize = 50;
                const batches = Math.ceil(subscribers.length / batchSize);
                for (let i = 0; i < batches; i++) {
                    const start = i * batchSize;
                    const end = Math.min(start + batchSize, subscribers.length);
                    const batch = subscribers.slice(start, end);
                    // Process batch concurrently
                    const batchPromises = batch.map((subscriber) => __awaiter(this, void 0, void 0, function* () {
                        try {
                            // Use professional newsletter template
                            yield (0, emailService_1.sendProfessionalNewsletter)(subscriber, {
                                subject,
                                message,
                                htmlContent,
                                companyName: companyName || 'MasixFoods',
                                companyWebsite: companyWebsite || process.env.ORIGIN_URL || 'https://masixfoods.com'
                            });
                            // Update last email sent timestamp
                            yield newsletterModel_1.default.findByIdAndUpdate(subscriber._id, {
                                lastEmailSent: new Date()
                            });
                            emailsSent++;
                            return { success: true, email: subscriber.email };
                        }
                        catch (error) {
                            emailsFailed++;
                            failedEmails.push(subscriber.email);
                            return { success: false, email: subscriber.email, error: error instanceof Error ? error.message : 'Unknown error' };
                        }
                    }));
                    // Wait for batch to complete before proceeding to next batch
                    yield Promise.allSettled(batchPromises);
                    // Add small delay between batches to be respectful to email service
                    if (i < batches - 1) {
                        yield new Promise(resolve => setTimeout(resolve, 1000));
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
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Add tags to subscribers
     */
    static addTagsToSubscribers(emails, tags) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield newsletterModel_1.default.updateMany({ email: { $in: emails.map(email => email.toLowerCase()) } }, { $addToSet: { tags: { $each: tags } } });
                return result;
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Remove tags from subscribers
     */
    static removeTagsFromSubscribers(emails, tags) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield newsletterModel_1.default.updateMany({ email: { $in: emails.map(email => email.toLowerCase()) } }, { $pull: { tags: { $in: tags } } });
                return result;
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Delete a subscriber completely
     */
    static deleteSubscriber(email) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield newsletterModel_1.default.deleteOne({ email: email.toLowerCase() });
                return result.deletedCount > 0;
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
   * Search subscribers
   */
    static searchSubscribers(query, limit = 50) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const subscribers = yield newsletterModel_1.default.find({
                    $or: [
                        { email: { $regex: query, $options: 'i' } },
                        { firstName: { $regex: query, $options: 'i' } },
                        { lastName: { $regex: query, $options: 'i' } }
                    ]
                })
                    .limit(limit)
                    .sort({ subscribedAt: -1 });
                return subscribers;
            }
            catch (error) {
                throw error;
            }
        });
    }
    /**
     * Update subscriber information
     */
    static updateSubscriber(email, updateData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield newsletterModel_1.default.findOneAndUpdate({ email: email.toLowerCase() }, { $set: updateData }, { new: true, runValidators: true });
                if (!result) {
                    throw new appError_1.AppError('Subscriber not found', 404);
                }
                return result;
            }
            catch (error) {
                throw error;
            }
        });
    }
}
exports.NewsletterService = NewsletterService;
