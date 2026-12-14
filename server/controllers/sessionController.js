const PreparationSession = require('../models/PreparationSession');
const Topic = require('../models/Topic');
const Roadmap = require('../models/Roadmap');
const UserProgress = require('../models/UserProgress');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateReadiness } = require('../services/readinessService');

const createSession = asyncHandler(async (req, res) => {
  const {
    topicId,
    roadmapId,
    category,
    date,
    durationMinutes,
    problemsSolved,
    difficultyMix,
    notes,
    focusRating,
  } = req.body;

  let resolvedTopic = null;
  let resolvedRoadmapId = roadmapId || null;
  let resolvedCategory = category;

  if (topicId) {
    resolvedTopic = await Topic.findById(topicId);
    if (!resolvedTopic) {
      throw new ApiError(404, 'Referenced topic not found.');
    }
    if (String(resolvedTopic.user) !== String(req.user._id)) {
      throw new ApiError(403, 'Not authorized to log sessions for this topic.');
    }
    resolvedRoadmapId = resolvedTopic.roadmap;
    resolvedCategory = resolvedCategory || resolvedTopic.category;
  } else if (!resolvedRoadmapId) {
    const active = await Roadmap.findOne({ user: req.user._id, isActive: true }).lean();
    if (active) resolvedRoadmapId = active._id;
  }

  const session = await PreparationSession.create({
    user: req.user._id,
    roadmap: resolvedRoadmapId,
    topic: resolvedTopic ? resolvedTopic._id : null,
    category: resolvedCategory || 'Data Structures and Algorithms',
    date: date ? new Date(date) : new Date(),
    durationMinutes: Number(durationMinutes),
    problemsSolved: Number(problemsSolved || 0),
    difficultyMix: {
      easy: Number(difficultyMix?.easy || 0),
      medium: Number(difficultyMix?.medium || 0),
      hard: Number(difficultyMix?.hard || 0),
    },
    notes: notes || '',
    focusRating: Number(focusRating || 4),
  });

  // Automatically reflect logged hours & problems in UserProgress if linked to a topic
  if (resolvedTopic) {
    const addedHours = Math.round((Number(durationMinutes) / 60) * 100) / 100;
    const addedProblems = Number(problemsSolved || 0);
    let progress = await UserProgress.findOne({ user: req.user._id, topic: resolvedTopic._id });
    if (!progress) {
      progress = new UserProgress({
        user: req.user._id,
        roadmap: resolvedTopic.roadmap,
        topic: resolvedTopic._id,
        status: 'in_progress',
        proficiency: 25,
      });
    }
    if (progress.status === 'not_started') {
      progress.status = 'in_progress';
    }
    progress.hoursSpent = Math.round((progress.hoursSpent + addedHours) * 100) / 100;
    progress.problemsSolved += addedProblems;
    progress.proficiency = Math.min(100, progress.proficiency + Math.max(3, addedProblems * 3));
    progress.lastPracticedAt = session.date;
    await progress.save();
  }

  const readiness = await recalculateReadiness(req.user._id);
  const populatedSession = await PreparationSession.findById(session._id).populate('topic', 'title category');

  res.status(201).json({
    success: true,
    data: populatedSession,
    readiness,
  });
});

const getSessions = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Number(req.query.limit || 50));
  const sessions = await PreparationSession.find({ user: req.user._id })
    .populate('topic', 'title category')
    .sort({ date: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  res.status(200).json({
    success: true,
    data: sessions,
  });
});

module.exports = {
  createSession,
  getSessions,
};
