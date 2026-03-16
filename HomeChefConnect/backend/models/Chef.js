// Chef Model - Extended information for home chefs
// Schema for storing chef-specific information

const mongoose = require('mongoose');

const chefSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Please provide business name'],
      trim: true,
    },
    cuisineType: {
      type: String,
      required: [true, 'Please specify cuisine type'],
      enum: ['North Indian', 'South Indian', 'Chinese', 'Continental', 'Italian', 'Mexican', 'Fusion', 'Other'],
    },
    description: {
      type: String,
      maxlength: 500,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalOrders: {
      type: Number,
      default: 0,
    },
    bankAccount: {
      accountNumber: String,
      bankName: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chef', chefSchema);