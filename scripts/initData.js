const { db } = require('../config/firebase');

const sampleProducts = [
  {
    name: "Lab Gruppen CPA2402",
    price: 297000,
    images: ["/images/1.png", "/images/3-2.jpg", "/images/3-3.jpg", "/images/3-4.jpg"],
    description: "High-quality sound box for events with deep bass and clear treble.",
    category: "Amplifire",
    stock: 10,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Behringer KM750",
    price: 155000,
    images: ["/images/2.png", "/images/mixer-2.jpg", "/images/mixer-3.jpg", "/images/mixer-4.jpg"],
    description: "Professional audio mixer for DJs and live performances.",
    category: "Amplifire",
    stock: 30,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Behringer KM1700",
    price: 199000,
    images: ["/images/3.png", "/images/microphone-2.jpg", "/images/microphone-3.jpg", "/images/microphone-4.jpg"],
    description: "Clear sound microphone for recording and live shows.",
    category: "Amplifire",
    stock: 20,
    featured: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
   {
    name: "Behringer EP2000",
    price: 275000,
    images: ["/images/4.png", "/images/microphone-2.jpg", "/images/microphone-3.jpg", "/images/microphone-4.jpg"],
    description: "Clear sound microphone for recording and live shows.",
    category: "Amplifire",
    stock: 20,
    featured: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // Add more sample products as needed
];

async function initializeData() {
  try {
    console.log('Initializing sample data...');
    
    // Add products
    for (const product of sampleProducts) {
      const docRef = await db.collection('products').add(product);
      console.log(`Added product: ${product.name} with ID: ${docRef.id}`);
    }
    
    console.log('Sample data initialization completed!');
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

// Run if this script is executed directly
if (require.main === module) {
  initializeData();
}

module.exports = { initializeData };