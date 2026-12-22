const User = require('../models/User');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');

// @desc    Register a new citizen account
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  // Always enforce 'citizen' role on public registration to prevent privilege escalation
  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    address: address || '',
    role: 'citizen',
  });

  const token = signToken(user._id, user.role);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id, user.role);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

// @desc    Update current user profile (cannot change role or password)
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = {};
  if (typeof req.body.name === 'string') allowedUpdates.name = req.body.name.trim();
  if (typeof req.body.phone === 'string') allowedUpdates.phone = req.body.phone.trim();
  if (typeof req.body.address === 'string') allowedUpdates.address = req.body.address.trim();

  // Explicitly ignore role, email, isActive, password if submitted
  const user = await User.findByIdAndUpdate(req.user._id, allowedUpdates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: {
      user,
    },
  });
});

// @desc    Change password for current user
// @route   PUT /api/auth/password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = { register, login, getMe, updateProfile, changePassword };
