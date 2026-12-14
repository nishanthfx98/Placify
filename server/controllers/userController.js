const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeUser } = require('./authController');
const { recalculateReadiness } = require('../services/readinessService');

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }
  res.status(200).json({
    success: true,
    user: sanitizeUser(user),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const allowedFields = [
    'name',
    'college',
    'graduationYear',
    'targetCompanies',
    'targetRole',
    'currentSkillLevel',
    'dailyAvailableHours',
    'onboardingCompleted',
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  });

  if (req.body.onboardingPreferences) {
    const incoming = req.body.onboardingPreferences;
    const current = user.onboardingPreferences ? user.onboardingPreferences.toObject() : {};
    user.onboardingPreferences = {
      ...current,
      ...incoming,
      coreSubjects: {
        ...(current.coreSubjects || {}),
        ...(incoming.coreSubjects || {}),
      },
    };

    if (incoming.targetCompany && !req.body.targetCompanies) {
      const rest = (user.targetCompanies || []).filter((c) => c !== incoming.targetCompany);
      user.targetCompanies = [incoming.targetCompany, ...rest];
    }
    if (incoming.targetRole) user.targetRole = incoming.targetRole;
    if (incoming.programmingLevel) user.currentSkillLevel = incoming.programmingLevel;
    if (incoming.dailyHours) user.dailyAvailableHours = incoming.dailyHours;
  }

  await user.save();
  await recalculateReadiness(user._id);

  res.status(200).json({
    success: true,
    user: sanitizeUser(user),
  });
});

module.exports = {
  getProfile,
  updateProfile,
};
