const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes (require authentication)
router.get('/profile', authMiddleware.verifyToken, authController.getProfile);
router.put('/profile', authMiddleware.verifyToken, authController.updateProfile);
router.get('/verify', authMiddleware.verifyToken, authController.verifyToken); // Add this line

// Firebase token verification route
router.post('/verify-firebase', authMiddleware.verifyFirebaseToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

module.exports = router;