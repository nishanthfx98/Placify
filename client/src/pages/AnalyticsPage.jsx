import { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, Sparkles, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ReadinessRing from '../components/ReadinessRing';
import { extractErrorMessage } from '../utils/formatters';

const TOOLTIP_STYLE = {
  backgroundColor: '#0F172A',
  borderColor: '#334155',
  borderRadius: '0.75rem',
  fontSize: '12px',
};

export default function AnalyticsPage() {
  const [perf, setPerf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    try {
      setError('');
      const res = await analyticsService.getPerformance();
      setPerf(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) return <LoadingState message="Computing readiness trends & performance analytics..." />;

  if (error) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Unable to load analytics"
        description={error}
        action={
          <button type="button" onClick={loadAnalytics} className="btn-primary">
            Retry
          </button>
        }
      />
    );
  }

  const readiness = perf?.readiness || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Performance Analytics</h1>
        <p className="mt-1 text-sm text-slate-400">
          Diagnostic telemetry computed directly from your roadmap progress, topic proficiencies, and study sessions.
        </p>
      </div>

      {/* Readiness Summary & Strengths/Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
          <ReadinessRing score={readiness.overallScore ?? 0} size={140} label="Readiness" />
          <p className="mt-4 text-sm font-semibold text-white">Overall Placement Readiness</p>
          <p className="mt-1 text-xs text-slate-400">
            Updated live whenever you complete topics or log practice sessions
          </p>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-sm font-semibold text-emerald-300 flex items-center gap-2 mb-3">
            <CheckCircle2 className="h-4 w-4" /> Identified Strengths
          </h2>
          <ul className="space-y-2 text-xs text-slate-300">
            {(readiness.strengths || []).map((s, idx) => (
              <li
                key={idx}
                className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 px-3 py-2"
              >
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-sm font-semibold text-amber-300 flex items-center gap-2 mb-3">
            <AlertCircle className="h-4 w-4" /> Priority Weaknesses
          </h2>
          {!readiness.weaknesses?.length ? (
            <p className="text-xs text-slate-400">
              No major category deficits detected right now. Keep maintaining your daily cadence!
            </p>
          ) : (
            <ul className="space-y-2 text-xs text-slate-300">
              {readiness.weaknesses.map((w, idx) => (
                <li
                  key={idx}
                  className="rounded-lg bg-amber-500/5 border border-amber-500/20 px-3 py-2"
                >
                  {w}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Personalized Diagnostic Recommendations */}
      <div className="glass-card p-6">
        <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-indigo-400" /> Diagnostic Recommendations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {(perf?.recommendations || []).map((rec, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-blue-300">{rec.title}</span>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300">
                    {rec.priority}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{rec.description}</p>
              </div>
              <span className="mt-2.5 text-[11px] text-slate-500">Focus Area: {rec.category}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Preparation Hours */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-1">Weekly Preparation Hours</h2>
          <p className="text-xs text-slate-400 mb-4">Study time aggregated over the past 6 weeks</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perf?.weeklyHours || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="week" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} unit="h" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="hours" name="Study Hours" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Problems Solved Over Time */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-1">Problems Solved Over Time</h2>
          <p className="text-xs text-slate-400 mb-4">14-day cumulative problem-solving trajectory</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={perf?.dailyTimeline || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="cumulativeProblems"
                  name="Cumulative Problems"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category-wise Proficiency */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-1">Category-Wise Proficiency</h2>
          <p className="text-xs text-slate-400 mb-4">Average mastery score across preparation pillars</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perf?.categoryProficiency || []} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="#64748B" fontSize={11} unit="%" />
                <YAxis type="category" dataKey="category" stroke="#94A3B8" fontSize={11} width={105} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="proficiency" name="Proficiency %" fill="#10B981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Roadmap Completion Trends by Phase */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-1">Roadmap Completion by Phase</h2>
          <p className="text-xs text-slate-400 mb-4">Completed vs in-progress vs remaining topics</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perf?.phaseCompletionTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="phase" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" stackId="a" name="Completed" fill="#10B981" />
                <Bar dataKey="inProgress" stackId="a" name="In Progress" fill="#3B82F6" />
                <Bar dataKey="remaining" stackId="a" name="Remaining" fill="#334155" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Readiness Score Progression */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-400" /> Readiness Score Progression
              </h2>
              <p className="text-xs text-slate-400">
                Historical snapshots of overall score, DSA, Core CS, and Problem Solving
              </p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={perf?.readinessProgression || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="overallScore" name="Overall Score" stroke="#3B82F6" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="dsa" name="DSA" stroke="#8B5CF6" strokeWidth={2} />
                <Line type="monotone" dataKey="coreCs" name="Core CS" stroke="#10B981" strokeWidth={2} />
                <Line type="monotone" dataKey="problemSolving" name="Problem Solving" stroke="#F59E0B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 14-Day Preparation Consistency Strip */}
      <div className="glass-card p-6">
        <h2 className="text-base font-semibold text-white mb-1">14-Day Preparation Consistency</h2>
        <p className="text-xs text-slate-400 mb-4">Daily study activity across the last two weeks</p>
        <div className="grid grid-cols-7 gap-2">
          {(perf?.dailyTimeline || []).map((day) => (
            <div
              key={day.fullDate}
              className={`rounded-lg border p-2.5 text-center ${
                day.hours >= 2
                  ? 'border-emerald-500/40 bg-emerald-500/20'
                  : day.hours > 0
                  ? 'border-blue-500/40 bg-blue-500/15'
                  : 'border-slate-800 bg-navy-950/60'
              }`}
            >
              <p className="text-[10px] text-slate-400">{day.date}</p>
              <p className="mt-1 text-xs font-mono font-semibold text-slate-100">{day.hours}h</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
