// Order Controller
// Handles order creation and management

const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const Chef = require('../models/Chef');

// Create Order
exports.createOrder = async (req, res) => {
  try {
    const { chefId, items, deliveryAddress, specialInstructions } = req.body;

    // Validation
    if (!chefId || !items || items.length === 0 || !deliveryAddress) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Calculate total amount
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const foodItem = await FoodItem.findById(item.foodId);
      if (!foodItem) {
        return res.status(404).json({ message: `Food item ${item.foodId} not found` });
      }

      const itemTotal = foodItem.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        foodId: item.foodId,
        quantity: item.quantity,
        price: foodItem.price,
      });
    }

    // Create order
    const order = await Order.create({
      userId: req.userId,
      chefId,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      specialInstructions,
      estimatedDeliveryTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
    });

    res.status(201).json({ message: 'Order created successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get User Orders
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId })
      .populate('chefId')
      .populate('items.foodId')
      .sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Chef Orders
exports.getChefOrders = async (req, res) => {
  try {
    const chef = await Chef.findOne({ userId: req.userId });
    if (!chef) {
      return res.status(404).json({ message: 'Chef profile not found' });
    }

    const orders = await Order.find({ chefId: chef._id })
      .populate('userId', 'name email phone address')
      .populate('items.foodId')
      .sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Order
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId')
      .populate('chefId')
      .populate('items.foodId');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user is authorized
    if (order.userId._id.toString() !== req.userId && req.userType !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Order Status (Chef only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Get chef ID
    const chef = await Chef.findOne({ userId: req.userId });
    if (!chef) {
      return res.status(404).json({ message: 'Chef profile not found' });
    }

    // Find and update order
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, chefId: chef._id },
      { status, updatedAt: Date.now() },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found or unauthorized' });
    }

    res.status(200).json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel Order (User only)
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId, status: 'Pending' },
      { status: 'Cancelled', updatedAt: Date.now() },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found or cannot be cancelled' });
    }

    res.status(200).json({ message: 'Order cancelled successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};