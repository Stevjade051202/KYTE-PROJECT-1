
import React, { useState, useEffect } from 'react';
import { Search, Share, Filter, Plus, User, ChevronDown, Camera, MoreHorizontal, Loader2, Wallet, Banknote, CreditCard, ChevronLeft } from 'lucide-react';
import { backend } from '../lib/backend.ts';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(value);
};

interface TransactionsProps {
  onBack?: () => void;
}

export const Transactions: React.FC<TransactionsProps> = ({ onBack }) => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getTransactions();
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const todayTotal = transactions
    .filter(t => t.created_at.startsWith(new Date().toISOString().split('T')[0]))
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const getPaymentBadge = (method?: string) => {
    switch(method) {
      case 'GCASH': return <span className="text-[8px] font-black bg-blue-100 text-blue-600 px-2 py-0.5 rounded tracking-widest flex items-center gap-1"><Wallet size={10} /> GCASH</span>;
      case 'CASH': return <span className="text-[8px] font-black bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded tracking-widest flex items-center gap-1"><Banknote size={10} /> CASH</span>;
      case 'OTHER': return <span className="text-[8px] font-black bg-slate-100 text-slate-600 px-2 py-0.5 rounded tracking-widest flex items-center gap-1"><CreditCard size={10} /> OTHER</span>;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="text-gray-400 hover:text-gray-800 transition-all p-1 active:scale-90">
              <ChevronLeft size={24} />
            </button>
          )}
          <h1 className="text-xl font-medium text-gray-800">Transactions</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="text-gray-500 hover:text-gray-700"><Share size={22} /></button>
          <button className="text-gray-500 hover:text-gray-700"><Filter size={22} /></button>
          <button onClick={fetchTransactions} className="bg-emerald-500 hover:bg-emerald-400 text-white w-9 h-9 rounded-md flex items-center justify-center shadow-sm transition-colors">
            <Plus size={24} />
          </button>
        </div>
      </div>

      <div className="bg-white px-4 py-4 border-b border-gray-100 space-y-4">
        <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 flex items-center gap-3 shadow-sm focus-within:border-kyte-brightGreen transition-all">
          <Search size={18} className="text-gray-400" />
          <input type="text" placeholder="Search transactions..." className="w-full bg-transparent text-gray-800 text-sm font-medium outline-none placeholder-gray-300" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 custom-scrollbar">
        <div className="px-4 py-4">
          <h2 className="text-lg font-medium text-gray-800">Financial Log</h2>
          <p className="text-sm text-gray-400 font-light">{transactions.length} processed entries</p>
        </div>

        <div className="bg-white border-t border-b border-gray-100">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={32} /></div>
          ) : (
            transactions.map((tx, index) => (
              <div key={tx.id} className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${index !== transactions.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    <div className="text-emerald-500 mt-0.5"><Camera size={18} /></div>
                    <span className="font-bold text-gray-800 text-base">{formatCurrency(tx.amount)}</span>
                    <span className="text-xs text-gray-300 font-light">by {tx.salesperson_name}</span>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1.5">
                    <div className="text-xs font-bold text-gray-300 mb-0.5">
                      {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    {getPaymentBadge(tx.payment_method)}
                  </div>
                </div>
                <div className="text-sm text-gray-600 mb-1 pl-7">{tx.items_summary}</div>
                <div className="flex items-center gap-2 pl-7">
                  <User size={14} className="text-gray-400" />
                  <span className="text-xs font-medium text-gray-600">{tx.customer_name}</span>
                </div>
              </div>
            ))
          )}
          {!isLoading && transactions.length === 0 && <div className="p-10 text-center text-slate-300 uppercase tracking-widest text-xs font-black">No transaction history</div>}
        </div>
      </div>

      <div className="bg-kyte-card text-white px-4 py-3 border-t border-gray-700">
        <h3 className="font-bold text-base text-white mb-0.5">Today Total</h3>
        <p className="text-sm text-gray-300 font-light">{formatCurrency(todayTotal)}</p>
      </div>
    </div>
  );
};
