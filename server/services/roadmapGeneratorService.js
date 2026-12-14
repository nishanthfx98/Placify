const Roadmap = require('../models/Roadmap');
const Topic = require('../models/Topic');
const UserProgress = require('../models/UserProgress');
const { TOPIC_BLUEPRINTS, getCompanyConfig } = require('./companyRoadmapConfigs');
const { recalculateReadiness } = require('./readinessService');

const PRIORITY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

const computeAdjustedPriority = ({ blueprint, companyConfig, prefs, role }) => {
  let score = PRIORITY_RANK[blueprint.basePriority] || 2;

  const isCompanyBoosted = companyConfig.boostedTopics.some((t) =>
    blueprint.title.toLowerCase().includes(t.toLowerCase().split(' ')[0])
  );
  if (isCompanyBoosted) score += 1;

  // Adapt to user's weak areas from onboarding preferences
  const dsaPref = prefs.dsaProficiency ?? 40;
  const dbmsPref = prefs.coreSubjects?.dbms ?? 40;
  const osPref = prefs.coreSubjects?.os ?? 40;
  const cnPref = prefs.coreSubjects?.cn ?? 40;
  const oopPref = prefs.oopProficiency ?? 50;

  if (blueprint.category === 'Data Structures and Algorithms' && dsaPref < 45) score += 1;
  if (blueprint.category === 'DBMS' && dbmsPref < 45) score += 1;
  if (blueprint.category === 'Operating Systems' && osPref < 45) score += 1;
  if (blueprint.category === 'Computer Networks' && cnPref < 40) score += 0.5;
  if (blueprint.category === 'Object-Oriented Programming' && oopPref < 45) score += 1;

  // Intern roles emphasize DSA + Core CS slightly more than HLD System Design
  const isIntern = /intern/i.test(role || '');
  if (isIntern && blueprint.category === 'System Design fundamentals') {
    score -= 1;
  }

  if (score >= 4.2) return 'Critical';
  if (score >= 3.0) return 'High';
  if (score >= 2.0) return 'Medium';
  return 'Low';
};

const computeInitialTopicProficiency = (category, prefs) => {
  const dsa = prefs.dsaProficiency ?? 35;
  const dbms = prefs.coreSubjects?.dbms ?? 40;
  const os = prefs.coreSubjects?.os ?? 40;
  const cn = prefs.coreSubjects?.cn ?? 40;
  const oop = prefs.oopProficiency ?? 45;

  switch (category) {
    case 'Data Structures and Algorithms':
      return Math.round(dsa * 0.65);
    case 'Problem Solving':
      return Math.round(dsa * 0.55);
    case 'Object-Oriented Programming':
      return Math.round(oop * 0.65);
    case 'DBMS':
      return Math.round(dbms * 0.65);
    case 'Operating Systems':
      return Math.round(os * 0.65);
    case 'Computer Networks':
      return Math.round(cn * 0.65);
    case 'System Design fundamentals':
      return prefs.programmingLevel === 'Advanced' ? 35 : 15;
    default:
      return 20;
  }
};

const buildPhasesSummary = (durationDays) => {
  const totalWeeks = Math.max(2, Math.round(durationDays / 7));
  const p1 = Math.max(1, Math.round(totalWeeks * 0.28));
  const p2 = Math.max(1, Math.round(totalWeeks * 0.30));
  const p3 = Math.max(1, Math.round(totalWeeks * 0.27));
  const p4 = Math.max(1, totalWeeks - p1 - p2 - p3);

  return [
    {
      phaseNumber: 1,
      title: 'Phase 1: Core Foundations & Linear Patterns',
      description: 'Master arrays, strings, hashing, linked lists, binary search, and SOLID OOP foundations.',
      durationWeeks: p1,
      focusCategories: ['Data Structures and Algorithms', 'Problem Solving', 'Object-Oriented Programming'],
    },
    {
      phaseNumber: 2,
      title: 'Phase 2: Trees, Backtracking & Core CS',
      description: 'Build fluency in recursion, binary trees, heaps, DBMS indexing, and OS concurrency.',
      durationWeeks: p2,
      focusCategories: ['Data Structures and Algorithms', 'DBMS', 'Operating Systems'],
    },
    {
      phaseNumber: 3,
      title: 'Phase 3: Graphs, DP & System Architecture',
      description: 'Conquer graph traversals, dynamic programming, networking protocols, and system design fundamentals.',
      durationWeeks: p3,
      focusCategories: ['Data Structures and Algorithms', 'Computer Networks', 'System Design fundamentals'],
    },
    {
      phaseNumber: 4,
      title: 'Phase 4: Company Sprint & Behavioral Polish',
      description: 'Execute timed problem drills, company-specific question sprints, and STAR behavioral stories.',
      durationWeeks: p4,
      focusCategories: ['Problem Solving', 'Company-specific interview preparation', 'HR and behavioral interviews'],
    },
  ];
};

const generatePersonalizedRoadmap = async (user, options = {}) => {
  const prefs = user.onboardingPreferences || {};
  const companyInput = options.company || prefs.targetCompany || user.targetCompanies?.[0] || 'Amazon';
  const role = options.role || prefs.targetRole || user.targetRole || 'SDE-1';
  const skillLevel = options.skillLevel || prefs.programmingLevel || user.currentSkillLevel || 'Intermediate';
  const durationDays = Number(options.durationDays || prefs.preparationDurationDays || 60);
  const dailyHours = Number(options.dailyHours || prefs.dailyHours || user.dailyAvailableHours || 2.5);

  const companyConfig = getCompanyConfig(companyInput);
  const totalAvailableHours = Math.max(20, Math.round(durationDays * dailyHours));

  // Scale hours deterministically based on available preparation budget
  const baseTotalHours = TOPIC_BLUEPRINTS.reduce((acc, item) => acc + item.baseHours, 0);
  const budgetRatio = Math.min(1.6, Math.max(0.45, totalAvailableHours / baseTotalHours));

  // Skill level multiplier: Beginners spend a bit more time on foundational DSA, Advanced moves faster
  const skillMultiplier = skillLevel === 'Beginner' ? 1.15 : skillLevel === 'Advanced' ? 0.85 : 1.0;

  const phases = buildPhasesSummary(durationDays);
  const phaseTitleMap = Object.fromEntries(phases.map((p) => [p.phaseNumber, p.title]));

  // Deactivate previous active roadmaps for this user
  await Roadmap.updateMany({ user: user._id, isActive: true }, { $set: { isActive: false } });

  const topicsPayload = TOPIC_BLUEPRINTS.map((blueprint, index) => {
    const priority = computeAdjustedPriority({ blueprint, companyConfig, prefs, role });
    const priorityBoost = priority === 'Critical' ? 1.15 : priority === 'High' ? 1.0 : 0.85;
    const estimatedHours = Math.max(
      2,
      Math.round(blueprint.baseHours * budgetRatio * skillMultiplier * priorityBoost * 2) / 2
    );

    const isCompanySpecificTopic = blueprint.category === 'Company-specific interview preparation';
    const topicTitle = isCompanySpecificTopic
      ? `${companyConfig.displayName} Interview Sprint & Pattern Prep`
      : blueprint.title;

    const problems = isCompanySpecificTopic
      ? companyConfig.companyProblems
      : blueprint.recommendedProblems;

    return {
      phaseNumber: blueprint.phaseNumber,
      phaseTitle: phaseTitleMap[blueprint.phaseNumber],
      title: topicTitle,
      category: blueprint.category,
      subtopics: blueprint.subtopics,
      priority,
      difficulty: blueprint.difficulty,
      estimatedHours,
      recommendedProblems: problems,
      resources: blueprint.resources,
      order: index + 1,
    };
  });

  const totalEstimatedHours = topicsPayload.reduce((sum, t) => sum + t.estimatedHours, 0);

  const roadmap = await Roadmap.create({
    user: user._id,
    title: `${companyConfig.displayName} ${role} – ${durationDays}-Day Preparation Roadmap`,
    company: companyConfig.displayName,
    role,
    skillLevel,
    durationDays,
    dailyHours,
    totalEstimatedHours: Math.round(totalEstimatedHours * 10) / 10,
    isActive: true,
    phases,
    metadata: {
      dsaWeight: companyConfig.weights.dsa,
      coreCsWeight: companyConfig.weights.coreCs,
      systemDesignWeight: companyConfig.weights.systemDesign,
      companyFocusNotes: companyConfig.focusNotes,
    },
  });

  const createdTopics = await Topic.insertMany(
    topicsPayload.map((t) => ({
      ...t,
      user: user._id,
      roadmap: roadmap._id,
    }))
  );

  // Initialize UserProgress rows for every topic in the roadmap
  await UserProgress.insertMany(
    createdTopics.map((topic) => ({
      user: user._id,
      roadmap: roadmap._id,
      topic: topic._id,
      status: 'not_started',
      proficiency: computeInitialTopicProficiency(topic.category, prefs),
      problemsSolved: 0,
      hoursSpent: 0,
      notes: '',
    }))
  );

  await recalculateReadiness(user._id);

  return { roadmap, topics: createdTopics };
};

module.exports = {
  generatePersonalizedRoadmap,
};
