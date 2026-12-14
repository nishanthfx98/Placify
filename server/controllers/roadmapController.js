const Roadmap = require('../models/Roadmap');
const Topic = require('../models/Topic');
const UserProgress = require('../models/UserProgress');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { generatePersonalizedRoadmap } = require('../services/roadmapGeneratorService');

const generateRoadmap = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const {
    company,
    role,
    skillLevel,
    durationDays,
    durationLabel,
    dailyHours,
    dsaProficiency,
    coreSubjects,
    oopProficiency,
    primaryLanguages,
    markOnboardingComplete,
  } = req.body;

  // Persist preference updates if passed during onboarding or custom generation
  const currentPrefs = user.onboardingPreferences ? user.onboardingPreferences.toObject() : {};
  user.onboardingPreferences = {
    ...currentPrefs,
    targetCompany: company || currentPrefs.targetCompany || user.targetCompanies?.[0] || 'Amazon',
    targetRole: role || currentPrefs.targetRole || user.targetRole || 'SDE-1',
    preparationDurationDays: Number(durationDays || currentPrefs.preparationDurationDays || 60),
    preparationDurationLabel: durationLabel || currentPrefs.preparationDurationLabel || '2 months',
    programmingLevel: skillLevel || currentPrefs.programmingLevel || user.currentSkillLevel || 'Intermediate',
    dsaProficiency: dsaProficiency !== undefined ? Number(dsaProficiency) : currentPrefs.dsaProficiency ?? 40,
    coreSubjects: {
      dbms: coreSubjects?.dbms !== undefined ? Number(coreSubjects.dbms) : currentPrefs.coreSubjects?.dbms ?? 40,
      os: coreSubjects?.os !== undefined ? Number(coreSubjects.os) : currentPrefs.coreSubjects?.os ?? 40,
      cn: coreSubjects?.cn !== undefined ? Number(coreSubjects.cn) : currentPrefs.coreSubjects?.cn ?? 40,
    },
    oopProficiency: oopProficiency !== undefined ? Number(oopProficiency) : currentPrefs.oopProficiency ?? 50,
    primaryLanguages: Array.isArray(primaryLanguages) && primaryLanguages.length
      ? primaryLanguages
      : currentPrefs.primaryLanguages || ['JavaScript', 'C++'],
    dailyHours: Number(dailyHours || currentPrefs.dailyHours || user.dailyAvailableHours || 2.5),
  };

  if (company) {
    const rest = (user.targetCompanies || []).filter((c) => c !== company);
    user.targetCompanies = [company, ...rest];
  }
  if (role) user.targetRole = role;
  if (skillLevel) user.currentSkillLevel = skillLevel;
  if (dailyHours) user.dailyAvailableHours = Number(dailyHours);
  if (markOnboardingComplete) user.onboardingCompleted = true;

  await user.save();

  const { roadmap, topics } = await generatePersonalizedRoadmap(user, {
    company,
    role,
    skillLevel,
    durationDays,
    dailyHours,
  });

  res.status(201).json({
    success: true,
    data: {
      roadmap,
      topics,
    },
  });
});

const getRoadmaps = asyncHandler(async (req, res) => {
  const roadmaps = await Roadmap.find({ user: req.user._id }).sort({ isActive: -1, createdAt: -1 }).lean();

  const roadmapIds = roadmaps.map((r) => r._id);
  const [topics, progresses] = await Promise.all([
    Topic.find({ roadmap: { $in: roadmapIds }, user: req.user._id }).lean(),
    UserProgress.find({ roadmap: { $in: roadmapIds }, user: req.user._id }).lean(),
  ]);

  const enriched = roadmaps.map((roadmap) => {
    const rTopics = topics.filter((t) => String(t.roadmap) === String(roadmap._id));
    const rProg = progresses.filter((p) => String(p.roadmap) === String(roadmap._id));
    const completedCount = rProg.filter((p) => p.status === 'completed').length;
    const totalCount = rTopics.length;
    const completionPercentage = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      ...roadmap,
      totalTopics: totalCount,
      completedTopics: completedCount,
      completionPercentage,
    };
  });

  res.status(200).json({
    success: true,
    data: enriched,
  });
});

const getRoadmapById = asyncHandler(async (req, res) => {
  const roadmap = await Roadmap.findById(req.params.id).lean();
  if (!roadmap) {
    throw new ApiError(404, 'Roadmap not found.');
  }
  if (String(roadmap.user) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorized to access this roadmap.');
  }

  const [topics, progresses] = await Promise.all([
    Topic.find({ roadmap: roadmap._id, user: req.user._id }).sort({ order: 1 }).lean(),
    UserProgress.find({ roadmap: roadmap._id, user: req.user._id }).lean(),
  ]);

  const progMap = new Map(progresses.map((p) => [String(p.topic), p]));
  const topicsWithProgress = topics.map((topic) => ({
    ...topic,
    progress: progMap.get(String(topic._id)) || {
      status: 'not_started',
      proficiency: 0,
      problemsSolved: 0,
      hoursSpent: 0,
      notes: '',
    },
  }));

  const completedTopics = topicsWithProgress.filter((t) => t.progress.status === 'completed').length;
  const totalTopics = topicsWithProgress.length;

  res.status(200).json({
    success: true,
    data: {
      roadmap: {
        ...roadmap,
        totalTopics,
        completedTopics,
        completionPercentage: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
      },
      topics: topicsWithProgress,
    },
  });
});

const updateRoadmap = asyncHandler(async (req, res) => {
  const roadmap = await Roadmap.findById(req.params.id);
  if (!roadmap) {
    throw new ApiError(404, 'Roadmap not found.');
  }
  if (String(roadmap.user) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorized to update this roadmap.');
  }

  const { title, isActive, dailyHours, durationDays } = req.body;

  if (isActive === true) {
    await Roadmap.updateMany(
      { user: req.user._id, _id: { $ne: roadmap._id } },
      { $set: { isActive: false } }
    );
    roadmap.isActive = true;
  } else if (isActive === false) {
    roadmap.isActive = false;
  }

  if (title) roadmap.title = title;
  if (dailyHours !== undefined) roadmap.dailyHours = Number(dailyHours);
  if (durationDays !== undefined) roadmap.durationDays = Number(durationDays);

  await roadmap.save();

  res.status(200).json({
    success: true,
    data: roadmap,
  });
});

module.exports = {
  generateRoadmap,
  getRoadmaps,
  getRoadmapById,
  updateRoadmap,
};
