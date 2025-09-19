const { db } = require('../config/firebase');

const Cart = {
  collection: db.collection('carts'),

  async getByUserId(userId) {
    try {
      const snapshot = await this.collection
        .where('userId', '==', userId)
        .get();
      
      if (snapshot.empty) return null;
      
      const cartDoc = snapshot.docs[0];
      return { id: cartDoc.id, ...cartDoc.data() };
    } catch (error) {
      throw new Error('Error getting cart: ' + error.message);
    }
  },

  async createOrUpdate(userId, items) {
    try {
      // Check if cart exists
      const existingCart = await this.getByUserId(userId);
      
      if (existingCart) {
        // Update existing cart
        await this.collection.doc(existingCart.id).update({
          items,
          updatedAt: new Date()
        });
        return { id: existingCart.id, userId, items };
      } else {
        // Create new cart
        const cartData = {
          userId,
          items,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        const docRef = await this.collection.add(cartData);
        return { id: docRef.id, ...cartData };
      }
    } catch (error) {
      throw new Error('Error updating cart: ' + error.message);
    }
  },

  async clear(userId) {
    try {
      const cart = await this.getByUserId(userId);
      if (cart) {
        await this.collection.doc(cart.id).delete();
      }
      return { message: 'Cart cleared successfully' };
    } catch (error) {
      throw new Error('Error clearing cart: ' + error.message);
    }
  }
};

module.exports = Cart;