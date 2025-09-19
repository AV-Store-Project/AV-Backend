
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middlewares/authMiddleware');

console.log("authMiddleware:", authMiddleware);
console.log("authMiddleware.verifyToken:", authMiddleware.verifyToken);
console.log("productController.createProduct:", productController.createProduct);


// Public routes
router.get('/', productController.getAllProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);

// Protected routes (admin only)
router.post('/', authMiddleware.verifyToken, productController.createProduct);
router.put('/:id', authMiddleware.verifyToken, productController.updateProduct);
router.delete('/:id', authMiddleware.verifyToken, productController.deleteProduct);
router.patch('/:id/stock', authMiddleware.verifyToken, productController.updateStock);

module.exports = router;