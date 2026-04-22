'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, ShoppingBag, MapPin, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../utils/api';

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (error) {
      console.error('Failed to fetch products', error);
      showToast('Failed to fetch products. Check server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    const interval = setInterval(fetchProducts, 5000); // Polling for updates
    return () => clearInterval(interval);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleReserve = async (productId) => {
    setReserving(productId);
    const userId = `user-${Math.random().toString(36).substr(2, 9)}`; // Dummy user ID
    
    try {
      const res = await api.post(`/products/${productId}/reserve`, { userId });
      showToast(`Reserved successfully! Lock acquired.`, 'success');
      fetchProducts(); // Refresh immediately
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to reserve item.';
      showToast(msg, 'error');
    } finally {
      setReserving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="relative">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 right-4 p-4 rounded-xl shadow-lg border flex items-center space-x-3 z-50 ${
              toast.type === 'success' 
                ? 'bg-emerald-950/80 border-emerald-800 text-emerald-200' 
                : 'bg-rose-950/80 border-rose-800 text-rose-200'
            } backdrop-blur-md`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">Discover Products</h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Experience our high-performance distributed inventory system. Try reserving items simultaneously to test the Redis distributed locks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group relative bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-colors"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="p-6 relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-slate-800/80 rounded-xl">
                  <Package className="w-6 h-6 text-indigo-400" />
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  product.total_stock > 10 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                  product.total_stock > 0 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                  'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}>
                  {product.total_stock} in stock
                </div>
              </div>

              <h3 className="text-xl font-bold text-slate-100 mb-2">{product.name}</h3>
              
              <div className="space-y-3 mb-6">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center">
                  <MapPin className="w-3 h-3 mr-1" /> Warehouses
                </h4>
                {Object.entries(product.warehouse_distribution).map(([city, stock]) => (
                  <div key={city} className="flex justify-between text-sm">
                    <span className="text-slate-400">{city}</span>
                    <span className="text-slate-300 font-medium">{stock}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleReserve(product.id)}
                disabled={reserving === product.id || product.total_stock <= 0}
                className={`w-full py-3 px-4 rounded-xl font-medium flex items-center justify-center transition-all ${
                  product.total_stock <= 0
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 active:scale-[0.98]'
                }`}
              >
                {reserving === product.id ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Reserve Item
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
