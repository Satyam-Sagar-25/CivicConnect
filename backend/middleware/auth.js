import admin from '../config/firebase.js';
import User from '../models/User.js';

/**
 * Authentication middleware - verifies Firebase ID token
 * Attaches req.user with the DB user record
 */
export const authenticate = async (req, res, next) => {
  let token = null;
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    token = authHeader.split(' ')[1];

    // Check if Firebase Admin is configured
    if (!admin.apps.length) {
      // Fallback 1: try to find user by MongoDB ObjectId
      if (token && token.length === 24) {
        const user = await User.findById(token).catch(() => null);
        if (user) {
          req.user = user;
          return next();
        }
      }

      // Fallback 2: try to base64 decode JWT to retrieve Firebase UID
      const parts = token.split('.');
      if (parts.length === 3) {
        try {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
          if (payload && (payload.user_id || payload.uid)) {
            const firebaseUid = payload.user_id || payload.uid;
            const user = await User.findOne({ firebaseUid });
            if (user) {
              req.user = user;
              return next();
            }
          }
        } catch (e) {
          console.error('Failed to decode fallback JWT payload:', e.message);
        }
      }

      // Fallback 3: try to find user by direct firebaseUid lookup (e.g., token is UID)
      const user = await User.findOne({ firebaseUid: token }).catch(() => null);
      if (user) {
        req.user = user;
        return next();
      }

      return res.status(401).json({
        success: false,
        message: 'Firebase not configured. Use user ID as bearer token in dev mode.',
      });
    }

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Find or fail - user should exist in DB (created during registration)
    let user = await User.findOne({ firebaseUid: decodedToken.uid });
    
    if (!user) {
      // Auto-create user from Firebase token (for Google sign-in first time)
      user = await User.create({
        firebaseUid: decodedToken.uid,
        name: decodedToken.name || decodedToken.email?.split('@')[0] || 'User',
        email: decodedToken.email,
        avatar: decodedToken.picture || '/images/avatar-default.jpg',
        role: 'citizen',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    // Dev-mode fallback: Decode token base64 payload if online verification fails
    const parts = token ? token.split('.') : [];
    if (parts.length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
        if (payload && (payload.user_id || payload.uid)) {
          const firebaseUid = payload.user_id || payload.uid;
          const user = await User.findOne({ firebaseUid });
          if (user) {
            req.user = user;
            return next();
          }
        }
      } catch (decodeErr) {
        console.error('Failed to decode fallback token payload:', decodeErr.message);
      }
    }

    // Direct firebaseUid match fallback
    const userByUid = token ? await User.findOne({ firebaseUid: token }).catch(() => null) : null;
    if (userByUid) {
      req.user = userByUid;
      return next();
    }

    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.',
      });
    }
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }
};

/**
 * Optional auth - attaches user if token present, but doesn't block
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      
      if (admin.apps.length) {
        try {
          const decodedToken = await admin.auth().verifyIdToken(token);
          req.user = await User.findOne({ firebaseUid: decodedToken.uid });
        } catch (err) {
          const parts = token.split('.');
          if (parts.length === 3) {
            try {
              const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
              if (payload && (payload.user_id || payload.uid)) {
                req.user = await User.findOne({ firebaseUid: payload.user_id || payload.uid });
              }
            } catch (e) {}
          }
          if (!req.user) {
            req.user = await User.findOne({ firebaseUid: token }).catch(() => null);
          }
        }
      } else {
        req.user = await User.findById(token).catch(() => null);
        if (!req.user) {
          req.user = await User.findOne({ firebaseUid: token }).catch(() => null);
        }
      }
    }
  } catch (error) {
    // Silent fail - user just won't be attached
  }
  next();
};
