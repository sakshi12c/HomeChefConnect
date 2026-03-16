// Admin Check Middleware
// Verifies if user has admin privileges

const adminCheck = (req, res, next) => {
  if (req.userType !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only!' });
  }
  next();
};

module.exports = adminCheck;