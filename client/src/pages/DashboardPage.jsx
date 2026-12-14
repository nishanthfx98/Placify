import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Target,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  Building2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { analyticsService } from '../services/analyticsService';
import { progressService } from '../services/progressService';
import StatCard from '../components/StatCard';
import ReadinessRing from '../components/ReadinessRing';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import SessionModal from '../components/SessionModal';
import { useToast } from '../hooks/useToast';
import { PRIORITY_STYLES } from '../utils/constants';
import { extractErrorMessage, formatDateShort, formatMinutes } from '../utils/formatters';

export default function DashboardPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [topicsForModal, setTopicsForModal] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessionModalOpen, setSessionModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setError('');
      const [dashRes, progRes] = await Promise.all([
        analyticsService.getDashboard(),
        progressService.getAll(),
      ]);
      setData(dashRes.data);
      setTopicsForModal(progRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleQuickComplete = async (topicId) => {
    try {
      await progressService.upsert({ topicId, status: 'completed' });
      toast.success('Topic marked as completed!');
      loadDashboard();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingState message="Loading your placement command center..." />;

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Unable to load dashboard"
        description={error}
        action={
          <button type="button" onClick={loadDashboard} className="btn-primary">
            Retry
          </button>
        }
      />
    );
  }

  const stats = data?.stats || {};
  const scores = data?.categoryScores || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-blue-400">
            <Building2 className="h-3.5 w-3.5" />
            <span>
              {data?.targetCompany} • {data?.targetRole}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white tracking-tight">Preparation Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/roadmap" className="btn-secondary">
            View Roadmap
          </Link>
          <button type="button" onClick={() => setSessionModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Log Session
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Readiness Score"
          value={`${data?.readinessScore ?? 0}/100`}
          subtitle="Weighted across 5 pillars"
          icon={Target}
          accent="blue"
        />
        <StatCard
          title="Roadmap Completion"
          value={`${stats.roadmapCompletionPercent ?? 0}%`}
          subtitle={`${stats.completedTopics ?? 0} of ${stats.totalTopics ?? 0} topics done`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Preparation Streak"
          value={`${stats.currentStreak ?? 0} day${stats.currentStreak === 1 ? '' : 's'}`}
          subtitle={`${stats.activeDaysLast14 ?? 0} active days in last 14d`}
          icon={Flame}
          accent="amber"
        />
        <StatCard
          title="Daily Target"
          value={`${data?.dailyTarget?.loggedHoursToday ?? 0} / ${data?.dailyTarget?.targetHours ?? 2}h`}
          subtitle={`${stats.totalProblemsSolved ?? 0} problems solved total`}
          icon={Clock}
          accent="indigo"
        />
      </div>

      {/* Readiness Breakdown + Weekly Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="glass-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Readiness Breakdown</h2>
            <Link to="/analytics" className="text-xs text-blue-400 hover:text-blue-300">
              Deep Dive →
            </Link>
          </div>

          <div className="flex justify-center my-2">
            <ReadinessRing score={data?.readinessScore ?? 0} label="Overall" />
          </div>

          <div className="mt-5 space-y-3">
            {[
              { label: 'DSA Proficiency (30%)', val: scores.dsa ?? 0 },
              { label: 'Core CS Subjects (25%)', val: scores.coreCs ?? 0 },
              { label: 'Problem Solving (20%)', val: scores.problemSolving ?? 0 },
              { label: 'Roadmap Completion (15%)', val: scores.roadmapCompletion ?? 0 },
              { label: 'Consistency (10%)', val: scores.consistency ?? 0 },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="font-mono text-slate-200">{item.val}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                    style={{ width: `${item.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-white">Weekly Study Activity</h2>
              <p className="text-xs text-slate-400">Logged preparation hours across the last 7 days</p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {stats.remainingTopics ?? 0} topics remaining
            </span>
          </div>

          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.weeklyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="day" stroke="#64748B" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} unit="h" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="hours" name="Study Hours" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming Tasks & Recent Sessions + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Upcoming Priority Topics</h2>
            <Link to="/tracker" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
              Open Tracker <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data?.upcomingTasks?.length ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              {data?.activeRoadmap
                ? 'All topics in your active roadmap are completed!'
                : 'Generate a roadmap to see your priority tasks.'}
            </p>
          ) : (
            <div className="space-y-3">
              {data.upcomingTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-navy-950/60 p-3.5 hover:border-slate-700 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate">{task.category}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-100 truncate">{task.title}</p>
                    <p className="text-[11px] text-slate-500">Est. {task.estimatedHours}h</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickComplete(task._id)}
                    className="btn-secondary px-3 py-1.5 text-xs shrink-0"
                  >
                    Mark Done
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400" /> Next Best Recommendations
              </h2>
            </div>
            <div className="space-y-2.5">
              {(data?.recommendations || []).slice(0, 2).map((rec, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3.5"
                >
                  <p className="text-xs font-semibold text-indigo-300">{rec.title}</p>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">{rec.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-4">
            <h3 className="text-sm font-semibold text-white mb-3">Recent Practice Sessions</h3>
            {!data?.recentSessions?.length ? (
              <p className="text-xs text-slate-400">
                No sessions logged yet. Click &ldquo;Log Session&rdquo; to record your first study block.
              </p>
            ) : (
              <div className="space-y-2">
                {data.recentSessions.map((session) => (
                  <div
                    key={session._id}
                    className="flex items-center justify-between text-xs rounded-lg bg-navy-950/60 border border-slate-800/70 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-200 truncate">
                        {session.topic?.title || session.category}
                      </p>
                      <p className="text-[11px] text-slate-500">{formatDateShort(session.date)}</p>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <span className="text-blue-300">{formatMinutes(session.durationMinutes)}</span>
                      <span className="text-slate-500 ml-2">{session.problemsSolved} probs</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <SessionModal
        isOpen={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        topics={topicsForModal}
        onSaved={loadDashboard}
      />
    </div>
  );
}
