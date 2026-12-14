import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Map, Plus, ArrowRight, CheckCircle2, Clock, Building2, Sparkles } from 'lucide-react';
import { roadmapService } from '../services/roadmapService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import GenerateRoadmapModal from '../components/GenerateRoadmapModal';
import { extractErrorMessage, formatDateShort } from '../utils/formatters';

export default function MyRoadmapPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadRoadmaps = useCallback(async () => {
    try {
      const res = await roadmapService.getAll();
      setRoadmaps(res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadRoadmaps();
  }, [loadRoadmaps]);

  const handleSetActive = async (id) => {
    try {
      await roadmapService.update(id, { isActive: true });
      toast.success('Active roadmap switched!');
      loadRoadmaps();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingState message="Loading your preparation roadmaps..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Roadmaps</h1>
          <p className="mt-1 text-sm text-slate-400">
            Company-specific preparation plans tailored to your timeline and skill baseline.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Generate Roadmap
        </button>
      </div>

      {!roadmaps.length ? (
        <EmptyState
          icon={Map}
          title="No preparation roadmaps yet"
          description="Generate a structured, company-specific roadmap to organize your DSA, Core CS, System Design, and behavioral preparation."
          action={
            <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
              <Sparkles className="h-4 w-4" /> Create First Roadmap
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {roadmaps.map((rm) => (
            <div
              key={rm._id}
              className={`glass-card p-6 flex flex-col justify-between transition ${
                rm.isActive ? 'border-blue-500/40 shadow-glow' : 'hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-400">
                    <Building2 className="h-4 w-4" />
                    <span>
                      {rm.company} • {rm.role}
                    </span>
                  </div>
                  {rm.isActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Active
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSetActive(rm._id)}
                      className="text-xs text-slate-400 hover:text-blue-300 transition"
                    >
                      Set Active
                    </button>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-white">{rm.title}</h2>
                <p className="mt-1.5 text-xs text-slate-400 line-clamp-2">
                  {rm.metadata?.companyFocusNotes}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-navy-950/70 border border-slate-800 p-2.5">
                    <span className="text-slate-500 block">Duration</span>
                    <span className="font-semibold text-slate-200">{rm.durationDays} days</span>
                  </div>
                  <div className="rounded-lg bg-navy-950/70 border border-slate-800 p-2.5">
                    <span className="text-slate-500 block">Daily Pace</span>
                    <span className="font-semibold text-slate-200">{rm.dailyHours} hrs/day</span>
                  </div>
                  <div className="rounded-lg bg-navy-950/70 border border-slate-800 p-2.5">
                    <span className="text-slate-500 block">Total Effort</span>
                    <span className="font-semibold text-slate-200">{rm.totalEstimatedHours}h</span>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">
                      {rm.completedTopics}/{rm.totalTopics} topics completed
                    </span>
                    <span className="font-mono text-blue-300">{rm.completionPercentage}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                      style={{ width: `${rm.completionPercentage}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Created {formatDateShort(rm.createdAt)}
                </span>
                <Link to={`/roadmap/${rm._id}`} className="btn-primary px-3.5 py-2 text-xs">
                  Open Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <GenerateRoadmapModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialPrefs={user?.onboardingPreferences}
        onGenerated={(data) => {
          loadRoadmaps();
          if (data?.roadmap?._id) navigate(`/roadmap/${data.roadmap._id}`);
        }}
      />
    </div>
  );
}
