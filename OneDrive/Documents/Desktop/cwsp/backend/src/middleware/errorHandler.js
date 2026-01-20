const ApiResponse = require('../utils/ApiResponse');

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err.stack);

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(e => e.message);
        return ApiResponse.error(res, 'Validation failed', 400, errors);
    }

    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        return ApiResponse.error(res, `${field} already exists`, 409);
    }

    // Mongoose cast error (invalid ObjectId)
    if (err.name === 'CastError') {
        return ApiResponse.error(res, 'Invalid ID format', 400);
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return ApiResponse.error(res, 'Invalid token', 401);
    }

    if (err.name === 'TokenExpiredError') {
        return ApiResponse.error(res, 'Token expired', 401);
    }

    // Default error
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    ApiResponse.error(res, message, statusCode);
};

module.exports = errorHandler;
