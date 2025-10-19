# Frontend Integration Guide - Order API

## Issue Resolution

The 404 error you're experiencing is due to authentication issues. The backend now supports both cookie-based and header-based JWT authentication.

## Authentication Setup

### Option 1: Cookie-based Authentication (Recommended)

```javascript
// After successful login, the backend will set the JWT cookie
// Make sure to include credentials in all API requests

const apiRequest = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    credentials: 'include', // This is crucial for cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};
```

### Option 2: Header-based Authentication

```javascript
// Store JWT token in localStorage after login
localStorage.setItem('jwt_token', token);

const apiRequest = async (url, options = {}) => {
  const token = localStorage.getItem('jwt_token');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};
```

## Order API Endpoints

### Create Order

```javascript
const createOrder = async (orderData) => {
  try {
    const response = await apiRequest('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
    
    return response;
  } catch (error) {
    console.error('Failed to create order:', error);
    throw error;
  }
};

// Example order data structure
const orderData = {
  items: [
    {
      product: "product_id_here",
      quantity: 2,
      price: 1500,
      name: "Product Name"
    }
  ],
  shippingAddress: {
    street: "123 Main St",
    city: "Lagos",
    state: "Lagos",
    country: "Nigeria",
    zipCode: "100001"
  },
  paymentMethod: "paystack",
  shippingMethod: "standard"
};
```

### Get User Orders

```javascript
const getMyOrders = async () => {
  try {
    const response = await apiRequest('/api/v1/orders/my-orders');
    return response;
  } catch (error) {
    console.error('Failed to get orders:', error);
    throw error;
  }
};
```

### Get Single Order

```javascript
const getOrder = async (orderId) => {
  try {
    const response = await apiRequest(`/api/v1/orders/${orderId}`);
    return response;
  } catch (error) {
    console.error('Failed to get order:', error);
    throw error;
  }
};
```

### Cancel Order

```javascript
const cancelOrder = async (orderId) => {
  try {
    const response = await apiRequest(`/api/v1/orders/${orderId}/cancel`, {
      method: 'PATCH'
    });
    return response;
  } catch (error) {
    console.error('Failed to cancel order:', error);
    throw error;
  }
};
```

## Error Handling

### Common Error Responses

```javascript
// 401 Unauthorized - No token or invalid token
{
  "status": "error",
  "message": "You are not authorized to access this route"
}

// 400 Bad Request - Validation errors
{
  "status": "error",
  "message": "Validation failed",
  "errors": [...]
}

// 404 Not Found - Resource not found
{
  "status": "error",
  "message": "No order found with that ID"
}
```

### Error Handling Example

```javascript
const handleApiError = (error) => {
  if (error.message.includes('401')) {
    // Redirect to login
    window.location.href = '/login';
  } else if (error.message.includes('400')) {
    // Show validation errors
    console.error('Validation error:', error);
  } else {
    // Show generic error
    console.error('API error:', error);
  }
};
```

## Testing the Integration

### Debug Endpoint

You can test if the routes are accessible using the debug endpoint:

```javascript
const testConnection = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/v1/orders/debug');
    const data = await response.json();
    console.log('Debug response:', data);
  } catch (error) {
    console.error('Connection test failed:', error);
  }
};
```

### Test with Authentication

```javascript
const testAuthenticatedRequest = async () => {
  try {
    const response = await apiRequest('/api/v1/orders/my-orders');
    console.log('Authenticated request successful:', response);
  } catch (error) {
    console.error('Authentication test failed:', error);
  }
};
```

## CORS Configuration

The backend is configured to accept requests from `http://localhost:8080`. Make sure your frontend is running on the correct port.

## Environment Variables

Make sure your frontend has the correct backend URL:

```javascript
// .env file
REACT_APP_API_URL=http://localhost:5000/api/v1
```

## Complete Example

```javascript
// api.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const token = localStorage.getItem('jwt_token');
    
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      credentials: 'include', // For cookie-based auth
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  }

  // Order methods
  async createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  async getMyOrders() {
    return this.request('/orders/my-orders');
  }

  async getOrder(orderId) {
    return this.request(`/orders/${orderId}`);
  }

  async cancelOrder(orderId) {
    return this.request(`/orders/${orderId}/cancel`, {
      method: 'PATCH'
    });
  }
}

export const apiService = new ApiService();
```

## Troubleshooting

1. **404 Error**: Check if the backend is running on the correct port
2. **401 Error**: Ensure authentication token is being sent
3. **CORS Error**: Verify the frontend URL matches the CORS configuration
4. **Network Error**: Check if the backend URL is correct

## Next Steps

1. Update your frontend API configuration to include credentials
2. Ensure JWT tokens are properly stored and sent with requests
3. Test the debug endpoint to verify connectivity
4. Implement proper error handling for authentication failures 