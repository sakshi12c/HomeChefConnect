// Chef Controller
// Handles chef registration and profile management

const User = require('../models/User');
const Chef = require('../models/Chef');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id, userType) => {
  return jwt.sign({ id, userType }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Chef Registration
exports.registerChef = async (req, res) => {
  try {
    const { name, email, password, phone, address, businessName, cuisineType, description } = req.body;

    // Validation
    if (!name || !email || !password || !phone || !address || !businessName || !cuisineType) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create new user with chef type
    const user = await User.create({
      name,
      email,
      password,
      phone,
      address,
      userType: 'chef',
    });

    // Create chef profile
    const chef = await Chef.create({
      userId: user._id,
      businessName,
      cuisineType,
      description,
    });

    // Generate token
    const token = generateToken(user._id, user.userType);

    res.status(201).json({
      message: 'Chef registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
      },
      chef,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Chef Profile
exports.getChefProfile = async (req, res) => {
  try {
    const chef = await Chef.findOne({ userId: req.userId }).populate('userId', 'name email phone address');
    if (!chef) {
      return res.status(404).json({ message: 'Chef profile not found' });
    }
    res.status(200).json({ chef });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Chef Profile
exports.updateChefProfile = async (req, res) => {
  try {
    const { businessName, cuisineType, description } = req.body;

    const chef = await Chef.findOneAndUpdate(
      { userId: req.userId },
      {
        businessName,
        cuisineType,
        description,
      },
      { new: true }
    );

    if (!chef) {
      return res.status(404).json({ message: 'Chef profile not found' });
    }

    res.status(200).json({ message: 'Profile updated successfully', chef });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Chefs
exports.getAllChefs = async (req, res) => {
  try {
    const chefs = await Chef.find()
      .populate('userId', 'name email phone address profileImage')
      .select('-bankAccount');

    res.status(200).json({ chefs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};