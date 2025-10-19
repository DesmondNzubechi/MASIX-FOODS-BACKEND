# Google OAuth Setup Guide for UNISHOPPING Backend

This guide will help you set up Google OAuth 2.0 authentication for your UNISHOPPING backend application.

## 🚀 Quick Setup

### 1. Google Cloud Console Setup

1. **Visit Google Cloud Console**
   - Go to: https://console.cloud.google.com/
   - Sign in with your Google account

2. **Create a New Project**
   - Click the project dropdown → "New Project"
   - Name: `UNISHOPPING-Backend`
   - Click "Create"

3. **Enable Google+ API**
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API" or "Google Identity"
   - Click "Enable"

### 2. Create OAuth 2.0 Credentials

1. **Go to Credentials**
   - Navigate to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"

2. **Configure OAuth Consent Screen**
   - Application Type: "External"
   - App name: `UNISHOPPING`
   - User support email: `your-email@gmail.com`
   - Developer contact: `your-email@gmail.com`
   - Scopes: Add `.../auth/userinfo.email` and `.../auth/userinfo.profile`

3. **Create OAuth Client ID**
   - Application Type: "Web application"
   - Name: `UNISHOPPING Backend`
   - Authorized JavaScript origins:
     ```
     http://localhost:3000
     https://yourdomain.com (for production)
     ```
   - Authorized redirect URIs:
     ```
     http://localhost:5000/api/v1/auth/google/callback
     https://yourdomain.com/api/v1/auth/google/callback (for production)
     ```

### 3. Environment Configuration

Add these variables to your `config.env` file:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback
```

## 🔧 Implementation Details

### Backend Routes

The following routes are automatically available:

- `GET /api/v1/auth/google` - Initiates Google OAuth flow
- `GET /api/v1/auth/google/callback` - Handles OAuth callback
- `GET /api/v1/auth/google/failure` - Handles OAuth failures

### User Model Updates

The user model now includes:
- `googleId`: Google's unique user identifier
- `profilePicture`: User's Google profile picture (if available)
- `isEmailVerified`: Automatically set to `true` for Google users
- `emailVerified`: Automatically set to `true` for Google users

### Authentication Flow

1. **User clicks "Login with Google"**
2. **Frontend redirects to:** `http://localhost:5000/api/v1/auth/google`
3. **Backend redirects to Google OAuth**
4. **User authenticates with Google**
5. **Google redirects to:** `http://localhost:5000/api/v1/auth/google/callback`
6. **Backend processes the callback:**
   - Creates new user if doesn't exist
   - Links Google account to existing user if email matches
   - Sets email as verified
   - Generates JWT token
   - Returns user data with token

## 🎯 Frontend Integration

### React/JavaScript Example

```javascript
// Google Login Button Component
const GoogleLoginButton = () => {
  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:5000/api/v1/auth/google';
  };

  return (
    <button onClick={handleGoogleLogin}>
      Login with Google
    </button>
  );
};

// Handle OAuth Callback
const handleOAuthCallback = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const message = urlParams.get('message');
  
  if (message === 'Google login successful') {
    // Success - redirect to dashboard
    window.location.href = '/dashboard';
  } else if (message === 'Authentication failed') {
    // Handle error
    console.error('Google authentication failed');
  }
};
```

### React Router Example

```javascript
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const OAuthCallback = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const message = urlParams.get('message');
    
    if (message === 'Google login successful') {
      // Store user data or token if needed
      navigate('/dashboard');
    } else {
      navigate('/login?error=oauth_failed');
    }
  }, [location, navigate]);

  return <div>Processing authentication...</div>;
};
```

## 🔒 Security Considerations

### 1. Environment Variables
- Never commit credentials to version control
- Use different credentials for development and production
- Rotate credentials regularly

### 2. HTTPS in Production
- Always use HTTPS in production
- Update redirect URIs to use HTTPS
- Configure secure cookies

### 3. Error Handling
- Implement proper error handling for OAuth failures
- Log authentication attempts
- Monitor for suspicious activity

## 🧪 Testing

Run the Google OAuth tests:

```bash
npm test -- googleOAuth.test.ts
```

## 🚨 Troubleshooting

### Common Issues

1. **"redirect_uri_mismatch"**
   - Ensure callback URL exactly matches Google Console
   - Check for trailing slashes or protocol differences

2. **"invalid_client"**
   - Verify Client ID and Secret are correct
   - Check environment variables are loaded

3. **"access_denied"**
   - Ensure app is published or you're using test users
   - Check OAuth consent screen configuration

### Debug Steps

1. **Check Environment Variables**
   ```bash
   echo $GOOGLE_CLIENT_ID
   echo $GOOGLE_CLIENT_SECRET
   echo $GOOGLE_CALLBACK_URL
   ```

2. **Test OAuth Flow**
   - Visit: `http://localhost:5000/api/v1/auth/google`
   - Should redirect to Google login

3. **Check Logs**
   - Monitor server logs for OAuth errors
   - Check Google Cloud Console for API usage

## 📚 Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js Google Strategy](http://www.passportjs.org/packages/passport-google-oauth20/)
- [Google Cloud Console](https://console.cloud.google.com/)

## 🎉 Success!

Once configured, users can:
- Click "Login with Google"
- Authenticate with their Google account
- Automatically create an account or link to existing account
- Access your application with verified email

The implementation is secure, scalable, and follows OAuth 2.0 best practices. 