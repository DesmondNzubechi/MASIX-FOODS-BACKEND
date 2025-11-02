# Newsletter Subscribers - Frontend Implementation Guide

## Endpoint
**GET** `/api/v1/newsletter/subscribers`

## Authentication
- Admin authentication required
- Use JWT token in cookies or Authorization header

## Step-by-Step Implementation

### 1. Setup the API Call Function
- Create a function to fetch subscribers from the endpoint
- Include authentication headers (Bearer token or credentials for cookies)
- Handle errors appropriately

### 2. Prepare the Request
- Method: GET
- URL: `/api/v1/newsletter/subscribers`
- No request body needed
- Include authentication credentials

### 3. Handle the Response
- Parse the JSON response
- Extract the subscribers array from `data.data.subscribers`
- Extract pagination info: `total`, `page`, `limit`
- Check response status for success/error

### 4. Display Subscribers
- Show the list of subscribers in a table or card layout
- Display each subscriber's information:
  - Email address
  - Full Name (or email if fullName not available)
  - Subscription status (isActive)
  - Subscription date (subscribedAt)
  - Source (where they subscribed from)
- Format dates to be human-readable

### 5. Handle Pagination (if needed)
- Use `total`, `page`, and `limit` from response
- Calculate total pages: `Math.ceil(total / limit)`
- Implement pagination controls (Previous/Next buttons, page numbers)
- Update page number when user navigates
- Re-fetch data when page changes

### 6. Loading States
- Show loading indicator while fetching
- Hide loading indicator when data is received
- Show error message if request fails

### 7. Error Handling
- Display user-friendly error messages
- Handle network errors
- Handle authentication errors (401/403)
- Log errors for debugging

### 8. Refresh Functionality
- Add a refresh button to reload subscribers
- Optionally auto-refresh at intervals (if needed)

### 9. Optional Features
- Search/filter subscribers by email
- Sort by subscription date, email, etc.
- Export subscribers to CSV/Excel
- Unsubscribe functionality (if endpoint available)
- Active/Inactive filter toggle

## Response Data Structure

### Subscriber Object Fields:
- `_id`: Unique identifier
- `email`: Subscriber email address
- `fullName`: Subscriber full name (may be email if not provided)
- `isActive`: Boolean - subscription status
- `subscribedAt`: Date when subscribed
- `tags`: Array of tags (currently empty in example)
- `source`: Where they subscribed (e.g., "website")
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### Pagination Fields:
- `total`: Total number of subscribers
- `page`: Current page number
- `limit`: Items per page

## Important Notes
- This is an admin-only endpoint
- Ensure user has admin role before showing this page
- Handle empty state (no subscribers)
- Format dates properly for user's timezone
- Display subscription status clearly (Active/Inactive)

