const UserProgress = require('../models/UserProgress');
const Topic = require('../models/Topic');
const Roadmap = require('../models/Roadmap');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateReadiness } = require('../services/readinessService');

const getProgress = asyncHandler(async (req, res) => {
  const { roadmapId, status } = req.query;

  let targetRoadmapId = roadmapId;
  if (!targetRoadmapId) {
    const activeRoadmap = await Roadmap.findOne({ user: req.user._id, isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    if (activeRoadmap) {
      targetRoadmapId = activeRoadmap._id;
    }
  }

  const filter = { user: req.user._id };
  if (targetRoadmapId) filter.roadmap = targetRoadmapId;
  if (status) filter.status = status;

  const progressList = await UserProgress.find(filter)
    .populate('topic')
    .sort({ updatedAt: -1 })
    .lean();

  // Sort by topic order if populated
  progressList.sort((a, b) => (a.topic?.order || 0) - (b.topic?.order || 0));

  res.status(200).json({
    success: true,
    data: progressList,
  });
});

const upsertProgress = asyncHandler(async (req, res) => {
  const { topicId, status, proficiency, problemsSolved, hoursSpent, notes } = req.body;

  const topic = await Topic.findById(topicId);
  if (!topic) {
    throw new ApiError(404, 'Topic not found.');
  }
  if (String(topic.user) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorized to update progress for this topic.');
  }

  let progress = await UserProgress.findOne({ user: req.user._id, topic: topic._id });
  if (!progress) {
    progress = new UserProgress({
      user: req.user._id,
      roadmap: topic.roadmap,
      topic: topic._id,
    });
  }

  if (status !== undefined) {
    progress.status = status;
    progress.completedAt = status === 'completed' ? progress.completedAt || new Date() : null;
    if (status === 'completed' && progress.proficiency < 75 && proficiency === undefined) {
      progress.proficiency = 80;
    }
  }
  if (proficiency !== undefined) progress.proficiency = Number(proficiency);
  if (problemsSolved !== undefined) progress.problemsSolved = Number(problemsSolved);
  if (hoursSpent !== undefined) progress.hoursSpent = Number(hoursSpent);
  if (notes !== undefined) progress.notes = notes;
  progress.lastPracticedAt = new Date();

  await progress.save();
  await progress.populate('topic');

  const readiness = await recalculateReadiness(req.user._id);

  res.status(200).json({
    success: true,
    data: progress,
    readiness,
  });
});

const updateProgressById = asyncHandler(async (req, res) => {
  const progress = await UserProgress.findById(req.params.id);
  if (!progress) {
    throw new ApiError(404, 'Progress record not found.');
  }
  if (String(progress.user) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorized to update this progress record.');
  }

  const { status, proficiency, problemsSolved, hoursSpent, notes } = req.body;

  if (status !== undefined) {
    progress.status = status;
    progress.completedAt = status === 'completed' ? progress.completedAt || new Date() : null;
    if (status === 'completed' && progress.proficiency < 75 && proficiency === undefined) {
      progress.proficiency = 80;
    }
  }
  if (proficiency !== undefined) progress.proficiency = Number(proficiency);
  if (problemsSolved !== undefined) progress.problemsSolved = Number(problemsSolved);
  if (hoursSpent !== undefined) progress.hoursSpent = Number(hoursSpent);
  if (notes !== undefined) progress.notes = notes;
  progress.lastPracticedAt = new Date();

  await progress.save();
  await progress.populate('topic');

  const readiness = await recalculateReadiness(req.user._id);

  res.status(200).json({
    success: true,
    data: progress,
    readiness,
  });
});

module.exports = {
  getProgress,
  upsertProgress,
  updateProgressById,
};
