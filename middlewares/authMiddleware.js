const jwt = require('jsonwebtoken');
const { admin } = require('../config/firebase');

const authMiddleware = {
  // Verify JWT token
  verifyToken: (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (error) {
      res.status(400).json({ error: 'Invalid token.' });
    }
  },

  // Verify Firebase ID token
  verifyFirebaseToken: async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      req.user = decodedToken;
      next();
    } catch (error) {
      res.status(400).json({ error: 'Invalid Firebase token.' });
    }
  },

  // Optional authentication (doesn't fail if no token)
  optionalAuth: async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      try {
        // Try JWT first
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          req.user = decoded;
        } catch (jwtError) {
          // If JWT fails, try Firebase
          const decodedToken = await admin.auth().verifyIdToken(token);
          req.user = decodedToken;
        }
      } catch (error) {
        // If both fail, continue without user info
        console.log('Optional auth failed, continuing without user:', error.message);
      }
    }
    
    next();
  }
};

module.exports = authMiddleware;