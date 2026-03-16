// Food Controller
// Handles food item management

const FoodItem = require('../models/FoodItem');
const Chef = require('../models/Chef');

// Create Food Item (Chef only)
exports.createFoodItem = async (req, res) => {
  try {
    const { name, description, price, category, ingredients, servingSize, preparationTime } = req.body;

    // Validation
    if (!name || !price || !category) {
      return res.status(400).json({ message: 'Please provide name, price, and category' });
    }

    // Get chef ID
    const chef = await Chef.findOne({ userId: req.userId });
    if (!chef) {
      return res.status(404).json({ message: 'Chef profile not found' });
    }

    // Create food item
    const foodItem = await FoodItem.create({
      chefId: chef._id,
      name,
      description,
      price,
      category,
      ingredients,
      servingSize,
      preparationTime,
    });

    res.status(201).json({ message: 'Food item created successfully', foodItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Food Items by Chef
exports.getFoodItemsByChef = async (req, res) => {
  try {
    const chefId = req.params.chefId;

    const foodItems = await FoodItem.find({ chefId }).populate('chefId');

    res.status(200).json({ foodItems });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Food Items
exports.getAllFoodItems = async (req, res) => {
  try {
    const foodItems = await FoodItem.find({ available: true })
      .populate('chefId')
      .sort({ createdAt: -1 });

    res.status(200).json({ foodItems });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Food Item
exports.getFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id).populate('chefId');

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    res.status(200).json({ foodItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Food Item (Chef only)
exports.updateFoodItem = async (req, res) => {
  try {
    const { name, description, price, category, ingredients, servingSize, preparationTime, available } = req.body;

    // Get chef ID
    const chef = await Chef.findOne({ userId: req.userId });
    if (!chef) {
      return res.status(404).json({ message: 'Chef profile not found' });
    }

    // Find and update food item
    const foodItem = await FoodItem.findOneAndUpdate(
      { _id: req.params.id, chefId: chef._id },
      {
        name,
        description,
        price,
        category,
        ingredients,
        servingSize,
        preparationTime,
        available,
      },
      { new: true }
    );

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found or unauthorized' });
    }

    res.status(200).json({ message: 'Food item updated successfully', foodItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Food Item (Chef only)
exports.deleteFoodItem = async (req, res) => {
  try {
    // Get chef ID
    const chef = await Chef.findOne({ userId: req.userId });
    if (!chef) {
      return res.status(404).json({ message: 'Chef profile not found' });
    }

    // Find and delete food item
    const foodItem = await FoodItem.findOneAndDelete({
      _id: req.params.id,
      chefId: chef._id,
    });

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found or unauthorized' });
    }

    res.status(200).json({ message: 'Food item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};