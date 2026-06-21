import { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const LIFE_STAGES = ['Student', 'Early Career', 'Young Professional', 'Career Growth', 'Freelancer', 'Established'];
const INCOME_RANGES = ['0-25000', '25000-50000', '50000-75000', '75000-100000', '100000+'];
const GOAL_OPTIONS = ['Build emergency fund', 'Get life insurance', 'Health insurance', 'Start SIP', 'Learn financial basics', 'Family protection', 'Income protection', 'Retirement planning', 'Debt payoff'];

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        age: user.age || '',
        occupation: user.occupation || '',
        income_range: user.income_range || '50000-75000',
        life_stage: user.life_stage || 'Early Career',
        savings_amount: user.savings_amount || '',
        emergency_fund_months: user.emergency_fund_months || 0,
        financial_goals: user.financial_goals || [],
      });
    }
  }, [user]);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleGoal = (goal) => {
    setForm((f) => ({
      ...f,
      financial_goals: f.financial_goals.includes(goal)
        ? f.financial_goals.filter((g) => g !== goal)
        : [...f.financial_goals, goal],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.put('/auth/me', {
        ...form,
        age: parseInt(form.age) || null,
        savings_amount: parseFloat(form.savings_amount) || 0,
        emergency_fund_months: parseInt(form.emergency_fund_months) || 0,
      });
      await refreshUser();
      setMessage('Profile updated! Readiness score recalculated.');
    } catch {
      setMessage('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Your Profile</h1>
        <p className="text-gray-500 mt-1">Update your info for better recommendations</p>
      </div>

      <div className="card p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
          <User className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="font-bold text-lg">{user?.name}</h2>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <div className="flex gap-2 mt-1">
            <span className="badge-pill bg-brand-100 text-brand-700">⭐ {user?.xp || 0} XP</span>
            <span className="badge-pill bg-orange-100 text-orange-700">🔥 {user?.streak || 0} streak</span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`p-3 rounded-xl text-sm ${message.includes('Failed') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="card p-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Full Name</label>
            <input value={form.name} onChange={(e) => update('name', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Age</label>
            <input type="number" value={form.age} onChange={(e) => update('age', e.target.value)} className="input-field" min={18} max={65} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Occupation</label>
            <input value={form.occupation} onChange={(e) => update('occupation', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Income Range</label>
            <select value={form.income_range} onChange={(e) => update('income_range', e.target.value)} className="input-field">
              {INCOME_RANGES.map((r) => <option key={r} value={r}>${r.replace('-', ' - $')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Life Stage</label>
            <select value={form.life_stage} onChange={(e) => update('life_stage', e.target.value)} className="input-field">
              {LIFE_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Savings ($)</label>
            <input type="number" value={form.savings_amount} onChange={(e) => update('savings_amount', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Emergency Fund (months)</label>
            <input type="number" value={form.emergency_fund_months} onChange={(e) => update('emergency_fund_months', e.target.value)} className="input-field" min={0} max={24} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Financial Goals</label>
          <div className="flex flex-wrap gap-2">
            {GOAL_OPTIONS.map((g) => (
              <button key={g} type="button" onClick={() => toggleGoal(g)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  form.financial_goals?.includes(g)
                    ? 'bg-brand-100 border-brand-300 text-brand-700'
                    : 'border-gray-300 dark:border-gray-700 text-gray-600'
                }`}>
                {g}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
