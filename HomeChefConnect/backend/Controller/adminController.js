// Admin Controller
// Handles admin operations and dashboard

const User = require('../models/User');
const Chef = require('../models/Chef');
const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');

// Get Dashboard Stats
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ userType: 'user' });
    const totalChefs = await User.countDocuments({ userType: 'chef' });
    const totalOrders = await Order.countDocuments();
    const totalFoodItems = await FoodItem.countDocuments();
    const totalRevenue = await Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]);

    res.status(200).json({
      stats: {
        totalUsers,
        totalChefs,
        totalOrders,
        totalFoodItems,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ userType: 'user' }).select('-password');
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Chefs
exports.getAllChefs = async (req, res) => {
  try {
    const chefs = await Chef.find()
      .populate('userId', 'name email phone address')
      .select('-bankAccount');

    res.status(200).json({ chefs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email')
      .populate('chefId')
      .populate('items.foodId')
      .sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify Chef
exports.verifyChef = async (req, res) => {
  try {
    const chef = await Chef.findByIdAndUpdate(
      req.params.chefId,
      { isVerified: true },
      { new: true }
    );

    if (!chef) {
      return res.status(404).json({ message: 'Chef not found' });
    }

    res.status(200).json({ message: 'Chef verified successfully', chef });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Order Status (Admin only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status, updatedAt: Date.now() },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};