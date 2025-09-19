const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const newPaymentController = require('../controllers/newPaymentController');

// Public routes (no authentication required)
router.post('/initiate', paymentController.initiatePayment);
router.post('/response', paymentController.handlePaymentResponse);
router.get('/status/:transactionRef', paymentController.checkPaymentStatus);

// router.post("/create-session", createCheckoutSession);

router.post("/create-session", newPaymentController.createSession);

// Verify payment after redirect
// router.get("/verify-payment/:orderId", verifyPayment);

module.exports = router;