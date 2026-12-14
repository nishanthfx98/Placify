import { Link } from 'react-router-dom';
import {
  Sparkles,
  Target,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Compass,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  {
    icon: Compass,
    title: 'Company-Specific Roadmaps',
    description:
      'Deterministic role & company preparation plans tailored for Amazon, Google, Microsoft, Adobe, Meta, Oracle, PayPal, and Atlassian.',
  },
  {
    icon: Target,
    title: 'Weighted Readiness Scoring',
    description:
      'Live 0–100 placement readiness score across DSA (30%), Core CS (25%), Problem Solving (20%), Roadmap Completion (15%), and Consistency (10%).',
  },
  {
    icon: Flame,
    title: 'Daily Tracker & Streak Engine',
    description:
      'Log study sessions, problem difficulty breakdowns, topic proficiency sliders, and markdown-ready revision notes in one workspace.',
  },
  {
    icon: BarChart3,
    title: 'Diagnostic Weakness Analytics',
    description:
      'Visualize weekly study velocity, topic mastery gaps, and rule-based action plans derived directly from your logged performance.',
  },
];

const COMPANIES_LIST = ['Amazon', 'Google', 'Microsoft', 'Adobe', 'Meta', 'Oracle', 'PayPal', 'Atlassian'];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[820px] rounded-full bg-gradient-to-b from-blue-600/20 to-indigo-600/5 blur-3xl" />

      <header className="relative z-10 border-b border-slate-800/80 bg-navy-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-glow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">Placify</span>
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary">
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2 transition"
                >
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary">
                  Start Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-300 mb-6">
            <ShieldCheck className="h-3.5 w-3.5" />
            Smart Placement Preparation & Readiness Engine
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1]">
            Turn Placement Prep Into a{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Measurable Engineering Roadmap
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Placify generates company-specific preparation plans adapted to your target role, timeline,
            and technical baseline — then tracks every solved problem, CS subject, and readiness milestone.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary px-6 py-3 text-base">
              {isAuthenticated ? 'Open Workspace' : 'Build Your Roadmap'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!isAuthenticated && (
              <Link to="/login" className="btn-secondary px-6 py-3 text-base">
                Sign In to Continue
              </Link>
            )}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
            {COMPANIES_LIST.map((company) => (
              <span
                key={company}
                className="rounded-lg border border-slate-800 bg-navy-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-300"
              >
                {company}
              </span>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="glass-card p-6 hover:border-slate-700 transition">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-400 mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20">
          <div className="glass-card p-8 border-blue-500/20 bg-gradient-to-br from-navy-900 to-navy-850 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-white">Ready to benchmark your interview readiness?</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  9 core preparation categories from DSA & System Design to Behavioral STAR stories
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Real-time diagnostics pinpointing strengths, weak subjects, and next actions
                </li>
              </ul>
            </div>
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary shrink-0 px-5 py-3">
              Get Started Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
