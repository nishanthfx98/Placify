const Roadmap = require('../models/Roadmap');
const Topic = require('../models/Topic');
const UserProgress = require('../models/UserProgress');
const PreparationSession = require('../models/PreparationSession');
const ReadinessHistory = require('../models/ReadinessHistory');
const User = require('../models/User');

const clamp = (val, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(val)));

const toDateKey = (date) => {
  const d = new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
    d.getUTCDate()
  ).padStart(2, '0')}`;
};

const computeStreakAndConsistency = (sessions, dailyTargetHours = 2) => {
  if (!sessions.length) {
    return { currentStreak: 0, longestStreak: 0, consistencyScore: 0, activeDaysLast14: 0 };
  }

  const dayMinutesMap = new Map();
  for (const session of sessions) {
    const key = toDateKey(session.date || session.createdAt);
    dayMinutesMap.set(key, (dayMinutesMap.get(key) || 0) + (session.durationMinutes || 0));
  }

  const today = new Date();
  const todayKey = toDateKey(today);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = toDateKey(yesterday);

  // Current streak counts consecutive days ending today or yesterday
  let currentStreak = 0;
  let cursor = dayMinutesMap.has(todayKey)
    ? new Date(today)
    : dayMinutesMap.has(yesterdayKey)
    ? yesterday
    : null;

  while (cursor) {
    const key = toDateKey(cursor);
    if (dayMinutesMap.has(key)) {
      currentStreak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }

  // Active days in the last 14 days
  let activeDaysLast14 = 0;
  let totalMinutesLast14 = 0;
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const mins = dayMinutesMap.get(toDateKey(d)) || 0;
    if (mins > 0) activeDaysLast14 += 1;
    totalMinutesLast14 += mins;
  }

  const targetMinutes14 = Math.max(60, dailyTargetHours * 60 * 14);
  const dayCoverageScore = (activeDaysLast14 / 10) * 60; // 10+ active days in 2 weeks = max day coverage
  const volumeScore = Math.min(40, (totalMinutesLast14 / targetMinutes14) * 40);
  const consistencyScore = clamp(dayCoverageScore + volumeScore);

  return {
    currentStreak,
    activeDaysLast14,
    consistencyScore,
  };
};

const averageOrFallback = (values, fallback) => {
  if (!values.length) return fallback;
  return values.reduce((a, b) => a + b, 0) / values.length;
};

const buildInsights = ({ categoryScores, topicSnapshots, user, currentStreak, totalProblems }) => {
  const strengths = [];
  const weaknesses = [];
  const recommendations = [];

  const categoryEntries = [
    { key: 'dsa', label: 'Data Structures & Algorithms', score: categoryScores.dsa },
    { key: 'coreCs', label: 'Core CS Subjects (DBMS, OS, CN, OOP)', score: categoryScores.coreCs },
    { key: 'problemSolving', label: 'Problem-Solving Speed & Accuracy', score: categoryScores.problemSolving },
    { key: 'roadmapCompletion', label: 'Roadmap Execution', score: categoryScores.roadmapCompletion },
    { key: 'consistency', label: 'Study Consistency', score: categoryScores.consistency },
  ];

  categoryEntries.forEach((entry) => {
    if (entry.score >= 65) {
      strengths.push(`${entry.label} (${entry.score}/100)`);
    } else if (entry.score < 50) {
      weaknesses.push(`${entry.label} (${entry.score}/100)`);
    }
  });

  // Granular topic comparisons for concrete recommendations
  const dsaTopics = topicSnapshots.filter((t) => t.category === 'Data Structures and Algorithms');
  const dbmsTopics = topicSnapshots.filter((t) => t.category === 'DBMS');
  const osTopics = topicSnapshots.filter((t) => t.category === 'Operating Systems');
  const cnTopics = topicSnapshots.filter((t) => t.category === 'Computer Networks');

  const avgDsaTopic = averageOrFallback(dsaTopics.map((t) => t.proficiency), categoryScores.dsa);
  const avgDbmsTopic = averageOrFallback(dbmsTopics.map((t) => t.proficiency), 40);
  const avgOsTopic = averageOrFallback(osTopics.map((t) => t.proficiency), 40);
  const avgCnTopic = averageOrFallback(cnTopics.map((t) => t.proficiency), 40);

  const weakDsaNames = dsaTopics
    .filter((t) => t.proficiency < 60 && t.status !== 'completed')
    .slice(0, 2)
    .map((t) => t.title);

  if (avgDsaTopic + 5 < avgDbmsTopic || categoryScores.dsa < 60) {
    const focusList = weakDsaNames.length
      ? weakDsaNames.join(' and ')
      : 'graph algorithms and dynamic programming';
    recommendations.push({
      title: 'Prioritize Core DSA Mastery',
      description:
        avgDsaTopic + 5 < avgDbmsTopic
          ? `Your DSA proficiency (${Math.round(avgDsaTopic)}%) is lower than your DBMS proficiency (${Math.round(avgDbmsTopic)}%). Prioritize ${focusList} in your upcoming preparation sessions.`
          : `Your DSA readiness is at ${categoryScores.dsa}/100. Dedicate focused practice blocks to ${focusList} to unlock higher interview conversion.`,
      priority: 'High',
      category: 'Data Structures and Algorithms',
    });
  }

  const weakCoreSubjects = [];
  if (avgDbmsTopic < 55) weakCoreSubjects.push(`DBMS (${Math.round(avgDbmsTopic)}%)`);
  if (avgOsTopic < 55) weakCoreSubjects.push(`OS (${Math.round(avgOsTopic)}%)`);
  if (avgCnTopic < 55) weakCoreSubjects.push(`Computer Networks (${Math.round(avgCnTopic)}%)`);

  if (weakCoreSubjects.length > 0) {
    recommendations.push({
      title: 'Strengthen Core CS Fundamentals',
      description: `Core subjects needing attention: ${weakCoreSubjects.join(', ')}. Review indexing, concurrency, and network lifecycle concepts and update your topic proficiency.`,
      priority: categoryScores.coreCs < 50 ? 'High' : 'Medium',
      category: 'Core CS',
    });
  }

  if (totalProblems < 25 || categoryScores.problemSolving < 55) {
    recommendations.push({
      title: 'Increase Timed Problem Volume',
      description: `You have logged ${totalProblems} problems solved so far. Aim for 2–3 medium difficulty problems per session with edge-case dry runs to push Problem Solving past 70/100.`,
      priority: 'High',
      category: 'Problem Solving',
    });
  }

  if (currentStreak < 3 || categoryScores.consistency < 55) {
    recommendations.push({
      title: 'Build a Daily Study Streak',
      description: `Your current streak is ${currentStreak} day(s). Even a focused 45-minute session each day targeting ${user.dailyAvailableHours || 2} hrs/day keeps momentum steady.`,
      priority: 'Medium',
      category: 'Consistency',
    });
  }

  if (categoryScores.roadmapCompletion < 40) {
    recommendations.push({
      title: 'Complete High-Priority Roadmap Milestones',
      description: `Your roadmap completion is ${categoryScores.roadmapCompletion}%. Mark finished Phase 1 topics complete and log study notes to track mastery.`,
      priority: 'Medium',
      category: 'Roadmap',
    });
  }

  if (strengths.length === 0) {
    strengths.push('Structured preparation plan initialized — log your first sessions to build strengths.');
  }
  if (weaknesses.length === 0 && recommendations.length === 0) {
    recommendations.push({
      title: 'Maintain Peak Interview Readiness',
      description: 'All core categories are above target thresholds. Focus on timed mock interviews and company-specific STAR behavioral stories.',
      priority: 'Low',
      category: 'Company Prep',
    });
  }

  return { strengths, weaknesses, recommendations };
};

const calculateReadinessData = async (userId) => {
  const user = await User.findById(userId).lean();
  if (!user) return null;

  const prefs = user.onboardingPreferences || {};
  const activeRoadmap = await Roadmap.findOne({ user: userId, isActive: true })
    .sort({ createdAt: -1 })
    .lean();

  const [topics, progressDocs, sessions] = await Promise.all([
    activeRoadmap ? Topic.find({ roadmap: activeRoadmap._id }).lean() : Promise.resolve([]),
    activeRoadmap
      ? UserProgress.find({ user: userId, roadmap: activeRoadmap._id }).lean()
      : UserProgress.find({ user: userId }).lean(),
    PreparationSession.find({ user: userId }).sort({ date: -1 }).lean(),
  ]);

  const progressByTopic = new Map(progressDocs.map((p) => [String(p.topic), p]));

  const topicSnapshots = topics.map((topic) => {
    const prog = progressByTopic.get(String(topic._id));
    return {
      topicId: topic._id,
      title: topic.title,
      category: topic.category,
      priority: topic.priority,
      status: prog?.status || 'not_started',
      proficiency: prog?.proficiency ?? 0,
      problemsSolved: prog?.problemsSolved ?? 0,
      hoursSpent: prog?.hoursSpent ?? 0,
    };
  });

  // 1. DSA Proficiency (30% weight)
  const dsaTopics = topicSnapshots.filter((t) => t.category === 'Data Structures and Algorithms');
  const dsaBaseline = prefs.dsaProficiency ?? 35;
  const dsaTopicAvg = dsaTopics.length
    ? averageOrFallback(dsaTopics.map((t) => t.proficiency), dsaBaseline)
    : dsaBaseline;
  const dsaCompletedCount = dsaTopics.filter((t) => t.status === 'completed').length;
  const dsaCompletionBonus = dsaTopics.length ? (dsaCompletedCount / dsaTopics.length) * 20 : 0;
  const dsaScore = clamp(dsaTopicAvg * 0.7 + dsaBaseline * 0.15 + dsaCompletionBonus);

  // 2. Core CS Subjects (25% weight): DBMS, OS, CN, OOP
  const coreCategories = ['DBMS', 'Operating Systems', 'Computer Networks', 'Object-Oriented Programming'];
  const coreTopics = topicSnapshots.filter((t) => coreCategories.includes(t.category));
  const coreBaseline = averageOrFallback(
    [
      prefs.coreSubjects?.dbms ?? 40,
      prefs.coreSubjects?.os ?? 40,
      prefs.coreSubjects?.cn ?? 40,
      prefs.oopProficiency ?? 45,
    ],
    40
  );
  const coreTopicAvg = coreTopics.length
    ? averageOrFallback(coreTopics.map((t) => t.proficiency), coreBaseline)
    : coreBaseline;
  const coreCompletedBonus = coreTopics.length
    ? (coreTopics.filter((t) => t.status === 'completed').length / coreTopics.length) * 18
    : 0;
  const coreCsScore = clamp(coreTopicAvg * 0.72 + coreBaseline * 0.15 + coreCompletedBonus);

  // 3. Problem Solving Performance (20% weight)
  const totalSessionProblems = sessions.reduce((sum, s) => sum + (s.problemsSolved || 0), 0);
  const totalTopicProblems = progressDocs.reduce((sum, p) => sum + (p.problemsSolved || 0), 0);
  const totalProblems = Math.max(totalSessionProblems, totalTopicProblems);

  const weightedDifficultyPoints = sessions.reduce((sum, s) => {
    const mix = s.difficultyMix || {};
    return sum + (mix.easy || 0) * 1 + (mix.medium || 0) * 2 + (mix.hard || 0) * 3;
  }, 0);

  const psTopics = topicSnapshots.filter((t) => t.category === 'Problem Solving');
  const psTopicAvg = psTopics.length ? averageOrFallback(psTopics.map((t) => t.proficiency), 30) : 30;
  const problemVolumeScore = Math.min(55, (totalProblems / 60) * 55);
  const difficultyQualityBonus = Math.min(20, (weightedDifficultyPoints / 100) * 20);
  const problemSolvingScore = clamp(problemVolumeScore + difficultyQualityBonus + psTopicAvg * 0.25);

  // 4. Roadmap Completion (15% weight)
  const totalTopics = topicSnapshots.length;
  const completedTopics = topicSnapshots.filter((t) => t.status === 'completed').length;
  const inProgressTopics = topicSnapshots.filter((t) => t.status === 'in_progress').length;
  const roadmapCompletionScore = totalTopics
    ? clamp(((completedTopics + inProgressTopics * 0.35) / totalTopics) * 100)
    : 0;

  // 5. Consistency (10% weight)
  const dailyTargetHours = user.dailyAvailableHours || prefs.dailyHours || 2;
  const { currentStreak, activeDaysLast14, consistencyScore } = computeStreakAndConsistency(
    sessions,
    dailyTargetHours
  );

  const categoryScores = {
    dsa: dsaScore,
    coreCs: coreCsScore,
    problemSolving: problemSolvingScore,
    roadmapCompletion: roadmapCompletionScore,
    consistency: consistencyScore,
  };

  const overallScore = clamp(
    categoryScores.dsa * 0.3 +
      categoryScores.coreCs * 0.25 +
      categoryScores.problemSolving * 0.2 +
      categoryScores.roadmapCompletion * 0.15 +
      categoryScores.consistency * 0.1
  );

  const { strengths, weaknesses, recommendations } = buildInsights({
    categoryScores,
    topicSnapshots,
    user,
    currentStreak,
    totalProblems,
  });

  return {
    overallScore,
    categoryScores,
    strengths,
    weaknesses,
    recommendations,
    stats: {
      totalTopics,
      completedTopics,
      inProgressTopics,
      remainingTopics: Math.max(0, totalTopics - completedTopics),
      roadmapCompletionPercent: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
      currentStreak,
      activeDaysLast14,
      totalProblemsSolved: totalProblems,
      totalMinutesLogged: sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0),
    },
  };
};

const recalculateReadiness = async (userId) => {
  const computed = await calculateReadinessData(userId);
  if (!computed) return null;

  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setUTCHours(23, 59, 59, 999);

  const existingToday = await ReadinessHistory.findOne({
    user: userId,
    date: { $gte: startOfDay, $lte: endOfDay },
  });

  if (existingToday) {
    existingToday.overallScore = computed.overallScore;
    existingToday.categoryScores = computed.categoryScores;
    existingToday.strengths = computed.strengths;
    existingToday.weaknesses = computed.weaknesses;
    existingToday.recommendations = computed.recommendations;
    existingToday.date = new Date();
    await existingToday.save();
  } else {
    await ReadinessHistory.create({
      user: userId,
      date: new Date(),
      overallScore: computed.overallScore,
      categoryScores: computed.categoryScores,
      strengths: computed.strengths,
      weaknesses: computed.weaknesses,
      recommendations: computed.recommendations,
    });
  }

  return computed;
};

module.exports = {
  calculateReadinessData,
  recalculateReadiness,
  computeStreakAndConsistency,
};
