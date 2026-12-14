import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle2, Compass } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { roadmapService } from '../services/roadmapService';
import {
  COMPANIES,
  ROLES,
  SKILL_LEVELS,
  DURATION_PRESETS,
  PROGRAMMING_LANGUAGES,
} from '../utils/constants';
import { extractErrorMessage } from '../utils/formatters';

export default function OnboardingPage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const existing = user?.onboardingPreferences || {};
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [company, setCompany] = useState(existing.targetCompany || 'Amazon');
  const [customCompany, setCustomCompany] = useState('');
  const [role, setRole] = useState(existing.targetRole || 'SDE-1');
  const [durationLabel, setDurationLabel] = useState(existing.preparationDurationLabel || '2 months');
  const [durationDays, setDurationDays] = useState(existing.preparationDurationDays || 60);
  const [skillLevel, setSkillLevel] = useState(existing.programmingLevel || 'Intermediate');
  const [dsaProficiency, setDsaProficiency] = useState(existing.dsaProficiency ?? 45);
  const [dbms, setDbms] = useState(existing.coreSubjects?.dbms ?? 50);
  const [os, setOs] = useState(existing.coreSubjects?.os ?? 45);
  const [cn, setCn] = useState(existing.coreSubjects?.cn ?? 40);
  const [oopProficiency, setOopProficiency] = useState(existing.oopProficiency ?? 55);
  const [primaryLanguages, setPrimaryLanguages] = useState(
    existing.primaryLanguages?.length ? existing.primaryLanguages : ['C++', 'JavaScript']
  );
  const [dailyHours, setDailyHours] = useState(existing.dailyHours ?? 2.5);

  const toggleLanguage = (lang) => {
    setPrimaryLanguages((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((l) => l !== lang) : prev) : [...prev, lang]
    );
  };

  const handleSelectDuration = (preset) => {
    setDurationLabel(preset.label);
    if (preset.days) setDurationDays(preset.days);
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    const resolvedCompany = company === 'Custom' ? customCompany.trim() || 'Target Company' : company;
    setSubmitting(true);
    try {
      await roadmapService.generate({
        company: resolvedCompany,
        role,
        skillLevel,
        durationDays: Number(durationDays),
        durationLabel,
        dailyHours: Number(dailyHours),
        dsaProficiency: Number(dsaProficiency),
        coreSubjects: {
          dbms: Number(dbms),
          os: Number(os),
          cn: Number(cn),
        },
        oopProficiency: Number(oopProficiency),
        primaryLanguages,
        markOnboardingComplete: true,
      });
      await refreshUser();
      toast.success(`Personalized ${resolvedCompany} roadmap generated!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 py-10 px-4 sm:px-6 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-80 w-[640px] rounded-full bg-indigo-600/15 blur-3xl" />

      <div className="w-full max-w-2xl relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Personalize Your Placement Track</h1>
              <p className="text-xs text-slate-400">Step {step} of 3 • Used to tailor your company roadmap</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={`h-2 rounded-full transition-all ${
                  s === step ? 'w-8 bg-blue-500' : s < step ? 'w-4 bg-emerald-500' : 'w-4 bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        <form onSubmit={handleFinish} className="glass-card p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white mb-1">1. Target Company & Role</h2>
                <p className="text-xs text-slate-400">
                  We weight DSA, Core CS, System Design, and behavioral prep according to your target company.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Target Company</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {COMPANIES.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setCompany(c)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition text-left ${
                        company === c
                          ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                          : 'border-slate-800 bg-navy-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {company === 'Custom' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Custom Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Uber, Goldman Sachs, Stripe"
                    value={customCompany}
                    onChange={(e) => setCustomCompany(e.target.value)}
                    className="input-field"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Target Role</label>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setRole(r)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                        role === r
                          ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                          : 'border-slate-800 bg-navy-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Preparation Duration</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.label}
                      onClick={() => handleSelectDuration(preset)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                        durationLabel === preset.label
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-200'
                          : 'border-slate-800 bg-navy-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                {durationLabel === 'Custom' && (
                  <div className="mt-3">
                    <label className="block text-xs text-slate-400 mb-1">Custom Duration (Days)</label>
                    <input
                      type="number"
                      min={7}
                      max={365}
                      value={durationDays}
                      onChange={(e) => setDurationDays(e.target.value)}
                      className="input-field max-w-[180px]"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white mb-1">2. Current Technical Baseline</h2>
                <p className="text-xs text-slate-400">
                  Be honest — weak subjects automatically receive higher roadmap priority.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Current Programming Skill Level
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {SKILL_LEVELS.map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setSkillLevel(lvl)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                        skillLevel === lvl
                          ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                          : 'border-slate-800 bg-navy-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'DSA Proficiency', val: dsaProficiency, setter: setDsaProficiency },
                  { label: 'DBMS Knowledge', val: dbms, setter: setDbms },
                  { label: 'Operating Systems (OS)', val: os, setter: setOs },
                  { label: 'Computer Networks (CN)', val: cn, setter: setCn },
                  { label: 'OOP & Design Principles', val: oopProficiency, setter: setOopProficiency },
                ].map((slider) => (
                  <div key={slider.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-300">{slider.label}</span>
                      <span className="font-mono text-blue-400">{slider.val}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={slider.val}
                      onChange={(e) => slider.setter(Number(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white mb-1">3. Languages & Daily Commitment</h2>
                <p className="text-xs text-slate-400">
                  We calibrate estimated topic hours to match your daily availability.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Primary Programming Languages
                </label>
                <div className="flex flex-wrap gap-2">
                  {PROGRAMMING_LANGUAGES.map((lang) => {
                    const active = primaryLanguages.includes(lang);
                    return (
                      <button
                        type="button"
                        key={lang}
                        onClick={() => toggleLanguage(lang)}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition flex items-center gap-1.5 ${
                          active
                            ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                            : 'border-slate-800 bg-navy-950/60 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {active && <CheckCircle2 className="h-3.5 w-3.5 text-blue-400" />}
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-300">Daily Preparation Availability</span>
                  <span className="font-mono text-blue-400">{dailyHours} hrs / day</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 space-y-1.5 text-xs text-slate-300">
                <p className="font-semibold text-white flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-blue-400" /> Roadmap Preview Summary
                </p>
                <p>
                  Target: <span className="text-blue-300 font-medium">{company === 'Custom' ? customCompany || 'Custom' : company}</span> • {role}
                </p>
                <p>
                  Timeline: <span className="text-slate-100">{durationDays} days</span> at{' '}
                  <span className="text-slate-100">{dailyHours} hrs/day</span> (~{Math.round(durationDays * dailyHours)} total study hours)
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)} className="btn-secondary">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button type="button" onClick={() => setStep(step + 1)} className="btn-primary">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Generating Your Roadmap...' : 'Generate My Roadmap'}
                <Sparkles className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
