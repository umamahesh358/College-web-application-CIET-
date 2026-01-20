const User = require('../models/User');
const Student = require('../models/Student');
const Department = require('../models/Department');
const Class = require('../models/Class');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (or Admin only - depending on requirements)
const register = asyncHandler(async (req, res) => {
    const { email, password, role, studentData } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return ApiResponse.error(res, 'User with this email already exists', 409);
    }

    // Create user
    const user = await User.create({
        email,
        password,
        role
    });

    // If role is student, create student profile
    if (role === 'student' && studentData) {
        await Student.create({
            userId: user._id,
            ...studentData
        });
    }

    // Generate tokens
    const { accessToken, refreshToken } = user.generateAuthTokens();

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    ApiResponse.success(
        res,
        {
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            },
            accessToken,
            refreshToken
        },
        'User registered successfully',
        201
    );
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
        return ApiResponse.error(res, 'Please provide email and password', 400);
    }

    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        return ApiResponse.error(res, 'Invalid credentials', 401);
    }

    // Check if user is active
    if (!user.isActive) {
        return ApiResponse.error(res, 'Account is deactivated', 403);
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
        return ApiResponse.error(res, 'Invalid credentials', 401);
    }

    // Generate tokens
    const { accessToken, refreshToken } = user.generateAuthTokens();

    // Save refresh token and update last login
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    // Get student profile if user is a student
    let studentProfile = null;
    if (user.role === 'student') {
        studentProfile = await Student.findOne({ userId: user._id })
            .populate('department', 'name code')
            .populate('class', 'name section');
    }

    ApiResponse.success(res, {
        user: {
            id: user._id,
            email: user.email,
            role: user.role,
            lastLogin: user.lastLogin
        },
        student: studentProfile,
        accessToken,
        refreshToken
    }, 'Login successful');
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
    // Clear refresh token
    req.user.refreshToken = null;
    await req.user.save();

    ApiResponse.success(res, null, 'Logout successful');
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
const refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return ApiResponse.error(res, 'Refresh token is required', 400);
    }

    try {
        // Verify refresh token
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        // Find user
        const user = await User.findById(decoded.id).select('+refreshToken');

        if (!user || user.refreshToken !== refreshToken) {
            return ApiResponse.error(res, 'Invalid refresh token', 401);
        }

        // Generate new tokens
        const tokens = user.generateAuthTokens();

        // Update refresh token
        user.refreshToken = tokens.refreshToken;
        await user.save();

        ApiResponse.success(res, tokens, 'Token refreshed successfully');
    } catch (error) {
        return ApiResponse.error(res, 'Invalid or expired refresh token', 401);
    }
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
    const user = req.user;

    let profile = { user };

    // Get additional profile data based on role
    if (user.role === 'student') {
        const studentProfile = await Student.findOne({ userId: user._id })
            .populate('department', 'name code')
            .populate('class', 'name section semester')
            .populate('classTeacher', 'email');

        profile.student = studentProfile;
        profile.profileCompletion = studentProfile ? studentProfile.calculateProfileCompletion() : 0;
    }

    ApiResponse.success(res, profile, 'Profile retrieved successfully');
});

module.exports = {
    register,
    login,
    logout,
    refreshToken,
    getMe
};
