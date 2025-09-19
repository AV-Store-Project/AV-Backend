const crypto = require('crypto');

// Generate a random 64-byte (512-bit) secret
const jwtSecret = crypto.randomBytes(64).toString('hex');
console.log('Your JWT Secret:');
console.log(jwtSecret);
console.log('\nCopy this value to your .env file as JWT_SECRET=');