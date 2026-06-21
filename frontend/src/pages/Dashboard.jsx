import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, AlertTriangle, PiggyBank, Shield, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import api from '../api/client';
import ScoreRing from '../components/ScoreRing';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/readiness/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!data) return null;

  const chartData = [
    { name: 'Savings', score: data.breakdown?.savings_score || 0 },
    { name: 'Goals', score: data.breakdown?.goals_score || 0 },
    { name: 'Emergency', score: data.breakdown?.emergency_score || 0 },
    { name: 'Engagement', score: data.breakdown?.engagement_score || 0 },
    { name: 'Insurance', score: data.breakdown?.insurance_score || 0 },
  ];

  const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#22c55e', '#ef4444'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Insurance Readiness Dashboard</h1>
        <p className="text-gray-500 mt-1">Your complete financial protection overview</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Financial Health</span>
            <TrendingUp className="w-4 h-4 text-brand-500" />
          </div>
          <span className="text-3xl font-bold text-brand-600">{data.financialHealthScore}</span>
          <span className="text-xs text-gray-500">out of 100</span>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">XP Points</span>
            <span>⭐</span>
          </div>
          <span className="text-3xl font-bold">{data.xp}</span>
          <span className="text-xs text-gray-500">{data.weeklyChallengesCompleted} challenges this week</span>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Streak</span>
            <span>🔥</span>
          </div>
          <span className="text-3xl font-bold">{data.streak} days</span>
          <span className="text-xs text-gray-500">Keep it going!</span>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Badges Earned</span>
            <Shield className="w-4 h-4 text-accent-500" />
          </div>
          <span className="text-3xl font-bold">{data.badges?.length || 0}</span>
          <Link to="/gamification" className="text-xs text-brand-600 hover:underline">View all badges →</Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 flex flex-col items-center">
          <h3 className="font-semibold mb-4 self-start">Financial Readiness Score</h3>
          <ScoreRing score={data.financialHealthScore} size={160} />
          <Link to="/readiness" className="mt-4 text-sm text-brand-600 hover:underline flex items-center gap-1">
            View breakdown <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4">Score Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {chartData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold">Insurance Gap Analysis</h3>
          </div>
          {data.insuranceGaps?.length > 0 ? (
            <div className="space-y-3">
              {data.insuranceGaps.map((gap, i) => (
                <div key={i} className={`p-3 rounded-xl border ${
                  gap.severity === 'high' ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30' : 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{gap.type}</span>
                    <span className={`badge-pill ${gap.severity === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{gap.severity}</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{gap.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-green-600">No critical gaps detected! 🎉</p>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <PiggyBank className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold">Savings Progress</h3>
          </div>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-3xl font-bold">${data.savingsProgress?.current?.toLocaleString()}</span>
            <span className="text-sm text-gray-500 mb-1">/ ${data.savingsProgress?.goal?.toLocaleString()} goal</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3">
            <div className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full transition-all" style={{ width: `${data.savingsProgress?.percentage}%` }} />
          </div>
          <p className="text-xs text-gray-500 mt-2">{data.savingsProgress?.percentage}% of savings goal reached</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Top Recommendations</h3>
          {data.recommendations?.length > 0 ? (
            <div className="space-y-3">
              {data.recommendations.map((rec) => (
                <div key={rec.id} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{rec.name}</span>
                    <span className="badge-pill bg-brand-100 text-brand-700">{rec.confidence}% match</span>
                  </div>
                  <p className="text-xs text-gray-500">{rec.type} · ${rec.premium_monthly}/mo · {rec.provider}</p>
                </div>
              ))}
              <Link to="/recommendations" className="text-sm text-brand-600 hover:underline flex items-center gap-1">
                View all recommendations <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Complete your profile to get recommendations</p>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4">Protection Journey Timeline</h3>
          <div className="space-y-4">
            {data.protectionTimeline?.map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                {step.status === 'completed' ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                ) : step.status === 'in_progress' ? (
                  <div className="w-5 h-5 rounded-full border-2 border-brand-500 shrink-0 mt-0.5 animate-pulse" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={`text-sm font-medium ${step.status === 'completed' ? 'text-green-600' : step.status === 'in_progress' ? 'text-brand-600' : 'text-gray-400'}`}>
                    {step.stage}
                  </p>
                  <p className="text-xs text-gray-500">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
