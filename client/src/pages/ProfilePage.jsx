import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, RefreshCw, UserCog } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { roadmapService } from '../services/roadmapService';
import { COMPANIES, ROLES, SKILL_LEVELS } from '../utils/constants';
import { extractErrorMessage } from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateUserProfile, refreshUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const prefs = user?.onboardingPreferences || {};
  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || 2027);
  const [targetCompany, setTargetCompany] = useState(
    prefs.targetCompany || user?.targetCompanies?.[0] || 'Amazon'
  );
  const [targetRole, setTargetRole] = useState(prefs.targetRole || user?.targetRole || 'SDE-1');
  const [skillLevel, setSkillLevel] = useState(
    prefs.programmingLevel || user?.currentSkillLevel || 'Intermediate'
  );
  const [dailyAvailableHours, setDailyAvailableHours] = useState(
    user?.dailyAvailableHours || prefs.dailyHours || 2.5
  );
  const [durationDays, setDurationDays] = useState(prefs.preparationDurationDays || 60);
  const [dsaProficiency, setDsaProficiency] = useState(prefs.dsaProficiency ?? 45);
  const [dbms, setDbms] = useState(prefs.coreSubjects?.dbms ?? 50);
  const [os, setOs] = useState(prefs.coreSubjects?.os ?? 45);
  const [cn, setCn] = useState(prefs.coreSubjects?.cn ?? 40);
  const [oopProficiency, setOopProficiency] = useState(prefs.oopProficiency ?? 50);

  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({
        name,
        college,
        graduationYear: Number(graduationYear),
        targetCompanies: [targetCompany],
        targetRole,
        currentSkillLevel: skillLevel,
        dailyAvailableHours: Number(dailyAvailableHours),
        onboardingPreferences: {
          targetCompany,
          targetRole,
          preparationDurationDays: Number(durationDays),
          programmingLevel: skillLevel,
          dsaProficiency: Number(dsaProficiency),
          coreSubjects: {
            dbms: Number(dbms),
            os: Number(os),
            cn: Number(cn),
          },
          oopProficiency: Number(oopProficiency),
          dailyHours: Number(dailyAvailableHours),
        },
      });
      toast.success('Profile and preparation preferences updated!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateRoadmap = async () => {
    setRegenerating(true);
    try {
      const res = await roadmapService.generate({
        company: targetCompany,
        role: targetRole,
        skillLevel,
        durationDays: Number(durationDays),
        dailyHours: Number(dailyAvailableHours),
        dsaProficiency: Number(dsaProficiency),
        coreSubjects: { dbms: Number(dbms), os: Number(os), cn: Number(cn) },
        oopProficiency: Number(oopProficiency),
        markOnboardingComplete: true,
      });
      await refreshUser();
      toast.success(`Generated fresh ${targetCompany} roadmap from updated preferences!`);
      if (res.data?.roadmap?._id) {
        navigate(`/roadmap/${res.data.roadmap._id}`);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <UserCog className="h-6 w-6 text-blue-400" /> Profile & Preferences
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your academic profile, target company preferences, and technical baseline.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="glass-card p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
            <input type="email" disabled value={user?.email || ''} className="input-field opacity-60" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">College</label>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Graduation Year</label>
            <input
              type="number"
              min={2020}
              max={2035}
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="border-t border-slate-800 pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Company</label>
            <select
              value={COMPANIES.includes(targetCompany) ? targetCompany : 'Custom'}
              onChange={(e) => setTargetCompany(e.target.value)}
              className="input-field"
            >
              {COMPANIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Role</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="input-field"
            >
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
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Daily Target (hrs)
            </label>
            <input
              type="number"
              step="0.5"
              min={0.5}
              max={14}
              value={dailyAvailableHours}
              onChange={(e) => setDailyAvailableHours(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="border-t border-slate-800 pt-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Baseline Subject Proficiency</h2>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Prep Window (days):</span>
              <input
                type="number"
                min={7}
                max={365}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="input-field w-20 py-1 px-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'DSA Proficiency', val: dsaProficiency, setter: setDsaProficiency },
              { label: 'DBMS', val: dbms, setter: setDbms },
              { label: 'Operating Systems', val: os, setter: setOs },
              { label: 'Computer Networks', val: cn, setter: setCn },
              { label: 'OOP & Design', val: oopProficiency, setter: setOopProficiency },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="font-mono text-blue-400">{item.val}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={item.val}
                  onChange={(e) => item.setter(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            disabled={regenerating}
            onClick={handleRegenerateRoadmap}
            className="btn-secondary"
          >
            <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Regenerating...' : 'Save & Generate New Roadmap'}
          </button>

          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
