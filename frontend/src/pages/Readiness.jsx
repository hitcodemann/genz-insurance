import { useEffect, useState } from 'react';
import { RefreshCw, Lightbulb } from 'lucide-react';
import api from '../api/client';
import ScoreRing from '../components/ScoreRing';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

export default function Readiness() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  const fetchScore = () => {
    api.get('/readiness').then((res) => setData(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchScore(); }, []);

  const recalculate = async () => {
    setRecalculating(true);
    try {
      const res = await api.post('/readiness/recalculate');
      setData(res.data);
    } finally {
      setRecalculating(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!data) return null;

  const radarData = [
    { subject: 'Savings', value: data.breakdown?.savings_score || 0 },
    { subject: 'Goals', value: data.breakdown?.goals_score || 0 },
    { subject: 'Emergency', value: data.breakdown?.emergency_score || 0 },
    { subject: 'Engagement', value: data.breakdown?.engagement_score || 0 },
    { subject: 'Insurance', value: data.breakdown?.insurance_score || 0 },
  ];

  const getScoreLabel = (s) => s >= 80 ? 'Excellent' : s >= 60 ? 'Good' : s >= 40 ? 'Fair' : 'Needs Work';
  const getScoreColor = (s) => s >= 80 ? 'text-green-600' : s >= 60 ? 'text-blue-600' : s >= 40 ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Financial Readiness Score</h1>
          <p className="text-gray-500 mt-1">Understand your financial protection level</p>
        </div>
        <button onClick={recalculate} disabled={recalculating} className="btn-secondary flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${recalculating ? 'animate-spin' : ''}`} />
          Recalculate
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-8 flex flex-col items-center justify-center">
          <ScoreRing score={data.score} size={180} />
          <p className={`mt-4 text-lg font-semibold ${getScoreColor(data.score)}`}>{getScoreLabel(data.score)}</p>
          <p className="text-sm text-gray-500 mt-1">Last updated: {data.updated_at ? new Date(data.updated_at).toLocaleDateString() : 'Just now'}</p>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4">Score Dimensions</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Savings Habits', score: data.breakdown?.savings_score, weight: '25%' },
          { label: 'Financial Goals', score: data.breakdown?.goals_score, weight: '15%' },
          { label: 'Emergency Fund', score: data.breakdown?.emergency_score, weight: '25%' },
          { label: 'Engagement', score: data.breakdown?.engagement_score, weight: '15%' },
          { label: 'Insurance Readiness', score: data.breakdown?.insurance_score, weight: '20%' },
        ].map((item) => (
          <div key={item.label} className="card p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">{item.label}</p>
            <p className={`text-2xl font-bold ${getScoreColor(item.score)}`}>{item.score}</p>
            <p className="text-xs text-gray-400">Weight: {item.weight}</p>
            <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-1.5 mt-2">
              <div className="bg-brand-500 h-1.5 rounded-full" style={{ width: `${item.score}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h3 className="font-semibold">Improvement Suggestions</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {(data.suggestions || []).map((s, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
              <span className="text-amber-500 font-bold text-sm">{i + 1}</span>
              <p className="text-sm">{s}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
