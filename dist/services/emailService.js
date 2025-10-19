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
exports.sendOrderPickedUp = exports.sendOrderReadyForDelivery = exports.sendOrderReadyForPickup = exports.sendProfessionalNewsletter = exports.sendNewOrderNotification = exports.sendOrderPending = exports.sendOrderCancelled = exports.sendOrderDelivered = exports.sendOrderShipped = exports.sendOrderProcessing = exports.sendOrderConfirmation = exports.sendContactFormConfirmation = exports.sendContactFormNotification = exports.sendEmail = exports.verifyEmailConfig = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const appError_1 = require("../errors/appError");
const transporter = nodemailer_1.default.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
    },
});
// Verify email configuration
const verifyEmailConfig = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log('Verifying email configuration...');
        console.log('Email settings:', {
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: process.env.EMAIL_SECURE,
            user: process.env.EMAIL_USERNAME,
            from: process.env.EMAIL_FROM
        });
        yield transporter.verify();
        console.log('✅ Email configuration is valid');
        return true;
    }
    catch (error) {
        console.error('❌ Email configuration verification failed:', error);
        return false;
    }
});
exports.verifyEmailConfig = verifyEmailConfig;
const sendEmail = (options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const mailOptions = Object.assign({ from: process.env.EMAIL_FROM }, options);
        console.log('Attempting to send email to:', options.to);
        console.log('Email configuration:', {
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: process.env.EMAIL_SECURE,
            user: process.env.EMAIL_USERNAME,
            from: process.env.EMAIL_FROM
        });
        yield transporter.sendMail(mailOptions);
        console.log('Email sent successfully to:', options.to);
    }
    catch (error) {
        console.error('Email sending failed:', error);
        throw new appError_1.AppError('Failed to send email', 500);
    }
});
exports.sendEmail = sendEmail;
// Contact form notification to admin
const sendContactFormNotification = (contact) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'New Contact Form Submission';
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Contact Form Submission</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">New Contact Form Submission</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">A customer has reached out to you</p>
      </div>
      
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Contact Details</h3>
          <p><strong>Name:</strong> ${contact.name}</p>
          <p><strong>Email:</strong> ${contact.email}</p>
          ${contact.phone ? `<p><strong>Phone:</strong> ${contact.phone}</p>` : ''}
          <p><strong>Subject:</strong> ${contact.subject}</p>
          <p><strong>Category:</strong> <span style="text-transform: capitalize; color: #667eea; font-weight: bold;">${contact.category}</span></p>
          <p><strong>Priority:</strong> <span style="text-transform: capitalize; color: ${contact.priority === 'urgent' ? '#e74c3c' : contact.priority === 'high' ? '#f39c12' : '#27ae60'}; font-weight: bold;">${contact.priority}</span></p>
          <p><strong>Source:</strong> <span style="text-transform: capitalize;">${contact.source}</span></p>
          <p><strong>Submitted:</strong> ${new Date(contact.createdAt).toLocaleString()}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Message</h3>
          <p style="white-space: pre-wrap; line-height: 1.8;">${contact.message}</p>
        </div>
        
        <div style="background: #e8f4fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3498db;">
          <h4 style="margin: 0 0 10px 0; color: #2c3e50;">Quick Actions</h4>
          <p style="margin: 5px 0; font-size: 14px;">• Reply directly to: <strong>${contact.email}</strong></p>
          <p style="margin: 5px 0; font-size: 14px;">• Contact ID: <strong>${contact._id}</strong></p>
          <p style="margin: 5px 0; font-size: 14px;">• View in admin panel for full management</p>
        </div>
        
        <p style="color: #666; font-size: 14px; margin-top: 30px;">
          This is an automated notification from your contact form. Please respond to the customer as soon as possible.
        </p>
      </div>
    </body>
    </html>
  `;
    const text = `
    New Contact Form Submission
    
    Contact Details:
    - Name: ${contact.name}
    - Email: ${contact.email}
    ${contact.phone ? `- Phone: ${contact.phone}` : ''}
    - Subject: ${contact.subject}
    - Category: ${contact.category}
    - Priority: ${contact.priority}
    - Source: ${contact.source}
    - Submitted: ${new Date(contact.createdAt).toLocaleString()}
    
    Message:
    ${contact.message}
    
    Quick Actions:
    - Reply directly to: ${contact.email}
    - Contact ID: ${contact._id}
    - View in admin panel for full management
    
    This is an automated notification from your contact form. Please respond to the customer as soon as possible.
  `;
    yield (0, exports.sendEmail)({
        to: process.env.ADMIN_EMAIL || 'admin@masixfoods.com',
        subject,
        text,
        html,
    });
});
exports.sendContactFormNotification = sendContactFormNotification;
// Contact form confirmation to user
const sendContactFormConfirmation = (contact) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Thank You for Contacting Us - We\'ll Get Back to You Soon!';
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Contact Form Confirmation</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #1de9b6 0%, #1dc8e9 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Thank You for Contacting Us!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">We've received your message and will respond soon</p>
      </div>
      
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Dear ${contact.name},</p>
        
        <p>Thank you for reaching out to us! We've successfully received your message and our team will review it shortly.</p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #1de9b6;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Your Message Details</h3>
          <p><strong>Subject:</strong> ${contact.subject}</p>
          <p><strong>Category:</strong> <span style="text-transform: capitalize; color: #1de9b6; font-weight: bold;">${contact.category}</span></p>
          <p><strong>Reference ID:</strong> ${contact._id}</p>
          <p><strong>Submitted:</strong> ${new Date(contact.createdAt).toLocaleString()}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #333;">What Happens Next?</h3>
          <ul style="margin: 0; padding-left: 20px; color: #555;">
            <li style="margin-bottom: 8px;">Our team will review your message within 24 hours</li>
            <li style="margin-bottom: 8px;">We'll respond to you at <strong>${contact.email}</strong></li>
            <li style="margin-bottom: 8px;">For urgent matters, please call our support line</li>
            <li style="margin-bottom: 8px;">You can track your inquiry using the reference ID above</li>
          </ul>
        </div>
        
        <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #27ae60;">
          <h4 style="margin: 0 0 10px 0; color: #2c3e50;">Need Immediate Assistance?</h4>
          <p style="margin: 5px 0; font-size: 14px;">📞 Call us: +1 (555) 123-4567</p>
          <p style="margin: 5px 0; font-size: 14px;">💬 Live chat: Available 24/7 on our website</p>
          <p style="margin: 5px 0; font-size: 14px;">📧 Email: support@masixfoods.com</p>
        </div>
        
        <p>We appreciate your patience and look forward to helping you!</p>
        
        <p>Best regards,<br>
        <strong>MasixFoods Customer Support Team</strong></p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666;">
          <p>This is an automated confirmation. Please do not reply to this email.</p>
          <p>If you need to update your message, please contact us directly.</p>
        </div>
      </div>
    </body>
    </html>
  `;
    const text = `
    Thank You for Contacting Us!
    
    Dear ${contact.name},
    
    Thank you for reaching out to us! We've successfully received your message and our team will review it shortly.
    
    Your Message Details:
    - Subject: ${contact.subject}
    - Category: ${contact.category}
    - Reference ID: ${contact._id}
    - Submitted: ${new Date(contact.createdAt).toLocaleString()}
    
    What Happens Next?
    - Our team will review your message within 24 hours
    - We'll respond to you at ${contact.email}
    - For urgent matters, please call our support line
    - You can track your inquiry using the reference ID above
    
    Need Immediate Assistance?
    - Call us: +1 (555) 123-4567
    - Live chat: Available 24/7 on our website
    - Email: support@masixfoods.com
    
    We appreciate your patience and look forward to helping you!
    
    Best regards,
    MasixFoods Customer Support Team
    
    ---
    This is an automated confirmation. Please do not reply to this email.
    If you need to update your message, please contact us directly.
  `;
    yield (0, exports.sendEmail)({
        to: contact.email,
        subject,
        text,
        html,
    });
});
exports.sendContactFormConfirmation = sendContactFormConfirmation;
// Enhanced order confirmation email with HTML template
const sendOrderConfirmation = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Order Confirmation - Thank You for Your Purchase!';
    const itemsList = order.items.map((item) => `<tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₦${item.price.toLocaleString()}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₦${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`).join('');
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Confirmation</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Order Confirmed!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Thank you for your purchase</p>
      </div>
      
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Dear ${user.fullName},</p>
        
        <p>Thank you for your order! We're excited to confirm that your order has been received and is being processed.</p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Order Details</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
          <p><strong>Status:</strong> <span style="color: #667eea; font-weight: bold;">${order.status.toUpperCase()}</span></p>
          <p><strong>Total Amount:</strong> <span style="font-size: 18px; font-weight: bold; color: #667eea;">₦${order.totalAmount.toLocaleString()}</span></p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Order Items</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #f5f5f5;">
                <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Item</th>
                <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd;">Qty</th>
                <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Price</th>
                <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsList}
            </tbody>
            <tfoot>
              <tr style="background: #f9f9f9; font-weight: bold;">
                <td colspan="3" style="padding: 15px; text-align: right; border-top: 2px solid #ddd;">Total:</td>
                <td style="padding: 15px; text-align: right; border-top: 2px solid #ddd;">₦${order.totalAmount.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Delivery Address</h3>
          <p>${order.deliveryAddress.street}<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
          ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}</p>
        </div>
        
        <p>We'll notify you when your order is processed and shipped. You can track your order status in your account dashboard.</p>
        
        <p>If you have any questions about your order, please don't hesitate to contact our customer support team.</p>
        
        <p>Best regards,<br>
        <strong>MasixFoods Team</strong></p>
      </div>
    </body>
    </html>
  `;
    const text = `
    Dear ${user.fullName},
    
    Thank you for your order! We're excited to confirm that your order has been received and is being processed.
    
    Order Details:
    - Order ID: ${order._id}
    - Order Date: ${new Date(order.createdAt).toLocaleDateString()}
    - Status: ${order.status.toUpperCase()}
    - Total Amount: ₦${order.totalAmount.toLocaleString()}
    
    We'll notify you when your order is processed and shipped. You can track your order status in your account dashboard.
    
    If you have any questions about your order, please don't hesitate to contact our customer support team.
    
    Best regards,
    MasixFoods Team
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderConfirmation = sendOrderConfirmation;
// Order processing notification
const sendOrderProcessing = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Your Order is Being Processed';
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Processing</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Order Processing!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">We're preparing your order for shipment</p>
      </div>
      
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Dear ${user.fullName},</p>
        
        <p>Great news! Your order is now being processed and prepared for shipment.</p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f093fb;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Order Update</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Status:</strong> <span style="color: #f093fb; font-weight: bold;">PROCESSING</span></p>
          <p><strong>Total Amount:</strong> ₦${order.totalAmount.toLocaleString()}</p>
        </div>
        
        <p>Our team is carefully packaging your items to ensure they arrive in perfect condition. You'll receive another notification once your order ships with tracking information.</p>
        
        <p>Estimated processing time: 1-2 business days</p>
        
        <p>Thank you for your patience!</p>
        
        <p>Best regards,<br>
        <strong>MasixFoods Team</strong></p>
      </div>
    </body>
    </html>
  `;
    const text = `
    Dear ${user.fullName},
    
    Great news! Your order is now being processed and prepared for shipment.
    
    Order Update:
    - Order ID: ${order._id}
    - Status: PROCESSING
    - Total Amount: ₦${order.totalAmount.toLocaleString()}
    
    Our team is carefully packaging your items to ensure they arrive in perfect condition. You'll receive another notification once your order ships with tracking information.
    
    Estimated processing time: 1-2 business days
    
    Thank you for your patience!
    
    Best regards,
    MasixFoods Team
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderProcessing = sendOrderProcessing;
// Order shipped notification
const sendOrderShipped = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Your Order Has Been Shipped!';
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Shipped</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Order Shipped!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Your package is on its way</p>
      </div>
      
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Dear ${user.fullName},</p>
        
        <p>Exciting news! Your order is ready and ${order.orderType === 'delivery' ? 'on its way to you' : 'ready for pickup'}!</p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4facfe;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Order Details</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Status:</strong> <span style="color: #4facfe; font-weight: bold;">READY FOR ${order.orderType === 'delivery' ? 'DELIVERY' : 'PICKUP'}</span></p>
          <p><strong>Order Type:</strong> ${order.orderType}</p>
          <p><strong>Estimated ${order.orderType === 'delivery' ? 'Delivery' : 'Pickup'}:</strong> ${order.orderType === 'delivery' ? (order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'TBD') : (order.estimatedPickup ? new Date(order.estimatedPickup).toLocaleDateString() : 'TBD')}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Delivery Address</h3>
          <p>${order.deliveryAddress.street}<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
          ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}</p>
        </div>
        
        <p>${order.orderType === 'delivery' ? 'We\'ll notify you when your order is delivered.' : 'Please come to our restaurant to collect your order.'}</p>
        
        <p>Thank you for choosing MasixFoods!</p>
        
        <p>Best regards,<br>
        <strong>MasixFoods Team</strong></p>
      </div>
    </body>
    </html>
  `;
    const text = `
    Dear ${user.fullName},
    
    Exciting news! Your order is ready and ${order.orderType === 'delivery' ? 'on its way to you' : 'ready for pickup'}!
    
    Order Details:
    - Order ID: ${order._id}
    - Status: READY FOR ${order.orderType === 'delivery' ? 'DELIVERY' : 'PICKUP'}
    - Order Type: ${order.orderType}
    - Estimated ${order.orderType === 'delivery' ? 'Delivery' : 'Pickup'}: ${order.orderType === 'delivery' ? (order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'TBD') : (order.estimatedPickup ? new Date(order.estimatedPickup).toLocaleDateString() : 'TBD')}
    
    Delivery Address:
    ${order.deliveryAddress.street}
    ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
    ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}
    
    ${order.orderType === 'delivery' ? 'We\'ll notify you when your order is delivered.' : 'Please come to our restaurant to collect your order.'}
    
    Thank you for choosing MasixFoods!
    
    Best regards,
    MasixFoods Team
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderShipped = sendOrderShipped;
// Order delivered notification
const sendOrderDelivered = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Your Order Has Been Delivered!';
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Delivered</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Order Delivered!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Your package has arrived</p>
      </div>
      
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Dear ${user.fullName},</p>
        
        <p>Great news! Your order has been successfully delivered to your address.</p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #43e97b;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Delivery Confirmation</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Status:</strong> <span style="color: #43e97b; font-weight: bold;">DELIVERED</span></p>
          <p><strong>Delivery Date:</strong> ${new Date().toLocaleDateString()}</p>
          <p><strong>Total Amount:</strong> ₦${order.totalAmount.toLocaleString()}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Delivered To</h3>
          <p>${order.deliveryAddress.street}<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
          ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}</p>
        </div>
        
        <p>We hope you love your purchase! If you have any questions or need assistance, please don't hesitate to contact our customer support team.</p>
        
        <p>Thank you for choosing MasixFoods!</p>
        
        <p>Best regards,<br>
        <strong>MasixFoods Team</strong></p>
      </div>
    </body>
    </html>
  `;
    const text = `
    Dear ${user.fullName},
    
    🎉 Great news! Your order has been successfully delivered to your address.
    
    Delivery Confirmation:
    - Order ID: ${order._id}
    - Status: DELIVERED
    - Delivery Date: ${new Date().toLocaleDateString()}
    - Total Amount: ₦${order.totalAmount.toLocaleString()}
    
    Delivered To:
    ${order.deliveryAddress.street}
    ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
    ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}
    
    We hope you love your purchase! If you have any questions or need assistance, please don't hesitate to contact our customer support team.
    
    Thank you for choosing MasixFoods!
    
    Best regards,
    MasixFoods Team
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderDelivered = sendOrderDelivered;
// Order cancellation notification
const sendOrderCancelled = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Order Cancellation Confirmation';
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Cancelled</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Order Cancelled</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Your order has been cancelled</p>
      </div>
      
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Dear ${user.fullName},</p>
        
        <p>Your order has been successfully cancelled as requested.</p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #fa709a;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Cancellation Details</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Status:</strong> <span style="color: #fa709a; font-weight: bold;">CANCELLED</span></p>
          <p><strong>Cancellation Date:</strong> ${new Date().toLocaleDateString()}</p>
          <p><strong>Order Amount:</strong> ₦${order.totalAmount.toLocaleString()}</p>
        </div>
        
        <p>If you made a payment for this order, a refund will be processed according to our refund policy. You will receive a separate notification once the refund is processed.</p>
        
        <p>If you have any questions about the cancellation or refund process, please contact our customer support team.</p>
        
        <p>We hope to see you shop with us again soon!</p>
        
        <p>Best regards,<br>
        <strong>MasixFoods Team</strong></p>
      </div>
    </body>
    </html>
  `;
    const text = `
    Dear ${user.fullName},
    
    Your order has been successfully cancelled as requested.
    
    Cancellation Details:
    - Order ID: ${order._id}
    - Status: CANCELLED
    - Cancellation Date: ${new Date().toLocaleDateString()}
    - Order Amount: ₦${order.totalAmount.toLocaleString()}
    
    If you made a payment for this order, a refund will be processed according to our refund policy. You will receive a separate notification once the refund is processed.
    
    If you have any questions about the cancellation or refund process, please contact our customer support team.
    
    We hope to see you shop with us again soon!
    
    Best regards,
    MasixFoods Team
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderCancelled = sendOrderCancelled;
// Order pending notification
const sendOrderPending = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'Order Initiated - Pending Payment';
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Pending</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #ffb347 0%, #ffcc33 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Order Pending</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Your order has been initiated</p>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Dear ${user.fullName},</p>
        <p>Your order has been initiated and is currently <strong>pending payment</strong>.</p>
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffb347;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Order Details</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
          <p><strong>Status:</strong> <span style="color: #ffb347; font-weight: bold;">PENDING PAYMENT</span></p>
          <p><strong>Total Amount:</strong> <span style="font-size: 18px; font-weight: bold; color: #ffb347;">₦${order.totalAmount.toLocaleString()}</span></p>
        </div>
        <p>Once your payment is completed, your order will be confirmed and you will receive a confirmation email.</p>
        <p>If you have any questions or need assistance, please contact our customer support team.</p>
        <p>Best regards,<br><strong>UniShopping Team</strong></p>
      </div>
    </body>
    </html>
  `;
    const text = `
    Dear ${user.fullName},
    
    Your order has been initiated and is currently pending payment.
    
    Order Details:
    - Order ID: ${order._id}
    - Order Date: ${new Date(order.createdAt).toLocaleDateString()}
    - Status: PENDING PAYMENT
    - Total Amount: ₦${order.totalAmount.toLocaleString()}
    
    Once your payment is completed, your order will be confirmed and you will receive a confirmation email.
    
    If you have any questions or need assistance, please contact our customer support team.
    
    Best regards,
    MasixFoods Team
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderPending = sendOrderPending;
// New order notification to admin
const sendNewOrderNotification = (order, adminEmail) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = 'New Order Received';
    const text = `
    A new order has been received:
    
    Order ID: ${order._id}
    Customer: ${order.user.fullName}
    Total Amount: ${order.totalAmount}
    
    Please process this order as soon as possible.
  `;
    yield (0, exports.sendEmail)({
        to: adminEmail,
        subject,
        text,
    });
});
exports.sendNewOrderNotification = sendNewOrderNotification;
// Professional Newsletter/Bulk Email Template
const sendProfessionalNewsletter = (subscriber, newsletterData) => __awaiter(void 0, void 0, void 0, function* () {
    const { subject, message, htmlContent, companyName = 'MasixFoods', companyWebsite = 'https://masixfoods.com' } = newsletterData;
    const professionalHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333333;
          background-color: #f4f4f4;
        }
        .email-container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 40px 30px;
          text-align: center;
          color: white;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 300;
          letter-spacing: 1px;
        }
        .header p {
          margin: 10px 0 0 0;
          font-size: 16px;
          opacity: 0.9;
        }
        .content {
          padding: 40px 30px;
        }
        .greeting {
          font-size: 18px;
          margin-bottom: 20px;
          color: #2c3e50;
        }
        .message-content {
          font-size: 16px;
          line-height: 1.8;
          margin-bottom: 30px;
          color: #555555;
        }
        .cta-button {
          display: inline-block;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 15px 30px;
          text-decoration: none;
          border-radius: 5px;
          font-weight: 600;
          margin: 20px 0;
          transition: transform 0.3s ease;
        }
        .cta-button:hover {
          transform: translateY(-2px);
        }
        .footer {
          background-color: #2c3e50;
          color: white;
          padding: 30px;
          text-align: center;
        }
        .footer h3 {
          margin: 0 0 15px 0;
          font-size: 20px;
        }
        .footer p {
          margin: 5px 0;
          font-size: 14px;
          opacity: 0.8;
        }
        .social-links {
          margin: 20px 0;
        }
        .social-links a {
          color: white;
          text-decoration: none;
          margin: 0 10px;
          font-size: 14px;
        }
        .unsubscribe {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #34495e;
          font-size: 12px;
          opacity: 0.7;
        }
        .unsubscribe a {
          color: #3498db;
          text-decoration: none;
        }
        .company-info {
          background-color: #f8f9fa;
          padding: 20px;
          margin: 20px 0;
          border-left: 4px solid #667eea;
          border-radius: 0 5px 5px 0;
        }
        .company-info h4 {
          margin: 0 0 10px 0;
          color: #2c3e50;
          font-size: 16px;
        }
        .company-info p {
          margin: 5px 0;
          font-size: 14px;
          color: #666666;
        }
        @media (max-width: 600px) {
          .email-container {
            margin: 0;
            box-shadow: none;
          }
          .header, .content, .footer {
            padding: 20px;
          }
          .header h1 {
            font-size: 24px;
          }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="header">
          <h1>${companyName}</h1>
          <p>Your Trusted Restaurant Partner</p>
        </div>
        
        <!-- Main Content -->
        <div class="content">
          <div class="greeting">
            Hello ${subscriber.firstName || subscriber.fullName || 'Valued Customer'},
          </div>
          
          <div class="message-content">
            ${htmlContent || message.replace(/\n/g, '<br>')}
          </div>
          
          <!-- Company Information Section -->
          <div class="company-info">
            <h4>Why Choose ${companyName}?</h4>
            <p>✓ Premium Quality Food</p>
            <p>✓ Fast & Reliable Delivery</p>
            <p>✓ 24/7 Customer Support</p>
            <p>✓ Secure Payment Processing</p>
          </div>
          
          <!-- Call to Action Button -->
          <div style="text-align: center; margin: 30px 0;">
            <a href="${companyWebsite}" class="cta-button">Order Now</a>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <h3>${companyName}</h3>
          <p>Thank you for being a valued customer!</p>
          
          <div class="social-links">
            <a href="#">Facebook</a>
            <a href="#">Twitter</a>
            <a href="#">Instagram</a>
            <a href="#">LinkedIn</a>
          </div>
          
          <p>Contact us: support@${companyWebsite.replace('https://', '').replace('http://', '')}</p>
          <p>Phone: +1 (555) 123-4567</p>
          
          <div class="unsubscribe">
            <p>
              You received this email because you subscribed to our newsletter.<br>
              <a href="${companyWebsite}/unsubscribe?email=${subscriber.email}">Unsubscribe</a> | 
              <a href="${companyWebsite}/preferences">Update Preferences</a>
            </p>
            <p>&copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
    const plainText = `
    ${companyName} Newsletter
    ========================
    
    Hello ${subscriber.firstName || subscriber.fullName || 'Valued Customer'},
    
    ${message}
    
    Why Choose ${companyName}?
    - Premium Quality Food
    - Fast & Reliable Delivery
    - 24/7 Customer Support
    - Secure Payment Processing
    
    Order now: ${companyWebsite}
    
    Contact us:
    Email: support@${companyWebsite.replace('https://', '').replace('http://', '')}
    Phone: +1 (555) 123-4567
    
    Social Media:
    Facebook, Twitter, Instagram, LinkedIn
    
    ---
    You received this email because you subscribed to our newsletter.
    Unsubscribe: ${companyWebsite}/unsubscribe?email=${subscriber.email}
    Update Preferences: ${companyWebsite}/preferences
    
    © ${new Date().getFullYear()} ${companyName}. All rights reserved.
  `;
    yield (0, exports.sendEmail)({
        to: subscriber.email,
        subject: subject,
        html: professionalHtml,
        text: plainText,
    });
});
exports.sendProfessionalNewsletter = sendProfessionalNewsletter;
// Send order ready for pickup email
const sendOrderReadyForPickup = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const companyName = process.env.COMPANY_NAME || 'Masixfoods';
    const companyWebsite = process.env.COMPANY_WEBSITE || 'https://masixfoods.com';
    const subject = `Your order is ready for pickup - Order #${order._id}`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Ready for Pickup</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c3e50;">Your order is ready for pickup!</h2>
        
        <p>Hello ${user.fullName},</p>
        
        <p>Great news! Your order is ready for pickup at our restaurant.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Order Details</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Order Type:</strong> Pickup</p>
          <p><strong>Total Amount:</strong> ₦${order.totalAmount.toLocaleString()}</p>
        </div>
        
        <div style="background: #e8f5e8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h4 style="margin-top: 0; color: #27ae60;">📍 Pickup Instructions</h4>
          <p>Please come to our restaurant to collect your order. Bring a valid ID for verification.</p>
          <p><strong>Restaurant Address:</strong> [Restaurant Address]</p>
          <p><strong>Contact:</strong> [Restaurant Phone]</p>
        </div>
        
        <p>Thank you for choosing ${companyName}!</p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
          <p>© ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject: subject,
        html: html,
    });
});
exports.sendOrderReadyForPickup = sendOrderReadyForPickup;
// Send order ready for delivery email
const sendOrderReadyForDelivery = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const companyName = process.env.COMPANY_NAME || 'Masixfoods';
    const companyWebsite = process.env.COMPANY_WEBSITE || 'https://masixfoods.com';
    const subject = `Your order is ready for delivery - Order #${order._id}`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Ready for Delivery</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c3e50;">Your order is ready for delivery!</h2>
        
        <p>Hello ${user.fullName},</p>
        
        <p>Great news! Your order has been prepared and is now out for delivery.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Order Details</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Order Type:</strong> Delivery</p>
          <p><strong>Total Amount:</strong> ₦${order.totalAmount.toLocaleString()}</p>
        </div>
        
        <div style="background: #e8f5e8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h4 style="margin-top: 0; color: #27ae60;">🚚 Delivery Information</h4>
          <p>Your order is on its way to:</p>
          <p><strong>Address:</strong> ${order.deliveryAddress.street}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state}</p>
          <p><strong>Phone:</strong> ${order.deliveryAddress.phoneNumber}</p>
          ${order.deliveryAddress.deliveryInstructions ? `<p><strong>Special Instructions:</strong> ${order.deliveryAddress.deliveryInstructions}</p>` : ''}
        </div>
        
        <p>Thank you for choosing ${companyName}!</p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
          <p>© ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject: subject,
        html: html,
    });
});
exports.sendOrderReadyForDelivery = sendOrderReadyForDelivery;
// Send order picked up email
const sendOrderPickedUp = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const companyName = process.env.COMPANY_NAME || 'Masixfoods';
    const companyWebsite = process.env.COMPANY_WEBSITE || 'https://masixfoods.com';
    const subject = `Order picked up successfully - Order #${order._id}`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Picked Up</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c3e50;">Order picked up successfully!</h2>
        
        <p>Hello ${user.fullName},</p>
        
        <p>Thank you for picking up your order! We hope you enjoy your meal.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Order Details</h3>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Order Type:</strong> Pickup</p>
          <p><strong>Total Amount:</strong> ₦${order.totalAmount.toLocaleString()}</p>
          <p><strong>Picked up at:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        <div style="background: #e8f5e8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h4 style="margin-top: 0; color: #27ae60;">🍽️ Enjoy Your Meal!</h4>
          <p>We hope you love your order! If you have any feedback, please don't hesitate to reach out to us.</p>
        </div>
        
        <p>Thank you for choosing ${companyName}!</p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
          <p>© ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject: subject,
        html: html,
    });
});
exports.sendOrderPickedUp = sendOrderPickedUp;
