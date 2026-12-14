import { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  Plus,
  Search,
  Save,
  Clock,
  Code2,
  CheckCircle2,
} from 'lucide-react';
import { progressService } from '../services/progressService';
import { sessionService } from '../services/sessionService';
import { useToast } from '../hooks/useToast';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import SessionModal from '../components/SessionModal';
import { PRIORITY_STYLES, STATUS_LABELS, STATUS_STYLES } from '../utils/constants';
import { extractErrorMessage, formatDateShort, formatMinutes } from '../utils/formatters';

export default function TrackerPage() {
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [modalTopicId, setModalTopicId] = useState('');

  const loadTracker = useCallback(async () => {
    try {
      const [progRes, sessRes] = await Promise.all([
        progressService.getAll(),
        sessionService.getAll({ limit: 15 }),
      ]);
      const progList = progRes.data || [];
      setItems(progList);
      setSessions(sessRes.data || []);

      const initialDrafts = {};
      progList.forEach((p) => {
        initialDrafts[p._id] = {
          status: p.status,
          proficiency: p.proficiency,
          problemsSolved: p.problemsSolved,
          notes: p.notes || '',
        };
      });
      setDrafts(initialDrafts);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadTracker();
  }, [loadTracker]);

  const updateDraft = (id, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const handleSaveRow = async (progressId) => {
    const payload = drafts[progressId];
    if (!payload) return;
    setSavingId(progressId);
    try {
      await progressService.updateById(progressId, payload);
      toast.success('Topic progress saved & readiness score recalculated.');
      loadTracker();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingId('');
    }
  };

  const openSessionForTopic = (topicId = '') => {
    setModalTopicId(topicId);
    setSessionModalOpen(true);
  };

  if (loading) return <LoadingState message="Loading your preparation tracker..." />;

  const filtered = items.filter((item) => {
    const title = item.topic?.title?.toLowerCase() || '';
    const cat = item.topic?.category?.toLowerCase() || '';
    const matchesSearch =
      !search.trim() || title.includes(search.toLowerCase()) || cat.includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Preparation Tracker</h1>
          <p className="mt-1 text-sm text-slate-400">
            Update topic status, proficiency, solved problems, and study notes — persisted across sessions.
          </p>
        </div>
        <button type="button" onClick={() => openSessionForTopic('')} className="btn-primary">
          <Plus className="h-4 w-4" />
          Log Study Session
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search topics or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'not_started', label: 'Not Started' },
            { key: 'in_progress', label: 'In Progress' },
            { key: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-lg px-3 py-2 text-xs font-medium border transition ${
                statusFilter === tab.key
                  ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                  : 'border-slate-800 bg-navy-950/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Topic List */}
      {!items.length ? (
        <EmptyState
          icon={CheckSquare}
          title="No tracked topics found"
          description="Generate a preparation roadmap first to populate your topic tracker."
        />
      ) : !filtered.length ? (
        <EmptyState
          icon={Search}
          title="No matching topics"
          description="Try clearing your search query or switching the status filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const topic = item.topic || {};
            const draft = drafts[item._id] || {
              status: item.status,
              proficiency: item.proficiency,
              problemsSolved: item.problemsSolved,
              notes: item.notes || '',
            };

            return (
              <div key={item._id} className="glass-card p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          PRIORITY_STYLES[topic.priority] || PRIORITY_STYLES.Medium
                        }`}
                      >
                        {topic.priority || 'Medium'}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          STATUS_STYLES[draft.status]
                        }`}
                      >
                        {STATUS_LABELS[draft.status]}
                      </span>
                      <span className="text-xs text-slate-400">{topic.category}</span>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-white">{topic.title}</h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openSessionForTopic(topic._id)}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Clock className="h-3.5 w-3.5" /> Log Session
                    </button>
                    <button
                      type="button"
                      disabled={savingId === item._id}
                      onClick={() => handleSaveRow(item._id)}
                      className="btn-primary px-3.5 py-1.5 text-xs"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingId === item._id ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Status</label>
                    <select
                      value={draft.status}
                      onChange={(e) => updateDraft(item._id, { status: e.target.value })}
                      className="input-field py-2 text-xs"
                    >
                      <option value="not_started">Not Started</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-1">
                      <span>Topic Proficiency</span>
                      <span className="font-mono text-blue-400">{draft.proficiency}%</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={draft.proficiency}
                      onChange={(e) => updateDraft(item._id, { proficiency: Number(e.target.value) })}
                      className="w-full accent-blue-500 mt-2"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Problems Solved ({item.hoursSpent || 0}h logged)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draft.problemsSolved}
                      onChange={(e) => updateDraft(item._id, { problemsSolved: Number(e.target.value) })}
                      className="input-field py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Preparation Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Capture key algorithms, edge cases, or concepts to review..."
                    value={draft.notes}
                    onChange={(e) => updateDraft(item._id, { notes: e.target.value })}
                    className="input-field text-xs resize-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Session History */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Code2 className="h-4 w-4 text-blue-400" /> Recent Practice Sessions
          </h2>
          <span className="text-xs text-slate-400">{sessions.length} logged</span>
        </div>

        {!sessions.length ? (
          <p className="text-sm text-slate-400">
            No study sessions recorded yet. Log a session to build your streak!
          </p>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {sessions.map((s) => (
              <div key={s._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-sm font-medium text-slate-100">
                      {s.topic?.title || s.category}
                    </span>
                  </div>
                  {s.notes && <p className="text-xs text-slate-400 mt-1">{s.notes}</p>}
                </div>
                <div className="flex items-center gap-4 text-xs font-mono text-slate-400 shrink-0">
                  <span className="text-blue-300">{formatMinutes(s.durationMinutes)}</span>
                  <span>{s.problemsSolved} problems</span>
                  <span>{formatDateShort(s.date)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <SessionModal
        isOpen={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        topics={items}
        defaultTopicId={modalTopicId}
        onSaved={loadTracker}
      />
    </div>
  );
}
