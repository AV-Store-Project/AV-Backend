const { db } = require('./config/firebase');

async function testConnection() {
  try {
    console.log('Testing Firebase connection...');
    
    // Try to read from the products collection
    const snapshot = await db.collection('products').limit(1).get();
    
    if (snapshot.empty) {
      console.log('No products found. Connection successful!');
    } else {
      snapshot.forEach(doc => {
        console.log('Product found:', doc.id, doc.data());
      });
    }
    
  } catch (error) {
    console.error('Firebase connection failed:', error);
  }
}

testConnection();