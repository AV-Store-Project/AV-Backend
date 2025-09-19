const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Public routes
router.post('/', orderController.createOrder);
router.get('/:id', orderController.getOrderById);
router.put('/:orderId/status', orderController.updateOrderStatus); // Remove auth for status updates

module.exports = router;