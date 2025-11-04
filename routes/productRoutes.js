const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, updateProduct } = require('../controllers/productController');
const { requireAuth, requireUser, requireAdmin } = require('../middlewares/authMiddleware');

// User routes - require authentication and user role
router.get('/products', requireAuth, requireUser, getProducts);
router.get('/products/:id', requireAuth, requireUser, getProductById);

// Admin routes - require authentication and admin role
router.post('/products', requireAuth, requireAdmin, createProduct);
router.put('/products/:id', requireAuth, requireAdmin, updateProduct);

module.exports = router;