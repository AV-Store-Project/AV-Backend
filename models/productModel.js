const { db } = require('../config/firebase');

const Product = {
  collection: db.collection('products'),

  async getAll(filters = {}) {
    try {
      let query = this.collection;
      
      // Apply filters
      if (filters.category) {
        query = query.where('category', '==', filters.category);
      }
      
      if (filters.featured) {
        query = query.where('featured', '==', true);
      }
      
      if (filters.search) {
        // For Firestore, we need to use a more complex approach for text search
        // This is a simple implementation - consider Algolia or ElasticSearch for production
        const snapshot = await this.collection.get();
        const allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        return allProducts.filter(product => 
          product.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          product.description.toLowerCase().includes(filters.search.toLowerCase())
        );
      }
      
      // Apply sorting
      if (filters.sortBy) {
        query = query.orderBy(filters.sortBy, filters.sortOrder || 'asc');
      } else {
        query = query.orderBy('name', 'asc');
      }
      
      const snapshot = await query.get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      throw new Error('Error getting products: ' + error.message);
    }
  },

  async getById(id) {
    try {
      const doc = await this.collection.doc(id).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      throw new Error('Error getting product: ' + error.message);
    }
  },

  async create(productData) {
    try {
      const productWithTimestamps = {
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await this.collection.add(productWithTimestamps);
      return { id: docRef.id, ...productWithTimestamps };
    } catch (error) {
      throw new Error('Error creating product: ' + error.message);
    }
  },

  async update(id, productData) {
    try {
      const productWithTimestamps = {
        ...productData,
        updatedAt: new Date()
      };
      
      await this.collection.doc(id).update(productWithTimestamps);
      return { id, ...productWithTimestamps };
    } catch (error) {
      throw new Error('Error updating product: ' + error.message);
    }
  },

  async delete(id) {
    try {
      await this.collection.doc(id).delete();
      return { message: 'Product deleted successfully' };
    } catch (error) {
      throw new Error('Error deleting product: ' + error.message);
    }
  },
  
  async getCategories() {
    try {
      const snapshot = await this.collection.get();
      const categories = new Set();
      
      snapshot.docs.forEach(doc => {
        const product = doc.data();
        if (product.category) {
          categories.add(product.category);
        }
      });
      
      return Array.from(categories).sort();
    } catch (error) {
      throw new Error('Error getting categories: ' + error.message);
    }
  },
  
  async updateStock(id, quantityChange) {
    try {
      const product = await this.getById(id);
      if (!product) throw new Error('Product not found');
      
      const newStock = (product.stock || 0) + quantityChange;
      if (newStock < 0) throw new Error('Insufficient stock');
      
      await this.collection.doc(id).update({
        stock: newStock,
        updatedAt: new Date()
      });
      
      return { id, stock: newStock };
    } catch (error) {
      throw new Error('Error updating stock: ' + error.message);
    }
  }
};

module.exports = Product;