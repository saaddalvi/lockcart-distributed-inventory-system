const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const reservationController = require('../controllers/reservationController');
const adminController = require('../controllers/adminController');

// Inventory Routes
router.get('/products', inventoryController.getProducts);
router.get('/products/:id', inventoryController.getProductById);

// Reservation Route
router.post('/products/:id/reserve', reservationController.reserveProduct);

// Admin Routes
router.get('/admin/dashboard', adminController.getDashboard);
router.get('/admin/health', adminController.getHealth);
router.get('/admin/logs', adminController.getLogs);

module.exports = router;
