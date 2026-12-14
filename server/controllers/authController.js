const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  college: user.college,
  graduationYear: user.graduationYear,
  targetCompanies: user.targetCompanies,
  targetRole: user.targetRole,
  currentSkillLevel: user.currentSkillLevel,
  dailyAvailableHours: user.dailyAvailableHours,
  onboardingCompleted: user.onboardingCompleted,
  onboardingPreferences: user.onboardingPreferences,
  createdAt: user.createdAt,
});

const sendAuthResponse = (res, statusCode, user) => {
  const token = generateToken(user._id);
  const isProd = process.env.NODE_ENV === 'production';

  res.cookie('placify_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
};

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    college,
    graduationYear,
    targetCompanies,
    targetRole,
    currentSkillLevel,
    dailyAvailableHours,
  } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    college: college || '',
    graduationYear: graduationYear || new Date().getFullYear() + 1,
    targetCompanies: Array.isArray(targetCompanies) && targetCompanies.length ? targetCompanies : ['Amazon'],
    targetRole: targetRole || 'SDE-1',
    currentSkillLevel: currentSkillLevel || 'Beginner',
    dailyAvailableHours: dailyAvailableHours || 2,
  });

  sendAuthResponse(res, 201, user);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  sendAuthResponse(res, 200, user);
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('placify_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  sanitizeUser,
};
