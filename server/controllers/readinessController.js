const ReadinessHistory = require('../models/ReadinessHistory');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateReadiness } = require('../services/readinessService');

const getReadiness = asyncHandler(async (req, res) => {
  const readiness = await recalculateReadiness(req.user._id);
  res.status(200).json({
    success: true,
    data: readiness,
  });
});

const getReadinessHistory = asyncHandler(async (req, res) => {
  const history = await ReadinessHistory.find({ user: req.user._id })
    .sort({ date: 1 })
    .limit(60)
    .lean();

  res.status(200).json({
    success: true,
    data: history,
  });
});

module.exports = {
  getReadiness,
  getReadinessHistory,
};
