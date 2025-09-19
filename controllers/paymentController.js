const axios = require('axios');
const crypto = require('crypto');
const Order = require('../models/orderModel');
const Product = require('../models/productModel');

const paymentController = {
  // Initiate payment with Seylan Bank
  async initiatePayment(req, res) {
    try {
      console.log('Payment initiation request received');
      const isPaymentSuccess = true;
      
      const { orderId, amount, customerInfo, items } = req.body;

      console.log('Request body:', req.body);

      // if(isPaymentSuccess){
      //    for(let i=0; i<items.length; i++){
      //       const product = await Product.getById(items[i].id);

      //       if(product.stock === 0){
      //           console.log(`Product out of stock: ${items[i].id}`);
      //           return res.status(400).json({ error: `Product out of stock: ${items[i].id}` });
      //       }

      //       if(product && product.stock < items[i].quantity){
      //          console.log(`Insufficient stock for product ${items[i].id}`);
      //          return res.status(400).json({ error: `Insufficient stock for product ${items[i].id}` });
      //       }

      //       if(product && product.stock >= items[i].quantity){
      //          const newStock = product.stock - items[i].quantity;
      //           await Product.updateStock(items[i].id, -items[i].quantity);
      //           console.log(`Updated stock for product ${items[i].id}: ${newStock}`);
      //       } else {
      //          console.log(`Product not found: ${items[i].id}`);
      //       }
      //    }
      // }

      // Validate required fields
      if (!orderId || !amount || !customerInfo) {
        return res.status(400).json({ error: 'Order ID, amount, and customer info are required' });
      }

      // Get order details
      const order = await Order.getById(orderId);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // For development/testing - simulate response if bank details not configured
      if (!process.env.SEYLAN_MERCHANT_ID || process.env.SEYLAN_MERCHANT_ID === 'your_test_merchant_id') {
        console.log('Using simulated payment response for development');
        
        // Generate a unique transaction reference
        const transactionRef = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Update order with transaction reference
        await Order.updatePaymentRef(orderId, transactionRef);
        
        // For development, redirect to a test success page
        return res.json({
          paymentUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success?orderId=${orderId}`,
          transactionRef: transactionRef,
          message: "Simulated payment initiated for development"
        });
      }

      // Generate a unique transaction reference
      const transactionRef = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Prepare payment request according to Seylan Bank's API specifications
      const paymentData = {
        merchant_id: process.env.SEYLAN_MERCHANT_ID,
        amount: amount.toFixed(2),
        currency: 'LKR',
        order_id: orderId,
        transaction_ref: transactionRef,
        customer_name: `${customerInfo.firstName} ${customerInfo.lastName}`,
        customer_email: customerInfo.email,
        customer_phone: customerInfo.phone,
        return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/response`,
        cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/cancel`,
      };

      // Generate signature
      const signature = generateSignature(paymentData, process.env.SEYLAN_SECRET_KEY);
      paymentData.signature = signature;

      // Send request to Seylan Bank's payment gateway
      const response = await axios.post(process.env.SEYLAN_PAYMENT_URL, paymentData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SEYLAN_API_KEY}`
        },
        timeout: 10000 // 10 second timeout
      });

      // Update order with transaction reference
      await Order.updatePaymentRef(orderId, transactionRef);

      // Return payment URL to client
      res.json({
        paymentUrl: response.data.payment_url,
        transactionRef: transactionRef
      });

    } catch (error) {
      console.error('Payment initiation error:', error.message);
      
      // Provide more specific error messages
      if (error.code === 'ECONNREFUSED') {
        return res.status(503).json({ error: 'Payment service temporarily unavailable' });
      }
      if (error.response) {
        return res.status(error.response.status).json({ 
          error: 'Payment gateway error: ' + (error.response.data?.message || error.response.statusText)
        });
      }
      
      res.status(500).json({ error: 'Failed to initiate payment: ' + error.message });
    }
  },

  // Handle payment response from Seylan Bank
  async handlePaymentResponse(req, res) {
    try {
      const { transaction_ref, status, message, seylan_ref } = req.body;
      
      console.log('Payment response received:', { transaction_ref, status, message });

      // For development, simulate success if no transaction_ref
      if (!transaction_ref) {
        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success?orderId=DEV_TEST`);
      }

      // Verify the response signature if in production
      if (process.env.NODE_ENV === 'production' && !verifySignature(req.body, process.env.SEYLAN_SECRET_KEY)) {
        return res.status(400).json({ error: 'Invalid signature' });
      }

      // Find the order based on transaction reference
      const order = await Order.getByTransactionRef(transaction_ref);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Update order status based on payment response
      if (status === 'SUCCESS') {
        await Order.updateStatus(order.id, 'paid');
        await Order.updatePaymentRef(order.id, seylan_ref || transaction_ref);
        
        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success?orderId=${order.id}`);
      } else {
        await Order.updateStatus(order.id, 'payment_failed');
        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/failed?orderId=${order.id}&reason=${encodeURIComponent(message || 'Payment failed')}`);
      }

    } catch (error) {
      console.error('Payment response handling error:', error);
      res.status(500).json({ error: 'Failed to process payment response' });
    }
  },

  // Check payment status
  async checkPaymentStatus(req, res) {
    try {
      const { transactionRef } = req.params;
      
      if (!process.env.SEYLAN_MERCHANT_ID || process.env.SEYLAN_MERCHANT_ID === 'your_test_merchant_id') {
        return res.json({ status: 'SUCCESS', message: 'Simulated status check' });
      }

      // Request payment status from Seylan Bank
      const response = await axios.get(
        `${process.env.SEYLAN_STATUS_URL}/${transactionRef}`,
        {
          headers: {
            'Authorization': `Bearer ${process.env.SEYLAN_API_KEY}`
          },
          timeout: 5000
        }
      );
      
      res.json(response.data);
    } catch (error) {
      console.error('Payment status check error:', error);
      res.status(500).json({ error: 'Failed to check payment status' });
    }
  }
};

// Helper function to generate signature
function generateSignature(data, secretKey) {
  const signString = Object.keys(data)
    .sort()
    .map(key => `${key}=${data[key]}`)
    .join('&');
  
  return crypto
    .createHmac('sha256', secretKey)
    .update(signString)
    .digest('hex');
}

// Helper function to verify signature
function verifySignature(data, secretKey) {
  const receivedSignature = data.signature;
  delete data.signature;
  
  const calculatedSignature = generateSignature(data, secretKey);
  return receivedSignature === calculatedSignature;
}





module.exports = paymentController;