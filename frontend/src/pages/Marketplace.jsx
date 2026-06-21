import { useEffect, useState } from 'react';
import { Search, Filter, Shield, ExternalLink, CheckCircle } from 'lucide-react';
import api from '../api/client';

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [maxPremium, setMaxPremium] = useState('');
  const [selected, setSelected] = useState(null);
  const [converting, setConverting] = useState(false);

  const fetchProducts = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (typeFilter) params.type = typeFilter;
    if (maxPremium) params.maxPremium = maxPremium;
    api.get('/marketplace', { params })
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.get('/marketplace/meta/types').then((res) => setTypes(res.data));
    fetchProducts();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [search, typeFilter, maxPremium]);

  const viewProduct = async (product) => {
    setSelected(product);
    await api.get(`/marketplace/${product.id}`);
  };

  const handleClick = async (productId) => {
    await api.post(`/marketplace/${productId}/click`);
  };

  const handleConvert = async (productId) => {
    setConverting(true);
    try {
      await api.post(`/marketplace/${productId}/convert`);
      alert('Interest registered! A specialist will contact you soon.');
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Insurance Marketplace</h1>
        <p className="text-gray-500 mt-1">Browse and compare insurance products tailored for you</p>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-9" />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field w-auto">
          <option value="">All Types</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={maxPremium} onChange={(e) => setMaxPremium(e.target.value)} className="input-field w-auto">
          <option value="">Any Premium</option>
          <option value="30">Under $30/mo</option>
          <option value="50">Under $50/mo</option>
          <option value="80">Under $80/mo</option>
        </select>
        <Filter className="w-5 h-5 text-gray-400" />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="card p-5 hover:shadow-md transition cursor-pointer" onClick={() => viewProduct(p)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="badge-pill bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300">{p.type}</span>
                  <h3 className="font-semibold mt-2">{p.name}</h3>
                  <p className="text-xs text-gray-500">{p.provider}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-brand-600">${p.premium_monthly}</p>
                  <p className="text-xs text-gray-500">/month</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">{p.description}</p>
              <div className="flex items-center justify-between">
                <span className="badge-pill bg-green-100 text-green-700">{p.suitability_score}% suitable</span>
                {p.coverage_amount > 0 && (
                  <span className="text-xs text-gray-500">${p.coverage_amount?.toLocaleString()} coverage</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSelected(null)} />
          <div className="relative card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="badge-pill bg-brand-100 text-brand-700">{selected.type}</span>
                <h2 className="text-xl font-bold mt-2">{selected.name}</h2>
                <p className="text-sm text-gray-500">{selected.provider}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                <p className="text-xs text-gray-500">Monthly Premium</p>
                <p className="text-lg font-bold">${selected.premium_monthly}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                <p className="text-xs text-gray-500">Coverage</p>
                <p className="text-lg font-bold">{selected.coverage_amount > 0 ? `$${selected.coverage_amount?.toLocaleString()}` : 'Investment'}</p>
              </div>
            </div>

            <p className="text-sm mb-4">{selected.description}</p>

            <div className="mb-4">
              <p className="text-sm font-semibold mb-2">Features</p>
              <div className="space-y-1">
                {selected.features?.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500" /> {f}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-4 h-4 text-brand-500" />
              <span className="badge-pill bg-green-100 text-green-700">{selected.suitability_score}% suitability score</span>
            </div>

            <div className="flex gap-3">
              <button onClick={() => handleClick(selected.id)} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                <ExternalLink className="w-4 h-4" /> Learn More
              </button>
              <button onClick={() => handleConvert(selected.id)} disabled={converting} className="btn-primary flex-1">
                {converting ? 'Processing...' : 'Get This Policy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
