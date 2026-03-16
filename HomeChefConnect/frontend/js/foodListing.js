// Enhanced Food Listing Page JavaScript
// Includes filtering, sorting, and shopping cart functionality

let allFoodItems = [];
let cart = [];
let selectedFoodItem = null;
let selectedChef = null;
const orderModal = new bootstrap.Modal(document.getElementById('orderModal'));

document.addEventListener('DOMContentLoaded', () => {
    // Protect page
    if (!protectPage()) return;

    // Load food items
    loadFoodItems();

    // Event listeners
    document.getElementById('searchInput').addEventListener('input', filterAndSort);
    document.getElementById('priceRange').addEventListener('input', (e) => {
        document.getElementById('priceValue').textContent = e.target.value;
        filterAndSort();
    });

    document.querySelectorAll('.category-filter').forEach(checkbox => {
        checkbox.addEventListener('change', filterAndSort);
    });

    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            filterAndSort();
        });
    });

    document.getElementById('clearFilters').addEventListener('click', clearAllFilters);

    // Load cart from localStorage
    loadCartFromStorage();
    updateCartDisplay();
});

// Load food items from API
async function loadFoodItems() {
    try {
        showLoader('Loading delicious food items...');
        const response = await foodAPI.getAllFoodItems();
        const data = await response.json();

        hideLoader();

        if (response.ok) {
            allFoodItems = data.foodItems;
            filterAndSort();
            showToast('Food items loaded successfully!', 'success', 2000);
        } else {
            showToast(data.message || 'Failed to load food items', 'error');
        }
    } catch (error) {
        hideLoader();
        console.error('Error:', error);
        showToast('An error occurred while loading food items', 'error');
    }
}

// Filter and sort food items
function filterAndSort() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const maxPrice = parseInt(document.getElementById('priceRange').value);
    const activeSort = document.querySelector('.sort-btn.active').dataset.sort;
    
    // Get selected categories
    const selectedCategories = Array.from(document.querySelectorAll('.category-filter:checked'))
        .map(cb => cb.value)
        .filter(val => val !== '');

    // Filter
    let filtered = allFoodItems.filter(food => {
        const matchesSearch = food.name.toLowerCase().includes(searchTerm) ||
                            food.description.toLowerCase().includes(searchTerm);
        const matchesPrice = food.price <= maxPrice;
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(food.category);
        
        return matchesSearch && matchesPrice && matchesCategory;
    });

    // Sort
    switch(activeSort) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filtered.sort((a, b) => b.rating - a.rating);
            break;
        default:
            filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    displayFoodItems(filtered);
}

// Display food items
function displayFoodItems(items) {
    const container = document.getElementById('foodItemsContainer');
    const emptyState = document.getElementById('emptyState');

    if (items.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    container.innerHTML = items
        .map((food, index) => `
            <div class="card food-card-item shadow-sm" style="animation-delay: ${index * 0.1}s;">
                <div class="food-image-placeholder">
                    ${getEmojiForCategory(food.category)}
                    <div class="food-badge">
                        <span class="badge bg-success">₹${food.price}</span>
                    </div>
                </div>
                
                <div class="food-info">
                    <div class="food-name">${food.name}</div>
                    
                    <div class="food-chef">
                        <i class="fas fa-user-chef"></i>
                        <span>${food.chefId.businessName}</span>
                    </div>

                    <div class="food-rating">
                        <i class="fas fa-star"></i> ${food.rating.toFixed(1)} 
                        <span class="text-muted">(${Math.floor(Math.random() * 100) + 10} reviews)</span>
                    </div>

                    <div class="food-tags">
                        <span class="food-tag">${food.category}</span>
                        <span class="food-tag">
                            <i class="fas fa-clock"></i> ${food.preparationTime} min
                        </span>
                    </div>

                    <p class="small text-muted mb-3">${food.description.substring(0, 60)}...</p>

                    <button class="order-btn" onclick="openOrderModal('${food._id}')">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            </div>
        `)
        .join('');
}

// Get emoji for category
function getEmojiForCategory(category) {
    const emojis = {
        'Breakfast': '🥞',
        'Lunch': '🍛',
        'Dinner': '🍝',
        'Snacks': '🍿',
        'Desserts': '🍰',
        'Beverages': '☕'
    };
    return emojis[category] || '🍽️';
}

// Open order modal
function openOrderModal(foodId) {
    selectedFoodItem = allFoodItems.find(f => f._id === foodId);
    selectedChef = selectedFoodItem?.chefId;

    if (selectedFoodItem) {
        const foodDetailsHTML = `
            <div class="mb-3">
                <h5>${selectedFoodItem.name}</h5>
                <p class="text-muted">${selectedFoodItem.description}</p>
                <div class="mb-2">
                    <strong>Chef:</strong> ${selectedChef.businessName}<br>
                    <strong>Price:</strong> ₹${selectedFoodItem.price}<br>
                    <strong>Category:</strong> ${selectedFoodItem.category}<br>
                    <strong>Prep Time:</strong> ${selectedFoodItem.preparationTime} mins
                </div>
            </div>
        `;
        document.getElementById('foodDetails').innerHTML = foodDetailsHTML;
        document.getElementById('quantity').value = 1;
        orderModal.show();
    }
}

// Increase quantity
function increaseQuantity() {
    const qty = document.getElementById('quantity');
    qty.value = parseInt(qty.value) + 1;
}

// Decrease quantity
function decreaseQuantity() {
    const qty = document.getElementById('quantity');
    if (parseInt(qty.value) > 1) {
        qty.value = parseInt(qty.value) - 1;
    }
}

// Add to cart
document.addEventListener('DOMContentLoaded', () => {
    const addToCartBtn = document.getElementById('addToCartBtn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', addToCart);
    }
});

function addToCart() {
    const quantity = parseInt(document.getElementById('quantity').value);

    if (selectedFoodItem && quantity > 0) {
        const cartItem = {
            foodId: selectedFoodItem._id,
            name: selectedFoodItem.name,
            price: selectedFoodItem.price,
            quantity: quantity,
            chefId: selectedChef._id,
            chefName: selectedChef.businessName
        };

        // Check if item already in cart
        const existingItem = cart.find(item => item.foodId === selectedFoodItem._id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push(cartItem);
        }

        // Save to localStorage
        saveCartToStorage();
        updateCartDisplay();
        orderModal.hide();

        showToast(`${selectedFoodItem.name} added to cart!`, 'success', 2000);
    }
}

// Toggle cart sidebar
function toggleCart() {
    document.getElementById('cartSidebar').classList.toggle('open');
}

// Close cart
function closeCart() {
    document.getElementById('cartSidebar').classList.remove('open');
}

// Update cart display
function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartBadge = document.getElementById('cartBadge');

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-muted text-center">Your cart is empty</p>';
        cartBadge.style.display = 'none';
        cartTotal.textContent = '0';
        return;
    }

    let total = 0;
    cartItemsContainer.innerHTML = cart
        .map((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            return `
                <div class="cart-item">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="decreaseCartItem(${index})">-</button>
                        <span style="min-width: 30px; text-align: center;">${item.quantity}</span>
                        <button class="quantity-btn" onclick="increaseCartItem(${index})">+</button>
                        <button class="quantity-btn" onclick="removeFromCart(${index})" style="margin-left: auto; background: #ffebee; color: var(--danger-color);">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <div class="cart-item-price">₹${itemTotal}</div>
                </div>
            `;
        })
        .join('');

    cartTotal.textContent = total;
    cartBadge.textContent = cart.length;
    cartBadge.style.display = 'flex';
}

// Cart item operations
function increaseCartItem(index) {
    cart[index].quantity++;
    saveCartToStorage();
    updateCartDisplay();
}

function decreaseCartItem(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
    }
    saveCartToStorage();
    updateCartDisplay();
}

function removeFromCart(index) {
    const itemName = cart[index].name;
    cart.splice(index, 1);
    saveCartToStorage();
    updateCartDisplay();
    showToast(`${itemName} removed from cart`, 'info', 1500);
}

// Checkout
async function checkout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'warning');
        return;
    }

    // Get delivery address from user profile
    const userAddress = localStorage.getItem('userAddress') || 'Default Address';
    const specialInstructions = document.getElementById('specialInstructions').value;

    try {
        showLoader('Processing your order...');

        // Create order for each chef
        const chefs = [...new Set(cart.map(item => item.chefId))];
        let totalOrders = 0;

        for (const chefId of chefs) {
            const chefItems = cart.filter(item => item.chefId === chefId);
            const orderData = {
                chefId: chefId,
                items: chefItems.map(item => ({
                    foodId: item.foodId,
                    quantity: item.quantity
                })),
                deliveryAddress: userAddress,
                specialInstructions: specialInstructions
            };

            const response = await ordersAPI.createOrder(orderData);
            if (response.ok) {
                totalOrders++;
            }
        }

        hideLoader();

        if (totalOrders === chefs.length) {
            showToast('Orders placed successfully!', 'success');
            cart = [];
            saveCartToStorage();
            updateCartDisplay();
            closeCart();

            setTimeout(() => {
                window.location.href = 'order-history.html';
            }, 1500);
        } else {
            showToast('Some orders failed to process', 'warning');
        }
    } catch (error) {
        hideLoader();
        console.error('Error:', error);
        showToast('Failed to process order', 'error');
    }
}

// LocalStorage operations
function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Clear all filters
function clearAllFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('priceRange').value = '1000';
    document.getElementById('priceValue').textContent = '1000';
    document.querySelectorAll('.category-filter').forEach(cb => cb.checked = cb.id === 'catAll');
    document.querySelectorAll('.sort-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('[data-sort="newest"]').classList.add('active');
    filterAndSort();
    showToast('Filters cleared', 'info', 1500);
}