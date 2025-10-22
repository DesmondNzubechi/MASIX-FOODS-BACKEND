"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const newsletterController_1 = require("../controllers/newsletterController");
const router = express_1.default.Router();
/**
 * @swagger
 * components:
 *   schemas:
 *     NewsletterSubscriber:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Unique identifier for the subscriber
 *         email:
 *           type: string
 *           format: email
 *           description: Subscriber's email address
 *         firstName:
 *           type: string
 *           description: Subscriber's first name
 *         lastName:
 *           type: string
 *           description: Subscriber's last name
 *         isActive:
 *           type: boolean
 *           description: Whether the subscriber is currently active
 *         subscribedAt:
 *           type: string
 *           format: date-time
 *           description: When the subscriber joined
 *         unsubscribedAt:
 *           type: string
 *           format: date-time
 *           description: When the subscriber unsubscribed (if applicable)
 *         lastEmailSent:
 *           type: string
 *           format: date-time
 *           description: When the last email was sent to this subscriber
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Tags associated with the subscriber
 *         source:
 *           type: string
 *           enum: [website, signup_form, admin_import, api, other]
 *           description: How the subscriber joined
 *         fullName:
 *           type: string
 *           description: Virtual field combining firstName and lastName
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     BulkEmailRequest:
 *       type: object
 *       required:
 *         - subject
 *         - message
 *       properties:
 *         subject:
 *           type: string
 *           description: Email subject line
 *         message:
 *           type: string
 *           description: Plain text email content
 *         htmlContent:
 *           type: string
 *           description: HTML email content (optional)
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Filter subscribers by tags
 *         scheduledFor:
 *           type: string
 *           format: date-time
 *           description: When to send the email (future implementation)
 *
 *     BulkEmailResult:
 *       type: object
 *       properties:
 *         totalSubscribers:
 *           type: number
 *           description: Total number of subscribers targeted
 *         emailsSent:
 *           type: number
 *           description: Number of emails sent successfully
 *         emailsFailed:
 *           type: number
 *           description: Number of emails that failed to send
 *         failedEmails:
 *           type: array
 *           items:
 *             type: string
 *           description: List of emails that failed
 *         success:
 *           type: boolean
 *           description: Whether the bulk operation was successful
 *         message:
 *           type: string
 *           description: Summary message of the operation
 *
 *     SubscriberStats:
 *       type: object
 *       properties:
 *         totalSubscribers:
 *           type: number
 *           description: Total number of subscribers
 *         activeSubscribers:
 *           type: number
 *           description: Number of active subscribers
 *         unsubscribedCount:
 *           type: number
 *           description: Number of unsubscribed users
 *         recentSubscriptions:
 *           type: number
 *           description: New subscriptions in the last 30 days
 *         sourceStats:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               _id:
 *                 type: string
 *                 description: Source name
 *               count:
 *                 type: number
 *                 description: Number of subscribers from this source
 */
/**
 * @swagger
 * tags:
 *   name: Newsletter
 *   description: Newsletter subscription and management endpoints
 */
/**
 * @swagger
 * /api/v1/newsletter/subscribe:
 *   post:
 *     summary: Subscribe to newsletter
 *     tags: [Newsletter]
 *     description: Public endpoint to subscribe an email to the newsletter
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address to subscribe
 *               firstName:
 *                 type: string
 *                 description: First name (optional)
 *               lastName:
 *                 type: string
 *                 description: Last name (optional)
 *               source:
 *                 type: string
 *                 enum: [website, signup_form, admin_import, api, other]
 *                 default: website
 *                 description: How the user subscribed
 *     responses:
 *       201:
 *         description: Successfully subscribed to newsletter
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Successfully subscribed to newsletter
 *                 data:
 *                   $ref: '#/components/schemas/NewsletterSubscriber'
 *       400:
 *         description: Bad request - Email already subscribed or invalid input
 *       500:
 *         description: Internal server error
 */
router.post('/subscribe', newsletterController_1.subscribeToNewsletter);
/**
 * @swagger
 * /api/v1/newsletter/unsubscribe:
 *   post:
 *     summary: Unsubscribe from newsletter
 *     tags: [Newsletter]
 *     description: Public endpoint to unsubscribe an email from the newsletter
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address to unsubscribe
 *     responses:
 *       200:
 *         description: Successfully unsubscribed from newsletter
 *       400:
 *         description: Bad request - Email already unsubscribed
 *       404:
 *         description: Email not found in subscribers
 *       500:
 *         description: Internal server error
 */
router.post('/unsubscribe', newsletterController_1.unsubscribeFromNewsletter);
/**
 * @swagger
 * /api/v1/newsletter/subscribers:
 *   get:
 *     summary: Get all subscribers (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Retrieve all active newsletter subscribers with optional filtering
 *     parameters:
 *       - in: query
 *         name: tags
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         style: form
 *         explode: false
 *         description: Filter subscribers by tags
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of subscribers per page
 *     responses:
 *       200:
 *         description: Subscribers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Subscribers retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     subscribers:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/NewsletterSubscriber'
 *                     total:
 *                       type: number
 *                       description: Total number of subscribers
 *                     page:
 *                       type: number
 *                       description: Current page number
 *                     limit:
 *                       type: number
 *                       description: Number of subscribers per page
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.get('/subscribers', authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.getAllSubscribers);
/**
 * @swagger
 * /api/v1/newsletter/stats:
 *   get:
 *     summary: Get subscriber statistics (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Retrieve comprehensive statistics about newsletter subscribers
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Subscriber statistics retrieved successfully
 *                 data:
 *                   $ref: '#/components/schemas/SubscriberStats'
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.get('/stats', authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.getSubscriberStats);
/**
 * @swagger
 * /api/v1/newsletter/bulk-email:
 *   post:
 *     summary: Send bulk email to subscribers and registered users (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Send a mass email to all active subscribers and registered users, optionally filtered by tags
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BulkEmailRequest'
 *     responses:
 *       200:
 *         description: Bulk email operation completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Bulk email operation completed
 *                 data:
 *                   $ref: '#/components/schemas/BulkEmailResult'
 *       400:
 *         description: Bad request - Missing required fields or invalid input
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.post('/bulk-email', authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.sendBulkEmail);
/**
 * @swagger
 * /api/v1/newsletter/subscribers/tags:
 *   post:
 *     summary: Add tags to subscribers (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Add tags to multiple subscribers for better organization
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - emails
 *               - tags
 *             properties:
 *               emails:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: email
 *                 description: Array of email addresses
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of tags to add
 *     responses:
 *       200:
 *         description: Tags added to subscribers successfully
 *       400:
 *         description: Bad request - Invalid input format
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.post('/subscribers/tags', authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.addTagsToSubscribers);
/**
 * @swagger
 * /api/v1/newsletter/subscribers/tags/remove:
 *   post:
 *     summary: Remove tags from subscribers (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Remove tags from multiple subscribers
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - emails
 *               - tags
 *             properties:
 *               emails:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: email
 *                 description: Array of email addresses
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of tags to remove
 *     responses:
 *       200:
 *         description: Tags removed from subscribers successfully
 *       400:
 *         description: Bad request - Invalid input format
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.post('/subscribers/tags/remove', authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.removeTagsFromSubscribers);
/**
 * @swagger
 * /api/v1/newsletter/subscribers/search:
 *   get:
 *     summary: Search subscribers (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Search subscribers by email, first name, or last name
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Maximum number of results to return
 *     responses:
 *       200:
 *         description: Subscribers search completed
 *       400:
 *         description: Bad request - Search query required
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.get('/subscribers/search', authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.searchSubscribers);
/**
 * @swagger
 * /api/v1/newsletter/subscribers/{email}:
 *   get:
 *     summary: Get subscriber by email (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Retrieve a specific subscriber by their email address
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email address of the subscriber
 *     responses:
 *       200:
 *         description: Subscriber retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Subscriber retrieved successfully
 *                 data:
 *                   $ref: '#/components/schemas/NewsletterSubscriber'
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Subscriber not found
 *       500:
 *         description: Internal server error
 *
 *   patch:
 *     summary: Update subscriber information (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Update subscriber details like name, tags, or source
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email address of the subscriber
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 description: New first name
 *               lastName:
 *                 type: string
 *                 description: New last name
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: New tags array
 *               source:
 *                 type: string
 *                 enum: [website, signup_form, admin_import, api, other]
 *                 description: New source
 *     responses:
 *       200:
 *         description: Subscriber updated successfully
 *       400:
 *         description: Bad request - Invalid input
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Subscriber not found
 *       500:
 *         description: Internal server error
 *
 *   delete:
 *     summary: Delete subscriber (Admin only)
 *     tags: [Newsletter]
 *     security:
 *       - bearerAuth: []
 *     description: Permanently remove a subscriber from the newsletter system
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email address of the subscriber to delete
 *     responses:
 *       200:
 *         description: Subscriber deleted successfully
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Subscriber not found
 *       500:
 *         description: Internal server error
 */
router.route('/subscribers/:email')
    .get(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.getSubscriberByEmail)
    .patch(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.updateSubscriber)
    .delete(authController_1.protectedRoute, (0, authController_1.restrictedRoute)(['admin', 'super-admin']), newsletterController_1.deleteSubscriber);
exports.default = router;
