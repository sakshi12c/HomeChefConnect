// Seed Data Script
// Run this once to populate the database with demo data
// Usage: node seedData.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

// Import models
const User = require('./models/User');
const Chef = require('./models/Chef');
const FoodItem = require('./models/FoodItem');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log('MongoDB Connection Error:', err));

// Seed data
async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        // Clear existing data (optional - comment out to preserve)
        // await User.deleteMany({});
        // await Chef.deleteMany({});
        // await FoodItem.deleteMany({});

        // ===== CREATE DEMO USERS =====
        console.log('\n📝 Creating demo users...');

        // Demo Regular User
        const demoUser = await User.findOne({ email: 'customer@example.com' });
        if (!demoUser) {
            await User.create({
                name: 'Akshay Sharma',
                email: 'customer@example.com',
                password: 'password123',
                phone: '9876543210',
                address: '123 Main Street, Mumbai, India',
                userType: 'user'
            });
            console.log('✅ Demo Customer User Created');
            console.log('   Email: customer@example.com');
            console.log('   Password: password123');
        } else {
            console.log('ℹ️ Demo Customer User Already Exists');
        }

        // Demo Admin User
        const demoAdmin = await User.findOne({ email: 'admin@example.com' });
        if (!demoAdmin) {
            await User.create({
                name: 'Admin User',
                email: 'admin@example.com',
                password: 'admin123',
                phone: '9999999999',
                address: 'Admin Center, Mumbai, India',
                userType: 'admin'
            });
            console.log('✅ Demo Admin User Created');
            console.log('   Email: admin@example.com');
            console.log('   Password: admin123');
        } else {
            console.log('ℹ️ Demo Admin User Already Exists');
        }

        // ===== CREATE DEMO CHEFS =====
        console.log('\n👨‍🍳 Creating demo chefs...');

        const chefs = [
            {
                user: {
                    name: 'Priya Sharma',
                    email: 'priya@example.com',
                    password: 'chef123',
                    phone: '9876543211',
                    address: 'Chef Colony, Mumbai',
                    userType: 'chef'
                },
                chef: {
                    businessName: "Priya's North Indian Kitchen",
                    cuisineType: 'North Indian',
                    description: 'Authentic North Indian food with homemade recipes passed down through generations'
                }
            },
            {
                user: {
                    name: 'Rajesh Kumar',
                    email: 'rajesh@example.com',
                    password: 'chef123',
                    phone: '9876543212',
                    address: 'South Mumbai, India',
                    userType: 'chef'
                },
                chef: {
                    businessName: "Rajesh's South Indian Delights",
                    cuisineType: 'South Indian',
                    description: 'Authentic South Indian dosas, idlis, and sambar prepared fresh daily'
                }
            },
            {
                user: {
                    name: 'Neha Patel',
                    email: 'neha@example.com',
                    password: 'chef123',
                    phone: '9876543213',
                    address: 'Bandra, Mumbai',
                    userType: 'chef'
                },
                chef: {
                    businessName: 'Neha Chinese Kitchen',
                    cuisineType: 'Chinese',
                    description: 'Delicious Chinese food made with fresh ingredients and traditional recipes'
                }
            },
            {
                user: {
                    name: 'Marco Rossi',
                    email: 'marco@example.com',
                    password: 'chef123',
                    phone: '9876543214',
                    address: 'Bandra, Mumbai',
                    userType: 'chef'
                },
                chef: {
                    businessName: 'Marco\'s Italian Kitchen',
                    cuisineType: 'Italian',
                    description: 'Authentic Italian pasta and risotto prepared with love'
                }
            },
            {
                user: {
                    name: 'Sunita Verma',
                    email: 'sunita@example.com',
                    password: 'chef123',
                    phone: '9876543215',
                    address: 'Andheri, Mumbai',
                    userType: 'chef'
                },
                chef: {
                    businessName: "Sunita's Fusion Kitchen",
                    cuisineType: 'Fusion',
                    description: 'Creative fusion cuisine blending traditional and modern cooking styles'
                }
            }
        ];

        for (const chefData of chefs) {
            const existingChef = await User.findOne({ email: chefData.user.email });
            if (!existingChef) {
                const chefUser = await User.create(chefData.user);
                const chef = await Chef.create({
                    userId: chefUser._id,
                    ...chefData.chef,
                    isVerified: true,
                    rating: (Math.random() * 2 + 3).toFixed(1)
                });
                console.log(`✅ Chef Created: ${chefData.user.name}`);
                console.log(`   Email: ${chefData.user.email}`);
            } else {
                console.log(`ℹ️ Chef Already Exists: ${chefData.user.name}`);
            }
        }

        // ===== CREATE DEMO FOOD ITEMS =====
        console.log('\n🍛 Creating demo food items...');

        const foodItems = [
            // Priya's North Indian Kitchen
            {
                chefEmail: 'priya@example.com',
                foods: [
                    {
                        name: 'Butter Chicken with Naan',
                        description: 'Tender chicken in creamy tomato gravy, served with homemade naan',
                        price: 250,
                        category: 'Lunch',
                        preparationTime: 30,
                        ingredients: ['Chicken', 'Butter', 'Cream', 'Tomato', 'Spices']
                    },
                    {
                        name: 'Palak Paneer',
                        description: 'Cottage cheese cubes in spinach gravy with aromatic spices',
                        price: 200,
                        category: 'Lunch',
                        preparationTime: 25,
                        ingredients: ['Paneer', 'Spinach', 'Cream', 'Spices']
                    },
                    {
                        name: 'Paratha',
                        description: 'Crispy stuffed paratha with potato and onions',
                        price: 80,
                        category: 'Breakfast',
                        preparationTime: 15,
                        ingredients: ['Flour', 'Potato', 'Onion', 'Ghee']
                    }
                ]
            },
            // Rajesh's South Indian Delights
            {
                chefEmail: 'rajesh@example.com',
                foods: [
                    {
                        name: 'Masala Dosa',
                        description: 'Crispy dosa filled with spiced potato filling, served with sambar and chutney',
                        price: 120,
                        category: 'Breakfast',
                        preparationTime: 20,
                        ingredients: ['Rice', 'Urad', 'Potato', 'Spices']
                    },
                    {
                        name: 'Idli with Sambar',
                        description: 'Fluffy steamed idlis served with hot sambar',
                        price: 100,
                        category: 'Breakfast',
                        preparationTime: 15,
                        ingredients: ['Rice', 'Urad', 'Vegetables', 'Spices']
                    },
                    {
                        name: 'Biryani',
                        description: 'Fragrant basmati rice with tender meat and aromatic spices',
                        price: 280,
                        category: 'Lunch',
                        preparationTime: 45,
                        ingredients: ['Basmati Rice', 'Meat', 'Spices', 'Yogurt']
                    }
                ]
            },
            // Neha's Chinese Kitchen
            {
                chefEmail: 'neha@example.com',
                foods: [
                    {
                        name: 'Chow Mein',
                        description: 'Stir-fried noodles with vegetables and your choice of protein',
                        price: 150,
                        category: 'Lunch',
                        preparationTime: 20,
                        ingredients: ['Noodles', 'Vegetables', 'Soy Sauce', 'Spices']
                    },
                    {
                        name: 'Fried Rice',
                        description: 'Fragrant jasmine rice stir-fried with vegetables',
                        price: 140,
                        category: 'Lunch',
                        preparationTime: 18,
                        ingredients: ['Rice', 'Vegetables', 'Eggs', 'Soy Sauce']
                    },
                    {
                        name: 'Spring Rolls',
                        description: 'Crispy fried spring rolls filled with vegetables and meat',
                        price: 90,
                        category: 'Snacks',
                        preparationTime: 15,
                        ingredients: ['Spring Roll Wrapper', 'Vegetables', 'Meat', 'Oil']
                    }
                ]
            },
            // Marco's Italian Kitchen
            {
                chefEmail: 'marco@example.com',
                foods: [
                    {
                        name: 'Spaghetti Carbonara',
                        description: 'Classic Italian pasta with creamy sauce and crispy bacon',
                        price: 220,
                        category: 'Lunch',
                        preparationTime: 25,
                        ingredients: ['Spaghetti', 'Eggs', 'Bacon', 'Parmesan Cheese']
                    },
                    {
                        name: 'Margherita Pizza',
                        description: 'Wood-fired pizza with fresh mozzarella, tomato, and basil',
                        price: 280,
                        category: 'Lunch',
                        preparationTime: 20,
                        ingredients: ['Flour', 'Tomato', 'Mozzarella', 'Basil', 'Olive Oil']
                    },
                    {
                        name: 'Tiramisu',
                        description: 'Classic Italian dessert with layers of mascarpone and espresso',
                        price: 150,
                        category: 'Desserts',
                        preparationTime: 10,
                        ingredients: ['Mascarpone', 'Espresso', 'Cocoa', 'Ladyfinger']
                    }
                ]
            },
            // Sunita's Fusion Kitchen
            {
                chefEmail: 'sunita@example.com',
                foods: [
                    {
                        name: 'Tandoori Pasta',
                        description: 'Indian tandoori spices meet Italian pasta in this fusion dish',
                        price: 200,
                        category: 'Lunch',
                        preparationTime: 25,
                        ingredients: ['Pasta', 'Tandoori Spices', 'Chicken', 'Cream']
                    },
                    {
                        name: 'Indo-Chinese Noodles',
                        description: 'Chinese noodles with Indian spices and vegetables',
                        price: 160,
                        category: 'Lunch',
                        preparationTime: 20,
                        ingredients: ['Noodles', 'Indian Spices', 'Vegetables', 'Soy Sauce']
                    },
                    {
                        name: 'Gulab Jamun Cheesecake',
                        description: 'Indian gulab jamun meets American cheesecake',
                        price: 180,
                        category: 'Desserts',
                        preparationTime: 15,
                        ingredients: ['Cream Cheese', 'Milk Solids', 'Syrup', 'Nuts']
                    }
                ]
            }
        ];

        for (const chefFoods of foodItems) {
            const chefUser = await User.findOne({ email: chefFoods.chefEmail });
            if (chefUser) {
                const chef = await Chef.findOne({ userId: chefUser._id });
                if (chef) {
                    for (const food of chefFoods.foods) {
                        const existingFood = await FoodItem.findOne({
                            chefId: chef._id,
                            name: food.name
                        });
                        if (!existingFood) {
                            await FoodItem.create({
                                chefId: chef._id,
                                ...food,
                                available: true,
                                rating: (Math.random() * 2 + 3).toFixed(1)
                            });
                            console.log(`✅ Food Item Created: ${food.name}`);
                        }
                    }
                }
            }
        }

        console.log('\n✅ Database seeding completed successfully!');
        console.log('\n📋 Demo Credentials:');
        console.log('\n👤 Customer Account:');
        console.log('   Email: customer@example.com');
        console.log('   Password: password123');
        console.log('\n👨‍🍳 Chef Accounts:');
        console.log('   Email: priya@example.com, rajesh@example.com, neha@example.com, marco@example.com, sunita@example.com');
        console.log('   Password: chef123 (for all chefs)');
        console.log('\n🛡️ Admin Account:');
        console.log('   Email: admin@example.com');
        console.log('   Password: admin123');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

// Run seeding
seedDatabase();