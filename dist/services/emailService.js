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
          <p style="margin: 5px 0; font-size: 14px;">📞 Call us: +2348037957103</p>
          <p style="margin: 5px 0; font-size: 14px;">💬 Live chat: Available 24/7 on our website</p>
          <p style="margin: 5px 0; font-size: 14px;">📧 Email: hello@masixfoods.com</p>
          <p style="margin: 5px 0; font-size: 14px;">📞 Phone: +2348037957103</p>
        </div>
        
        <p>We appreciate your patience and look forward to helping you!</p>
        
        <p>Best regards,<br>
        <strong>MASIX FOODS LTD. Customer Support Team</strong></p>
        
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
    - Call us: +2348037957103
    - Live chat: Available 24/7 on our website
    - Email: hello@masixfoods.com
    
    We appreciate your patience and look forward to helping you!
    
    Best regards,
    MASIX FOODS LTD. Customer Support Team
    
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
// Enhanced order confirmation email with professional food/restaurant design
const sendOrderConfirmation = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = '✅ Order #' + order._id.toString().slice(-8).toUpperCase() + ' Confirmed - Payment Successful!';
    const itemsList = order.items.map((item) => `<tr style="border-bottom: 1px solid #f0f0f0;">
      <td style="padding: 15px 10px; vertical-align: top;">
        <div style="font-weight: 600; color: #2c3e50; margin-bottom: 5px;">${item.name}</div>
        ${item.specialInstructions ? `<div style="font-size: 12px; color: #7f8c8d; font-style: italic;">Special: ${item.specialInstructions}</div>` : ''}
      </td>
      <td style="padding: 15px 10px; text-align: center; vertical-align: top; color: #e74c3c; font-weight: 600;">${item.quantity}</td>
      <td style="padding: 15px 10px; text-align: right; vertical-align: top; color: #27ae60; font-weight: 600;">₦${item.price.toLocaleString()}</td>
      <td style="padding: 15px 10px; text-align: right; vertical-align: top; color: #2c3e50; font-weight: 700;">₦${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`).join('');
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation - MASIX FOODS LTD.</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        body { margin: 0; padding: 0; font-family: 'Poppins', Arial, sans-serif; background-color: #f8f9fa; }
        .email-container { max-width: 650px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); padding: 40px 30px; text-align: center; color: white; position: relative; overflow: hidden; }
        .header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>'); }
        .header-content { position: relative; z-index: 1; }
        .logo { font-size: 32px; font-weight: 700; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .header-subtitle { font-size: 16px; margin: 10px 0 0 0; opacity: 0.9; font-weight: 300; }
        .success-icon { font-size: 48px; margin: 20px 0; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 20px; margin-bottom: 25px; color: #2c3e50; font-weight: 500; }
        .order-card { background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #e74c3c; box-shadow: 0 5px 15px rgba(0,0,0,0.08); }
        .order-card h3 { margin: 0 0 20px 0; color: #2c3e50; font-size: 18px; font-weight: 600; }
        .order-info { display: flex; justify-content: space-between; flex-wrap: wrap; margin-bottom: 15px; }
        .order-info-item { flex: 1; min-width: 150px; margin: 5px 0; }
        .order-info-label { font-size: 12px; color: #7f8c8d; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; }
        .order-info-value { font-size: 16px; color: #2c3e50; font-weight: 600; margin-top: 3px; }
        .total-amount { font-size: 24px; color: #e74c3c; font-weight: 700; text-align: center; margin: 20px 0; padding: 15px; background: linear-gradient(135deg, #fff5f5 0%, #ffe8e8 100%); border-radius: 10px; }
        .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .items-table th { background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%); color: white; padding: 15px 10px; text-align: left; font-weight: 600; font-size: 14px; }
        .items-table td { padding: 15px 10px; }
        .delivery-card { background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #27ae60; }
        .delivery-address { font-size: 16px; line-height: 1.6; color: #2c3e50; }
        .status-badge { display: inline-block; background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; padding: 8px 20px; border-radius: 25px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .next-steps { background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 25px; border-radius: 15px; margin: 25px 0; text-align: center; }
        .next-steps h3 { margin: 0 0 15px 0; font-size: 20px; }
        .next-steps p { margin: 10px 0; font-size: 16px; opacity: 0.9; }
        .footer { background: #2c3e50; color: white; padding: 30px; text-align: center; }
        .footer h3 { margin: 0 0 15px 0; font-size: 24px; font-weight: 600; }
        .contact-info { margin: 20px 0; }
        .contact-info p { margin: 8px 0; font-size: 14px; opacity: 0.8; }
        .social-links { margin: 20px 0; }
        .social-links a { color: white; text-decoration: none; margin: 0 10px; font-size: 14px; }
        .footer-bottom { margin-top: 20px; padding-top: 20px; border-top: 1px solid #34495e; font-size: 12px; opacity: 0.7; }
        @media (max-width: 600px) {
          .email-container { margin: 0; box-shadow: none; }
          .header, .content, .footer { padding: 20px; }
          .order-info { flex-direction: column; }
          .items-table { font-size: 14px; }
          .items-table th, .items-table td { padding: 10px 5px; }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="header">
          <div class="header-content">
            <div class="success-icon">✅</div>
            <h1 class="logo">MASIX FOODS LTD.</h1>
            <p class="header-subtitle">Premium Taste • Maximum Satisfaction</p>
          </div>
      </div>
      
        <!-- Main Content -->
        <div class="content">
          <div class="greeting">Hello ${user.fullName || user.email}! 👋</div>
          
          <p style="font-size: 18px; color: #2c3e50; margin-bottom: 30px; text-align: center;">
            🎉 <strong>Payment Successful!</strong> Your order has been confirmed and our chefs are already preparing your delicious meal!
          </p>
          
          <!-- Order Summary Card -->
          <div class="order-card">
            <h3>📋 Order Summary</h3>
            <div class="order-info">
              <div class="order-info-item">
                <div class="order-info-label">Order Number</div>
                <div class="order-info-value">#${order._id.toString().slice(-8).toUpperCase()}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Date</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Time</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Type</div>
                <div class="order-info-value">${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Payment Method</div>
                <div class="order-info-value">${order.paymentMethod === 'paystack' ? '💳 Card Payment' : '💰 Cash on Delivery'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Status</div>
                <div class="order-info-value"><span class="status-badge">${order.status.toUpperCase()}</span></div>
              </div>
            </div>
            <div class="total-amount">Total: ₦${order.totalAmount.toLocaleString()}</div>
        </div>
        
          <!-- Order Items -->
          <div class="order-card">
            <h3>🍽️ Your Order Items</h3>
            <table class="items-table">
            <thead>
                <tr>
                  <th style="text-align: left;">Item</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Unit Price</th>
                  <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsList}
            </tbody>
            <tfoot>
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); font-weight: 700; border-top: 2px solid #e74c3c;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">Subtotal:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}</td>
                </tr>
                ${order.deliveryFee > 0 ? `
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                  <td colspan="3" style="padding: 15px; text-align: right; color: #7f8c8d;">Delivery Fee:</td>
                  <td style="padding: 15px; text-align: right; color: #7f8c8d;">₦${order.deliveryFee.toLocaleString()}</td>
                </tr>
                ` : ''}
                <tr style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">TOTAL:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">₦${order.totalAmount.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
          <!-- Delivery Information -->
          <div class="delivery-card">
            <h3>📍 ${order.orderType === 'delivery' ? 'Delivery Information' : 'Pickup Information'}</h3>
            <div class="delivery-address">
              <strong>${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}</strong><br>
              ${order.deliveryAddress.street}<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
              ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}<br>
              <strong>Phone:</strong> ${order.deliveryAddress.phoneNumber}
              ${order.deliveryAddress.deliveryInstructions ? `<br><strong>Special Instructions:</strong> ${order.deliveryAddress.deliveryInstructions}` : ''}
            </div>
        </div>
        
          <!-- Next Steps -->
          <div class="next-steps">
            <h3>What Happens Next?</h3>
            <p>🔔 We'll send you updates as your order progresses</p>
            <p>⏰ ${order.orderType === 'delivery' ? 'Estimated delivery time: 30-45 minutes' : 'Your order will be ready for pickup in 15-20 minutes'}</p>
            <p>📱 You can track your order status in your account dashboard</p>
          </div>
          
          <p style="text-align: center; font-size: 16px; color: #2c3e50; margin: 30px 0;">
            Thank you for choosing MASIX FOODS LTD.! We're excited to serve you delicious, authentic African cuisine. 🍽️
          </p>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <h3>MASIX FOODS LTD.</h3>
          <p style="font-size: 16px; margin: 10px 0;">Premium Taste • Maximum Satisfaction</p>
          
          <div class="contact-info">
            <p>📧 Email: hello@masixfoods.com</p>
            <p>📞 Phone: +2348037957103</p>
            <p>🌐 Website: www.masixfoods.com</p>
            <p>📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria</p>
          </div>
          
          <div class="social-links">
            <a href="#">Facebook</a> •
            <a href="#">Instagram</a> •
            <a href="#">Twitter</a> •
            <a href="#">LinkedIn</a>
          </div>
          
          <div class="footer-bottom">
            <p>© ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.</p>
            <p>This email was sent to ${user.email}. If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
    const text = `
    🍽️ ORDER CONFIRMED - MASIX FOODS LTD.
    ================================
    
    Hello ${user.fullName || user.email}!
    
    🎉 Payment Successful! Your order has been confirmed and our chefs are already preparing your delicious meal!
    
    📋 ORDER SUMMARY
    Order Number: #${order._id.toString().slice(-8).toUpperCase()}
    Order Date: ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
    Order Time: ${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    Order Type: ${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}
    Payment Method: ${order.paymentMethod === 'paystack' ? '💳 Card Payment' : '💰 Cash on Delivery'}
    Status: ${order.status.toUpperCase()}
    
    🍽️ YOUR ORDER ITEMS
    ${order.items.map((item) => `${item.quantity}x ${item.name} - ₦${item.price.toLocaleString()} each = ₦${(item.price * item.quantity).toLocaleString()}${item.specialInstructions ? ` (Special: ${item.specialInstructions})` : ''}`).join('\n')}
    
    Subtotal: ₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}
    ${order.deliveryFee > 0 ? `Delivery Fee: ₦${order.deliveryFee.toLocaleString()}` : ''}
    TOTAL: ₦${order.totalAmount.toLocaleString()}
    
    📍 ${order.orderType === 'delivery' ? 'DELIVERY INFORMATION' : 'PICKUP INFORMATION'}
    ${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}
    ${order.deliveryAddress.street}
    ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
    ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}
    Phone: ${order.deliveryAddress.phoneNumber}
    ${order.deliveryAddress.deliveryInstructions ? `Special Instructions: ${order.deliveryAddress.deliveryInstructions}` : ''}
    
    WHAT HAPPENS NEXT?
    🔔 We'll send you updates as your order progresses
    ⏰ ${order.orderType === 'delivery' ? 'Estimated delivery time: 30-45 minutes' : 'Your order will be ready for pickup in 15-20 minutes'}
    📱 You can track your order status in your account dashboard
    
    Thank you for choosing MASIX FOODS LTD.! We're excited to serve you delicious, authentic African cuisine. 🍽️
    
    ---
    MASIX FOODS LTD. - Premium Taste • Maximum Satisfaction
    📧 Email: hello@masixfoods.com
    📞 Phone: +2348037957103
    🌐 Website: www.masixfoods.com
    📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria
    
    © ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.
    This email was sent to ${user.email}. If you have any questions, please contact our support team.
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderConfirmation = sendOrderConfirmation;
// Order processing notification - Restaurant focused
const sendOrderProcessing = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = '👨‍🍳 Your Order is Being Prepared - Our Chefs are Cooking!';
    const itemsList = order.items.map((item) => `<tr style="border-bottom: 1px solid #f0f0f0;">
      <td style="padding: 12px 8px; vertical-align: top;">
        <div style="font-weight: 600; color: #2c3e50; margin-bottom: 3px; font-size: 14px;">${item.name}</div>
        ${item.specialInstructions ? `<div style="font-size: 11px; color: #e74c3c; font-style: italic; background: #fff5f5; padding: 3px 6px; border-radius: 3px; margin-top: 4px;">⚠️ ${item.specialInstructions}</div>` : ''}
      </td>
      <td style="padding: 12px 8px; text-align: center; vertical-align: top; color: #e67e22; font-weight: 600; font-size: 14px;">${item.quantity}</td>
      <td style="padding: 12px 8px; text-align: right; vertical-align: top; color: #27ae60; font-weight: 600; font-size: 14px;">₦${item.price.toLocaleString()}</td>
    </tr>`).join('');
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Being Prepared - MASIX FOODS LTD.</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        body { margin: 0; padding: 0; font-family: 'Poppins', Arial, sans-serif; background-color: #f8f9fa; }
        .email-container { max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%); padding: 30px 20px; text-align: center; color: white; }
        .logo { font-size: 28px; font-weight: 700; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .header-subtitle { font-size: 14px; margin: 8px 0 0 0; opacity: 0.9; font-weight: 300; }
        .cooking-icon { font-size: 40px; margin: 15px 0; }
        .content { padding: 30px 20px; }
        .greeting { font-size: 18px; margin-bottom: 20px; color: #2c3e50; font-weight: 500; }
        .order-card { background: #fff; border-radius: 12px; padding: 20px; margin: 20px 0; border-left: 4px solid #ff6b35; box-shadow: 0 3px 10px rgba(0,0,0,0.1); }
        .order-card h3 { margin: 0 0 15px 0; color: #2c3e50; font-size: 16px; font-weight: 600; }
        .order-info { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 15px; margin-bottom: 15px; }
        .order-info-item { text-align: center; }
        .order-info-label { font-size: 11px; color: #7f8c8d; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; margin-bottom: 5px; }
        .order-info-value { font-size: 14px; color: #2c3e50; font-weight: 600; }
        .total-amount { font-size: 20px; color: #ff6b35; font-weight: 700; text-align: center; margin: 15px 0; padding: 12px; background: #fff5f0; border-radius: 8px; }
        .items-table { width: 100%; border-collapse: collapse; margin: 15px 0; background: white; border-radius: 8px; overflow: hidden; }
        .items-table th { background: #34495e; color: white; padding: 12px 8px; text-align: left; font-weight: 600; font-size: 12px; }
        .items-table td { padding: 12px 8px; }
        .status-badge { display: inline-block; background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%); color: white; padding: 6px 15px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
        .cooking-status { background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%); color: white; padding: 20px; border-radius: 12px; margin: 20px 0; text-align: center; }
        .cooking-status h3 { margin: 0 0 10px 0; font-size: 18px; }
        .cooking-status p { margin: 8px 0; font-size: 14px; opacity: 0.9; }
        .footer { background: #2c3e50; color: white; padding: 25px 20px; text-align: center; }
        .footer h3 { margin: 0 0 10px 0; font-size: 20px; font-weight: 600; }
        .contact-info { margin: 15px 0; }
        .contact-info p { margin: 5px 0; font-size: 12px; opacity: 0.8; }
        .footer-bottom { margin-top: 15px; padding-top: 15px; border-top: 1px solid #34495e; font-size: 11px; opacity: 0.7; }
        @media (max-width: 480px) {
          .email-container { margin: 0; box-shadow: none; }
          .header, .content, .footer { padding: 15px; }
          .order-info { grid-template-columns: 1fr 1fr; gap: 10px; }
          .items-table { font-size: 12px; }
          .items-table th, .items-table td { padding: 8px 5px; }
          .total-amount { font-size: 18px; }
          .cooking-status h3 { font-size: 16px; }
          .cooking-status p { font-size: 13px; }
        }
        @media (max-width: 320px) {
          .order-info { grid-template-columns: 1fr; }
          .logo { font-size: 24px; }
          .greeting { font-size: 16px; }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="header">
          <div class="cooking-icon">👨‍🍳</div>
          <h1 class="logo">MASIX FOODS LTD.</h1>
          <p class="header-subtitle">Premium Taste • Maximum Satisfaction</p>
      </div>
      
        <!-- Main Content -->
        <div class="content">
          <div class="greeting">Hello ${user.fullName || user.email}! 👋</div>
          
          <p style="font-size: 16px; color: #2c3e50; margin-bottom: 25px; text-align: center;">
            🔥 <strong>Great news!</strong> Our talented chefs are now preparing your delicious meal!
          </p>
          
          <!-- Order Summary Card -->
          <div class="order-card">
            <h3>📋 Order #${order._id.toString().slice(-8).toUpperCase()}</h3>
            <div class="order-info">
              <div class="order-info-item">
                <div class="order-info-label">Order Type</div>
                <div class="order-info-value">${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Status</div>
                <div class="order-info-value"><span class="status-badge">PREPARING</span></div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Time</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
            <div class="total-amount">Total: ₦${order.totalAmount.toLocaleString()}</div>
        </div>
        
          <!-- Order Items -->
          <div class="order-card">
            <h3>🍽️ Your Order Items</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th style="text-align: left;">Dish</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
            </table>
          </div>
          
          <!-- Cooking Status -->
          <div class="cooking-status">
            <h3>👨‍🍳 Our Chefs are Working Hard!</h3>
            <p>Your delicious African cuisine is being prepared with fresh ingredients</p>
            <p>⏰ <strong>Estimated time: 15-25 minutes</strong></p>
            <p>We'll notify you when ready!</p>
          </div>
          
          <p style="text-align: center; font-size: 14px; color: #2c3e50; margin: 25px 0;">
            Thank you for choosing MASIX FOODS LTD.! 🍽️
          </p>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <h3>MASIX FOODS LTD.</h3>
          <p style="font-size: 14px; margin: 8px 0;">Premium Taste • Maximum Satisfaction</p>
          
          <div class="contact-info">
            <p>📧 hello@masixfoods.com</p>
            <p>📞 +2348037957103</p>
            <p>🌐 www.masixfoods.com</p>
          </div>
          
          <div class="footer-bottom">
            <p>© ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.</p>
            <p>This email was sent to ${user.email}</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
    const text = `
    👨‍🍳 ORDER BEING PREPARED - MASIX FOODS LTD.
    =====================================
    
    Hello ${user.fullName || user.email}!
    
    🔥 Great news! Our talented chefs are now preparing your delicious meal!
    
    📋 ORDER #${order._id.toString().slice(-8).toUpperCase()}
    Order Type: ${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}
    Status: PREPARING
    Order Time: ${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    Total: ₦${order.totalAmount.toLocaleString()}
    
    🍽️ YOUR ORDER ITEMS
    ${order.items.map((item) => `${item.quantity}x ${item.name} - ₦${item.price.toLocaleString()}${item.specialInstructions ? ` (Special: ${item.specialInstructions})` : ''}`).join('\n')}
    
    👨‍🍳 OUR CHEFS ARE WORKING HARD!
    Your delicious African cuisine is being prepared with fresh ingredients
    ⏰ Estimated time: 15-25 minutes
    We'll notify you when ready!
    
    Thank you for choosing MASIX FOODS LTD.! 🍽️
    
    ---
    MASIX FOODS LTD. - Premium Taste • Maximum Satisfaction
    📧 hello@masixfoods.com | 📞 +2348037957103
    © ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderProcessing = sendOrderProcessing;
// Order ready notification - Restaurant focused
const sendOrderShipped = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = '🚚 Order #' + order._id.toString().slice(-8).toUpperCase() + ' Ready - ' + (order.orderType === 'delivery' ? 'Out for Delivery!' : 'Ready for Pickup!');
    const itemsList = order.items.map((item) => `<tr style="border-bottom: 1px solid #f0f0f0;">
      <td style="padding: 12px 10px; vertical-align: top;">
        <div style="font-weight: 600; color: #2c3e50; margin-bottom: 3px;">${item.name}</div>
        ${item.specialInstructions ? `<div style="font-size: 11px; color: #e74c3c; font-style: italic; background: #fff5f5; padding: 4px 8px; border-radius: 4px; margin-top: 5px;">⚠️ Special: ${item.specialInstructions}</div>` : ''}
      </td>
      <td style="padding: 12px 10px; text-align: center; vertical-align: top; color: #e67e22; font-weight: 600;">${item.quantity}</td>
      <td style="padding: 12px 10px; text-align: right; vertical-align: top; color: #27ae60; font-weight: 600;">₦${item.price.toLocaleString()}</td>
      <td style="padding: 12px 10px; text-align: right; vertical-align: top; color: #2c3e50; font-weight: 700;">₦${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`).join('');
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Ready - MASIX FOODS LTD.</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        body { margin: 0; padding: 0; font-family: 'Poppins', Arial, sans-serif; background-color: #f8f9fa; }
        .email-container { max-width: 650px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); padding: 40px 30px; text-align: center; color: white; position: relative; overflow: hidden; }
        .header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>'); }
        .header-content { position: relative; z-index: 1; }
        .logo { font-size: 32px; font-weight: 700; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .header-subtitle { font-size: 16px; margin: 10px 0 0 0; opacity: 0.9; font-weight: 300; }
        .ready-icon { font-size: 48px; margin: 20px 0; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 20px; margin-bottom: 25px; color: #2c3e50; font-weight: 500; }
        .order-card { background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #27ae60; box-shadow: 0 5px 15px rgba(0,0,0,0.08); }
        .order-card h3 { margin: 0 0 20px 0; color: #2c3e50; font-size: 18px; font-weight: 600; }
        .order-info { display: flex; justify-content: space-between; flex-wrap: wrap; margin-bottom: 15px; }
        .order-info-item { flex: 1; min-width: 150px; margin: 5px 0; }
        .order-info-label { font-size: 12px; color: #7f8c8d; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; }
        .order-info-value { font-size: 16px; color: #2c3e50; font-weight: 600; margin-top: 3px; }
        .total-amount { font-size: 24px; color: #27ae60; font-weight: 700; text-align: center; margin: 20px 0; padding: 15px; background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%); border-radius: 10px; }
        .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .items-table th { background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%); color: white; padding: 15px 10px; text-align: left; font-weight: 600; font-size: 14px; }
        .items-table td { padding: 15px 10px; }
        .delivery-card { background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #2196f3; }
        .delivery-address { font-size: 16px; line-height: 1.6; color: #2c3e50; }
        .status-badge { display: inline-block; background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; padding: 8px 20px; border-radius: 25px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .ready-status { background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; padding: 25px; border-radius: 15px; margin: 25px 0; text-align: center; }
        .ready-status h3 { margin: 0 0 15px 0; font-size: 20px; }
        .ready-status p { margin: 10px 0; font-size: 16px; opacity: 0.9; }
        .footer { background: #2c3e50; color: white; padding: 30px; text-align: center; }
        .footer h3 { margin: 0 0 15px 0; font-size: 24px; font-weight: 600; }
        .contact-info { margin: 20px 0; }
        .contact-info p { margin: 8px 0; font-size: 14px; opacity: 0.8; }
        .social-links { margin: 20px 0; }
        .social-links a { color: white; text-decoration: none; margin: 0 10px; font-size: 14px; }
        .footer-bottom { margin-top: 20px; padding-top: 20px; border-top: 1px solid #34495e; font-size: 12px; opacity: 0.7; }
        @media (max-width: 600px) {
          .email-container { margin: 0; box-shadow: none; }
          .header, .content, .footer { padding: 20px; }
          .order-info { flex-direction: column; }
          .items-table { font-size: 14px; }
          .items-table th, .items-table td { padding: 10px 5px; }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="header">
          <div class="header-content">
            <div class="ready-icon">${order.orderType === 'delivery' ? '🚚' : '🏪'}</div>
            <h1 class="logo">MASIX FOODS LTD.</h1>
            <p class="header-subtitle">Premium Taste • Maximum Satisfaction</p>
          </div>
      </div>
      
        <!-- Main Content -->
        <div class="content">
          <div class="greeting">Hello ${user.fullName || user.email}! 👋</div>
          
          <p style="font-size: 18px; color: #2c3e50; margin-bottom: 30px; text-align: center;">
            🎉 <strong>Great news!</strong> Your delicious meal is ready and ${order.orderType === 'delivery' ? 'on its way to you' : 'ready for pickup'}!
          </p>
          
          <!-- Order Summary Card -->
          <div class="order-card">
            <h3>📋 Order Summary</h3>
            <div class="order-info">
              <div class="order-info-item">
                <div class="order-info-label">Order Number</div>
                <div class="order-info-value">#${order._id.toString().slice(-8).toUpperCase()}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Date</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Time</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Type</div>
                <div class="order-info-value">${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Status</div>
                <div class="order-info-value"><span class="status-badge">READY</span></div>
              </div>
            </div>
            <div class="total-amount">Total: ₦${order.totalAmount.toLocaleString()}</div>
        </div>
        
          <!-- Order Items -->
          <div class="order-card">
            <h3>🍽️ Your Order Items</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th style="text-align: left;">Dish</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
              <tfoot>
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); font-weight: 700; border-top: 2px solid #27ae60;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">Subtotal:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}</td>
                </tr>
                ${order.deliveryFee > 0 ? `
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                  <td colspan="3" style="padding: 15px; text-align: right; color: #7f8c8d;">Delivery Fee:</td>
                  <td style="padding: 15px; text-align: right; color: #7f8c8d;">₦${order.deliveryFee.toLocaleString()}</td>
                </tr>
                ` : ''}
                <tr style="background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">TOTAL:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">₦${order.totalAmount.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          
          <!-- Delivery Information -->
          <div class="delivery-card">
            <h3>📍 ${order.orderType === 'delivery' ? 'Delivery Information' : 'Pickup Information'}</h3>
            <div class="delivery-address">
              <strong>${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}</strong><br>
              ${order.deliveryAddress.street}<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
              ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}<br>
              <strong>Phone:</strong> ${order.deliveryAddress.phoneNumber}
              ${order.deliveryAddress.deliveryInstructions ? `<br><strong>Special Instructions:</strong> ${order.deliveryAddress.deliveryInstructions}` : ''}
            </div>
        </div>
        
          <!-- Ready Status -->
          <div class="ready-status">
            <h3>${order.orderType === 'delivery' ? '🚚 Your Order is Out for Delivery!' : '🏪 Your Order is Ready for Pickup!'}</h3>
            <p>${order.orderType === 'delivery' ? 'Our delivery driver is on their way with your delicious meal!' : 'Please come to our restaurant to collect your order.'}</p>
            <p>⏰ <strong>${order.orderType === 'delivery' ? 'Estimated delivery time: 15-30 minutes' : 'Please collect within 30 minutes for best taste'}</strong></p>
            <p>${order.orderType === 'delivery' ? 'We\'ll notify you when your order is delivered!' : 'Bring a valid ID for verification.'}</p>
          </div>
          
          <p style="text-align: center; font-size: 16px; color: #2c3e50; margin: 30px 0;">
            Thank you for choosing MASIX FOODS LTD.! We hope you enjoy your delicious African cuisine! 🍽️
          </p>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <h3>MASIX FOODS LTD.</h3>
          <p style="font-size: 16px; margin: 10px 0;">Premium Taste • Maximum Satisfaction</p>
          
          <div class="contact-info">
            <p>📧 Email: hello@masixfoods.com</p>
            <p>📞 Phone: +2348037957103</p>
            <p>🌐 Website: www.masixfoods.com</p>
            <p>📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria</p>
          </div>
          
          <div class="social-links">
            <a href="#">Facebook</a> •
            <a href="#">Instagram</a> •
            <a href="#">Twitter</a> •
            <a href="#">LinkedIn</a>
          </div>
          
          <div class="footer-bottom">
            <p>© ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.</p>
            <p>This email was sent to ${user.email}. If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
    const text = `
    🍽️ ORDER READY - MASIX FOODS LTD.
    ===========================
    
    Hello ${user.fullName || user.email}!
    
    🎉 Great news! Your delicious meal is ready and ${order.orderType === 'delivery' ? 'on its way to you' : 'ready for pickup'}!
    
    📋 ORDER SUMMARY
    Order Number: #${order._id.toString().slice(-8).toUpperCase()}
    Order Date: ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
    Order Time: ${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    Order Type: ${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}
    Status: READY
    
    🍽️ YOUR ORDER ITEMS
    ${order.items.map((item) => `${item.quantity}x ${item.name} - ₦${item.price.toLocaleString()} each = ₦${(item.price * item.quantity).toLocaleString()}${item.specialInstructions ? ` (Special: ${item.specialInstructions})` : ''}`).join('\n')}
    
    Subtotal: ₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}
    ${order.deliveryFee > 0 ? `Delivery Fee: ₦${order.deliveryFee.toLocaleString()}` : ''}
    TOTAL: ₦${order.totalAmount.toLocaleString()}
    
    📍 ${order.orderType === 'delivery' ? 'DELIVERY INFORMATION' : 'PICKUP INFORMATION'}
    ${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}
    ${order.deliveryAddress.street}
    ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
    ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}
    Phone: ${order.deliveryAddress.phoneNumber}
    ${order.deliveryAddress.deliveryInstructions ? `Special Instructions: ${order.deliveryAddress.deliveryInstructions}` : ''}
    
    ${order.orderType === 'delivery' ? '🚚 YOUR ORDER IS OUT FOR DELIVERY!' : '🏪 YOUR ORDER IS READY FOR PICKUP!'}
    ${order.orderType === 'delivery' ? 'Our delivery driver is on their way with your delicious meal!' : 'Please come to our restaurant to collect your order.'}
    ⏰ ${order.orderType === 'delivery' ? 'Estimated delivery time: 15-30 minutes' : 'Please collect within 30 minutes for best taste'}
    ${order.orderType === 'delivery' ? 'We\'ll notify you when your order is delivered!' : 'Bring a valid ID for verification.'}
    
    Thank you for choosing MASIX FOODS LTD.! We hope you enjoy your delicious African cuisine! 🍽️
    
    ---
    MASIX FOODS LTD. - Premium Taste • Maximum Satisfaction
    📧 Email: hello@masixfoods.com
    📞 Phone: +2348037957103
    🌐 Website: www.masixfoods.com
    📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria
    
    © ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.
    This email was sent to ${user.email}. If you have any questions, please contact our support team.
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderShipped = sendOrderShipped;
// Order delivered notification - Restaurant focused
const sendOrderDelivered = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = '🎉 Order #' + order._id.toString().slice(-8).toUpperCase() + ' Delivered - Enjoy Your Meal!';
    const itemsList = order.items.map((item) => `<tr style="border-bottom: 1px solid #f0f0f0;">
      <td style="padding: 12px 10px; vertical-align: top;">
        <div style="font-weight: 600; color: #2c3e50; margin-bottom: 3px;">${item.name}</div>
        ${item.specialInstructions ? `<div style="font-size: 11px; color: #e74c3c; font-style: italic; background: #fff5f5; padding: 4px 8px; border-radius: 4px; margin-top: 5px;">⚠️ Special: ${item.specialInstructions}</div>` : ''}
      </td>
      <td style="padding: 12px 10px; text-align: center; vertical-align: top; color: #e67e22; font-weight: 600;">${item.quantity}</td>
      <td style="padding: 12px 10px; text-align: right; vertical-align: top; color: #27ae60; font-weight: 600;">₦${item.price.toLocaleString()}</td>
      <td style="padding: 12px 10px; text-align: right; vertical-align: top; color: #2c3e50; font-weight: 700;">₦${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`).join('');
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Delivered - MASIX FOODS LTD.</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        body { margin: 0; padding: 0; font-family: 'Poppins', Arial, sans-serif; background-color: #f8f9fa; }
        .email-container { max-width: 650px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); padding: 40px 30px; text-align: center; color: white; position: relative; overflow: hidden; }
        .header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>'); }
        .header-content { position: relative; z-index: 1; }
        .logo { font-size: 32px; font-weight: 700; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .header-subtitle { font-size: 16px; margin: 10px 0 0 0; opacity: 0.9; font-weight: 300; }
        .delivered-icon { font-size: 48px; margin: 20px 0; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 20px; margin-bottom: 25px; color: #2c3e50; font-weight: 500; }
        .order-card { background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #27ae60; box-shadow: 0 5px 15px rgba(0,0,0,0.08); }
        .order-card h3 { margin: 0 0 20px 0; color: #2c3e50; font-size: 18px; font-weight: 600; }
        .order-info { display: flex; justify-content: space-between; flex-wrap: wrap; margin-bottom: 15px; }
        .order-info-item { flex: 1; min-width: 150px; margin: 5px 0; }
        .order-info-label { font-size: 12px; color: #7f8c8d; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; }
        .order-info-value { font-size: 16px; color: #2c3e50; font-weight: 600; margin-top: 3px; }
        .total-amount { font-size: 24px; color: #27ae60; font-weight: 700; text-align: center; margin: 20px 0; padding: 15px; background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%); border-radius: 10px; }
        .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .items-table th { background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%); color: white; padding: 15px 10px; text-align: left; font-weight: 600; font-size: 14px; }
        .items-table td { padding: 15px 10px; }
        .delivery-card { background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #2196f3; }
        .delivery-address { font-size: 16px; line-height: 1.6; color: #2c3e50; }
        .status-badge { display: inline-block; background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; padding: 8px 20px; border-radius: 25px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .delivered-status { background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; padding: 25px; border-radius: 15px; margin: 25px 0; text-align: center; }
        .delivered-status h3 { margin: 0 0 15px 0; font-size: 20px; }
        .delivered-status p { margin: 10px 0; font-size: 16px; opacity: 0.9; }
        .rating-section { background: linear-gradient(135deg, #fff5f0 0%, #ffe8d6 100%); border-radius: 15px; padding: 25px; margin: 25px 0; text-align: center; border: 2px solid #ff6b35; }
        .rating-section h3 { margin: 0 0 15px 0; color: #2c3e50; font-size: 18px; }
        .rating-stars { font-size: 24px; margin: 15px 0; }
        .rating-stars span { color: #ffd700; margin: 0 2px; cursor: pointer; }
        .footer { background: #2c3e50; color: white; padding: 30px; text-align: center; }
        .footer h3 { margin: 0 0 15px 0; font-size: 24px; font-weight: 600; }
        .contact-info { margin: 20px 0; }
        .contact-info p { margin: 8px 0; font-size: 14px; opacity: 0.8; }
        .social-links { margin: 20px 0; }
        .social-links a { color: white; text-decoration: none; margin: 0 10px; font-size: 14px; }
        .footer-bottom { margin-top: 20px; padding-top: 20px; border-top: 1px solid #34495e; font-size: 12px; opacity: 0.7; }
        @media (max-width: 600px) {
          .email-container { margin: 0; box-shadow: none; }
          .header, .content, .footer { padding: 20px; }
          .order-info { flex-direction: column; }
          .items-table { font-size: 14px; }
          .items-table th, .items-table td { padding: 10px 5px; }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="header">
          <div class="header-content">
            <div class="delivered-icon">🎉</div>
            <h1 class="logo">MASIX FOODS LTD.</h1>
            <p class="header-subtitle">Premium Taste • Maximum Satisfaction</p>
          </div>
      </div>
      
        <!-- Main Content -->
        <div class="content">
          <div class="greeting">Hello ${user.fullName || user.email}! 👋</div>
          
          <p style="font-size: 18px; color: #2c3e50; margin-bottom: 30px; text-align: center;">
            🎉 <strong>Excellent news!</strong> Your delicious meal has been successfully delivered and is ready to enjoy!
          </p>
          
          <!-- Order Summary Card -->
          <div class="order-card">
            <h3>📋 Order Summary</h3>
            <div class="order-info">
              <div class="order-info-item">
                <div class="order-info-label">Order Number</div>
                <div class="order-info-value">#${order._id.toString().slice(-8).toUpperCase()}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Date</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Time</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Type</div>
                <div class="order-info-value">${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Status</div>
                <div class="order-info-value"><span class="status-badge">DELIVERED</span></div>
              </div>
            </div>
            <div class="total-amount">Total: ₦${order.totalAmount.toLocaleString()}</div>
        </div>
        
          <!-- Order Items -->
          <div class="order-card">
            <h3>🍽️ Your Delivered Items</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th style="text-align: left;">Dish</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
              <tfoot>
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); font-weight: 700; border-top: 2px solid #27ae60;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">Subtotal:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}</td>
                </tr>
                ${order.deliveryFee > 0 ? `
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                  <td colspan="3" style="padding: 15px; text-align: right; color: #7f8c8d;">Delivery Fee:</td>
                  <td style="padding: 15px; text-align: right; color: #7f8c8d;">₦${order.deliveryFee.toLocaleString()}</td>
                </tr>
                ` : ''}
                <tr style="background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">TOTAL:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">₦${order.totalAmount.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          
          <!-- Delivery Information -->
          <div class="delivery-card">
            <h3>📍 Delivery Information</h3>
            <div class="delivery-address">
              <strong>Delivered to:</strong><br>
              ${order.deliveryAddress.street}<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
              ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}<br>
              <strong>Phone:</strong> ${order.deliveryAddress.phoneNumber}
              ${order.deliveryAddress.deliveryInstructions ? `<br><strong>Special Instructions:</strong> ${order.deliveryAddress.deliveryInstructions}` : ''}
            </div>
        </div>
        
          <!-- Delivered Status -->
          <div class="delivered-status">
            <h3>🎉 Your Order Has Been Delivered!</h3>
            <p>Your delicious African cuisine has been successfully delivered to your doorstep!</p>
            <p>⏰ <strong>Delivered on: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</strong></p>
            <p>We hope you enjoy every bite of your authentic African meal! 🍽️</p>
          </div>
          
          <!-- Rating Section -->
          <div class="rating-section">
            <h3>⭐ How was your experience?</h3>
            <p style="color: #2c3e50; margin-bottom: 15px;">We'd love to hear about your dining experience!</p>
            <div class="rating-stars">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <p style="color: #7f8c8d; font-size: 14px; margin-top: 10px;">Rate your order and help us improve our service</p>
          </div>
          
          <p style="text-align: center; font-size: 16px; color: #2c3e50; margin: 30px 0;">
            Thank you for choosing MASIX FOODS LTD.! We hope you enjoyed your delicious African cuisine! 🍽️
          </p>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <h3>MASIX FOODS LTD.</h3>
          <p style="font-size: 16px; margin: 10px 0;">Premium Taste • Maximum Satisfaction</p>
          
          <div class="contact-info">
            <p>📧 Email: hello@masixfoods.com</p>
            <p>📞 Phone: +2348037957103</p>
            <p>🌐 Website: www.masixfoods.com</p>
            <p>📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria</p>
          </div>
          
          <div class="social-links">
            <a href="#">Facebook</a> •
            <a href="#">Instagram</a> •
            <a href="#">Twitter</a> •
            <a href="#">LinkedIn</a>
          </div>
          
          <div class="footer-bottom">
            <p>© ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.</p>
            <p>This email was sent to ${user.email}. If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
    const text = `
    🎉 ORDER DELIVERED - MASIX FOODS LTD.
    ===============================
    
    Hello ${user.fullName || user.email}!
    
    🎉 Excellent news! Your delicious meal has been successfully delivered and is ready to enjoy!
    
    📋 ORDER SUMMARY
    Order Number: #${order._id.toString().slice(-8).toUpperCase()}
    Order Date: ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
    Order Time: ${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    Order Type: ${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}
    Status: DELIVERED
    
    🍽️ YOUR DELIVERED ITEMS
    ${order.items.map((item) => `${item.quantity}x ${item.name} - ₦${item.price.toLocaleString()} each = ₦${(item.price * item.quantity).toLocaleString()}${item.specialInstructions ? ` (Special: ${item.specialInstructions})` : ''}`).join('\n')}
    
    Subtotal: ₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}
    ${order.deliveryFee > 0 ? `Delivery Fee: ₦${order.deliveryFee.toLocaleString()}` : ''}
    TOTAL: ₦${order.totalAmount.toLocaleString()}
    
    📍 DELIVERY INFORMATION
    Delivered to:
    ${order.deliveryAddress.street}
    ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
    ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}
    Phone: ${order.deliveryAddress.phoneNumber}
    ${order.deliveryAddress.deliveryInstructions ? `Special Instructions: ${order.deliveryAddress.deliveryInstructions}` : ''}
    
    🎉 YOUR ORDER HAS BEEN DELIVERED!
    Your delicious African cuisine has been successfully delivered to your doorstep!
    ⏰ Delivered on: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    We hope you enjoy every bite of your authentic African meal! 🍽️
    
    ⭐ HOW WAS YOUR EXPERIENCE?
    We'd love to hear about your dining experience!
    Rate your order and help us improve our service
    
    Thank you for choosing MASIX FOODS LTD.! We hope you enjoyed your delicious African cuisine! 🍽️
    
    ---
    MASIX FOODS LTD. - Premium Taste • Maximum Satisfaction
    📧 Email: hello@masixfoods.com
    📞 Phone: +2348037957103
    🌐 Website: www.masixfoods.com
    📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria
    
    © ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.
    This email was sent to ${user.email}. If you have any questions, please contact our support team.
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
    const subject = '❌ Order #' + order._id.toString().slice(-8).toUpperCase() + ' Cancelled';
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
        <strong>MASIX FOODS LTD. Team</strong></p>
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
    MASIX FOODS LTD. Team
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderCancelled = sendOrderCancelled;
// Order pending notification with professional food/restaurant design
const sendOrderPending = (order, user) => __awaiter(void 0, void 0, void 0, function* () {
    const subject = '⏳ Order #' + order._id.toString().slice(-8).toUpperCase() + ' Received - Payment Required';
    const itemsList = order.items.map((item) => `<tr style="border-bottom: 1px solid #f0f0f0;">
      <td style="padding: 12px 10px; vertical-align: top;">
        <div style="font-weight: 600; color: #2c3e50; margin-bottom: 3px;">${item.name}</div>
        ${item.specialInstructions ? `<div style="font-size: 11px; color: #7f8c8d; font-style: italic;">Special: ${item.specialInstructions}</div>` : ''}
      </td>
      <td style="padding: 12px 10px; text-align: center; vertical-align: top; color: #e67e22; font-weight: 600;">${item.quantity}</td>
      <td style="padding: 12px 10px; text-align: right; vertical-align: top; color: #27ae60; font-weight: 600;">₦${item.price.toLocaleString()}</td>
      <td style="padding: 12px 10px; text-align: right; vertical-align: top; color: #2c3e50; font-weight: 700;">₦${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`).join('');
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Pending - MASIX FOODS LTD.</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        body { margin: 0; padding: 0; font-family: 'Poppins', Arial, sans-serif; background-color: #f8f9fa; }
        .email-container { max-width: 650px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%); padding: 40px 30px; text-align: center; color: white; position: relative; overflow: hidden; }
        .header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>'); }
        .header-content { position: relative; z-index: 1; }
        .logo { font-size: 32px; font-weight: 700; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .header-subtitle { font-size: 16px; margin: 10px 0 0 0; opacity: 0.9; font-weight: 300; }
        .pending-icon { font-size: 48px; margin: 20px 0; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 20px; margin-bottom: 25px; color: #2c3e50; font-weight: 500; }
        .order-card { background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #f39c12; box-shadow: 0 5px 15px rgba(0,0,0,0.08); }
        .order-card h3 { margin: 0 0 20px 0; color: #2c3e50; font-size: 18px; font-weight: 600; }
        .order-info { display: flex; justify-content: space-between; flex-wrap: wrap; margin-bottom: 15px; }
        .order-info-item { flex: 1; min-width: 150px; margin: 5px 0; }
        .order-info-label { font-size: 12px; color: #7f8c8d; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; }
        .order-info-value { font-size: 16px; color: #2c3e50; font-weight: 600; margin-top: 3px; }
        .total-amount { font-size: 24px; color: #f39c12; font-weight: 700; text-align: center; margin: 20px 0; padding: 15px; background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%); border-radius: 10px; }
        .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .items-table th { background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%); color: white; padding: 15px 10px; text-align: left; font-weight: 600; font-size: 14px; }
        .items-table td { padding: 15px 10px; }
        .delivery-card { background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%); border-radius: 15px; padding: 25px; margin: 25px 0; border-left: 5px solid #27ae60; }
        .delivery-address { font-size: 16px; line-height: 1.6; color: #2c3e50; }
        .status-badge { display: inline-block; background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%); color: white; padding: 8px 20px; border-radius: 25px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .payment-reminder { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 25px; border-radius: 15px; margin: 25px 0; text-align: center; }
        .payment-reminder h3 { margin: 0 0 15px 0; font-size: 20px; }
        .payment-reminder p { margin: 10px 0; font-size: 16px; opacity: 0.9; }
        .cta-button { display: inline-block; background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: 600; margin: 15px 0; font-size: 16px; }
        .footer { background: #2c3e50; color: white; padding: 30px; text-align: center; }
        .footer h3 { margin: 0 0 15px 0; font-size: 24px; font-weight: 600; }
        .contact-info { margin: 20px 0; }
        .contact-info p { margin: 8px 0; font-size: 14px; opacity: 0.8; }
        .social-links { margin: 20px 0; }
        .social-links a { color: white; text-decoration: none; margin: 0 10px; font-size: 14px; }
        .footer-bottom { margin-top: 20px; padding-top: 20px; border-top: 1px solid #34495e; font-size: 12px; opacity: 0.7; }
        @media (max-width: 600px) {
          .email-container { margin: 0; box-shadow: none; }
          .header, .content, .footer { padding: 20px; }
          .order-info { flex-direction: column; }
          .items-table { font-size: 14px; }
          .items-table th, .items-table td { padding: 10px 5px; }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="header">
          <div class="header-content">
            <div class="pending-icon">⏳</div>
            <h1 class="logo">MASIX FOODS LTD.</h1>
            <p class="header-subtitle">Premium Taste • Maximum Satisfaction</p>
      </div>
        </div>
        
        <!-- Main Content -->
        <div class="content">
          <div class="greeting">Hello ${user.fullName || user.email}! 👋</div>
          
          <p style="font-size: 18px; color: #2c3e50; margin-bottom: 30px; text-align: center;">
            🍽️ <strong>Your order has been initiated!</strong> Complete your payment to confirm your delicious meal order.
          </p>
          
          <!-- Order Summary Card -->
          <div class="order-card">
            <h3>📋 Order Summary</h3>
            <div class="order-info">
              <div class="order-info-item">
                <div class="order-info-label">Order Number</div>
                <div class="order-info-value">#${order._id.toString().slice(-8).toUpperCase()}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Date</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Time</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Type</div>
                <div class="order-info-value">${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Payment Method</div>
                <div class="order-info-value">${order.paymentMethod === 'paystack' ? '💳 Card Payment' : '💰 Cash on Delivery'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Status</div>
                <div class="order-info-value"><span class="status-badge">PENDING PAYMENT</span></div>
              </div>
            </div>
            <div class="total-amount">Total: ₦${order.totalAmount.toLocaleString()}</div>
          </div>
          
          <!-- Order Items -->
          <div class="order-card">
            <h3>🍽️ Your Order Items</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th style="text-align: left;">Item</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Unit Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
              <tfoot>
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); font-weight: 700; border-top: 2px solid #f39c12;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">Subtotal:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}</td>
                </tr>
                ${order.deliveryFee > 0 ? `
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                  <td colspan="3" style="padding: 15px; text-align: right; color: #7f8c8d;">Delivery Fee:</td>
                  <td style="padding: 15px; text-align: right; color: #7f8c8d;">₦${order.deliveryFee.toLocaleString()}</td>
                </tr>
                ` : ''}
                <tr style="background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%); color: white;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">TOTAL:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">₦${order.totalAmount.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          
          <!-- Delivery Information -->
          <div class="delivery-card">
            <h3>📍 ${order.orderType === 'delivery' ? 'Delivery Information' : 'Pickup Information'}</h3>
            <div class="delivery-address">
              <strong>${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}</strong><br>
              ${order.deliveryAddress.street}<br>
              ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
              ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}<br>
              <strong>Phone:</strong> ${order.deliveryAddress.phoneNumber}
              ${order.deliveryAddress.deliveryInstructions ? `<br><strong>Special Instructions:</strong> ${order.deliveryAddress.deliveryInstructions}` : ''}
            </div>
          </div>
          
          <!-- Payment Reminder -->
          <div class="payment-reminder">
            <h3>💳 Complete Your Payment</h3>
            <p>Your order is waiting for payment confirmation</p>
            <p>Once payment is completed, your order will be confirmed and our chefs will start preparing your delicious meal!</p>
            <p><strong>Payment Amount: ₦${order.totalAmount.toLocaleString()}</strong></p>
            <a href="#" class="cta-button">Complete Payment Now</a>
          </div>
          
          <p style="text-align: center; font-size: 16px; color: #2c3e50; margin: 30px 0;">
            We're excited to serve you delicious, authentic African cuisine! Complete your payment to get started. 🍽️
          </p>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <h3>MASIX FOODS LTD.</h3>
          <p style="font-size: 16px; margin: 10px 0;">Premium Taste • Maximum Satisfaction</p>
          
          <div class="contact-info">
            <p>📧 Email: hello@masixfoods.com</p>
            <p>📞 Phone: +2348037957103</p>
            <p>🌐 Website: www.masixfoods.com</p>
            <p>📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria</p>
          </div>
          
          <div class="social-links">
            <a href="#">Facebook</a> •
            <a href="#">Instagram</a> •
            <a href="#">Twitter</a> •
            <a href="#">LinkedIn</a>
          </div>
          
          <div class="footer-bottom">
            <p>© ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.</p>
            <p>This email was sent to ${user.email}. If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
    const text = `
    ⏳ ORDER PENDING - MASIX FOODS LTD.
    =============================
    
    Hello ${user.fullName || user.email}!
    
    🍽️ Your order has been initiated! Complete your payment to confirm your delicious meal order.
    
    📋 ORDER SUMMARY
    Order Number: #${order._id.toString().slice(-8).toUpperCase()}
    Order Date: ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
    Order Time: ${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    Order Type: ${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}
    Payment Method: ${order.paymentMethod === 'paystack' ? '💳 Card Payment' : '💰 Cash on Delivery'}
    Status: PENDING PAYMENT
    
    🍽️ YOUR ORDER ITEMS
    ${order.items.map((item) => `${item.quantity}x ${item.name} - ₦${item.price.toLocaleString()} each = ₦${(item.price * item.quantity).toLocaleString()}${item.specialInstructions ? ` (Special: ${item.specialInstructions})` : ''}`).join('\n')}
    
    Subtotal: ₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}
    ${order.deliveryFee > 0 ? `Delivery Fee: ₦${order.deliveryFee.toLocaleString()}` : ''}
    TOTAL: ₦${order.totalAmount.toLocaleString()}
    
    📍 ${order.orderType === 'delivery' ? 'DELIVERY INFORMATION' : 'PICKUP INFORMATION'}
    ${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}
    ${order.deliveryAddress.street}
    ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
    ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}
    Phone: ${order.deliveryAddress.phoneNumber}
    ${order.deliveryAddress.deliveryInstructions ? `Special Instructions: ${order.deliveryAddress.deliveryInstructions}` : ''}
    
    💳 COMPLETE YOUR PAYMENT
    Your order is waiting for payment confirmation
    Once payment is completed, your order will be confirmed and our chefs will start preparing your delicious meal!
    Payment Amount: ₦${order.totalAmount.toLocaleString()}
    
    We're excited to serve you delicious, authentic African cuisine! Complete your payment to get started. 🍽️
    
    ---
    MASIX FOODS LTD. - Premium Taste • Maximum Satisfaction
    📧 Email: hello@masixfoods.com
    📞 Phone: +2348037957103
    🌐 Website: www.masixfoods.com
    📍 Address: plot94, Providence Street, Lekki Scheme 1, Lagos, Nigeria
    
    © ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.
    This email was sent to ${user.email}. If you have any questions, please contact our support team.
  `;
    yield (0, exports.sendEmail)({
        to: user.email,
        subject,
        text,
        html,
    });
});
exports.sendOrderPending = sendOrderPending;
// New order notification to admin with professional responsive design
const sendNewOrderNotification = (order, adminEmail) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const subject = '🆕 New Order #' + order._id.toString().slice(-8).toUpperCase() + ' Received - Action Required';
    const itemsList = order.items.map((item) => `<tr style="border-bottom: 1px solid #f0f0f0;">
      <td style="padding: 15px 10px; vertical-align: top;">
        <div style="font-weight: 600; color: #2c3e50; margin-bottom: 5px;">${item.name}</div>
        ${item.specialInstructions ? `<div style="font-size: 12px; color: #e74c3c; font-style: italic; background: #fff5f5; padding: 4px 8px; border-radius: 4px; margin-top: 5px;">⚠️ Special: ${item.specialInstructions}</div>` : ''}
      </td>
      <td style="padding: 15px 10px; text-align: center; vertical-align: top; color: #e74c3c; font-weight: 600;">${item.quantity}</td>
      <td style="padding: 15px 10px; text-align: right; vertical-align: top; color: #27ae60; font-weight: 600;">₦${item.price.toLocaleString()}</td>
      <td style="padding: 15px 10px; text-align: right; vertical-align: top; color: #2c3e50; font-weight: 700;">₦${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`).join('');
    const customerName = ((_a = order.user) === null || _a === void 0 ? void 0 : _a.fullName) || ((_b = order.customerInfo) === null || _b === void 0 ? void 0 : _b.fullName) || 'Guest Customer';
    const customerEmail = ((_c = order.user) === null || _c === void 0 ? void 0 : _c.email) || ((_d = order.customerInfo) === null || _d === void 0 ? void 0 : _d.email) || 'N/A';
    const customerPhone = ((_e = order.user) === null || _e === void 0 ? void 0 : _e.phoneNumber) || ((_f = order.customerInfo) === null || _f === void 0 ? void 0 : _f.phoneNumber) || ((_g = order.deliveryAddress) === null || _g === void 0 ? void 0 : _g.phoneNumber) || 'N/A';
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Order - MASIX FOODS LTD. Admin</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        body { margin: 0; padding: 0; font-family: 'Poppins', Arial, sans-serif; background-color: #f8f9fa; }
        .email-container { max-width: 700px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); padding: 30px; text-align: center; color: white; position: relative; overflow: hidden; }
        .header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>'); }
        .header-content { position: relative; z-index: 1; }
        .logo { font-size: 28px; font-weight: 700; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .header-subtitle { font-size: 14px; margin: 5px 0 0 0; opacity: 0.9; font-weight: 300; }
        .alert-icon { font-size: 40px; margin: 15px 0; }
        .content { padding: 30px; }
        .alert-banner { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 20px; border-radius: 10px; margin-bottom: 25px; text-align: center; }
        .alert-banner h2 { margin: 0 0 10px 0; font-size: 24px; font-weight: 600; }
        .alert-banner p { margin: 0; font-size: 16px; opacity: 0.9; }
        .order-card { background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 15px; padding: 25px; margin: 20px 0; border-left: 5px solid #e74c3c; box-shadow: 0 5px 15px rgba(0,0,0,0.08); }
        .order-card h3 { margin: 0 0 20px 0; color: #2c3e50; font-size: 18px; font-weight: 600; }
        .order-info { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px; }
        .order-info-item { background: white; padding: 15px; border-radius: 8px; border: 1px solid #e9ecef; }
        .order-info-label { font-size: 11px; color: #7f8c8d; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; margin-bottom: 5px; }
        .order-info-value { font-size: 16px; color: #2c3e50; font-weight: 600; }
        .total-amount { font-size: 28px; color: #e74c3c; font-weight: 700; text-align: center; margin: 20px 0; padding: 20px; background: linear-gradient(135deg, #fff5f5 0%, #ffe8e8 100%); border-radius: 10px; border: 2px solid #e74c3c; }
        .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .items-table th { background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%); color: white; padding: 15px 10px; text-align: left; font-weight: 600; font-size: 14px; }
        .items-table td { padding: 15px 10px; }
        .customer-card { background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%); border-radius: 15px; padding: 25px; margin: 20px 0; border-left: 5px solid #27ae60; }
        .delivery-card { background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); border-radius: 15px; padding: 25px; margin: 20px 0; border-left: 5px solid #2196f3; }
        .status-badge { display: inline-block; background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%); color: white; padding: 8px 20px; border-radius: 25px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .action-required { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); color: white; padding: 25px; border-radius: 15px; margin: 25px 0; text-align: center; }
        .action-required h3 { margin: 0 0 15px 0; font-size: 20px; }
        .action-required p { margin: 10px 0; font-size: 16px; opacity: 0.9; }
        .cta-button { display: inline-block; background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: 600; margin: 15px 10px; font-size: 16px; }
        .footer { background: #2c3e50; color: white; padding: 25px; text-align: center; }
        .footer h3 { margin: 0 0 15px 0; font-size: 20px; font-weight: 600; }
        .contact-info { margin: 15px 0; }
        .contact-info p { margin: 5px 0; font-size: 14px; opacity: 0.8; }
        .footer-bottom { margin-top: 15px; padding-top: 15px; border-top: 1px solid #34495e; font-size: 12px; opacity: 0.7; }
        .priority-high { background: linear-gradient(135deg, #ff4757 0%, #ff3742 100%); color: white; padding: 10px 20px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        @media (max-width: 600px) {
          .email-container { margin: 0; box-shadow: none; }
          .header, .content, .footer { padding: 20px; }
          .order-info { grid-template-columns: 1fr; }
          .items-table { font-size: 14px; }
          .items-table th, .items-table td { padding: 10px 5px; }
          .total-amount { font-size: 24px; }
          .cta-button { display: block; margin: 10px 0; text-align: center; }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <!-- Header -->
        <div class="header">
          <div class="header-content">
            <div class="alert-icon">🆕</div>
            <h1 class="logo">MASIX FOODS LTD. Admin</h1>
            <p class="header-subtitle">Order Management System</p>
          </div>
        </div>
        
        <!-- Main Content -->
        <div class="content">
          <!-- Alert Banner -->
          <div class="alert-banner">
            <h2>New Order Received!</h2>
            <p>Action required - Please process this order immediately</p>
          </div>
          
          <!-- Order Summary Card -->
          <div class="order-card">
            <h3>📋 Order Summary</h3>
            <div class="order-info">
              <div class="order-info-item">
                <div class="order-info-label">Order Number</div>
                <div class="order-info-value">#${order._id.toString().slice(-8).toUpperCase()}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Date</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Time</div>
                <div class="order-info-value">${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Type</div>
                <div class="order-info-value">${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Payment Method</div>
                <div class="order-info-value">${order.paymentMethod === 'paystack' ? '💳 Card Payment' : '💰 Cash on Delivery'}</div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Payment Status</div>
                <div class="order-info-value"><span class="status-badge">${((_h = order.status) === null || _h === void 0 ? void 0 : _h.toUpperCase()) || 'PENDING'}</span></div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Order Status</div>
                <div class="order-info-value"><span class="status-badge">${order.status.toUpperCase()}</span></div>
              </div>
              <div class="order-info-item">
                <div class="order-info-label">Items Count</div>
                <div class="order-info-value">${order.items.length} item${order.items.length > 1 ? 's' : ''}</div>
              </div>
            </div>
            <div class="total-amount">Total: ₦${order.totalAmount.toLocaleString()}</div>
          </div>
          
          <!-- Customer Information -->
          <div class="customer-card">
            <h3>👤 Customer Information</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
              <div>
                <div class="order-info-label">Customer Name</div>
                <div class="order-info-value">${customerName}</div>
              </div>
              <div>
                <div class="order-info-label">Email Address</div>
                <div class="order-info-value">${customerEmail}</div>
              </div>
              <div>
                <div class="order-info-label">Phone Number</div>
                <div class="order-info-value">${customerPhone}</div>
              </div>
              <div>
                <div class="order-info-label">Customer Type</div>
                <div class="order-info-value">${order.user ? '👤 Registered User' : '👤 Guest Customer'}</div>
              </div>
            </div>
          </div>
          
          <!-- Order Items -->
          <div class="order-card">
            <h3>🍽️ Order Items</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th style="text-align: left;">Item</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Unit Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
              <tfoot>
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); font-weight: 700; border-top: 2px solid #e74c3c;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">Subtotal:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 16px; color: #2c3e50;">₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}</td>
                </tr>
                ${order.deliveryFee > 0 ? `
                <tr style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                  <td colspan="3" style="padding: 15px; text-align: right; color: #7f8c8d;">Delivery Fee:</td>
                  <td style="padding: 15px; text-align: right; color: #7f8c8d;">₦${order.deliveryFee.toLocaleString()}</td>
                </tr>
                ` : ''}
                <tr style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white;">
                  <td colspan="3" style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">TOTAL:</td>
                  <td style="padding: 20px 15px; text-align: right; font-size: 18px; font-weight: 700;">₦${order.totalAmount.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          
          <!-- Delivery Information -->
          <div class="delivery-card">
            <h3>📍 ${order.orderType === 'delivery' ? 'Delivery Information' : 'Pickup Information'}</h3>
            <div style="font-size: 16px; line-height: 1.6; color: #2c3e50;">
              <strong>${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}</strong><br>
              ${order.deliveryAddress.street}<br>
              ${order.deliveryAddress.city}, ${order.deliveryAddress.state}<br>
              ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}<br>
              <strong>Phone:</strong> ${order.deliveryAddress.phoneNumber}
              ${order.deliveryAddress.deliveryInstructions ? `<br><strong>Special Instructions:</strong> ${order.deliveryAddress.deliveryInstructions}` : ''}
            </div>
          </div>
          
          <!-- Action Required -->
          <div class="action-required">
            <h3>⚡ Immediate Action Required</h3>
            <p>This order needs to be processed immediately to ensure customer satisfaction</p>
            <p><strong>Priority Level:</strong> <span class="priority-high">HIGH</span></p>
            <p>Please update the order status in the admin panel as soon as possible</p>
            <a href="#" class="cta-button">View Order in Admin Panel</a>
            <a href="#" class="cta-button">Update Order Status</a>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <h3>MASIX FOODS LTD. Admin Panel</h3>
          <p style="font-size: 14px; margin: 10px 0;">Order Management System</p>
          
          <div class="contact-info">
            <p>📧 Admin Email: ${adminEmail}</p>
            <p>📞 Support: +2348037957103</p>
            <p>🌐 Admin Panel: admin.masixfoods.com</p>
            <p>⏰ Order received: ${new Date().toLocaleString()}</p>
          </div>
          
          <div class="footer-bottom">
            <p>© ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.</p>
            <p>This is an automated notification from the MASIX FOODS LTD. order management system.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
    const text = `
    🆕 NEW ORDER RECEIVED - MASIX FOODS LTD. Admin
    ========================================
    
    ⚡ IMMEDIATE ACTION REQUIRED - Please process this order immediately!
    
    📋 ORDER SUMMARY
    Order Number: #${order._id.toString().slice(-8).toUpperCase()}
    Order Date: ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
    Order Time: ${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    Order Type: ${order.orderType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}
    Payment Method: ${order.paymentMethod === 'paystack' ? '💳 Card Payment' : '💰 Cash on Delivery'}
    Payment Status: ${((_j = order.status) === null || _j === void 0 ? void 0 : _j.toUpperCase()) || 'PENDING'}
    Order Status: ${order.status.toUpperCase()}
    Items Count: ${order.items.length} item${order.items.length > 1 ? 's' : ''}
    Total Amount: ₦${order.totalAmount.toLocaleString()}
    
    👤 CUSTOMER INFORMATION
    Customer Name: ${customerName}
    Email Address: ${customerEmail}
    Phone Number: ${customerPhone}
    Customer Type: ${order.user ? '👤 Registered User' : '👤 Guest Customer'}
    
    🍽️ ORDER ITEMS
    ${order.items.map((item) => `${item.quantity}x ${item.name} - ₦${item.price.toLocaleString()} each = ₦${(item.price * item.quantity).toLocaleString()}${item.specialInstructions ? ` (Special: ${item.specialInstructions})` : ''}`).join('\n')}
    
    Subtotal: ₦${(order.totalAmount - (order.deliveryFee || 0)).toLocaleString()}
    ${order.deliveryFee > 0 ? `Delivery Fee: ₦${order.deliveryFee.toLocaleString()}` : ''}
    TOTAL: ₦${order.totalAmount.toLocaleString()}
    
    📍 ${order.orderType === 'delivery' ? 'DELIVERY INFORMATION' : 'PICKUP INFORMATION'}
    ${order.orderType === 'delivery' ? 'Delivery Address:' : 'Pickup Location:'}
    ${order.deliveryAddress.street}
    ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
    ${order.deliveryAddress.country} ${order.deliveryAddress.zipCode}
    Phone: ${order.deliveryAddress.phoneNumber}
    ${order.deliveryAddress.deliveryInstructions ? `Special Instructions: ${order.deliveryAddress.deliveryInstructions}` : ''}
    
    ⚡ IMMEDIATE ACTION REQUIRED
    This order needs to be processed immediately to ensure customer satisfaction
    Priority Level: HIGH
    Please update the order status in the admin panel as soon as possible
    
    ---
    MASIX FOODS LTD. Admin Panel - Order Management System
    📧 Admin Email: ${adminEmail}
    📞 Support: +2348037957103
    🌐 Admin Panel: admin.masixfoods.com
    ⏰ Order received: ${new Date().toLocaleString()}
    
    © ${new Date().getFullYear()} MASIX FOODS LTD.. All rights reserved.
    This is an automated notification from the MASIX FOODS LTD. order management system.
  `;
    yield (0, exports.sendEmail)({
        to: adminEmail,
        subject,
        text,
        html,
    });
});
exports.sendNewOrderNotification = sendNewOrderNotification;
// Professional Newsletter/Bulk Email Template
const sendProfessionalNewsletter = (subscriber, newsletterData) => __awaiter(void 0, void 0, void 0, function* () {
    const { subject, message, htmlContent, companyName = 'MASIX FOODS LTD.', companyWebsite = 'https://masixfoods.com' } = newsletterData;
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
          <p>Phone: +2348037957103</p>
          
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
    Phone: +2348037957103
    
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
    const companyName = process.env.COMPANY_NAME || 'MASIX FOODS LTD.';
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
    const companyName = process.env.COMPANY_NAME || 'MASIX FOODS LTD.';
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
    const companyName = process.env.COMPANY_NAME || 'MASIX FOODS LTD.';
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
