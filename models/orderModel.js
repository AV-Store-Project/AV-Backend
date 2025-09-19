const { db } = require('../config/firebase');

const Order = {
  collection: db.collection('orders'),

  async create(orderData) {
    try {
      const orderWithTimestamp = {
        ...orderData,
        createdAt: new Date(),
        status: 'pending'
      };
      
      const docRef = await this.collection.add(orderWithTimestamp);
      return { id: docRef.id, ...orderWithTimestamp };
    } catch (error) {
      throw new Error('Error creating order: ' + error.message);
    }
  },

  async getById(orderId) {
    try {
      const doc = await this.collection.doc(orderId).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      throw new Error('Error getting order: ' + error.message);
    }
  },

  async getByUserId(userId) {
    try {
      const snapshot = await this.collection
        .where('customer.email', '==', userId)
        .orderBy('createdAt', 'desc')
        .get();
      
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      throw new Error('Error getting orders: ' + error.message);
    }
  },

  async updateStatus(orderId, status) {
    try {
      await this.collection.doc(orderId).update({
        status,
        updatedAt: new Date()
      });
      return { message: 'Order status updated successfully' };
    } catch (error) {
      throw new Error('Error updating order status: ' + error.message);
    }
  },

  async getByTransactionRef(transactionRef) {
    try {
      const snapshot = await this.collection
        .where('transactionRef', '==', transactionRef)
        .get();
      
      if (snapshot.empty) return null;
      
      const orderDoc = snapshot.docs[0];
      return { id: orderDoc.id, ...orderDoc.data() };
    } catch (error) {
      throw new Error('Error getting order by transaction ref: ' + error.message);
    }
  },

  async updatePaymentRef(orderId, paymentRef) {
    try {
      await this.collection.doc(orderId).update({
        paymentRef: paymentRef,
        updatedAt: new Date()
      });
      return { message: 'Payment reference updated successfully' };
    } catch (error) {
      throw new Error('Error updating payment reference: ' + error.message);
    }
  }
};

module.exports = Order;