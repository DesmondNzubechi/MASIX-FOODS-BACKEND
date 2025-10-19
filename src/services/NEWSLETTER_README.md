# Newsletter System Documentation

## Overview

The Newsletter System is a comprehensive email list management solution that allows users to subscribe to newsletters, administrators to manage subscribers, and send bulk emails to targeted audiences.

## Features

### Core Functionality
- **Email Subscription Management**: Subscribe/unsubscribe emails with optional personal information
- **Bulk Email Campaigns**: Send mass emails to all subscribers or filtered by tags
- **Subscriber Organization**: Tag-based categorization and filtering
- **Comprehensive Statistics**: Track subscriber growth, engagement, and source distribution
- **Admin Controls**: Full CRUD operations for subscriber management

### Technical Features
- **Batch Processing**: Emails sent in batches to avoid overwhelming email services
- **Error Handling**: Comprehensive error handling with detailed failure reporting
- **Search & Filtering**: Advanced search capabilities and tag-based filtering
- **Audit Trail**: Track subscription dates, unsubscription dates, and last email sent
- **Virtual Fields**: Automatic full name generation from first and last names

## API Endpoints

### Public Endpoints (No Authentication Required)

#### 1. Subscribe to Newsletter
```
POST /api/v1/newsletter/subscribe
```
**Request Body:**
```json
{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "source": "website"
}
```

#### 2. Unsubscribe from Newsletter
```
POST /api/v1/newsletter/unsubscribe
```
**Request Body:**
```json
{
  "email": "user@example.com"
}
```

### Admin Endpoints (Authentication Required)

#### 3. Get All Subscribers
```
GET /api/v1/newsletter/subscribers?tags=premium&page=1&limit=50
```

#### 4. Get Subscriber Statistics
```
GET /api/v1/newsletter/stats
```

#### 5. Send Bulk Email
```
POST /api/v1/newsletter/bulk-email
```
**Request Body:**
```json
{
  "subject": "Monthly Newsletter",
  "message": "Plain text version of the newsletter",
  "htmlContent": "<h1>Monthly Newsletter</h1><p>HTML version</p>",
  "tags": ["premium", "vip"]
}
```

#### 6. Add Tags to Subscribers
```
POST /api/v1/newsletter/subscribers/tags
```
**Request Body:**
```json
{
  "emails": ["user1@example.com", "user2@example.com"],
  "tags": ["premium", "vip"]
}
```

#### 7. Remove Tags from Subscribers
```
POST /api/v1/newsletter/subscribers/tags/remove
```
**Request Body:**
```json
{
  "emails": ["user1@example.com"],
  "tags": ["vip"]
}
```

#### 8. Search Subscribers
```
GET /api/v1/newsletter/subscribers/search?q=john&limit=50
```

#### 9. Get/Update/Delete Subscriber
```
GET /api/v1/newsletter/subscribers/{email}
PATCH /api/v1/newsletter/subscribers/{email}
DELETE /api/v1/newsletter/subscribers/{email}
```

## Database Schema

### NewsletterSubscriber Model
```typescript
{
  email: string,           // Required, unique, lowercase
  firstName?: string,      // Optional, max 50 chars
  lastName?: string,       // Optional, max 50 chars
  isActive: boolean,       // Default: true
  subscribedAt: Date,      // Default: current timestamp
  unsubscribedAt?: Date,   // Set when unsubscribing
  lastEmailSent?: Date,    // Updated after each email
  tags: string[],          // Array of categorization tags
  source: string,          // Enum: website, signup_form, admin_import, api, other
  createdAt: Date,         // Auto-generated
  updatedAt: Date          // Auto-generated
}
```

### Virtual Fields
- **fullName**: Automatically combines firstName and lastName, falls back to email if no name provided

## Usage Examples

### Frontend Integration

#### 1. Newsletter Signup Form
```javascript
const subscribeToNewsletter = async (email, firstName, lastName) => {
  try {
    const response = await fetch('/api/v1/newsletter/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        firstName,
        lastName,
        source: 'website'
      })
    });
    
    const result = await response.json();
    if (result.status === 'success') {
      console.log('Successfully subscribed!');
    }
  } catch (error) {
    console.error('Subscription failed:', error);
  }
};
```

#### 2. Unsubscribe Link
```javascript
const unsubscribeFromNewsletter = async (email) => {
  try {
    const response = await fetch('/api/v1/newsletter/unsubscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email })
    });
    
    const result = await response.json();
    if (result.status === 'success') {
      console.log('Successfully unsubscribed!');
    }
  } catch (error) {
    console.error('Unsubscription failed:', error);
  }
};
```

### Admin Panel Integration

#### 1. Send Newsletter Campaign
```javascript
const sendNewsletter = async (subject, message, htmlContent, tags) => {
  try {
    const response = await fetch('/api/v1/newsletter/bulk-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        subject,
        message,
        htmlContent,
        tags
      })
    });
    
    const result = await response.json();
    console.log(`Newsletter sent to ${result.data.emailsSent} subscribers`);
  } catch (error) {
    console.error('Newsletter sending failed:', error);
  }
};
```

#### 2. Get Subscriber Statistics
```javascript
const getNewsletterStats = async () => {
  try {
    const response = await fetch('/api/v1/newsletter/stats', {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    const result = await response.json();
    const stats = result.data;
    
    console.log(`Total subscribers: ${stats.totalSubscribers}`);
    console.log(`Active subscribers: ${stats.activeSubscribers}`);
    console.log(`Recent subscriptions: ${stats.recentSubscriptions}`);
  } catch (error) {
    console.error('Failed to get stats:', error);
  }
};
```

## Configuration

### Environment Variables
Ensure these are set in your `.env` file:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourdomain.com
```

### Email Service Integration
The newsletter system integrates with the existing email service (`emailService.ts`) to send emails. Make sure the email service is properly configured before using bulk email features.

## Best Practices

### 1. Email Content
- Always provide both plain text and HTML versions
- Keep subject lines under 50 characters
- Use clear, engaging content
- Include unsubscribe links in HTML emails

### 2. Subscriber Management
- Use tags to segment your audience
- Regularly clean inactive subscribers
- Respect unsubscribe requests immediately
- Track email engagement metrics

### 3. Bulk Email Sending
- Send emails during optimal hours for your audience
- Use the batch processing feature for large lists
- Monitor bounce rates and failed deliveries
- Test emails with small segments first

### 4. Performance Considerations
- The system processes emails in batches of 50
- 1-second delay between batches to respect email service limits
- Use tags to target specific subscriber segments
- Monitor email service quotas and rate limits

## Error Handling

The system provides comprehensive error handling:
- **Validation Errors**: Invalid email formats, missing required fields
- **Business Logic Errors**: Already subscribed, not found, etc.
- **Email Service Errors**: Failed deliveries, service unavailability
- **Database Errors**: Connection issues, query failures

All errors are properly formatted and returned with appropriate HTTP status codes.

## Testing

Run the test suite to verify functionality:
```bash
npm test -- newsletterService.test.ts
```

## Security Considerations

- Public endpoints (subscribe/unsubscribe) are rate-limited
- Admin endpoints require JWT authentication and admin role
- Email addresses are validated and sanitized
- SQL injection protection through Mongoose
- CORS properly configured for cross-origin requests

## Future Enhancements

- **Scheduled Emails**: Queue system for future delivery
- **Email Templates**: Pre-built HTML templates
- **Analytics Dashboard**: Detailed engagement metrics
- **A/B Testing**: Subject line and content testing
- **Webhook Integration**: Real-time subscription events
- **Import/Export**: CSV/Excel subscriber management
- **Segmentation Rules**: Advanced targeting based on behavior

## Support

For issues or questions about the newsletter system, refer to the main project documentation or contact the development team.
