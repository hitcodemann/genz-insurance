import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword(demoEmail.includes('admin') ? 'admin123' : 'password123');
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-600 via-brand-700 to-accent-600 p-12 flex-col justify-between text-white">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <Shield className="w-10 h-10" />
            <span className="text-2xl font-bold">GenZ Insurance Copilot</span>
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Your AI-powered path to financial protection
          </h2>
          <p className="text-brand-100 text-lg">
            Learn, score, and discover the right insurance — built for Gen Z.
          </p>
        </div>
        <div className="space-y-3 text-sm text-brand-100">
          <p>🎯 Financial Readiness Scoring</p>
          <p>🤖 AI Copilot for insurance education</p>
          <p>🏆 Gamified challenges & badges</p>
          <p>🛡️ Personalized product recommendations</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <Shield className="w-8 h-8 text-brand-600" />
            <span className="text-xl font-bold">GenZ Insurance Copilot</span>
          </div>

          <h1 className="text-2xl font-bold mb-2">Welcome back</h1>
          <p className="text-gray-500 mb-8">Sign in to continue your protection journey</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field pl-10" placeholder="you@email.com" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pl-10 pr-10" placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account? <Link to="/register" className="text-brand-600 font-semibold hover:underline">Sign up</Link>
          </p>

          <div className="mt-8 p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <p className="text-xs font-semibold text-gray-500 mb-3">DEMO ACCOUNTS (click to fill)</p>
            <div className="space-y-2">
              {[
                { email: 'alex@demo.com', label: 'Alex — Early Career User' },
                { email: 'priya@demo.com', label: 'Priya — High Readiness User' },
                { email: 'jordan@demo.com', label: 'Jordan — Student Beginner' },
                { email: 'admin@genzinsurance.com', label: 'Admin Dashboard' },
              ].map((d) => (
                <button key={d.email} onClick={() => demoLogin(d.email)} className="w-full text-left text-xs px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                  <User className="w-3 h-3 inline mr-1" />{d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
