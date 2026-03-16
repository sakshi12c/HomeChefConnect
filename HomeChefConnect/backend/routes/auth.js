// Authentication Routes
// Routes for user registration and login

const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// User Routes
router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getCurrentUser);

module.exports = router;