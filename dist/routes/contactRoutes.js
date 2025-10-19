"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const contactController_1 = require("../controllers/contactController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const validationMiddleware_1 = require("../middleware/validationMiddleware");
const router = express_1.default.Router();
/**
 * @swagger
 * components:
 *   schemas:
 *     Contact:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - subject
 *         - message
 *       properties:
 *         _id:
 *           type: string
 *           description: Contact ID
 *         name:
 *           type: string
 *           description: Contact person's name
 *           maxLength: 100
 *         email:
 *           type: string
 *           format: email
 *           description: Contact person's email
 *         phone:
 *           type: string
 *           description: Contact person's phone number
 *           maxLength: 20
 *         subject:
 *           type: string
 *           description: Contact subject
 *           maxLength: 200
 *         message:
 *           type: string
 *           description: Contact message
 *           maxLength: 2000
 *         status:
 *           type: string
 *           enum: [new, in_progress, resolved, closed]
 *           description: Contact status
 *         priority:
 *           type: string
 *           enum: [low, medium, high, urgent]
 *           description: Contact priority
 *         category:
 *           type: string
 *           enum: [general, support, sales, complaint, suggestion, technical]
 *           description: Contact category
 *         assignedTo:
 *           type: string
 *           description: Assigned admin user ID
 *         response:
 *           type: string
 *           description: Admin response
 *           maxLength: 2000
 *         responseDate:
 *           type: string
 *           format: date-time
 *           description: Response date
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Contact tags
 *         source:
 *           type: string
 *           enum: [website, mobile, email, phone]
 *           description: Contact source
 *         isRead:
 *           type: boolean
 *           description: Whether contact is read
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Creation timestamp
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 */
/**
 * @swagger
 * /api/v1/contact:
 *   post:
 *     summary: Submit a contact form
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - subject
 *               - message
 *             properties:
 *               name:
 *                 type: string
 *                 description: Your full name
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Your email address
 *                 example: john@example.com
 *               phone:
 *                 type: string
 *                 description: Your phone number
 *                 example: +1234567890
 *               subject:
 *                 type: string
 *                 description: Subject of your inquiry
 *                 example: Product Inquiry
 *               message:
 *                 type: string
 *                 description: Your message
 *                 example: I would like to know more about your products
 *               category:
 *                 type: string
 *                 enum: [general, support, sales, complaint, suggestion, technical]
 *                 description: Category of inquiry
 *                 example: general
 *               source:
 *                 type: string
 *                 enum: [website, mobile, email, phone]
 *                 description: Source of contact
 *                 example: website
 *     responses:
 *       201:
 *         description: Contact form submitted successfully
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
 *                   example: Contact form submitted successfully. We will get back to you soon!
 *                 data:
 *                   type: object
 *                   properties:
 *                     contactId:
 *                       type: string
 *                       example: 507f1f77bcf86cd799439011
 *                     status:
 *                       type: string
 *                       example: new
 *                     priority:
 *                       type: string
 *                       example: medium
 *       400:
 *         description: Bad request - validation error
 *       500:
 *         description: Internal server error
 */
router.post('/', validationMiddleware_1.validateContactForm, contactController_1.submitContactForm);
/**
 * @swagger
 * /api/v1/contact:
 *   get:
 *     summary: Get all contact forms (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [new, in_progress, resolved, closed]
 *         description: Filter by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high, urgent]
 *         description: Filter by priority
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [general, support, sales, complaint, suggestion, technical]
 *         description: Filter by category
 *       - in: query
 *         name: assignedTo
 *         schema:
 *           type: string
 *         description: Filter by assigned admin
 *       - in: query
 *         name: isRead
 *         schema:
 *           type: boolean
 *         description: Filter by read status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in name, email, subject, message
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of contacts per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, name, email, status, priority]
 *           default: createdAt
 *         description: Sort field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date
 *     responses:
 *       200:
 *         description: Contacts retrieved successfully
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
 *                   example: Contacts retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     contacts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Contact'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         currentPage:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                         totalContacts:
 *                           type: integer
 *                         hasNextPage:
 *                           type: boolean
 *                         hasPrevPage:
 *                           type: boolean
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.getAllContacts);
/**
 * @swagger
 * /api/v1/contact/statistics:
 *   get:
 *     summary: Get contact statistics (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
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
 *                   example: Contact statistics retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     overview:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         new:
 *                           type: integer
 *                         inProgress:
 *                           type: integer
 *                         resolved:
 *                           type: integer
 *                         closed:
 *                           type: integer
 *                         urgent:
 *                           type: integer
 *                         high:
 *                           type: integer
 *                         unread:
 *                           type: integer
 *                     byCategory:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           count:
 *                             type: integer
 *                     monthlyTrend:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: object
 *                             properties:
 *                               year:
 *                                 type: integer
 *                               month:
 *                                 type: integer
 *                           count:
 *                             type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/statistics', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.getContactStatistics);
/**
 * @swagger
 * /api/v1/contact/unread-count:
 *   get:
 *     summary: Get unread contacts count (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count retrieved successfully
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
 *                   example: Unread count retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     unreadCount:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/unread-count', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.getUnreadCount);
/**
 * @swagger
 * /api/v1/contact/category/{category}:
 *   get:
 *     summary: Get contacts by category (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *           enum: [general, support, sales, complaint, suggestion, technical]
 *         description: Contact category
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of contacts per page
 *     responses:
 *       200:
 *         description: Contacts by category retrieved successfully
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
 *                   example: Contacts by category retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     contacts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Contact'
 *                     category:
 *                       type: string
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         currentPage:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                         totalContacts:
 *                           type: integer
 *                         hasNextPage:
 *                           type: boolean
 *                         hasPrevPage:
 *                           type: boolean
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/category/:category', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.getContactsByCategory);
/**
 * @swagger
 * /api/v1/contact/{id}:
 *   get:
 *     summary: Get contact by ID (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contact ID
 *     responses:
 *       200:
 *         description: Contact retrieved successfully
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
 *                   example: Contact retrieved successfully
 *                 data:
 *                   $ref: '#/components/schemas/Contact'
 *       404:
 *         description: Contact not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/:id', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.getContactById);
/**
 * @swagger
 * /api/v1/contact/{id}:
 *   patch:
 *     summary: Update contact (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contact ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [new, in_progress, resolved, closed]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, urgent]
 *               assignedTo:
 *                 type: string
 *                 description: Admin user ID
 *               response:
 *                 type: string
 *                 description: Admin response
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Contact tags
 *               isRead:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Contact updated successfully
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
 *                   example: Contact updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/Contact'
 *       404:
 *         description: Contact not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.patch('/:id', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.updateContact);
/**
 * @swagger
 * /api/v1/contact/{id}:
 *   delete:
 *     summary: Delete contact (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contact ID
 *     responses:
 *       200:
 *         description: Contact deleted successfully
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
 *                   example: Contact deleted successfully
 *                 data:
 *                   type: null
 *       404:
 *         description: Contact not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.delete('/:id', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.deleteContact);
/**
 * @swagger
 * /api/v1/contact/{id}/read:
 *   patch:
 *     summary: Mark contact as read (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contact ID
 *     responses:
 *       200:
 *         description: Contact marked as read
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
 *                   example: Contact marked as read
 *                 data:
 *                   $ref: '#/components/schemas/Contact'
 *       404:
 *         description: Contact not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.patch('/:id/read', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.markAsRead);
/**
 * @swagger
 * /api/v1/contact/{id}/assign:
 *   patch:
 *     summary: Assign contact to admin (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contact ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assignedTo
 *             properties:
 *               assignedTo:
 *                 type: string
 *                 description: Admin user ID to assign contact to
 *     responses:
 *       200:
 *         description: Contact assigned successfully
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
 *                   example: Contact assigned successfully
 *                 data:
 *                   $ref: '#/components/schemas/Contact'
 *       400:
 *         description: Bad request - assignedTo is required
 *       404:
 *         description: Contact not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.patch('/:id/assign', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.assignContact);
/**
 * @swagger
 * /api/v1/contact/bulk/read:
 *   patch:
 *     summary: Mark multiple contacts as read (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contactIds
 *             properties:
 *               contactIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of contact IDs
 *     responses:
 *       200:
 *         description: Contacts marked as read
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
 *                   example: 5 contacts marked as read
 *                 data:
 *                   type: object
 *                   properties:
 *                     modifiedCount:
 *                       type: integer
 *       400:
 *         description: Bad request - contactIds array is required
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.patch('/bulk/read', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.markMultipleAsRead);
/**
 * @swagger
 * /api/v1/contact/bulk/update:
 *   patch:
 *     summary: Bulk update contacts (Admin only)
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contactIds
 *               - updateData
 *             properties:
 *               contactIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of contact IDs
 *               updateData:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [new, in_progress, resolved, closed]
 *                   priority:
 *                     type: string
 *                     enum: [low, medium, high, urgent]
 *                   assignedTo:
 *                     type: string
 *                   tags:
 *                     type: array
 *                     items:
 *                       type: string
 *                   isRead:
 *                     type: boolean
 *     responses:
 *       200:
 *         description: Contacts updated successfully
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
 *                   example: 5 contacts updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     modifiedCount:
 *                       type: integer
 *       400:
 *         description: Bad request - contactIds and updateData are required
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.patch('/bulk/update', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)('admin', 'super-admin'), contactController_1.bulkUpdateContacts);
exports.default = router;
