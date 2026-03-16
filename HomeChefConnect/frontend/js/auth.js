// Authentication Helper Functions
// Manages user authentication and session

// Check if user is logged in
function isLoggedIn() {
  return !!localStorage.getItem('token');
}

// Get current user type
function getUserType() {
  return localStorage.getItem('userType');
}

// Get current user ID
function getUserId() {
  return localStorage.getItem('userId');
}

// Get current user name
function getUserName() {
  return localStorage.getItem('userName');
}

// Logout user
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('userType');
  localStorage.removeItem('userName');
  window.location.href = 'index.html';
}

// Protect pages - redirect to login if not logged in
function protectPage(requiredUserType = null) {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }

  if (requiredUserType && getUserType() !== requiredUserType) {
    window.location.href = 'index.html';
    return false;
  }

  return true;
}

// Add logout button handler
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
});