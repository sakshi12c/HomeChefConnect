// Admin Dashboard JavaScript
// Handles admin operations

document.addEventListener('DOMContentLoaded', () => {
  // Protect page - only admins can access
  protectPage('admin');
  loadDashboardStats();
  loadAllUsers();
  loadAllChefs();
  loadAllOrders();
});

// Load dashboard statistics
async function loadDashboardStats() {
  try {
    const response = await adminAPI.getDashboardStats();
    const data = await response.json();

    if (response.ok) {
      const stats = data.stats;
      const statsHTML = `
        <div class="col-md-3 mb-3">
          <div class="card bg-primary text-white">
            <div class="card-body">
              <h6 class="card-title">Total Users</h6>
              <h3>${stats.totalUsers}</h3>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-3">
          <div class="card bg-success text-white">
            <div class="card-body">
              <h6 class="card-title">Total Chefs</h6>
              <h3>${stats.totalChefs}</h3>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-3">
          <div class="card bg-info text-white">
            <div class="card-body">
              <h6 class="card-title">Total Orders</h6>
              <h3>${stats.totalOrders}</h3>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-3">
          <div class="card bg-warning text-white">
            <div class="card-body">
              <h6 class="card-title">Total Revenue</h6>
              <h3>₹${stats.totalRevenue}</h3>
            </div>
          </div>
        </div>
      `;
      document.getElementById('statsContainer').innerHTML = statsHTML;
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Load all users
async function loadAllUsers() {
  try {
    const response = await adminAPI.getAllUsers();
    const data = await response.json();

    if (response.ok) {
      displayUsers(data.users);
    }
  } catch (error) {
    console.error('Error loading users:', error);
  }
}

// Display users table
function displayUsers(users) {
  const container = document.getElementById('usersTableContainer');

  if (users.length === 0) {
    container.innerHTML = '<p class="alert alert-info">No users found.</p>';
    return;
  }

  container.innerHTML = `
    <table class="table table-striped">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Address</th>
          <th>Joined</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${users
          .map(
            (user) => `
          <tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${user.address}</td>
            <td>${new Date(user.createdAt).toLocaleDateString()}</td>
            <td>
              <button class="btn btn-sm btn-danger" onclick="deleteUser('${user._id}')">Delete</button>
            </td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}

// Delete user
async function deleteUser(userId) {
  if (confirm('Are you sure you want to delete this user?')) {
    try {
      const response = await adminAPI.deleteUser(userId);

      if (response.ok) {
        alert('User deleted successfully!');
        loadAllUsers();
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred');
    }
  }
}

// Load all chefs
async function loadAllChefs() {
  try {
    const response = await adminAPI.getAllChefs();
    const data = await response.json();

    if (response.ok) {
      displayChefs(data.chefs);
    }
  } catch (error) {
    console.error('Error loading chefs:', error);
  }
}

// Display chefs table
function displayChefs(chefs) {
  const container = document.getElementById('chefsTableContainer');

  if (chefs.length === 0) {
    container.innerHTML = '<p class="alert alert-info">No chefs found.</p>';
    return;
  }

  container.innerHTML = `
    <table class="table table-striped">
      <thead>
        <tr>
          <th>Business Name</th>
          <th>Chef Name</th>
          <th>Cuisine Type</th>
          <th>Rating</th>
          <th>Verified</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${chefs
          .map(
            (chef) => `
          <tr>
            <td>${chef.businessName}</td>
            <td>${chef.userId.name}</td>
            <td>${chef.cuisineType}</td>
            <td>${chef.rating} ⭐</td>
            <td>${chef.isVerified ? '<span class="badge bg-success">Yes</span>' : '<span class="badge bg-warning">No</span>'}</td>
            <td>
              ${!chef.isVerified ? `<button class="btn btn-sm btn-success" onclick="verifyChef('${chef._id}')">Verify</button>` : ''}
              <button class="btn btn-sm btn-danger" onclick="deleteChef('${chef.userId._id}')">Delete</button>
            </td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}

// Verify chef
async function verifyChef(chefId) {
  try {
    const response = await adminAPI.verifyChef(chefId);

    if (response.ok) {
      alert('Chef verified successfully!');
      loadAllChefs();
    } else {
      const data = await response.json();
      alert(data.message || 'Failed to verify chef');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('An error occurred');
  }
}

// Delete chef
async function deleteChef(userId) {
  if (confirm('Are you sure you want to delete this chef?')) {
    try {
      const response = await adminAPI.deleteUser(userId);

      if (response.ok) {
        alert('Chef deleted successfully!');
        loadAllChefs();
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete chef');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred');
    }
  }
}

// Load all orders
async function loadAllOrders() {
  try {
    const response = await adminAPI.getAllOrders();
    const data = await response.json();

    if (response.ok) {
      displayOrders(data.orders);
    }
  } catch (error) {
    console.error('Error loading orders:', error);
  }
}

// Display orders table
function displayOrders(orders) {
  const container = document.getElementById('ordersTableContainer');

  if (orders.length === 0) {
    container.innerHTML = '<p class="alert alert-info">No orders found.</p>';
    return;
  }

  container.innerHTML = `
    <table class="table table-striped">
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Customer</th>
          <th>Chef</th>
          <th>Total Amount</th>
          <th>Status</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${orders
          .map(
            (order) => `
          <tr>
            <td>${order._id.substring(0, 8)}</td>
            <td>${order.userId.name}</td>
            <td>${order.chefId.businessName}</td>
            <td>₹${order.totalAmount}</td>
            <td><span class="badge bg-${getStatusColor(order.status)}">${order.status}</span></td>
            <td>${new Date(order.createdAt).toLocaleDateString()}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}

// Get status color
function getStatusColor(status) {
  const colors = {
    Pending: 'warning',
    Confirmed: 'info',
    Preparing: 'primary',
    ReadyForPickup: 'success',
    OutForDelivery: 'info',
    Delivered: 'success',
    Cancelled: 'danger',
  };
  return colors[status] || 'secondary';
}