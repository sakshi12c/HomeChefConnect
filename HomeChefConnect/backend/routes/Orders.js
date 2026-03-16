// Orders Routes
// Routes for order management

const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getChefOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { verifyToken } = require('../middleware/auth');

// Order Routes (Protected)
router.post('/create', verifyToken, createOrder);
router.get('/user', verifyToken, getUserOrders);
router.get('/chef', verifyToken, getChefOrders);
router.get('/:id', verifyToken, getOrder);
router.put('/:id/status', verifyToken, updateOrderStatus);
router.put('/:id/cancel', verifyToken, cancelOrder);

module.exports = router;