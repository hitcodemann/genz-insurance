import { useEffect, useState } from 'react';
import { RefreshCw, Shield, Sparkles, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function Recommendations() {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const fetchRecs = () => {
    api.get('/recommendations').then((res) => setRecs(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchRecs(); }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const res = await api.post('/recommendations/refresh');
      setRecs(res.data);
    } finally {
      setRefreshing(false);
    }
  };

  const handleClick = async (productId) => {
    await api.post(`/recommendations/${productId}/click`);
    navigate('/marketplace');
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Personalized Recommendations</h1>
          <p className="text-gray-500 mt-1">AI-powered insurance suggestions based on your profile</p>
        </div>
        <button onClick={refresh} disabled={refreshing} className="btn-secondary flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {recs.length === 0 ? (
        <div className="card p-12 text-center">
          <Shield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Complete your profile to get personalized recommendations</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recs.map((rec, i) => {
            const p = rec.product || rec;
            return (
              <div key={rec.id || i} className="card p-6">
                <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-white font-bold text-lg shrink-0">
                    #{i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      <span className="badge-pill bg-brand-100 text-brand-700">{p.type}</span>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{p.provider} · ${p.premium_monthly}/mo · {p.coverage_amount > 0 ? `$${p.coverage_amount?.toLocaleString()} coverage` : 'Investment product'}</p>

                    <div className="p-4 rounded-xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-900 mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-brand-500" />
                        <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">Why this recommendation?</span>
                      </div>
                      <p className="text-sm leading-relaxed">{rec.explanation}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Confidence</p>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                            <div className="bg-brand-500 h-2 rounded-full" style={{ width: `${rec.confidence}%` }} />
                          </div>
                          <span className="text-sm font-bold text-brand-600">{rec.confidence}%</span>
                        </div>
                      </div>
                      <button onClick={() => handleClick(p.id || rec.product_id)} className="btn-primary flex items-center gap-2 ml-auto">
                        <ExternalLink className="w-4 h-4" /> View in Marketplace
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
