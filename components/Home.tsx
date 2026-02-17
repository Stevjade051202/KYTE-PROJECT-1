import React, { useEffect, useState } from 'react';
import { SalesCard, StockCard } from './StatCards.tsx';
import { Bell, Info, AlertTriangle, RefreshCw } from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { Product } from '../types';

interface HomeProps {
  onNavigate: (view: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const [outOfStockItems, setOutOfStockItems] = useState<Product[]>([]);
  const [lowStockItems, setLowStockItems] = useState<Product[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStockAlerts = async () => {
    setIsRefreshing(true);
    try {
      const products = await backend.getProducts();
      setOutOfStockItems(products.filter(p => p.stock <= 0));
      setLowStockItems(products.filter(p => p.stock > 0 && p.stock <= 5));
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStockAlerts();
    const interval = setInterval(fetchStockAlerts, 60000); // Auto refresh every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 h-full bg-slate-50 overflow-y-auto custom-scrollbar">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-10 space-y-6 sm:space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 sm:gap-8">
          <SalesCard onNavigate={onNavigate} />
          <StockCard onNavigate={onNavigate} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* DYNAMIC NOTIFICATIONS */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2">
                <Bell size={16} className="text-[#1e4cd7]" />
                Recent Inventory Alerts
              </h3>
              <button 
                onClick={fetchStockAlerts}
                className={`text-slate-400 hover:text-[#1e4cd7] transition-all ${isRefreshing ? 'animate-spin' : ''}`}
              >
                <RefreshCw size={14} />
              </button>
            </div>
            
            <div className="space-y-4">
              {outOfStockItems.length === 0 && lowStockItems.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No critical stock issues</p>
                </div>
              ) : (
                <>
                  {outOfStockItems.map(item => (
                    <NotificationItem 
                      key={item.id}
                      icon={XCircleIcon} 
                      color="text-rose-500" 
                      bg="bg-rose-50" 
                      title={`${item.name} is OUT OF STOCK`} 
                      time="Action Required" 
                    />
                  ))}
                  {lowStockItems.map(item => (
                    <NotificationItem 
                      key={item.id}
                      icon={AlertTriangle} 
                      color="text-orange-500" 
                      bg="bg-orange-50" 
                      title={`Low Stock: ${item.name} (${item.stock} left)`} 
                      time="Restock Soon" 
                    />
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Ongoing Orders</h3>
              <span className="text-[10px] font-black text-[#1e4cd7] bg-blue-50 px-2 py-0.5 rounded tracking-widest uppercase">Live</span>
            </div>
            <div className="h-28 flex flex-col items-center justify-center border-2 border-dashed border-slate-50 rounded-2xl mt-4">
              <p className="text-slate-300 text-[10px] font-black uppercase tracking-[0.2em]">No active orders</p>
            </div>
          </div>
        </div>
        
        <div className="h-20 lg:h-8"></div>
      </div>
    </div>
  );
};

const XCircleIcon = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
);

const NotificationItem: React.FC<{ icon: any, color: string, bg: string, title: string, time: string }> = ({ icon: Icon, color, bg, title, time }) => (
  <div className="flex items-center gap-4 group cursor-pointer hover:translate-x-1 transition-transform border-b border-slate-50 pb-3 last:border-0 last:pb-0">
    <div className={`w-10 h-10 rounded-xl ${bg} ${color} flex items-center justify-center flex-shrink-0`}>
      <Icon size={18} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs font-bold text-slate-800 line-clamp-1 uppercase tracking-tight">{title}</p>
      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{time}</p>
    </div>
  </div>
);