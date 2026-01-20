const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Protect routes - verify JWT token
const protect = asyncHandler(async (req, res, next) => {
    let token;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return ApiResponse.error(res, 'Not authorized, no token provided', 401);
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from token (exclude password)
        req.user = await User.findById(decoded.id).select('-password -refreshToken');

        if (!req.user) {
            return ApiResponse.error(res, 'User not found', 401);
        }

        if (!req.user.isActive) {
            return ApiResponse.error(res, 'Account is deactivated', 403);
        }

        next();
    } catch (error) {
        return ApiResponse.error(res, 'Not authorized, invalid token', 401);
    }
});

// Authorize specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return ApiResponse.error(res, 'User not authenticated', 401);
        }

        if (!roles.includes(req.user.role)) {
            return ApiResponse.error(
                res,
                `Role '${req.user.role}' is not authorized to access this route`,
                403
            );
        }

        next();
    };
};

module.exports = { protect, authorize };
