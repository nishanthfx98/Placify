import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  BookOpen,
  Code2,
  Building2,
} from 'lucide-react';
import { roadmapService } from '../services/roadmapService';
import { progressService } from '../services/progressService';
import { useToast } from '../hooks/useToast';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { PRIORITY_STYLES, STATUS_LABELS, STATUS_STYLES } from '../utils/constants';
import { extractErrorMessage } from '../utils/formatters';

export default function RoadmapDetailsPage() {
  const { id } = useParams();
  const toast = useToast();

  const [roadmap, setRoadmap] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhase, setSelectedPhase] = useState('all');

  const loadDetails = useCallback(async () => {
    try {
      const res = await roadmapService.getById(id);
      setRoadmap(res.data.roadmap);
      setTopics(res.data.topics || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleToggleComplete = async (topic) => {
    const nextStatus = topic.progress?.status === 'completed' ? 'in_progress' : 'completed';
    try {
      await progressService.upsert({
        topicId: topic._id,
        status: nextStatus,
      });
      toast.success(
        nextStatus === 'completed' ? `Completed "${topic.title}"!` : `Marked "${topic.title}" in progress.`
      );
      loadDetails();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingState message="Loading roadmap phases & topics..." />;

  if (!roadmap) {
    return (
      <EmptyState
        title="Roadmap not found"
        description="This roadmap could not be loaded or does not belong to your account."
        action={
          <Link to="/roadmap" className="btn-primary">
            Back to My Roadmaps
          </Link>
        }
      />
    );
  }

  const visibleTopics =
    selectedPhase === 'all'
      ? topics
      : topics.filter((t) => String(t.phaseNumber) === String(selectedPhase));

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/roadmap"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-blue-300 mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Roadmaps
        </Link>

        <div className="glass-card p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-blue-400">
                <Building2 className="h-4 w-4" />
                <span>
                  {roadmap.company} • {roadmap.role} • {roadmap.skillLevel}
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold text-white tracking-tight">{roadmap.title}</h1>
              <p className="mt-2 text-sm text-slate-300 max-w-3xl">
                {roadmap.metadata?.companyFocusNotes}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <p className="text-xs text-slate-400">Overall Progress</p>
                <p className="text-2xl font-bold font-mono text-blue-400">
                  {roadmap.completionPercentage}%
                </p>
                <p className="text-[11px] text-slate-500">
                  {roadmap.completedTopics}/{roadmap.totalTopics} topics
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(roadmap.phases || []).map((phase) => (
              <button
                type="button"
                key={phase.phaseNumber}
                onClick={() =>
                  setSelectedPhase(
                    String(selectedPhase) === String(phase.phaseNumber) ? 'all' : phase.phaseNumber
                  )
                }
                className={`text-left rounded-xl border p-3.5 transition ${
                  String(selectedPhase) === String(phase.phaseNumber)
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-slate-800 bg-navy-950/60 hover:border-slate-700'
                }`}
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                  Phase {phase.phaseNumber} • {phase.durationWeeks}w
                </span>
                <p className="mt-1 text-xs font-semibold text-slate-100 line-clamp-2">
                  {phase.title.replace(/^Phase \d+:\s*/, '')}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">
          {selectedPhase === 'all'
            ? `All Roadmap Topics (${visibleTopics.length})`
            : `Phase ${selectedPhase} Topics (${visibleTopics.length})`}
        </h2>
        {selectedPhase !== 'all' && (
          <button
            type="button"
            onClick={() => setSelectedPhase('all')}
            className="text-xs text-blue-400 hover:text-blue-300"
          >
            Show all phases
          </button>
        )}
      </div>

      <div className="space-y-4">
        {visibleTopics.map((topic) => {
          const status = topic.progress?.status || 'not_started';
          const isCompleted = status === 'completed';

          return (
            <div key={topic._id} className="glass-card p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400">
                      Phase {topic.phaseNumber}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        PRIORITY_STYLES[topic.priority] || PRIORITY_STYLES.Medium
                      }`}
                    >
                      {topic.priority}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        STATUS_STYLES[status]
                      }`}
                    >
                      {STATUS_LABELS[status]}
                    </span>
                    <span className="text-xs text-slate-400">{topic.category}</span>
                  </div>

                  <h3 className="text-lg font-semibold text-white">{topic.title}</h3>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(topic.subtopics || []).map((sub) => (
                      <span
                        key={sub}
                        className="rounded-md bg-navy-950 border border-slate-800 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-400">
                    <Clock className="h-3.5 w-3.5" /> {topic.estimatedHours}h est.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(topic)}
                    className={isCompleted ? 'btn-secondary text-xs py-2' : 'btn-primary text-xs py-2'}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Completed
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" /> Mark Completed
                      </>
                    )}
                  </button>
                </div>
              </div>

              {(topic.recommendedProblems?.length > 0 || topic.resources?.length > 0) && (
                <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {topic.recommendedProblems?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                        <Code2 className="h-3.5 w-3.5 text-blue-400" /> Recommended Practice
                      </p>
                      <ul className="space-y-1.5">
                        {topic.recommendedProblems.map((prob, idx) => (
                          <li key={idx} className="flex items-center justify-between text-xs">
                            <a
                              href={prob.url || '#'}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-300 hover:text-blue-300 flex items-center gap-1 truncate"
                            >
                              {prob.title}
                              <ExternalLink className="h-3 w-3 shrink-0 text-slate-500" />
                            </a>
                            <span className="text-[11px] font-mono text-slate-500 ml-2 shrink-0">
                              {prob.difficulty}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {topic.resources?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-indigo-400" /> Learning Resources
                      </p>
                      <ul className="space-y-1.5">
                        {topic.resources.map((res, idx) => (
                          <li key={idx} className="flex items-center justify-between text-xs">
                            <a
                              href={res.url || '#'}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-300 hover:text-indigo-300 flex items-center gap-1 truncate"
                            >
                              {res.title}
                              <ExternalLink className="h-3 w-3 shrink-0 text-slate-500" />
                            </a>
                            <span className="text-[11px] text-slate-500 ml-2 shrink-0">{res.type}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
