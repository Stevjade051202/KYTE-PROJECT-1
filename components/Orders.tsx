
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Share, 
  Filter, 
  Plus, 
  Clock, 
  User, 
  ChevronDown, 
  FileText,
  Loader2,
  Wallet,
  Banknote,
  CreditCard,
  ChevronLeft,
  Printer,
  X,
  CheckCircle2,
  Scan
} from 'lucide-react';
import { backend } from '../lib/backend.ts';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price);
};

interface OrdersProps {
  onBack?: () => void;
}

export const Orders: React.FC<OrdersProps> = ({ onBack }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getOrders();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const todayOrders = orders.filter(o => {
    const today = new Date().toISOString().split('T')[0];
    return o.created_at.startsWith(today);
  });

  const todayTotal = todayOrders.reduce((acc, o) => acc + Number(o.total_price), 0);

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
          <h1 className="text-xl font-medium text-gray-800">Orders ({orders.length})</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="text-gray-500 hover:text-gray-700"><Share size={22} /></button>
          <button className="text-gray-500 hover:text-gray-700"><Filter size={22} /></button>
          <button onClick={fetchOrders} className="bg-kyte-brightGreen hover:bg-emerald-400 text-white p-1.5 rounded-md shadow-sm transition-colors">
            <Plus size={24} />
          </button>
        </div>
      </div>

      <div className="bg-white px-4 py-4 border-b border-gray-200 space-y-4">
        <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 flex items-center gap-3 shadow-sm focus-within:border-kyte-brightGreen transition-all">
          <Search size={18} className="text-gray-400" />
          <input type="text" placeholder="Search orders..." className="w-full bg-transparent text-gray-800 text-sm font-medium outline-none placeholder-gray-300" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-4">
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-700">Recent History</h2>
            <p className="text-sm text-gray-400 font-light">{todayOrders.length} orders today, {formatPrice(todayTotal)}</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="animate-spin text-emerald-500" size={32} />
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
              {orders.map((order, index) => (
                <div key={order.id} className={`p-4 flex flex-col gap-1 hover:bg-gray-50 transition-colors relative group ${index !== orders.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-gray-600" />
                      <span className="font-bold text-gray-800 text-lg">{formatPrice(order.total_price)}</span>
                      <span className="text-xs text-gray-400 font-light">by {order.salesperson_name}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <div className="text-xs font-semibold text-gray-400">
                        {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="flex items-center gap-2">
                        {getPaymentBadge(order.payment_method)}
                        <button 
                          onClick={() => setSelectedOrder(order)}
                          className="p-1.5 bg-slate-100 text-slate-500 rounded hover:bg-emerald-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Printer size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-start mt-0.5">
                    <p className="text-sm text-gray-600 truncate pr-4 max-w-[70%]">{order.items_summary}</p>
                    <span className="text-xs text-gray-300 font-medium">{order.display_id}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <User size={14} className="text-gray-400" />
                    <span className="text-xs font-medium text-gray-600 truncate">{order.customer_name}</span>
                  </div>
                </div>
              ))}
              {orders.length === 0 && <div className="p-10 text-center text-slate-300 uppercase tracking-widest text-xs font-black">No orders registered</div>}
            </div>
          )}
        </div>
      </div>

      <div className="bg-kyte-card text-white p-4 flex flex-col">
        <h3 className="font-bold text-base">Daily Summary</h3>
        <p className="text-sm text-gray-300">{formatPrice(todayTotal)} total from orders today</p>
      </div>

      {/* Receipt Preview Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300 print:hidden">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
           <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <div className="flex items-center gap-2">
                    <Printer size={18} className="text-slate-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Receipt Preview</span>
                 </div>
                 <button onClick={() => setSelectedOrder(null)} className="text-slate-300 hover:text-slate-600 transition-colors">
                    <X size={20} />
                 </button>
              </div>

              {/* The Receipt Content */}
              <div className="p-8 bg-white overflow-y-auto max-h-[70vh] custom-scrollbar selection:bg-emerald-100">
                 <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-slate-900 text-white flex items-center justify-center rounded-xl mx-auto mb-4 font-black text-lg rotate-3">EC</div>
                    <h2 className="text-lg font-black tracking-tight text-slate-800 uppercase">Easy Cebu</h2>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Enterprise POS System</p>
                 </div>

                 <div className="space-y-3 mb-8 border-y border-dashed border-slate-200 py-6">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID</span>
                       <span className="text-[11px] font-black text-slate-800">{selectedOrder.display_id}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</span>
                       <span className="text-[11px] font-black text-slate-800">{new Date(selectedOrder.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</span>
                       <span className="text-[11px] font-black text-slate-800">{new Date(selectedOrder.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Staff</span>
                       <span className="text-[11px] font-black text-slate-800">{selectedOrder.salesperson_name}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</span>
                       <span className="text-[11px] font-black text-slate-800">{selectedOrder.customer_name}</span>
                    </div>
                 </div>

                 <div className="space-y-4 mb-8">
                    <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                       <span>Items</span>
                       <span>Subtotal</span>
                    </div>
                    <div className="space-y-3">
                       {selectedOrder.items_summary.split(', ').map((item: string, i: number) => {
                          const [qtyPart, ...nameParts] = item.split('x ');
                          const name = nameParts.join('x ');
                          return (
                             <div key={i} className="flex justify-between items-start">
                                <div className="flex items-start gap-2">
                                   <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">{qtyPart}x</span>
                                   <span className="text-[11px] font-bold text-slate-700 max-w-[140px] leading-tight">{name}</span>
                                </div>
                                <span className="text-[11px] font-black text-slate-800">---</span>
                             </div>
                          );
                       })}
                    </div>
                 </div>

                 <div className="pt-6 border-t border-dashed border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment via</span>
                       <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">{selectedOrder.payment_method}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                       <span className="text-xs font-black text-slate-800 uppercase tracking-widest">Grand Total</span>
                       <span className="text-xl font-black text-emerald-600">{formatPrice(selectedOrder.total_price)}</span>
                    </div>
                 </div>

                 <div className="mt-12 text-center">
                    <div className="w-full h-10 flex items-center justify-center opacity-10 mb-4">
                       <Scan size={40} className="text-slate-900" />
                    </div>
                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.4em]">Thank you for choosing Easy Cebu</p>
                 </div>
              </div>

              <div className="p-6 bg-slate-50 flex gap-3">
                 <button 
                  onClick={handlePrint}
                  className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                 >
                   <Printer size={16} /> Print Now
                 </button>
                 <button 
                  className="p-4 bg-white border border-slate-200 text-slate-400 rounded-2xl hover:text-slate-800 transition-all active:scale-95"
                  onClick={() => setSelectedOrder(null)}
                 >
                   <X size={20} />
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Hidden Thermal Printer Styling for Real Print */}
      <div className="hidden print:block print:w-[80mm] print:mx-auto print:p-4 print:text-black">
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            body * { visibility: hidden; }
            .print-receipt, .print-receipt * { visibility: visible; }
            .print-receipt { position: absolute; left: 0; top: 0; width: 100%; }
          }
        ` }} />
        {selectedOrder && (
          <div className="print-receipt font-mono text-[12pt]">
             <div className="text-center mb-4">
               <div style={{ fontSize: '18pt', fontWeight: 'bold' }}>EASY CEBU</div>
               <div style={{ fontSize: '8pt' }}>ENTERPRISE POS SYSTEM</div>
             </div>
             <div style={{ borderTop: '1px dashed black', borderBottom: '1px dashed black', padding: '10px 0', margin: '10px 0' }}>
               <div>ORDER: {selectedOrder.display_id}</div>
               <div>DATE: {new Date(selectedOrder.created_at).toLocaleDateString()}</div>
               <div>STAFF: {selectedOrder.salesperson_name}</div>
             </div>
             <div style={{ margin: '10px 0' }}>
               {selectedOrder.items_summary.split(', ').map((item: string, i: number) => (
                 <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                   <span>{item}</span>
                 </div>
               ))}
             </div>
             <div style={{ borderTop: '1px dashed black', paddingTop: '10px', marginTop: '10px', fontWeight: 'bold' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                 <span>TOTAL:</span>
                 <span>{formatPrice(selectedOrder.total_price)}</span>
               </div>
               <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10pt', marginTop: '5px' }}>
                 <span>METHOD:</span>
                 <span>{selectedOrder.payment_method}</span>
               </div>
             </div>
             <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '8pt' }}>
               THANK YOU FOR YOUR BUSINESS
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
