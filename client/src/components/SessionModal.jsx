import { useState } from 'react';
import { X, Clock, Code2, Sparkles } from 'lucide-react';
import { sessionService } from '../services/sessionService';
import { useToast } from '../hooks/useToast';
import { TOPIC_CATEGORIES } from '../utils/constants';
import { extractErrorMessage } from '../utils/formatters';

export default function SessionModal({ isOpen, onClose, topics = [], defaultTopicId = '', onSaved }) {
  const toast = useToast();
  const [topicId, setTopicId] = useState(defaultTopicId);
  const [category, setCategory] = useState(TOPIC_CATEGORIES[0]);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [problemsSolved, setProblemsSolved] = useState(2);
  const [easy, setEasy] = useState(1);
  const [medium, setMedium] = useState(1);
  const [hard, setHard] = useState(0);
  const [focusRating, setFocusRating] = useState(4);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleTopicChange = (val) => {
    setTopicId(val);
    const matched = topics.find((t) => (t._id || t.topic?._id) === val);
    if (matched) {
      setCategory(matched.category || matched.topic?.category || TOPIC_CATEGORIES[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await sessionService.create({
        topicId: topicId || undefined,
        category,
        durationMinutes: Number(durationMinutes),
        problemsSolved: Number(problemsSolved),
        difficultyMix: {
          easy: Number(easy),
          medium: Number(medium),
          hard: Number(hard),
        },
        focusRating: Number(focusRating),
        notes,
      });
      toast.success('Preparation session logged and readiness score updated!');
      onSaved?.();
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-lg p-6 border border-slate-700/80 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Log Preparation Session</h2>
              <p className="text-xs text-slate-400">Syncs study hours, streak & readiness score</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-slate-200 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {topics.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Linked Roadmap Topic (Optional)
              </label>
              <select
                value={topicId}
                onChange={(e) => handleTopicChange(e.target.value)}
                className="input-field"
              >
                <option value="">General Practice (No specific topic)</option>
                {topics.map((item) => {
                  const id = item.topic?._id || item._id;
                  const title = item.topic?.title || item.title;
                  return (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
            >
              {TOPIC_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={5}
                max={720}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Problems Solved
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={problemsSolved}
                onChange={(e) => setProblemsSolved(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Code2 className="h-3.5 w-3.5 text-blue-400" />
              Difficulty Breakdown
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <span className="text-[11px] text-emerald-400">Easy</span>
                <input
                  type="number"
                  min={0}
                  value={easy}
                  onChange={(e) => setEasy(e.target.value)}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <span className="text-[11px] text-amber-400">Medium</span>
                <input
                  type="number"
                  min={0}
                  value={medium}
                  onChange={(e) => setMedium(e.target.value)}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <span className="text-[11px] text-rose-400">Hard</span>
                <input
                  type="number"
                  min={0}
                  value={hard}
                  onChange={(e) => setHard(e.target.value)}
                  className="input-field mt-1"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Focus Rating
              </span>
              <span className="font-mono text-blue-400">{focusRating}/5</span>
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={focusRating}
              onChange={(e) => setFocusRating(e.target.value)}
              className="w-full accent-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Session Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key patterns learned, mistakes to revisit, or problem takeaways..."
              className="input-field resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Save Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
