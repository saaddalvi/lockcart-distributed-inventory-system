'use client';

import { useState, useEffect } from 'react';
import { Activity, Server, AlertTriangle, Box } from 'lucide-react';
import api from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [statsRes, healthRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/health')
      ]);
      setStats(statsRes.data);
      setHealth(healthRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  if (loading || !stats || !health) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Admin Dashboard</h1>
        <p className="text-slate-400">System overview and node health status.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium">Total Global Stock</h3>
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <Box className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <p className="text-4xl font-bold text-slate-100">{stats.totalStock}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium">Node Health</h3>
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(health).map(([node, status]) => (
              <div key={node} className="flex flex-col items-center p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                <Server className={`w-6 h-6 mb-2 ${status === 'Live' ? 'text-emerald-500' : 'text-rose-500'}`} />
                <span className="text-xs font-semibold text-slate-300 mb-1">{node}</span>
                <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                  status === 'Live' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}>
                  {status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Warehouse Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 text-slate-100 border-b border-slate-800 pb-2">Warehouse Distribution</h3>
          <div className="space-y-4">
            {Object.entries(stats.warehouseStock).map(([warehouse, count]) => (
              <div key={warehouse}>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300 font-medium">{warehouse}</span>
                  <span className="text-slate-400">{count} units</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div 
                    className="bg-indigo-500 h-2 rounded-full" 
                    style={{ width: `${Math.min((count / stats.totalStock) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center space-x-2 mb-4 border-b border-slate-800 pb-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-slate-100">Low Stock Alerts</h3>
          </div>
          {stats.lowStockAlerts.length === 0 ? (
            <p className="text-slate-500 italic py-4">No low stock alerts.</p>
          ) : (
            <div className="space-y-3">
              {stats.lowStockAlerts.map(alert => (
                <div key={alert.id} className="flex justify-between items-center p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg">
                  <span className="font-medium text-amber-200">{alert.name}</span>
                  <span className="text-amber-500 font-bold bg-amber-500/10 px-2 py-1 rounded">
                    {alert.total_stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
