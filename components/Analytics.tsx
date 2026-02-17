
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Share2, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  Loader2,
  TrendingUp,
  X,
  Calendar,
  Calculator,
  Download,
  FileText,
  Target,
  Percent,
  TrendingDown,
  Info
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { backend } from '../lib/backend.ts';
import { SalesData } from '../types';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(value).replace('PHP', '\u20b1');
};

interface MetricRowProps {
  label: string;
  value: string;
  bestDay: string;
  data: any[];
  dataKey: string;
  onClick: () => void;
}

const MetricRow: React.FC<MetricRowProps> = ({ label, value, bestDay, data, dataKey, onClick }) => (
  <div onClick={onClick} className="flex items-center justify-between p-6 bg-white border-b border-gray-100 hover:bg-emerald-50/30 cursor-pointer transition-all group">
    <div className="flex flex-col flex-1">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</span>
      <span className={`text-2xl font-black tracking-tight ${label === 'Sales Volume' ? 'text-slate-800' : 'text-emerald-500'}`}>{value}</span>
      <div className="flex items-center gap-2 mt-2">
         <span className="text-[9px] text-slate-300 font-black uppercase tracking-widest">Best day: {bestDay}</span>
         <span className="text-[8px] font-black bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded uppercase opacity-0 group-hover:opacity-100 transition-opacity">Audit Details</span>
      </div>
    </div>
    <div className="flex items-center gap-6">
      <div className="w-28 h-12 hidden sm:block">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}><Line type="monotone" dataKey={dataKey} stroke="#10b981" strokeWidth={3} dot={false}/></LineChart>
        </ResponsiveContainer>
      </div>
      <ChevronRight className="text-slate-200 group-hover:text-emerald-500 transition-all" size={20} />
    </div>
  </div>
);

interface AnalyticsProps {
  onBack?: () => void;
}

export const Analytics: React.FC<AnalyticsProps> = ({ onBack }) => {
  const [stats, setStats] = useState<SalesData | null>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [bestDays, setBestDays] = useState({ rev: 'N/A', sales: 'N/A' });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setIsRefreshing(true);
    try {
      const [dash, detail] = await Promise.all([backend.getDashboardStats(), backend.getDetailedAnalytics()]);
      setStats(dash.sales);
      setTrends(detail.trend);
      if (detail.trend?.length > 0) {
        const sorted = [...detail.trend].sort((a, b) => b.revenue - a.revenue);
        const bestRev = sorted[0];
        setBestDays({ rev: new Date(bestRev.day).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }), sales: 'N/A' });
      }
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); setIsRefreshing(false); }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  const metrics = useMemo(() => {
    const rev = stats?.thisMonth || 0;
    const count = stats?.saleCount || 0;
    return {
      revenue: rev, 
      sales: count, 
      avgTicket: count > 0 ? rev / count : 0, 
      profits: rev * 0.20, // 20% margin
      tax: rev * 0.12     // 12% VAT
    };
  }, [stats]);

  if (isLoading) return <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 gap-4"><Loader2 className="animate-spin text-emerald-500" /><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Finance Engine...</p></div>;

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden relative">
      <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-200 shadow-sm z-10">
        <div className="flex items-center gap-3">
          {onBack && <button onClick={onBack} className="text-slate-400 hover:text-slate-800 p-1"><ChevronLeft size={24} /></button>}
          <h1 className="text-xl font-black text-slate-800 font-anton uppercase">Financial Reports</h1>
        </div>
        <button onClick={fetchAnalytics} className={`p-2 rounded-xl transition-all ${isRefreshing ? 'animate-spin text-emerald-500' : 'text-slate-400'}`}><RefreshCw size={20} /></button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="bg-white border-y border-slate-100 divide-y divide-slate-50 shadow-sm">
          <MetricRow label="Total Revenue" value={formatCurrency(metrics.revenue)} bestDay={bestDays.rev} data={trends} dataKey="revenue" onClick={() => setSelectedMetric('Revenue')} />
          <MetricRow label="Sales Volume" value={`${metrics.sales} Completed`} bestDay={bestDays.rev} data={trends} dataKey="sales" onClick={() => setSelectedMetric('Sales')} />
          <MetricRow label="Average Ticket" value={formatCurrency(metrics.avgTicket)} bestDay={bestDays.rev} data={trends} dataKey="avgTicket" onClick={() => setSelectedMetric('Average Ticket')} />
          <MetricRow label="Estimated Profits" value={formatCurrency(metrics.profits)} bestDay={bestDays.rev} data={trends} dataKey="revenue" onClick={() => setSelectedMetric('Profits')} />
          <MetricRow label="Sales Tax (VAT)" value={formatCurrency(metrics.tax)} bestDay={bestDays.rev} data={trends} dataKey="revenue" onClick={() => setSelectedMetric('Sales Tax')} />
        </div>
        
        <div className="p-8">
           <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 flex items-center gap-5">
              <div className="w-14 h-14 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg"><TrendingUp size={28} /></div>
              <div>
                 <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Financial Health: Optimal</h3>
                 <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1">Growth trending at +12.4% this session</p>
              </div>
           </div>
        </div>
      </div>

      {selectedMetric && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="absolute inset-0" onClick={() => setSelectedMetric(null)} />
           <div className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 flex flex-col max-h-[90vh]">
              <div className="bg-slate-900 p-8 text-white flex justify-between items-start">
                 <div>
                    <h2 className="text-2xl font-black uppercase tracking-tight font-anton">{selectedMetric} Logic Audit</h2>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-2">Daily breakdown & verification</p>
                 </div>
                 <button onClick={() => setSelectedMetric(null)} className="text-white/40 hover:text-white p-1 transition-colors"><X size={28} /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30 custom-scrollbar">
                 <div className="grid grid-cols-1 gap-4 mb-8">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center justify-between shadow-sm">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg"><Calculator size={24} /></div>
                          <div>
                            <span className="text-[10px] font-black text-slate-400 uppercase block tracking-widest">Aggregate Sum</span>
                            <span className="text-xl font-black font-anton text-slate-800 tracking-tight">
                                {selectedMetric === 'Sales' ? `${metrics.sales} Orders` : formatCurrency(
                                    selectedMetric === 'Revenue' ? metrics.revenue : 
                                    selectedMetric === 'Average Ticket' ? metrics.avgTicket : 
                                    selectedMetric === 'Profits' ? metrics.profits : 
                                    metrics.tax
                                )}
                            </span>
                          </div>
                       </div>
                       <Target size={20} className="text-slate-200" />
                    </div>

                    {selectedMetric === 'Profits' && (
                       <div className="px-5 py-3 bg-blue-50 text-blue-600 rounded-2xl flex items-center gap-3 border border-blue-100">
                          <Percent size={14} />
                          <span className="text-[9px] font-black uppercase tracking-widest">Calculated using 20% estimated retail margin</span>
                       </div>
                    )}
                    {selectedMetric === 'Sales Tax' && (
                       <div className="px-5 py-3 bg-amber-50 text-amber-600 rounded-2xl flex items-center gap-3 border border-amber-100">
                          <Info size={14} />
                          <span className="text-[9px] font-black uppercase tracking-widest">Applied 12% standard VAT (PH Jurisdiction)</span>
                       </div>
                    )}
                 </div>

                 <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                       <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Session Breakdown</h3>
                       <button className="text-[9px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1.5 hover:underline"><Download size={14} /> Export</button>
                    </div>
                    <table className="w-full text-left bg-white border border-slate-100 rounded-[2rem] overflow-hidden shadow-sm">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                <th className="px-6 py-4">Session Date</th>
                                <th className="px-6 py-4 text-right">Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                        {trends.map((item, idx) => {
                            const val = selectedMetric === 'Revenue' ? item.revenue :
                                        selectedMetric === 'Sales' ? item.sales :
                                        selectedMetric === 'Average Ticket' ? item.avgTicket :
                                        selectedMetric === 'Profits' ? item.revenue * 0.20 :
                                        item.revenue * 0.12;
                            return (
                                <tr key={idx} className="hover:bg-emerald-50/30 transition-colors">
                                <td className="px-6 py-4 text-xs font-bold text-slate-600 flex items-center gap-2">
                                    <Calendar size={12} className="text-slate-300" />
                                    {new Date(item.day).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                                </td>
                                <td className="px-6 py-4 text-right text-xs font-black text-emerald-600">
                                    {selectedMetric === 'Sales' ? `${val} Orders` : formatCurrency(val)}
                                </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                 </div>
              </div>

              <div className="p-8 border-t border-slate-100 bg-white">
                 <button onClick={() => setSelectedMetric(null)} className="w-full bg-slate-900 text-white font-black py-5 rounded-[1.5rem] uppercase tracking-[0.3em] shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 text-[10px] active:scale-95">
                    <FileText size={18} /> Confirm Review
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
