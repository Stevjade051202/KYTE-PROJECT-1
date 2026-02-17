import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Share, 
  Download, 
  Plus, 
  ChevronRight, 
  User, 
  TrendingUp, 
  ShoppingBag, 
  Loader2, 
  Edit2, 
  Phone, 
  MapPin, 
  X,
  CheckCircle2,
  Calendar,
  DollarSign,
  Copy,
  ExternalLink,
  Wallet,
  Banknote,
  CreditCard
} from 'lucide-react';
import { backend } from '../lib/backend.ts';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price).replace('PHP', '\u20b1');
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return 'No purchases yet';
  return new Date(dateStr).toLocaleDateString('en-PH', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // View/Edit State
  const [viewingCustomer, setViewingCustomer] = useState<any | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getCustomers();
      setCustomers(data);
    } catch (err) {
      console.error("Failed to fetch customers:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    
    setIsSaving(true);
    try {
      await backend.updateCustomer(editingCustomer);
      await fetchCustomers();
      setEditingCustomer(null);
      // If we were viewing the same customer, update the view state too
      if (viewingCustomer && viewingCustomer.id === editingCustomer.id) {
        setViewingCustomer(editingCustomer);
      }
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (err) {
      console.error("Failed to update customer:", err);
      alert("Failed to save changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone_number && c.phone_number.includes(searchTerm))
    );
  }, [customers, searchTerm]);

  const totalReceivables = 0; 
  const totalStoreCredits = 0;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add a small "copied" toast here
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[300] bg-slate-900 text-white px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-6 duration-500">
           <CheckCircle2 className="text-emerald-400" size={24} />
           <span className="text-[11px] font-black uppercase tracking-[0.2em]">Customer Profile Updated</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">
          Customers ({customers.length})
        </h1>
        <div className="flex items-center gap-4">
          <button className="text-gray-500 hover:text-gray-700">
            <Share size={22} />
          </button>
          <button className="text-gray-500 hover:text-gray-700">
            <Download size={22} />
          </button>
          <button onClick={fetchCustomers} className="text-kyte-brightGreen hover:text-emerald-400 transition-colors">
            <Plus size={28} />
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white px-4 py-4 border-b border-gray-100 space-y-4">
        <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 flex items-center gap-3 shadow-sm focus-within:border-kyte-brightGreen transition-all">
          <Search size={18} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by name or phone number" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-gray-800 text-sm font-medium outline-none placeholder-gray-300"
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button className="px-3 py-1 rounded-full border border-gray-300 text-[10px] font-bold text-gray-400 uppercase tracking-wide hover:border-gray-400 hover:text-gray-500 transition-colors">
            Receivables
          </button>
          <button className="px-3 py-1 rounded-full border border-gray-300 text-[10px] font-bold text-gray-400 uppercase tracking-wide hover:border-gray-400 hover:text-gray-500 transition-colors">
            Store credits
          </button>
        </div>
      </div>

      {/* Customer List */}
      <div className="flex-1 overflow-y-auto bg-white custom-scrollbar">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-emerald-500 mb-4" size={32} />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loading Customers...</p>
          </div>
        ) : filteredCustomers.length > 0 ? (
          filteredCustomers.map((customer) => (
            <div 
              key={customer.id}
              onClick={() => setViewingCustomer(customer)}
              className="p-5 border-b border-gray-50 hover:bg-emerald-50/30 cursor-pointer flex items-center justify-between group transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shadow-lg group-hover:scale-110 transition-transform flex-shrink-0">
                  {customer.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-black text-slate-800 uppercase tracking-tight truncate">{customer.name}</span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      <ShoppingBag size={10} /> {customer.total_orders || 0} Orders
                    </span>
                    {customer.phone_number && (
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                        <Phone size={10} /> {customer.phone_number}
                      </span>
                    )}
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Spent: {formatPrice(customer.total_spent || 0)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingCustomer({...customer});
                  }}
                  className="p-3 bg-slate-50 text-slate-400 hover:bg-emerald-500 hover:text-white rounded-xl transition-all active:scale-90"
                >
                  <Edit2 size={16} />
                </button>
                <ChevronRight className="text-gray-300 group-hover:text-emerald-500 transition-colors" size={18} />
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300">
             <User size={64} className="opacity-10 mb-6" />
             <p className="font-black uppercase tracking-[0.25em] text-[10px]">No matches found</p>
          </div>
        )}
      </div>

      {/* Customer Detail View Modal */}
      {viewingCustomer && !editingCustomer && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setViewingCustomer(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            {/* Header / Banner */}
            <div className="bg-[#1e2532] p-8 text-white relative">
              <div className="flex justify-between items-start mb-6">
                <div className="w-20 h-20 rounded-3xl bg-white text-slate-900 flex items-center justify-center font-black text-2xl shadow-xl">
                  {viewingCustomer.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setEditingCustomer({...viewingCustomer})}
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-emerald-500 transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => setViewingCustomer(null)}
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
              <h2 className="text-3xl font-black uppercase tracking-tighter">{viewingCustomer.name}</h2>
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                Active Customer Profile
              </p>
            </div>

            {/* Information Grid */}
            <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {/* Contact & Location */}
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Phone Contact</label>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <Phone size={18} className="text-emerald-500" />
                      <span className="text-sm font-black text-slate-800">{viewingCustomer.phone_number || 'Not provided'}</span>
                    </div>
                    {viewingCustomer.phone_number && (
                      <button onClick={() => copyToClipboard(viewingCustomer.phone_number)} className="text-slate-300 hover:text-emerald-500 transition-colors">
                        <Copy size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Home Address</label>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 flex items-start justify-between group">
                    <div className="flex items-start gap-3">
                      <MapPin size={18} className="text-emerald-500 mt-0.5" />
                      <span className="text-sm font-bold text-slate-800 leading-relaxed">
                        {viewingCustomer.home_address || 'No address saved for this profile.'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-3xl">
                  <div className="flex items-center gap-2 text-emerald-600 mb-2">
                    <ShoppingBag size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Orders</span>
                  </div>
                  <p className="text-2xl font-black text-slate-800">{viewingCustomer.total_orders || 0}</p>
                </div>
                <div className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-3xl">
                  <div className="flex items-center gap-2 text-emerald-600 mb-2">
                    <TrendingUp size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Total Spent</span>
                  </div>
                  <p className="text-xl font-black text-slate-800">{formatPrice(viewingCustomer.total_spent || 0)}</p>
                </div>
              </div>

              {/* Spending Breakdown */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Spending Breakdown</label>
                <div className="grid grid-cols-3 gap-3">
                   <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
                      <div className="text-emerald-500 mb-2 flex justify-center"><Banknote size={16} /></div>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Cash</span>
                      <span className="text-[11px] font-black text-slate-800">{formatPrice(viewingCustomer.total_spent_cash || 0)}</span>
                   </div>
                   <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
                      <div className="text-blue-500 mb-2 flex justify-center"><Wallet size={16} /></div>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">GCash</span>
                      <span className="text-[11px] font-black text-slate-800">{formatPrice(viewingCustomer.total_spent_gcash || 0)}</span>
                   </div>
                   <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
                      <div className="text-indigo-500 mb-2 flex justify-center"><CreditCard size={16} /></div>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Other</span>
                      <span className="text-[11px] font-black text-slate-800">{formatPrice(viewingCustomer.total_spent_other || 0)}</span>
                   </div>
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <div className="flex items-center gap-3 text-slate-400 mb-2">
                  <Calendar size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Last Purchase</span>
                </div>
                <p className="text-sm font-black text-slate-800">
                  {formatDate(viewingCustomer.last_purchase_at)}
                </p>
              </div>
            </div>

            <div className="p-8 pt-0">
               <button 
                onClick={() => setViewingCustomer(null)}
                className="w-full bg-slate-900 text-white font-black py-5 rounded-[1.5rem] text-[11px] uppercase tracking-[0.25em] shadow-xl hover:bg-slate-800 active:scale-[0.98] transition-all"
               >
                 Close Directory Profile
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCustomer && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => !isSaving && setEditingCustomer(null)} />
           <div className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
              {/* Modal Header */}
              <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
                 <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter">Edit Profile</h2>
                    <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mt-1">Update customer directory info</p>
                 </div>
                 <button 
                  onClick={() => setEditingCustomer(null)}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                 >
                    <X size={20} />
                 </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleUpdateCustomer} className="p-8 space-y-6">
                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Customer Name</label>
                    <div className="relative">
                       <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                       <input 
                        type="text" 
                        required
                        value={editingCustomer.name}
                        onChange={(e) => setEditingCustomer({...editingCustomer, name: e.target.value})}
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-black text-slate-800 focus:bg-white focus:border-emerald-500 outline-none transition-all uppercase"
                       />
                    </div>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Phone Number</label>
                    <div className="relative">
                       <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                       <input 
                        type="tel" 
                        placeholder="e.g. 0912 345 6789"
                        value={editingCustomer.phone_number || ''}
                        onChange={(e) => setEditingCustomer({...editingCustomer, phone_number: e.target.value})}
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-black text-slate-800 focus:bg-white focus:border-emerald-500 outline-none transition-all"
                       />
                    </div>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Home Address</label>
                    <div className="relative">
                       <MapPin size={18} className="absolute left-4 top-6 text-slate-300" />
                       <textarea 
                        rows={3}
                        placeholder="Detailed delivery address..."
                        value={editingCustomer.home_address || ''}
                        onChange={(e) => setEditingCustomer({...editingCustomer, home_address: e.target.value})}
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none transition-all resize-none"
                       />
                    </div>
                 </div>

                 <div className="pt-4">
                    <button 
                      type="submit"
                      disabled={isSaving}
                      className="w-full bg-emerald-500 text-white font-black py-5 rounded-[1.5rem] text-[11px] uppercase tracking-[0.25em] shadow-2xl shadow-emerald-500/30 hover:bg-emerald-400 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {isSaving ? <Loader2 size={20} className="animate-spin" /> : 'Confirm Profile Changes'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* Footer Summary */}
      <div className="bg-kyte-card text-white px-8 py-5 flex items-center justify-between border-t border-gray-700 shadow-[0_-10px_30px_rgba(0,0,0,0.1)]">
        <div className="flex flex-col">
          <span className="text-[9px] text-white/40 font-black uppercase tracking-widest mb-1">Total Receivables</span>
          <span className="text-sm font-black text-rose-400">-{formatPrice(totalReceivables)}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[9px] text-white/40 font-black uppercase tracking-widest mb-1">Store credits</span>
          <span className="text-sm font-black text-emerald-400">{formatPrice(totalStoreCredits)}</span>
        </div>
      </div>
    </div>
  );
};