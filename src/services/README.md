# Notification System

This document describes the notification system implementation for the MasixFoods restaurant platform.

## Overview

The notification system provides real-time updates to users about important events in their ordering experience, including order status changes, payment confirmations, and delivery updates.

## Features

- **Order Notifications**: Notifications for order creation, status updates, and cancellations
- **Payment Notifications**: Notifications for successful and failed payments
- **Shipment Notifications**: Notifications when orders are shipped with tracking information
- **Delivery Notifications**: Notifications when orders are delivered
- **Read/Unread Management**: Users can mark notifications as read and track unread counts
- **Pagination**: Efficient loading of notifications with pagination support
- **Type-based Filtering**: Filter notifications by type (order, payment, shipment, etc.)

## Database Schema

### Notification Model

```typescript
interface INotification {
  user: string;                    // User ID
  title: string;                   // Notification title
  message: string;                 // Notification message
  type: NotificationType;          // Type of notification
  relatedOrder?: string;           // Related order ID (optional)
  relatedPayment?: string;         // Related payment ID (optional)
  isRead: boolean;                 // Read status
  metadata?: Record<string, any>;  // Additional data
  createdAt: Date;                 // Creation timestamp
  updatedAt: Date;                 // Last update timestamp
}
```

### Notification Types

- `order_created` - When a new order is placed
- `order_status_updated` - When order status changes
- `order_cancelled` - When an order is cancelled
- `payment_completed` - When payment is successful
- `payment_failed` - When payment fails
- `shipment_created` - When order is shipped
- `delivery_completed` - When order is delivered
- `general` - General notifications

## API Endpoints

### Get User Notifications
```
GET /api/v1/notifications
Query Parameters:
- page: number (default: 1)
- limit: number (default: 20)
- unreadOnly: boolean (default: false)
```

### Get Unread Count
```
GET /api/v1/notifications/unread-count
```

### Mark Notification as Read
```
PATCH /api/v1/notifications/:id/read
```

### Mark All Notifications as Read
```
PATCH /api/v1/notifications/mark-all-read
```

### Delete Notification
```
DELETE /api/v1/notifications/:id
```

## Integration Points

### Order Controller
Notifications are automatically created when:
- A new order is created (`order_created`)
- Order status is updated (`order_status_updated`)
- Order is cancelled (`order_cancelled`)
- Order is shipped (`shipment_created`)

### Payment Controller
Notifications are automatically created when:
- Payment is successful (`payment_completed`)
- Payment fails (`payment_failed`)

### Payment Service
Notifications are created in webhook handlers for:
- Successful charges
- Failed charges

## Usage Examples

### Creating a Basic Notification
```typescript
import { NotificationService } from '../services/notificationService';

await NotificationService.createNotification({
  user: userId,
  title: 'Welcome!',
  message: 'Welcome to MasixFoods!',
  type: 'general'
});
```

### Creating an Order Notification
```typescript
await NotificationService.createOrderNotification(
  userId,
  order,
  'order_created'
);
```

### Creating a Payment Notification
```typescript
await NotificationService.createPaymentNotification(
  userId,
  paymentId,
  orderId,
  'completed',
  amount
);
```

### Getting User Notifications
```typescript
const { notifications, total } = await NotificationService.getUserNotifications(
  userId,
  20,    // limit
  0,     // skip
  false  // unreadOnly
);
```

## Error Handling

The notification system includes comprehensive error handling:
- All notification creation is wrapped in try-catch blocks
- Failed notifications are logged but don't break the main flow
- Database operations include proper error handling

## Performance Considerations

- Database indexes are created on frequently queried fields:
  - `user` - For user-specific queries
  - `isRead` - For filtering read/unread notifications
  - `createdAt` - For sorting by date
  - `type` - For type-based filtering
- Pagination is implemented to handle large notification lists
- Notifications are created asynchronously to avoid blocking main operations

## Testing

The notification system includes comprehensive tests covering:
- Basic notification creation
- Order-related notifications
- Payment-related notifications
- User notification retrieval
- Read/unread functionality
- Pagination

Run tests with:
```bash
npm test -- notificationService.test.ts
```

## Future Enhancements

Potential improvements for the notification system:
- Real-time notifications using WebSockets
- Email notifications integration
- Push notifications for mobile apps
- Notification preferences per user
- Notification templates for different types
- Bulk notification operations
- Notification analytics and reporting

# Email Service Documentation

## Overview

The Email Service provides comprehensive email functionality for the MasixFoods platform, specifically designed to handle all order-related communications with customers.

## Features

### Order-Related Emails

1. **Order Confirmation** - Sent when an order is placed
2. **Order Processing** - Sent when order status changes to "processing"
3. **Order Shipped** - Sent when order is shipped with tracking information
4. **Order Delivered** - Sent when order is marked as delivered
5. **Order Cancelled** - Sent when order is cancelled

### Other Emails

- Password Reset
- Registration Confirmation
- Admin Notifications

## Email Templates

All order-related emails feature:
- **Professional HTML templates** with responsive design
- **Plain text fallbacks** for email clients that don't support HTML
- **Branded styling** with MasixFoods colors and branding
- **Detailed order information** including items, prices, and shipping details
- **Clear call-to-actions** and contact information

## Configuration

### Environment Variables

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
ADMIN_EMAIL=admin@example.com
```

### Gmail Setup

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. Use the generated password in `EMAIL_PASSWORD`

## Usage

### Order Confirmation Email

```typescript
import { sendOrderConfirmation } from '../services/emailService';

// Send when order is created
await sendOrderConfirmation(order, user);
```

### Order Status Update Emails

```typescript
import { 
  sendOrderProcessing, 
  sendOrderShipped, 
  sendOrderDelivered, 
  sendOrderCancelled 
} from '../services/emailService';

// Send based on status change
switch (status) {
  case 'processing':
    await sendOrderProcessing(order, user);
    break;
  case 'shipped':
    await sendOrderShipped(order, user);
    break;
  case 'delivered':
    await sendOrderDelivered(order, user);
    break;
  case 'cancelled':
    await sendOrderCancelled(order, user);
    break;
}
```

## Integration with Order Controller

The email service is automatically integrated into the order controller:

### Order Creation
- Sends confirmation email to customer
- Sends notification email to admin

### Order Status Updates
- Automatically sends appropriate emails based on status changes
- Handles shipment creation and tracking number assignment
- Includes error handling to prevent email failures from breaking the order flow

### Order Cancellation
- Sends cancellation email to customer
- Includes refund information if applicable

## Email Content

### Order Confirmation Email
- Order details (ID, date, total amount)
- Complete item list with quantities and prices
- Shipping address
- Next steps and estimated processing time

### Order Processing Email
- Status update notification
- Processing time estimates
- Preparation for shipment notification

### Order Shipped Email
- Tracking number
- Estimated delivery date
- Shipping method details
- Delivery address confirmation

### Order Delivered Email
- Delivery confirmation
- Order completion notification
- Customer support contact information

### Order Cancelled Email
- Cancellation confirmation
- Refund process information
- Customer support contact

## Error Handling

All email functions include comprehensive error handling:

```typescript
try {
  await sendOrderConfirmation(order, user);
} catch (error) {
  console.error('Failed to send order confirmation email:', error);
  // Email failure doesn't break the order flow
}
```

## Testing

### Manual Testing

Run the email test script:

```bash
npx ts-node src/utils/testEmails.ts
```

### Automated Testing

Run the Jest test suite:

```bash
npm test src/tests/emailService.test.ts
```

## Best Practices

1. **Always use try-catch blocks** when calling email functions
2. **Don't let email failures break core functionality**
3. **Log email errors** for debugging and monitoring
4. **Test email templates** in different email clients
5. **Monitor email delivery rates** and bounce rates
6. **Keep email content professional and clear**
7. **Include both HTML and text versions** for maximum compatibility

## Troubleshooting

### Common Issues

1. **Authentication Failed**
   - Check EMAIL_USER and EMAIL_PASSWORD
   - Ensure 2FA is enabled and app password is generated

2. **Connection Timeout**
   - Verify EMAIL_HOST and EMAIL_PORT
   - Check firewall settings

3. **Emails Not Sending**
   - Check environment variables are loaded
   - Verify SMTP settings
   - Check email service logs

### Debug Mode

Enable debug logging by setting:

```env
NODE_ENV=development
```

## Future Enhancements

- Email templates customization
- Email scheduling for delayed notifications
- Email analytics and tracking
- A/B testing for email content
- Integration with email marketing platforms
- Multi-language email support 