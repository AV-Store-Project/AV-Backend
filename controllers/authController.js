const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { admin } = require('../config/firebase');

const authController = {
  // Register new user
  async register(req, res) {
    try {
      const { email, password, firstName, lastName, phone } = req.body;

      // Check if user already exists
      const existingUser = await User.getByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists with this email' });
      }

      // Create user in Firebase Auth
      let firebaseUser;
      try {
        firebaseUser = await admin.auth().createUser({
          email,
          password,
          displayName: `${firstName} ${lastName}`,
        });
      } catch (firebaseError) {
        return res.status(400).json({ error: `Firebase error: ${firebaseError.message}` });
      }

      // Create user in Firestore
      const userData = {
        uid: firebaseUser.uid,
        email,
        firstName,
        lastName,
        phone,
        createdAt: new Date(),
        role: 'customer'
      };

      const user = await User.create(userData);

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user.id, 
          uid: firebaseUser.uid, 
          email: user.email,
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'User created successfully',
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Login user
  async login(req, res) {
    try {
      const { idToken } = req.body;

      if (!idToken) {
        return res.status(400).json({ error: 'ID token is required' });
      }

      // Verify the Firebase ID token
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      
      // Get user from Firestore
      const user = await User.getByEmail(decodedToken.email);
      
      if (!user) {
        // Create user in Firestore if they don't exist
        const userData = {
          uid: decodedToken.uid,
          email: decodedToken.email,
          firstName: decodedToken.name?.split(' ')[0] || '',
          lastName: decodedToken.name?.split(' ')[1] || '',
          phone: '',
          createdAt: new Date(),
          role: 'customer'
        };

        const newUser = await User.create(userData);
        
        // Generate JWT token
        const token = jwt.sign(
          { 
            userId: newUser.id, 
            uid: decodedToken.uid, 
            email: decodedToken.email,
            role: newUser.role 
          },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );

        return res.json({
          message: 'Login successful',
          token,
          user: {
            id: newUser.id,
            email: newUser.email,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            phone: newUser.phone,
            role: newUser.role
          }
        });
      }

      // Generate JWT token for existing user
      const token = jwt.sign(
        { 
          userId: user.id, 
          uid: user.uid, 
          email: user.email,
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get current user profile
  async getProfile(req, res) {
    try {
      const user = await User.getByEmail(req.user.email);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: user.role,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Update user profile
  async updateProfile(req, res) {
    try {
      const { firstName, lastName, phone } = req.body;
      const userEmail = req.user.email;

      const user = await User.getByEmail(userEmail);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Update user in Firestore
      const updatedData = {
        firstName: firstName || user.firstName,
        lastName: lastName || user.lastName,
        phone: phone || user.phone,
        updatedAt: new Date()
      };

      const { db } = require('../config/firebase');
      await db.collection('users').doc(user.id).update(updatedData);

      res.json({
        message: 'Profile updated successfully',
        user: {
          id: user.id,
          email: user.email,
          firstName: updatedData.firstName,
          lastName: updatedData.lastName,
          phone: updatedData.phone,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Verify token (for frontend to check if token is still valid)
  async verifyToken(req, res) {
    try {
      const user = await User.getByEmail(req.user.email);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        valid: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = authController;