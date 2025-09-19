const Cart = require('../models/cartModel');

const cartController = {
  async getCart(req, res) {
    try {
      // For simplicity, using email as userId
      const userId = req.query.userId;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      const cart = await Cart.getByUserId(userId);
      res.json(cart || { userId, items: [] });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateCart(req, res) {
    try {
      const { userId, items } = req.body;
      
      if (!userId || !items) {
        return res.status(400).json({ error: 'User ID and items are required' });
      }
      
      const cart = await Cart.createOrUpdate(userId, items);
      res.json(cart);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async clearCart(req, res) {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      const result = await Cart.clear(userId);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = cartController;