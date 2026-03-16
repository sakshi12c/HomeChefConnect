// Orders History Page JavaScript
// Displays user's order history

document.addEventListener('DOMContentLoaded', () => {
  // Protect page - redirect if not logged in
  protectPage();
  loadUserOrders();
});

// Load user orders
async function loadUserOrders() {
  try {
    const response = await ordersAPI.getUserOrders();
    const data = await response.json();

    if (response.ok) {
      displayOrders(data.orders);
    } else {
      showError(data.message || 'Failed to load orders');
    }
  } catch (error) {
    console.error('Error:', error);
    showError('An error occurred while loading orders');
  }
}

// Display orders
function displayOrders(orders) {
  const container = document.getElementById('ordersContainer');
  const emptyState = document.getElementById('emptyState');

  if (orders.length === 0) {
    container.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  container.innerHTML = orders
    .map(
      (order) => `
    <div class="card mb-3 shadow-sm">
      <div class="card-body">
        <div class="row">
          <div class="col-md-8">
            <h5 class="card-title">Order #${order._id.substring(0, 8)}</h5>
            <p class="card-text">
              <strong>Chef:</strong> ${order.chefId.businessName}<br>
              <strong>Items:</strong> ${order.items.length}<br>
              <strong>Total Amount:</strong> ₹${order.totalAmount}
            </p>
          </div>
          <div class="col-md-4 text-end">
            <span class="badge bg-${getStatusColor(order.status)}">${order.status}</span><br>
            <small class="text-muted">${new Date(order.createdAt).toLocaleDateString()}</small>
          </div>
        </div>
        <div class="mt-3">
          <button class="btn btn-sm btn-info" onclick="viewOrderDetails('${order._id}')">View Details</button>
          ${
            order.status === 'Pending'
              ? `<button class="btn btn-sm btn-danger" onclick="cancelOrder('${order._id}')">Cancel</button>`
              : ''
          }
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

// Get status color for badge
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

// View order details
async function viewOrderDetails(orderId) {
  try {
    const response = await ordersAPI.getOrder(orderId);
    const data = await response.json();

    if (response.ok) {
      const order = data.order;
      const itemsList = order.items
        .map((item) => `<li>${item.foodId.name} x ${item.quantity} - ₹${item.price * item.quantity}</li>`)
        .join('');

      alert(`
Order Details:
Order ID: ${order._id}
Chef: ${order.chefId.businessName}
Status: ${order.status}
Items:
${itemsList.replace(/<li>/g, '\n').replace(/<\/li>/g, '')}
Total: ₹${order.totalAmount}
Delivery Address: ${order.deliveryAddress}
      `);
    } else {
      showError(data.message || 'Failed to load order details');
    }
  } catch (error) {
    console.error('Error:', error);
    showError('An error occurred');
  }
}

// Cancel order
async function cancelOrder(orderId) {
  if (confirm('Are you sure you want to cancel this order?')) {
    try {
      const response = await ordersAPI.cancelOrder(orderId);
      const data = await response.json();

      if (response.ok) {
        showSuccess('Order cancelled successfully');
        setTimeout(() => {
          loadUserOrders();
        }, 1500);
      } else {
        showError(data.message || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error:', error);
      showError('An error occurred');
    }
  }
}

// Show error message
function showError(message) {
  const errorAlert = document.getElementById('errorAlert');
  errorAlert.textContent = message;
  errorAlert.classList.remove('d-none');
}

// Show success message
function showSuccess(message) {
  const successAlert = document.getElementById('successAlert');
  successAlert.textContent = message;
  successAlert.classList.remove('d-none');
}