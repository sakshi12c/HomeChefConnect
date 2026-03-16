// Food Items Routes
// Routes for food item management

const express = require('express');
const router = express.Router();
const {
  createFoodItem,
  getFoodItemsByChef,
  getAllFoodItems,
  getFoodItem,
  updateFoodItem,
  deleteFoodItem,
} = require('../controllers/foodController');
const { verifyToken } = require('../middleware/auth');

// Public Routes
router.get('/all', getAllFoodItems);
router.get('/:id', getFoodItem);
router.get('/chef/:chefId', getFoodItemsByChef);

// Chef Routes (Protected)
router.post('/create', verifyToken, createFoodItem);
router.put('/:id', verifyToken, updateFoodItem);
router.delete('/:id', verifyToken, deleteFoodItem);

module.exports = router;