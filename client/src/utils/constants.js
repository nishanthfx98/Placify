export const COMPANIES = [
  'Amazon',
  'Google',
  'Microsoft',
  'Adobe',
  'Meta',
  'Oracle',
  'PayPal',
  'Atlassian',
  'Custom',
];

export const ROLES = [
  'SDE Intern',
  'SDE-1',
  'SDE-2',
  'Backend Engineer',
  'Full Stack Engineer',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const DURATION_PRESETS = [
  { label: '1 month', days: 30 },
  { label: '2 months', days: 60 },
  { label: '3 months', days: 90 },
  { label: 'Custom', days: null },
];

export const PROGRAMMING_LANGUAGES = [
  'C++',
  'Java',
  'Python',
  'JavaScript',
  'TypeScript',
  'Go',
];

export const TOPIC_CATEGORIES = [
  'Data Structures and Algorithms',
  'Problem Solving',
  'Object-Oriented Programming',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'System Design fundamentals',
  'Company-specific interview preparation',
  'HR and behavioral interviews',
];

export const PRIORITY_STYLES = {
  Critical: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  High: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Medium: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Low: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export const STATUS_STYLES = {
  completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  in_progress: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  not_started: 'bg-slate-700/40 text-slate-400 border-slate-700',
};

export const STATUS_LABELS = {
  completed: 'Completed',
  in_progress: 'In Progress',
  not_started: 'Not Started',
};
