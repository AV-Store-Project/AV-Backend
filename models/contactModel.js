const { db } = require('../config/firebase');

const Contact = {
  collection: db.collection('contacts'),

  async create(contactData) {
    try {
      const contactWithTimestamp = {
        ...contactData,
        createdAt: new Date(),
        read: false,
        responded: false
      };
      
      const docRef = await this.collection.add(contactWithTimestamp);
      return { id: docRef.id, ...contactWithTimestamp };
    } catch (error) {
      throw new Error('Error creating contact: ' + error.message);
    }
  },

  async getAll() {
    try {
      const snapshot = await this.collection.orderBy('createdAt', 'desc').get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      throw new Error('Error getting contacts: ' + error.message);
    }
  },

  async getById(id) {
    try {
      const doc = await this.collection.doc(id).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      throw new Error('Error getting contact: ' + error.message);
    }
  },

  async markAsRead(id) {
    try {
      await this.collection.doc(id).update({
        read: true,
        updatedAt: new Date()
      });
      return { message: 'Contact marked as read' };
    } catch (error) {
      throw new Error('Error updating contact: ' + error.message);
    }
  },

  async markAsResponded(id) {
    try {
      await this.collection.doc(id).update({
        responded: true,
        updatedAt: new Date()
      });
      return { message: 'Contact marked as responded' };
    } catch (error) {
      throw new Error('Error updating contact: ' + error.message);
    }
  },

  async delete(id) {
    try {
      await this.collection.doc(id).delete();
      return { message: 'Contact deleted successfully' };
    } catch (error) {
      throw new Error('Error deleting contact: ' + error.message);
    }
  }
};

module.exports = Contact;