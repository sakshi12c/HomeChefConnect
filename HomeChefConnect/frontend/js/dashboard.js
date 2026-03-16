// Chef Dashboard JavaScript
// Handles chef profile, food items management, and orders

document.addEventListener('DOMContentLoaded', () => {
  // Protect page - only chefs can access
  protectPage('chef');
  loadChefProfile();
  loadChefFoodItems();
  loadChefOrders();

  // Add event listener for adding food
  document.getElementById('submitAddFood').addEventListener('click', addFoodItem);
});

// Load chef profile
async function loadChefProfile() {
  try {
    const response = await chefAPI.getProfile();
    const data = await response.json();

    if (response.ok) {
      const chef = data.chef;
      const profileHTML = `
        <div class="row">
          <div class="col-md-6">
            <p><strong>Business Name:</strong> ${chef.businessName}</p>
            <p><strong>Cuisine Type:</strong> ${chef.cuisineType}</p>
            <p><strong>Description:</strong> ${chef.description}</p>
            <p><strong>Rating:</strong> ${chef.rating} ⭐</p>
            <p><strong>Total Orders:</strong> ${chef.totalOrders}</p>
            <p><strong>Verification Status:</strong> ${chef.isVerified ? 'Verified ✓' : 'Pending'}</p>
          </div>
          <div class="col-md-6">
            <p><strong>Contact:</strong> ${chef.userId.phone}</p>
            <p><strong>Email:</strong> ${chef.userId.email}</p>
            <p><strong>Address:</strong> ${chef.userId.address}</p>
          </div>
        </div>
      `;
      document.getElementById('profileContent').innerHTML = profileHTML;
    }
  } catch (error) {
    console.error('Error loading profile:', error);
  }
}

// Load chef's food items
async function loadChefFoodItems() {
  try {
    const userId = getUserId();
    const chefResponse = await chefAPI.getProfile();
    const chefData = await chefResponse.json();

    if (chefResponse.ok) {
      const chefId = chefData.chef._id;
      const response = await foodAPI.getFoodItemsByChef(chefId);
      const data = await response.json();

      if (response.ok) {
        displayChefFoodItems(data.foodItems);
      }
    }
  } catch (error) {
    console.error('Error loading food items:', error);
  }
}

// Display chef's food items
function displayChefFoodItems(items) {
  const container = document.getElementById('foodItemsContent');

  if (items.length === 0) {
    container.innerHTML = '<p class="alert alert-info">No food items added yet.</p>';
    return;
  }

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (item) => `
            <tr>
              <td>${item.name}</td>
              <td>${item.category}</td>
              <td>₹${item.price}</td>
              <td>${item.available ? '<span class="badge bg-success">Available</span>' : '<span class="badge bg-danger">Unavailable</span>'}</td>
              <td>
                <button class="btn btn-sm btn-warning" onclick="editFoodItem('${item._id}')">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteFoodItem('${item._id}')">Delete</button>
              </td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

// Add food item
document.getElementById('submitAddFood').addEventListener('click', async () => {
  const foodName = document.getElementById('foodName').value;
  const foodDescription = document.getElementById('foodDescription').value;
  const foodPrice = parseFloat(document.getElementById('foodPrice').value);
  const foodCategory = document.getElementById('foodCategory').value;
  const preparationTime = parseInt(document.getElementById('preparationTime').value);

  if (!foodName || !foodDescription || !foodPrice || !foodCategory) {
    alert('Please fill all required fields');
    return;
  }

  try {
    const foodData = {
      name: foodName,
      description: foodDescription,
      price: foodPrice,
      category: foodCategory,
      preparationTime: preparationTime,
    };

    const response = await foodAPI.createFoodItem(foodData);
    const data = await response.json();

    if (response.ok) {
      alert('Food item added successfully!');
      // Reset form
      document.getElementById('addFoodForm').reset();
      // Close modal
      const modal = bootstrap.Modal.getInstance(document.getElementById('addFoodModal'));
      modal.hide();
      // Reload food items
      loadChefFoodItems();
    } else {
      alert(data.message || 'Failed to add food item');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('An error occurred while adding food item');
  }
});

// Delete food item
async function deleteFoodItem(foodId) {
  if (confirm('Are you sure you want to delete this food item?')) {
    try {
      const response = await foodAPI.deleteFoodItem(foodId);

      if (response.ok) {
        alert('Food item deleted successfully!');
        loadChefFoodItems();
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete food item');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred');
    }
  }
}

// Load chef orders
async function loadChefOrders() {
  try {
    const response = await ordersAPI.getChefOrders();
    const data = await response.json();

    if (response.ok) {
      displayChefOrders(data.orders);
    }
  } catch (error) {
    console.error('Error loading orders:', error);
  }
}

// Display chef orders
function displayChefOrders(orders) {
  const container = document.getElementById('ordersContent');

  if (orders.length === 0) {
    container.innerHTML = '<p class="alert alert-info">No orders yet.</p>';
    return;
  }

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table table-striped">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Total Amount</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${orders
            .map(
              (order) => `
            <tr>
              <td>${order._id.substring(0, 8)}</td>
              <td>${order.userId.name}</td>
              <td>₹${order.totalAmount}</td>
              <td>
                <select class="form-select form-select-sm" onchange="updateOrderStatus('${order._id}', this.value)">
                  <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                  <option value="Confirmed" ${order.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                  <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
                  <option value="ReadyForPickup" ${order.status === 'ReadyForPickup' ? 'selected' : ''}>Ready</option>
                  <option value="OutForDelivery" ${order.status === 'OutForDelivery' ? 'selected' : ''}>Out for Delivery</option>
                  <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                </select>
              </td>
              <td>
                <button class="btn btn-sm btn-info" onclick="viewOrderDetails('${order._id}')">View</button>
              </td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

// Update order status
async function updateOrderStatus(orderId, newStatus) {
  try {
    const response = await ordersAPI.updateOrderStatus(orderId, { status: newStatus });
    const data = await response.json();

    if (response.ok) {
      alert('Order status updated!');
      loadChefOrders();
    } else {
      alert(data.message || 'Failed to update status');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('An error occurred');
  }
}

// View order details
async function viewOrderDetails(orderId) {
  try {
    const response = await ordersAPI.getOrder(orderId);
    const data = await response.json();

    if (response.ok) {
      const order = data.order;
      const itemsList = order.items
        .map((item) => `${item.foodId.name} x ${item.quantity}`)
        .join('\n');

      alert(`
Order Details:
Customer: ${order.userId.name}
Items:
${itemsList}
Total: ₹${order.totalAmount}
Delivery Address: ${order.deliveryAddress}
      `);
    }
  } catch (error) {
    console.error('Error:', error);
    alert('An error occurred');
  }
}