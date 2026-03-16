// Admin Routes
// Routes for admin dashboard and management

const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getAllChefs,
  getAllOrders,
  deleteUser,
  verifyChef,
  updateOrderStatus,
} = require('../controllers/adminController');
const { verifyToken } = require('../middleware/auth');
const adminCheck = require('../middleware/adminCheck');

// Admin Routes (Protected)
router.get('/stats', verifyToken, adminCheck, getDashboardStats);
router.get('/users', verifyToken, adminCheck, getAllUsers);
router.get('/chefs', verifyToken, adminCheck, getAllChefs);
router.get('/orders', verifyToken, adminCheck, getAllOrders);
router.delete('/user/:userId', verifyToken, adminCheck, deleteUser);
router.put('/chef/:chefId/verify', verifyToken, adminCheck, verifyChef);
router.put('/order/:orderId/status', verifyToken, adminCheck, updateOrderStatus);

module.exports = router;