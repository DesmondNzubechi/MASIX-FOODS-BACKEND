# Dual Authentication System Guide - UNISHOPPING Backend

This guide explains how UNISHOPPING supports both traditional email/password authentication and Google OAuth, providing users with flexible login options.

## 🎯 Overview

UNISHOPPING implements a **dual authentication system** that allows users to:

1. **Register/Login with Email & Password** (Traditional)
2. **Login with Google OAuth** (Social)
3. **Link/Unlink accounts** between the two methods

## 🔐 Authentication Methods

### 1. Email/Password Authentication

**Registration Flow:**
```
User Registration → Email Verification → Account Activation
```

**Login Flow:**
```
Email + Password → Validation → JWT Token → Access
```

**Features:**
- ✅ Email verification required
- ✅ Password reset functionality
- ✅ Secure password hashing
- ✅ Account recovery options

### 2. Google OAuth Authentication

**Login Flow:**
```
Google OAuth → Account Creation/Linking → JWT Token → Access
```

**Features:**
- ✅ One-click authentication
- ✅ Automatic email verification
- ✅ Profile picture integration
- ✅ No password required

## 🔗 Account Linking System

### Linking Google Account to Existing Email Account

**Use Case:** User has an email/password account and wants to add Google login option.

**Flow:**
1. User provides email/password credentials
2. System verifies credentials
3. User proceeds with Google OAuth
4. Google account gets linked to existing email account

**API Endpoint:**
```http
POST /api/v1/auth/link-google
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "userpassword"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Account verified. Please proceed with Google OAuth to link your account.",
  "data": {
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "fullName": "User Name"
    }
  }
}
```

### Unlinking Google Account

**Use Case:** User wants to remove Google login option from their account.

**API Endpoint:**
```http
POST /api/v1/auth/unlink-google
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "status": "success",
  "message": "Google account successfully unlinked.",
  "data": {
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "fullName": "User Name",
      "hasGoogleAccount": false
    }
  }
}
```

## 🚀 Implementation Examples

### Frontend React Components

#### 1. Login Component with Dual Options

```jsx
import React, { useState } from 'react';

const LoginComponent = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginMethod, setLoginMethod] = useState('email'); // 'email' or 'google'

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      if (data.status === 'success') {
        console.log('Login successful:', data.data.user);
        // Handle successful login
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:5000/api/v1/auth/google';
  };

  return (
    <div className="login-container">
      <h2>Login to UNISHOPPING</h2>
      
      {/* Email/Password Login */}
      <form onSubmit={handleEmailLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login with Email</button>
      </form>

      <div className="divider">OR</div>

      {/* Google OAuth Login */}
      <button onClick={handleGoogleLogin} className="google-btn">
        <img src="/google-icon.png" alt="Google" />
        Login with Google
      </button>
    </div>
  );
};
```

#### 2. Account Settings Component

```jsx
import React, { useState, useEffect } from 'react';

const AccountSettings = () => {
  const [user, setUser] = useState(null);
  const [showLinkForm, setShowLinkForm] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/v1/auth/me', {
        credentials: 'include'
      });
      const data = await response.json();
      setUser(data.data.user);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const handleLinkGoogle = async (email, password) => {
    try {
      const response = await fetch('/api/v1/auth/link-google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (response.ok) {
        // Redirect to Google OAuth
        window.location.href = 'http://localhost:5000/api/v1/auth/google';
      }
    } catch (error) {
      console.error('Failed to link account:', error);
    }
  };

  const handleUnlinkGoogle = async () => {
    try {
      const response = await fetch('/api/v1/auth/unlink-google', {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchUserProfile(); // Refresh user data
        alert('Google account unlinked successfully');
      }
    } catch (error) {
      console.error('Failed to unlink account:', error);
    }
  };

  return (
    <div className="account-settings">
      <h2>Account Settings</h2>
      
      {user && (
        <div className="user-info">
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Name:</strong> {user.fullName}</p>
          <p><strong>Google Account:</strong> {user.hasGoogleAccount ? 'Linked' : 'Not Linked'}</p>
          
          {user.profilePicture && (
            <img src={user.profilePicture} alt="Profile" className="profile-pic" />
          )}
        </div>
      )}

      {/* Link Google Account */}
      {user && !user.hasGoogleAccount && (
        <div className="link-google">
          <h3>Link Google Account</h3>
          <button onClick={() => setShowLinkForm(true)}>
            Link Google Account
          </button>
          
          {showLinkForm && (
            <LinkGoogleForm onSubmit={handleLinkGoogle} />
          )}
        </div>
      )}

      {/* Unlink Google Account */}
      {user && user.hasGoogleAccount && (
        <div className="unlink-google">
          <h3>Unlink Google Account</h3>
          <button onClick={handleUnlinkGoogle} className="danger">
            Unlink Google Account
          </button>
        </div>
      )}
    </div>
  );
};

const LinkGoogleForm = ({ onSubmit }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit">Verify & Link Google Account</button>
    </form>
  );
};
```

#### 3. OAuth Callback Handler

```jsx
import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const OAuthCallback = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const message = urlParams.get('message');
    
    if (message === 'Google login successful' || message === 'Google registration successful') {
      // Success - redirect to dashboard
      navigate('/dashboard');
    } else if (message === 'Authentication failed') {
      // Handle error
      navigate('/login?error=oauth_failed');
    }
  }, [location, navigate]);

  return (
    <div className="oauth-callback">
      <div className="loading-spinner"></div>
      <p>Processing authentication...</p>
    </div>
  );
};
```

## 🔒 Security Considerations

### 1. Account Protection
- Users cannot unlink Google account without having a password set
- Email verification is required for traditional accounts
- Google accounts are automatically verified

### 2. Token Management
- JWT tokens are used for both authentication methods
- Tokens are stored in secure HTTP-only cookies
- Fallback to Authorization header for API clients

### 3. Data Privacy
- Google profile data is only stored when user consents
- Users can unlink accounts at any time
- No sensitive data is shared between authentication methods

## 🧪 Testing

### Test Scenarios

1. **New User Registration**
   - Email/password registration
   - Google OAuth registration
   - Email verification flow

2. **Existing User Login**
   - Email/password login
   - Google OAuth login
   - Account linking

3. **Account Management**
   - Link Google account to existing email account
   - Unlink Google account
   - Profile updates

### Test Commands

```bash
# Run all authentication tests
npm test -- auth

# Run specific OAuth tests
npm test -- googleOAuth.test.ts

# Run integration tests
npm test -- integration
```

## 📊 User Experience Benefits

### For Users:
- ✅ **Flexibility**: Choose preferred login method
- ✅ **Convenience**: One-click Google login
- ✅ **Security**: Multiple authentication options
- ✅ **Control**: Link/unlink accounts as needed

### For Developers:
- ✅ **Scalability**: Easy to add more OAuth providers
- ✅ **Maintainability**: Clean separation of concerns
- ✅ **Security**: Industry-standard authentication
- ✅ **Documentation**: Comprehensive API docs

## 🎉 Success Metrics

- **User Adoption**: Increased sign-up rates with Google OAuth
- **User Retention**: Reduced login friction
- **Security**: Fewer password-related support tickets
- **Satisfaction**: Positive user feedback on login options

The dual authentication system provides a modern, secure, and user-friendly authentication experience for UNISHOPPING users! 🚀 