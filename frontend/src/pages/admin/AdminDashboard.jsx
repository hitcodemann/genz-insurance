import { useEffect, useState } from 'react';
import { Users, Activity, Target, MousePointer, ShoppingCart, TrendingUp, Trophy, DollarSign } from 'lucide-react';
import api from '../../api/client';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#22c55e', '#ef4444', '#06b6d4'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!data) return null;

  const widgets = [
    { label: 'Total Users', value: data.totalUsers, icon: Users, color: 'text-blue-500' },
    { label: 'Active Users (7d)', value: data.activeUsers, icon: Activity, color: 'text-green-500' },
    { label: 'Avg Readiness Score', value: data.avgReadinessScore, icon: Target, color: 'text-purple-500' },
    { label: 'Rec. Clicks', value: data.recommendationClicks, icon: MousePointer, color: 'text-amber-500' },
    { label: 'Conversions', value: data.marketplaceConversions, icon: ShoppingCart, color: 'text-red-500' },
    { label: 'Engagement Rate', value: `${data.engagementRate}%`, icon: TrendingUp, color: 'text-cyan-500' },
    { label: 'Challenge Rate', value: `${data.challengeCompletionRate}%`, icon: Trophy, color: 'text-orange-500' },
    { label: 'Revenue Projection', value: `$${data.revenueProjection?.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Analytics Dashboard</h1>
        <p className="text-gray-500 mt-1">Platform performance and user insights</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {widgets.map((w) => (
          <div key={w.label} className="stat-card">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{w.label}</span>
              <w.icon className={`w-4 h-4 ${w.color}`} />
            </div>
            <span className="text-2xl font-bold">{w.value}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold mb-4">User Segmentation by Readiness Score</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.userSegmentation} dataKey="count" nameKey="segment" cx="50%" cy="50%" outerRadius={90} label={({ segment, count }) => `${segment}: ${count}`}>
                {data.userSegmentation?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4">Event Breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.eventBreakdown} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="event_type" type="category" width={140} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {data.eventBreakdown?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-4">Revenue by Product</h3>
        {data.revenueByProduct?.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.revenueByProduct}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="annual_revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Annual Revenue" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-gray-500">No conversion data yet</p>
        )}
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-2">Platform Summary</h3>
        <p className="text-sm text-gray-500">Total analytics events tracked: <strong>{data.totalEvents}</strong></p>
      </div>
    </div>
  );
}
