// Chef Routes
// Routes for chef registration and profile management

const express = require('express');
const router = express.Router();
const { registerChef, getChefProfile, updateChefProfile, getAllChefs } = require('../controllers/chefController');
const { verifyToken } = require('../middleware/auth');

// Chef Routes
router.post('/register', registerChef);
router.get('/profile', verifyToken, getChefProfile);
router.put('/profile', verifyToken, updateChefProfile);
router.get('/all', getAllChefs);

module.exports = router;