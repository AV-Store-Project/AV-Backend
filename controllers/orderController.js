const Order = require('../models/orderModel');
const Product = require('../models/productModel');

const orderController = {
  async createOrder(req, res) {
    try {
      const orderData = req.body;
      let currentStock;

      console.log(orderData);

      for (const item of orderData.items) {
        if (!item.id || !item.quantity) {
          return res.status(400).json({ error: 'Item ID and quantity are required for each item' });
        }

        if (item.quantity <= 0) {
          return res.status(400).json({ error: 'Item quantity must be greater than zero' });
        }

        if (item.price == null || item.price < 0) {
          return res.status(400).json({ error: 'Item price must be a non-negative number' });
        }

        if (!item.name) {
          return res.status(400).json({ error: 'Item name is required for each item' });
        }

        currentStock = await Product.getById(item.id);
        if (item.quantity > currentStock) {
          return res.status(400).json({ error: `Insufficient stock for ${item.name}` });
        }
        await Product.updateStock(item.id, -item.quantity);
      }
      
      
      if (!orderData.customer || !orderData.items || !orderData.total) {
        return res.status(400).json({ error: 'Customer, items, and total are required' });
      }
      
      const order = await Order.create(orderData);
      res.status(201).json(order);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getOrdersByUser(req, res) {
    try {
      const { email } = req.params;
      
      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }
      
      const orders = await Order.getByUserId(email);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateOrderStatus(req, res) {
  try {
    console.log('Update order status request:', req.params, req.body);
    
    const { orderId } = req.params;
    const { status } = req.body;
    
    if (!orderId || !status) {
      return res.status(400).json({ error: 'Order ID and status are required' });
    }
    
    const result = await Order.updateStatus(orderId, status);
    console.log('Order status updated successfully:', result);
    
    res.json(result);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: error.message });
  }
},

  async getOrderById(req, res) {
    try {
      const order = await Order.getById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      // Return limited information for public access
      const publicOrder = {
        id: order.id,
        status: order.status,
        total: order.total,
        items: order.items,
        customer: {
          firstName: order.customer?.firstName,
          lastName: order.customer?.lastName,
          email: order.customer?.email,
          phone: order.customer?.phone,
          address: order.customer?.address,
          city: order.customer?.city
        },
        deliveryMethod: order.deliveryMethod,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt
      };
      
      res.json(publicOrder);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = orderController;