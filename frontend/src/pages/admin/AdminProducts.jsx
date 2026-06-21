import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import api from '../../api/client';

const EMPTY = { name: '', provider: '', type: 'Life Insurance', coverage_amount: 0, premium_monthly: 0, description: '', features: '', min_age: 18, max_age: 65, suitable_for: '', active: true };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchProducts = () => {
    api.get('/admin/products').then((res) => setProducts(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const openForm = (product = null) => {
    if (product) {
      setForm({ ...product, features: product.features?.join(', ') || '', suitable_for: product.suitable_for?.join(', ') || '' });
    } else {
      setForm({ ...EMPTY });
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      coverage_amount: parseFloat(form.coverage_amount),
      premium_monthly: parseFloat(form.premium_monthly),
      min_age: parseInt(form.min_age),
      max_age: parseInt(form.max_age),
      features: form.features.split(',').map((s) => s.trim()).filter(Boolean),
      suitable_for: form.suitable_for.split(',').map((s) => s.trim()).filter(Boolean),
    };

    try {
      if (form.id) {
        await api.put(`/admin/products/${form.id}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }
      setForm(null);
      fetchProducts();
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/admin/products/${id}`);
    fetchProducts();
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Product Management</h1>
          <p className="text-gray-500 mt-1">{products.length} marketplace products</p>
        </div>
        <button onClick={() => openForm()} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p.id} className={`card p-5 ${!p.active ? 'opacity-50' : ''}`}>
            <div className="flex items-start justify-between mb-2">
              <span className="badge-pill bg-brand-100 text-brand-700">{p.type}</span>
              <div className="flex gap-1">
                <button onClick={() => openForm(p)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><Edit className="w-4 h-4" /></button>
                <button onClick={() => deleteProduct(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <h3 className="font-semibold">{p.name}</h3>
            <p className="text-xs text-gray-500">{p.provider}</p>
            <p className="text-lg font-bold text-brand-600 mt-2">${p.premium_monthly}/mo</p>
            {!p.active && <span className="badge-pill bg-red-100 text-red-700 mt-2">Inactive</span>}
          </div>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setForm(null)} />
          <form onSubmit={saveProduct} className="relative card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">{form.id ? 'Edit Product' : 'Add Product'}</h2>
              <button type="button" onClick={() => setForm(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              <input placeholder="Provider" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} className="input-field" required />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                {['Life Insurance', 'Health Insurance', 'Investment/SIP', 'Disability Insurance', 'Rider', 'Bundle'].map((t) => <option key={t}>{t}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Coverage $" value={form.coverage_amount} onChange={(e) => setForm({ ...form, coverage_amount: e.target.value })} className="input-field" />
                <input type="number" step="0.01" placeholder="Premium/mo" value={form.premium_monthly} onChange={(e) => setForm({ ...form, premium_monthly: e.target.value })} className="input-field" required />
              </div>
              <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" rows={3} />
              <input placeholder="Features (comma-separated)" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className="input-field" />
              <input placeholder="Suitable for (comma-separated life stages)" value={form.suitable_for} onChange={(e) => setForm({ ...form, suitable_for: e.target.value })} className="input-field" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                Active
              </label>
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full mt-4">{saving ? 'Saving...' : 'Save Product'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
