import React, { useEffect, useState } from 'react';
import { Eye, HelpCircle, Plus, Sparkles, PieChart as PieChartIcon, RefreshCw } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { backend } from '../lib/backend.ts';
import { SalesData, StockData } from '../types';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(value).replace('PHP', '\u20b1');
};

interface CardProps {
  onNavigate?: (view: string) => void;
}

export const SalesCard: React.FC<CardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<SalesData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    setIsRefreshing(true);
    const data = await backend.getDashboardStats();
    setStats(data.sales);
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Auto refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (!stats) return <div className="h-64 bg-kyte-card rounded-2xl animate-pulse" />;

  return (
    <div className="bg-kyte-card rounded-2xl text-white p-6 relative overflow-hidden shadow-2xl transition-all duration-500">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-black text-xs uppercase tracking-[0.2em] opacity-60">Sales Summary</h3>
          {isRefreshing && <RefreshCw size={12} className="animate-spin text-kyte-brightGreen" />}
        </div>
        <button onClick={fetchData} className="text-kyte-brightGreen hover:text-emerald-300 active:scale-90 transition-transform">
          <Eye size={20} />
        </button>
      </div>

      <div className="flex flex-col items-center mt-6 mb-10">
        <span className="text-[10px] uppercase tracking-[0.3em] font-black text-white/40 mb-2">Total Today</span>
        <h1 className="text-4xl sm:text-5xl font-black mb-1 tracking-tighter transition-all duration-500">
          {formatCurrency(stats.today)}
        </h1>
        <p className="text-xs text-white/50 mb-6 uppercase tracking-widest font-bold">
          <span className="text-kyte-brightGreen">{stats.saleCount}</span> completed sales
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
            <span className="block text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Yesterday</span>
            <span className="text-sm font-bold">{formatCurrency(stats.yesterday)}</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
            <span className="block text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">This Month</span>
            <span className="text-sm font-bold">{formatCurrency(stats.thisMonth)}</span>
          </div>
        </div>
      </div>

      <button 
        onClick={() => onNavigate?.('analytics')}
        className="w-full bg-kyte-brightGreen hover:bg-emerald-400 text-kyte-darker font-black py-4 rounded-xl transition-all text-xs uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
      >
        View Detailed Reports
      </button>
    </div>
  );
};

export const StockCard: React.FC<CardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<StockData | null>(null);

  useEffect(() => {
    backend.getDashboardStats().then(data => setStats(data.stock));
  }, []);

  if (!stats) return <div className="h-96 bg-white rounded-3xl animate-pulse" />;

  const PIE_DATA = [
    { name: 'In Stock', value: stats.availableItems, color: '#10b981' },
    { name: 'Registered', value: stats.registeredProducts, color: '#3b82f6' }
  ];

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden relative">
      <div className="bg-[#1e2532] text-white p-6 sm:p-8">
        <div className="flex justify-between items-start mb-6">
           <h3 className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Stock Status</h3>
           <button className="text-white/20 hover:text-white transition-colors"><HelpCircle size={18} /></button>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch gap-4 sm:gap-0 border border-white/10 rounded-2xl overflow-hidden mb-8">
          <div className="flex-1 bg-white/5 p-6 text-center flex flex-col justify-center items-center sm:border-r border-white/10">
            <span className="text-3xl font-black mb-1 transition-all">{stats.registeredProducts}</span>
            <span className="text-[9px] uppercase text-white/40 font-black leading-tight tracking-[0.2em]">Items Registered</span>
          </div>
          <div className="flex-[1.5] bg-white/5 p-6 text-center flex flex-col justify-center items-center">
            <span className="text-[9px] text-white/30 mb-2 uppercase tracking-[0.2em] font-black">Valuation in stock</span>
            <span className="text-2xl sm:text-3xl font-black tracking-tight transition-all">{formatCurrency(stats.amountInStock)}</span>
          </div>
        </div>

        <button 
          onClick={() => onNavigate?.('new-product')}
          className="w-full bg-[#34d399] hover:bg-emerald-400 text-slate-900 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/10 active:scale-[0.98] text-xs uppercase tracking-[0.2em]"
        >
          <Plus size={18} strokeWidth={3} />
          New Product
        </button>
      </div>

      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-8">
          <h4 className="font-black text-slate-800 text-sm uppercase tracking-widest">Inventory Distribution</h4>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-10 mb-10">
          <div className="w-44 h-44 sm:w-48 sm:h-48 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={0} outerRadius={80} paddingAngle={0} dataKey="value" stroke="none">
                  {PIE_DATA.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-4 flex-1 w-full">
            {PIE_DATA.map((item) => (
              <div key={item.name} className="flex items-center gap-3 group">
                <span className="w-3 h-3 rounded-full flex-shrink-0 shadow-sm" style={{ backgroundColor: item.color }}></span>
                <div className="flex flex-col">
                   <span className="text-slate-400 text-[9px] font-black uppercase tracking-widest">{item.name}</span>
                   <span className="text-sm font-bold text-slate-800">{item.value} units</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center pt-8 border-t border-slate-50">
          <p className="text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed font-bold uppercase tracking-widest opacity-60 mb-6">Real-time inventory valuation synced.</p>
          <button 
            onClick={() => onNavigate?.('analytics')}
            className="w-full max-w-xs mx-auto border-2 border-slate-100 text-slate-400 font-black py-3 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest active:scale-95"
          >
            <PieChartIcon size={16} />
            Inventory Audit
          </button>
        </div>
      </div>
    </div>
  );
};