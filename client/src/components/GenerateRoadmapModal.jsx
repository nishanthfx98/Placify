import { useState } from 'react';
import { X, Compass } from 'lucide-react';
import { COMPANIES, ROLES, SKILL_LEVELS } from '../utils/constants';
import { roadmapService } from '../services/roadmapService';
import { useToast } from '../hooks/useToast';
import { extractErrorMessage } from '../utils/formatters';

export default function GenerateRoadmapModal({ isOpen, onClose, initialPrefs = {}, onGenerated }) {
  const toast = useToast();
  const [company, setCompany] = useState(initialPrefs.targetCompany || 'Amazon');
  const [customCompany, setCustomCompany] = useState('');
  const [role, setRole] = useState(initialPrefs.targetRole || 'SDE-1');
  const [skillLevel, setSkillLevel] = useState(initialPrefs.programmingLevel || 'Intermediate');
  const [durationDays, setDurationDays] = useState(initialPrefs.preparationDurationDays || 60);
  const [dailyHours, setDailyHours] = useState(initialPrefs.dailyHours || 2.5);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resolvedCompany = company === 'Custom' ? customCompany.trim() || 'Target Company' : company;
    setSubmitting(true);
    try {
      const res = await roadmapService.generate({
        company: resolvedCompany,
        role,
        skillLevel,
        durationDays: Number(durationDays),
        dailyHours: Number(dailyHours),
      });
      toast.success(`Generated personalized ${resolvedCompany} roadmap!`);
      onGenerated?.(res.data);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-md p-6 border border-slate-700/80">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Generate New Roadmap</h2>
              <p className="text-xs text-slate-400">Creates a tailored company & role plan</p>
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
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Company</label>
            <select value={company} onChange={(e) => setCompany(e.target.value)} className="input-field">
              {COMPANIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {company === 'Custom' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Company Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Stripe, Uber, Salesforce"
                value={customCompany}
                onChange={(e) => setCustomCompany(e.target.value)}
                className="input-field"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field">
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Skill Level</label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="input-field"
              >
                {SKILL_LEVELS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Duration (Days)</label>
              <input
                type="number"
                min={7}
                max={365}
                required
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Daily Hours</label>
              <input
                type="number"
                step="0.5"
                min={0.5}
                max={14}
                required
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Generating...' : 'Generate Roadmap'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
