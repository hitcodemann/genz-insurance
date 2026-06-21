import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LIFE_STAGES = ['Student', 'Early Career', 'Young Professional', 'Career Growth', 'Freelancer', 'Established'];
const INCOME_RANGES = ['0-25000', '25000-50000', '50000-75000', '75000-100000', '100000+'];
const GOAL_OPTIONS = ['Build emergency fund', 'Get life insurance', 'Health insurance', 'Start SIP', 'Learn financial basics', 'Family protection', 'Income protection', 'Retirement planning', 'Debt payoff'];

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', age: '', occupation: '',
    income_range: '50000-75000', life_stage: 'Early Career',
    savings_amount: '', emergency_fund_months: '0', financial_goals: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleGoal = (goal) => {
    setForm((f) => ({
      ...f,
      financial_goals: f.financial_goals.includes(goal)
        ? f.financial_goals.filter((g) => g !== goal)
        : [...f.financial_goals, goal],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        ...form,
        age: parseInt(form.age) || null,
        savings_amount: parseFloat(form.savings_amount) || 0,
        emergency_fund_months: parseInt(form.emergency_fund_months) || 0,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <Shield className="w-8 h-8 text-brand-600" />
          <span className="text-xl font-bold">Create Your Account</span>
        </div>

        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="card p-8 space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Full Name *</label>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email *</label>
              <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password *</label>
              <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} className="input-field" minLength={6} required />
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
              <label className="block text-sm font-medium mb-1.5">Savings Amount ($)</label>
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
                <button
                  key={g} type="button" onClick={() => toggleGoal(g)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    form.financial_goals.includes(g)
                      ? 'bg-brand-100 border-brand-300 text-brand-700 dark:bg-brand-900 dark:border-brand-700 dark:text-brand-300'
                      : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Creating account...' : 'Get Started'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-brand-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
