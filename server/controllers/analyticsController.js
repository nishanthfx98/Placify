const Roadmap = require('../models/Roadmap');
const Topic = require('../models/Topic');
const UserProgress = require('../models/UserProgress');
const PreparationSession = require('../models/PreparationSession');
const ReadinessHistory = require('../models/ReadinessHistory');
const asyncHandler = require('../utils/asyncHandler');
const { calculateReadinessData } = require('../services/readinessService');

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const toDateKey = (date) => {
  const d = new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
    d.getUTCDate()
  ).padStart(2, '0')}`;
};

const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [readiness, activeRoadmap, sessions] = await Promise.all([
    calculateReadinessData(userId),
    Roadmap.findOne({ user: userId, isActive: true }).sort({ createdAt: -1 }).lean(),
    PreparationSession.find({ user: userId })
      .populate('topic', 'title category')
      .sort({ date: -1 })
      .lean(),
  ]);

  let upcomingTasks = [];
  if (activeRoadmap) {
    const [topics, progresses] = await Promise.all([
      Topic.find({ roadmap: activeRoadmap._id, user: userId }).sort({ order: 1 }).lean(),
      UserProgress.find({ roadmap: activeRoadmap._id, user: userId }).lean(),
    ]);
    const progMap = new Map(progresses.map((p) => [String(p.topic), p]));
    const priorityRank = { Critical: 0, High: 1, Medium: 2, Low: 3 };

    upcomingTasks = topics
      .map((t) => ({
        ...t,
        progress: progMap.get(String(t._id)) || { status: 'not_started', proficiency: 0 },
      }))
      .filter((t) => t.progress.status !== 'completed')
      .sort((a, b) => {
        if (a.progress.status === 'in_progress' && b.progress.status !== 'in_progress') return -1;
        if (b.progress.status === 'in_progress' && a.progress.status !== 'in_progress') return 1;
        const pa = priorityRank[a.priority] ?? 2;
        const pb = priorityRank[b.priority] ?? 2;
        if (pa !== pb) return pa - pb;
        return a.order - b.order;
      })
      .slice(0, 5);
  }

  // Build 7-day weekly activity series from PreparationSession records
  const today = new Date();
  const weeklyActivity = [];
  let todayMinutes = 0;

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const key = toDateKey(d);

    const daySessions = sessions.filter((s) => toDateKey(s.date || s.createdAt) === key);
    const minutes = daySessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    const problems = daySessions.reduce((sum, s) => sum + (s.problemsSolved || 0), 0);

    if (i === 0) todayMinutes = minutes;

    weeklyActivity.push({
      date: key,
      day: DAY_LABELS[d.getUTCDay()],
      hours: Math.round((minutes / 60) * 10) / 10,
      problems,
    });
  }

  const dailyTargetHours = req.user.dailyAvailableHours || activeRoadmap?.dailyHours || 2;

  res.status(200).json({
    success: true,
    data: {
      readinessScore: readiness.overallScore,
      categoryScores: readiness.categoryScores,
      stats: readiness.stats,
      dailyTarget: {
        targetHours: dailyTargetHours,
        loggedHoursToday: Math.round((todayMinutes / 60) * 10) / 10,
      },
      targetCompany: activeRoadmap?.company || req.user.targetCompanies?.[0] || 'Amazon',
      targetRole: activeRoadmap?.role || req.user.targetRole || 'SDE-1',
      activeRoadmap: activeRoadmap
        ? {
            _id: activeRoadmap._id,
            title: activeRoadmap.title,
            company: activeRoadmap.company,
            role: activeRoadmap.role,
            durationDays: activeRoadmap.durationDays,
          }
        : null,
      weeklyActivity,
      upcomingTasks,
      recentSessions: sessions.slice(0, 5),
      strengths: readiness.strengths,
      weaknesses: readiness.weaknesses,
      recommendations: readiness.recommendations,
    },
  });
});

const getPerformance = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [readiness, activeRoadmap, sessions, history] = await Promise.all([
    calculateReadinessData(userId),
    Roadmap.findOne({ user: userId, isActive: true }).sort({ createdAt: -1 }).lean(),
    PreparationSession.find({ user: userId }).sort({ date: 1 }).lean(),
    ReadinessHistory.find({ user: userId }).sort({ date: 1 }).limit(30).lean(),
  ]);

  let topicProficiency = [];
  let categoryProficiency = [];
  let phaseCompletionTrends = [];

  if (activeRoadmap) {
    const [topics, progresses] = await Promise.all([
      Topic.find({ roadmap: activeRoadmap._id, user: userId }).sort({ order: 1 }).lean(),
      UserProgress.find({ roadmap: activeRoadmap._id, user: userId }).lean(),
    ]);
    const progMap = new Map(progresses.map((p) => [String(p.topic), p]));

    topicProficiency = topics.map((t) => {
      const p = progMap.get(String(t._id));
      return {
        name: t.title.length > 26 ? `${t.title.slice(0, 24)}…` : t.title,
        fullTitle: t.title,
        category: t.category,
        proficiency: p?.proficiency ?? 0,
        status: p?.status || 'not_started',
        hoursSpent: p?.hoursSpent ?? 0,
      };
    });

    const catBuckets = new Map();
    topics.forEach((t) => {
      const p = progMap.get(String(t._id));
      const shortCat = t.category
        .replace('Data Structures and Algorithms', 'DSA')
        .replace('Object-Oriented Programming', 'OOP')
        .replace('System Design fundamentals', 'System Design')
        .replace('Company-specific interview preparation', 'Company Prep')
        .replace('HR and behavioral interviews', 'Behavioral');

      if (!catBuckets.has(shortCat)) {
        catBuckets.set(shortCat, { totalProf: 0, count: 0, completed: 0 });
      }
      const b = catBuckets.get(shortCat);
      b.totalProf += p?.proficiency ?? 0;
      b.count += 1;
      if (p?.status === 'completed') b.completed += 1;
    });

    categoryProficiency = Array.from(catBuckets.entries()).map(([category, b]) => ({
      category,
      proficiency: Math.round(b.totalProf / b.count),
      completionRate: Math.round((b.completed / b.count) * 100),
    }));

    phaseCompletionTrends = (activeRoadmap.phases || []).map((phase) => {
      const phaseTopics = topics.filter((t) => t.phaseNumber === phase.phaseNumber);
      const completed = phaseTopics.filter((t) => progMap.get(String(t._id))?.status === 'completed').length;
      const inProgress = phaseTopics.filter((t) => progMap.get(String(t._id))?.status === 'in_progress').length;
      return {
        phase: `Phase ${phase.phaseNumber}`,
        title: phase.title,
        completed,
        inProgress,
        remaining: Math.max(0, phaseTopics.length - completed - inProgress),
        completionPercent: phaseTopics.length ? Math.round((completed / phaseTopics.length) * 100) : 0,
      };
    });
  }

  // Last 14 days daily hours & problems solved over time
  const today = new Date();
  const dailyTimeline = [];
  let cumulativeProblems = 0;

  // Count problems before the 14-day window for accurate cumulative trend
  const windowStart = new Date(today);
  windowStart.setUTCDate(windowStart.getUTCDate() - 13);
  windowStart.setUTCHours(0, 0, 0, 0);

  sessions.forEach((s) => {
    if (new Date(s.date || s.createdAt) < windowStart) {
      cumulativeProblems += s.problemsSolved || 0;
    }
  });

  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const key = toDateKey(d);
    const daySessions = sessions.filter((s) => toDateKey(s.date || s.createdAt) === key);
    const mins = daySessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    const probs = daySessions.reduce((sum, s) => sum + (s.problemsSolved || 0), 0);
    cumulativeProblems += probs;

    dailyTimeline.push({
      date: key.slice(5),
      fullDate: key,
      hours: Math.round((mins / 60) * 10) / 10,
      problems: probs,
      cumulativeProblems,
      active: mins > 0,
    });
  }

  // Weekly hours aggregated over last 6 weeks
  const weeklyHours = [];
  for (let w = 5; w >= 0; w -= 1) {
    const weekEnd = new Date(today);
    weekEnd.setUTCDate(weekEnd.getUTCDate() - w * 7);
    weekEnd.setUTCHours(23, 59, 59, 999);
    const weekStart = new Date(weekEnd);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);
    weekStart.setUTCHours(0, 0, 0, 0);

    const weekSessions = sessions.filter((s) => {
      const sd = new Date(s.date || s.createdAt);
      return sd >= weekStart && sd <= weekEnd;
    });
    const mins = weekSessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    const probs = weekSessions.reduce((sum, s) => sum + (s.problemsSolved || 0), 0);

    weeklyHours.push({
      week: w === 0 ? 'This Week' : `${w}w ago`,
      hours: Math.round((mins / 60) * 10) / 10,
      problems: probs,
    });
  }

  const readinessProgression = history.map((h) => ({
    date: toDateKey(h.date).slice(5),
    overallScore: h.overallScore,
    dsa: h.categoryScores?.dsa ?? 0,
    coreCs: h.categoryScores?.coreCs ?? 0,
    problemSolving: h.categoryScores?.problemSolving ?? 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      readiness,
      weeklyHours,
      dailyTimeline,
      topicProficiency,
      categoryProficiency,
      phaseCompletionTrends,
      readinessProgression,
      recommendations: readiness.recommendations,
    },
  });
});

const getAnalyticsReadiness = asyncHandler(async (req, res) => {
  const [readiness, history] = await Promise.all([
    calculateReadinessData(req.user._id),
    ReadinessHistory.find({ user: req.user._id }).sort({ date: 1 }).limit(30).lean(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      current: readiness,
      history,
    },
  });
});

module.exports = {
  getDashboard,
  getPerformance,
  getAnalyticsReadiness,
};
