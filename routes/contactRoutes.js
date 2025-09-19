const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const authMiddleware = require('../middlewares/authMiddleware');

// Public route - anyone can submit a contact form
router.post('/', contactController.createContact);

// Protected routes - admin only
router.get('/', authMiddleware.verifyToken, contactController.getAllContacts);
router.get('/:id', authMiddleware.verifyToken, contactController.getContactById);
router.patch('/:id/read', authMiddleware.verifyToken, contactController.markAsRead);
router.patch('/:id/responded', authMiddleware.verifyToken, contactController.markAsResponded);
router.delete('/:id', authMiddleware.verifyToken, contactController.deleteContact);

module.exports = router;