const { db } = require('../config/firebase');

const User = {
  collection: db.collection('users'),

  async getByEmail(email) {
    try {
      const snapshot = await this.collection
        .where('email', '==', email)
        .get();
      
      if (snapshot.empty) return null;
      
      const userDoc = snapshot.docs[0];
      return { id: userDoc.id, ...userDoc.data() };
    } catch (error) {
      throw new Error('Error getting user: ' + error.message);
    }
  },

  async getById(id) {
    try {
      const doc = await this.collection.doc(id).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      throw new Error('Error getting user: ' + error.message);
    }
  },

  async getByUid(uid) {
    try {
      const snapshot = await this.collection
        .where('uid', '==', uid)
        .get();
      
      if (snapshot.empty) return null;
      
      const userDoc = snapshot.docs[0];
      return { id: userDoc.id, ...userDoc.data() };
    } catch (error) {
      throw new Error('Error getting user: ' + error.message);
    }
  },

  async create(userData) {
    try {
      const docRef = await this.collection.add(userData);
      return { id: docRef.id, ...userData };
    } catch (error) {
      throw new Error('Error creating user: ' + error.message);
    }
  },

  async update(id, userData) {
    try {
      await this.collection.doc(id).update(userData);
      return { id, ...userData };
    } catch (error) {
      throw new Error('Error updating user: ' + error.message);
    }
  }
};

module.exports = User;