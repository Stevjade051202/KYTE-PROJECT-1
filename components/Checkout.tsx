
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ScanLine, 
  ShoppingCart, 
  Star,
  ChevronLeft,
  X,
  Plus,
  Minus,
  ChevronRight,
  Tag,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShoppingBasket,
  User,
  Wallet,
  Banknote,
  ChevronDown,
  CreditCard,
  AlertTriangle,
  Info,
  ArrowRight
} from 'lucide-react';
import { MOCK_PRODUCTS, CATEGORIES } from '../constants.tsx';
import { Product } from '../types';
import { backend } from '../lib/backend.ts';

interface CartItem {
  product: Product;
  quantity: number;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price).replace('PHP', '\u20b1');
};

export const Checkout: React.FC = () => {
  const [isCartVisibleOnMobile, setIsCartVisibleOnMobile] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  
  // Customer Search States
  const [customerSearch, setCustomerSearch] = useState('');
  const [allCustomers, setAllCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);
  
  // Checkout Step
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'GCASH' | 'OTHER' | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts();
    fetchCustomers();
  }, []);

  const fetchProducts = async () => {
    const data = await backend.getProducts();
    setProducts(data.length > 0 ? data : MOCK_PRODUCTS);
  };

  const fetchCustomers = async () => {
    try {
      const data = await backend.getCustomers();
      setAllCustomers(data);
    } catch (err) {
      console.error("Failed to fetch customers", err);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.code && p.code.includes(searchQuery));
      const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory, products]);

  const outOfStockCount = useMemo(() => products.filter(p => p.stock <= 0).length, [products]);

  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return allCustomers.slice(0, 10);
    return allCustomers.filter(c => 
      c.name.toLowerCase().includes(customerSearch.toLowerCase())
    );
  }, [allCustomers, customerSearch]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      setErrorMessage(`${product.name} is currently out of stock and cannot be added.`);
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const decrementQuantity = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === productId);
      if (!existing) return prev;
      if (existing.quantity > 1) {
        return prev.map(item => 
          item.product.id === productId 
            ? { ...item, quantity: item.quantity - 1 } 
            : item
        );
      }
      return prev.filter(item => item.product.id !== productId);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleConfirmOrder = () => {
    if (cart.length === 0 || !selectedCustomer) return;
    setCheckoutStep('payment');
  };

  const handleProcessTransaction = async (method: 'CASH' | 'GCASH' | 'OTHER') => {
    if (isProcessing) return;
    setIsProcessing(true);
    setPaymentMethod(method);
    setErrorMessage(null);

    try {
      await backend.processTransaction(cart, selectedCustomer.name, method);
      
      setCart([]);
      setSelectedCustomer(null);
      setCustomerSearch('');
      setPaymentMethod(null);
      setCheckoutStep('cart');
      setShowSuccess(true);
      await fetchProducts();
      setTimeout(() => {
        setShowSuccess(false);
        setIsCartVisibleOnMobile(false);
      }, 3000);
    } catch (err: any) {
      if (err.message.includes('INSUFFICIENT_STOCK')) {
        setErrorMessage(err.message.replace('INSUFFICIENT_STOCK: ', ''));
        await fetchProducts();
      } else {
        setErrorMessage(err.message || "Failed to process transaction.");
      }
      setCheckoutStep('cart');
    } finally {
      setIsProcessing(false);
    }
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }, [cart]);

  const canConfirm = cart.length > 0 && !isProcessing && selectedCustomer !== null;

  return (
    <div className="flex h-full bg-white flex-col lg:flex-row overflow-hidden relative">
      {showSuccess && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-emerald-600 animate-in fade-in duration-500">
           <div className="bg-white/10 w-32 h-32 rounded-full flex items-center justify-center animate-in zoom-in-50 duration-500">
              <CheckCircle2 size={64} className="text-white" />
           </div>
           <h2 className="text-3xl font-black text-white uppercase tracking-tighter mt-8 font-anton">Order Complete</h2>
           <p className="text-emerald-100 font-bold uppercase tracking-widest text-[10px] mt-2">Stock updated & logs generated</p>
        </div>
      )}

      {/* PRODUCT CATALOG */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden border-r border-gray-200 ${isCartVisibleOnMobile ? 'hidden lg:flex' : 'flex'}`}>
        <div className="hidden lg:flex p-6 items-center justify-between bg-white border-b border-gray-100">
          <div>
            <h1 className="text-2xl font-black text-gray-800 tracking-tighter font-anton">CHECKOUT</h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Select items to begin order</p>
          </div>
        </div>

        {/* OUT OF STOCK NOTIFICATION BAR */}
        {outOfStockCount > 0 && (
          <div className="bg-rose-50 border-b border-rose-100 px-4 lg:px-6 py-2 flex items-center justify-between">
             <div className="flex items-center gap-2">
                <AlertTriangle size={12} className="text-rose-500" />
                <span className="text-[8px] font-black text-rose-600 uppercase tracking-widest">
                   {outOfStockCount} items sold out
                </span>
             </div>
             <Info size={12} className="text-rose-300" />
          </div>
        )}

        <div className="flex items-center px-4 py-3 lg:py-4 gap-3 border-b border-gray-100 bg-white">
          <div className="flex-1 bg-gray-50 border-2 border-slate-100 rounded-xl px-4 py-2 flex items-center gap-3 focus-within:bg-white focus-within:border-emerald-500 transition-all shadow-sm">
            <Search className="text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-gray-800 text-sm font-bold py-1 outline-none placeholder-gray-300"
            />
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400"><ScanLine size={18} /></button>
        </div>

        <div className="flex items-center border-b border-gray-100 overflow-x-auto no-scrollbar bg-white sticky top-0 z-10">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-5 lg:px-6 py-3 lg:py-4 text-[9px] lg:text-[10px] font-black whitespace-nowrap transition-all uppercase tracking-widest relative ${selectedCategory === cat ? 'text-emerald-600' : 'text-gray-400'}`}>
              {cat}
              {selectedCategory === cat && <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600 rounded-full mx-3" />}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50/30 pb-32 lg:pb-0">
          {filteredProducts.map((product) => {
            const isOutOfStock = product.stock <= 0;
            return (
              <div 
                key={product.id} 
                onClick={() => addToCart(product)} 
                className={`flex items-center p-4 lg:p-5 border-b border-gray-100 bg-white transition-all group relative
                  ${isOutOfStock ? 'bg-slate-50/50' : 'hover:bg-emerald-50/50 cursor-pointer active:scale-[0.99]'}
                `}
              >
                <div className={`w-14 h-14 lg:w-16 lg:h-16 rounded-2xl ${product.imageColor} mr-4 lg:mr-5 flex-shrink-0 flex items-center justify-center shadow-lg border-2 lg:border-4 border-white overflow-hidden relative ${isOutOfStock ? 'grayscale' : ''}`}>
                   {product.imageUrl ? <img src={product.imageUrl} className="w-full h-full object-cover" /> : <Tag size={18} className="text-black/10" />}
                   {isOutOfStock && (
                     <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center">
                       <span className="text-[7px] font-black text-white uppercase tracking-tighter -rotate-12 border border-white/40 px-1">SOLD OUT</span>
                     </div>
                   )}
                </div>
                <div className="flex-1 min-w-0 pr-2 lg:pr-4">
                  <div className="flex items-start gap-1">
                      {product.isStarred && <Star size={10} className="text-orange-400 fill-orange-400 mt-0.5" />}
                      <h3 className={`text-xs lg:text-sm font-black uppercase tracking-tight truncate ${isOutOfStock ? 'text-slate-400' : 'text-slate-800'}`}>
                        {product.name}
                      </h3>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border 
                      ${isOutOfStock ? 'bg-rose-100 text-rose-600 border-rose-200' : 
                        (product.stock <= 5 ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-slate-50 text-slate-400 border-slate-100')}
                    `}>
                      {isOutOfStock ? 'SOLD OUT' : `Stock: ${product.stock}`}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm lg:text-base font-black ${isOutOfStock ? 'text-slate-300' : 'text-slate-800'}`}>
                    {formatPrice(product.price)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* REFINED: DOCKED MINI CART SUMMARY (MOBILE) */}
        {!isCartVisibleOnMobile && cart.length > 0 && (
          <div className="lg:hidden fixed bottom-16 left-0 right-0 z-[50] animate-in slide-in-from-bottom duration-300">
             <div className="mx-4 mb-4">
                <button 
                  onClick={() => setIsCartVisibleOnMobile(true)}
                  className="w-full bg-slate-900 text-white flex items-center justify-between p-4 rounded-[1.5rem] shadow-2xl shadow-slate-900/40 active:scale-[0.98] transition-all border border-white/10"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="bg-emerald-500 text-white w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shadow-lg shadow-emerald-500/20">
                          {cart.reduce((acc, i) => acc + i.quantity, 0)}
                      </div>
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-ping opacity-75" />
                    </div>
                    <div className="flex flex-col items-start">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Mini Summary</span>
                        <span className="text-sm font-black uppercase tracking-tight">Open Cart</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-black font-anton tracking-tight">{formatPrice(cartTotal)}</span>
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <ChevronRight size={18} className="text-emerald-500" />
                    </div>
                  </div>
                </button>
             </div>
          </div>
        )}
      </div>

      {/* CART PANE (Optimized for Phone) */}
      <div className={`fixed inset-0 z-[60] bg-white flex flex-col lg:relative lg:inset-auto lg:w-[480px] lg:border-l lg:border-gray-200 lg:flex ${isCartVisibleOnMobile ? 'flex animate-in slide-in-from-right duration-300' : 'hidden lg:flex'}`}>
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => { setIsCartVisibleOnMobile(false); setCheckoutStep('cart'); }} className="lg:hidden text-slate-400 p-2 -ml-2 hover:text-slate-800 transition-colors">
              <ChevronLeft size={24} />
            </button>
            <div className="flex items-center gap-3 text-slate-800">
               <ShoppingCart size={20} className="text-emerald-500" />
               <h2 className="text-lg font-black uppercase tracking-widest font-anton">Cart</h2>
            </div>
          </div>
          <button 
            onClick={() => {setCart([]); setSelectedCustomer(null); setCustomerSearch(''); setCheckoutStep('cart');}} 
            className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-600 px-3 py-1.5 bg-rose-50 rounded-lg"
          >
            Clear
          </button>
        </div>
        
        <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar bg-slate-50/30">
          {checkoutStep === 'cart' ? (
            cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                  <ShoppingCart size={40} className="text-slate-300" />
                </div>
                <h2 className="text-slate-800 font-black text-xl uppercase tracking-widest mb-2 font-anton">Empty</h2>
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Select items from catalog</p>
                <button 
                  onClick={() => setIsCartVisibleOnMobile(false)}
                  className="lg:hidden mt-10 bg-slate-900 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest"
                >
                  Go to Products
                </button>
              </div>
            ) : (
              <div className="flex flex-col">
                {/* SEARCHABLE CUSTOMER FIELD */}
                <div className="p-4 lg:p-6 bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">
                      Target Customer <span className="text-rose-500">*</span>
                    </label>
                    
                    <div className="relative">
                      <div 
                        onClick={() => setIsCustomerDropdownOpen(!isCustomerDropdownOpen)}
                        className={`w-full bg-slate-50 border-2 rounded-2xl py-3.5 pl-11 pr-10 text-sm font-bold flex items-center justify-between cursor-pointer transition-all
                          ${selectedCustomer ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-100 focus-within:border-emerald-500'}
                        `}
                      >
                        <User className={`absolute left-4 text-slate-300 ${selectedCustomer ? 'text-emerald-500' : ''}`} size={16} />
                        <span className={selectedCustomer ? 'text-slate-800 uppercase text-xs font-black' : 'text-slate-300'}>
                          {selectedCustomer ? selectedCustomer.name : 'Choose customer...'}
                        </span>
                        <ChevronDown size={16} className={`text-slate-300 transition-transform ${isCustomerDropdownOpen ? 'rotate-180' : ''}`} />
                      </div>

                      {isCustomerDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-[70] animate-in fade-in slide-in-from-top-2 overflow-hidden">
                           <div className="p-3 border-b border-slate-100 flex items-center gap-3">
                              <Search size={14} className="text-slate-400" />
                              <input 
                                autoFocus
                                type="text"
                                placeholder="Find profile..."
                                value={customerSearch}
                                onChange={(e) => setCustomerSearch(e.target.value)}
                                className="w-full text-xs font-bold outline-none placeholder:text-slate-200"
                              />
                           </div>
                           <div className="max-h-52 overflow-y-auto custom-scrollbar">
                              {filteredCustomers.length > 0 ? (
                                filteredCustomers.map(cust => (
                                  <button 
                                    key={cust.id}
                                    onClick={() => {
                                      setSelectedCustomer(cust);
                                      setIsCustomerDropdownOpen(false);
                                      setCustomerSearch('');
                                    }}
                                    className="w-full px-5 py-3 text-left hover:bg-emerald-50 flex flex-col transition-colors border-b last:border-0 border-slate-50"
                                  >
                                    <span className="text-xs font-black text-slate-800 uppercase tracking-tight">{cust.name}</span>
                                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest mt-0.5">Spent: {formatPrice(cust.total_spent || 0)}</span>
                                  </button>
                                ))
                              ) : (
                                <div className="p-8 text-center">
                                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-relaxed">
                                    Profile not registered
                                  </p>
                                </div>
                              )}
                           </div>
                        </div>
                      )}
                    </div>
                </div>

                <div className="divide-y divide-slate-100 bg-white">
                  {cart.map((item) => (
                    <div key={item.product.id} className="p-4 lg:p-6 flex flex-col gap-3 group">
                      <div className="flex justify-between items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-xs font-black text-slate-800 uppercase truncate tracking-tight">{item.product.name}</h3>
                            <p className="text-[9px] font-black text-slate-400 mt-0.5 uppercase tracking-widest">{formatPrice(item.product.price)} / unit</p>
                          </div>
                          <button onClick={() => removeFromCart(item.product.id)} className="text-slate-200 hover:text-rose-500 transition-colors p-1"><X size={16} /></button>
                      </div>
                      <div className="flex items-center justify-between">
                          <div className="flex items-center bg-slate-50 rounded-xl p-0.5 border border-slate-100">
                            <button 
                              onClick={() => decrementQuantity(item.product.id)}
                              className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-800"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-8 text-center text-xs font-black text-slate-800">{item.quantity}</span>
                            <button 
                              onClick={() => addToCart(item.product)} 
                              disabled={item.quantity >= item.product.stock}
                              className={`w-8 h-8 flex items-center justify-center ${item.quantity >= item.product.stock ? 'text-slate-100' : 'text-slate-400 hover:text-slate-800'}`}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-slate-900 font-anton tracking-tight">{formatPrice(item.product.price * item.quantity)}</p>
                          </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : (
            /* PAYMENT SELECTION (Optimized) */
            <div className="flex-1 flex flex-col p-6 lg:p-8 bg-white animate-in slide-in-from-right duration-300 overflow-y-auto">
               <button onClick={() => setCheckoutStep('cart')} className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest mb-8 hover:text-slate-800 transition-colors flex-shrink-0">
                  <ChevronLeft size={16} /> Back to Order
               </button>

               <div className="mb-8 flex-shrink-0">
                  <h2 className="text-xl lg:text-3xl font-black text-slate-800 tracking-tighter uppercase font-anton">Payment</h2>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Finalize collection method</p>
               </div>

               <div className="space-y-3">
                  <PaymentBtn 
                    onClick={() => handleProcessTransaction('CASH')}
                    icon={Banknote}
                    label="Cash"
                    sub="Manual collection"
                    color="bg-emerald-500"
                    hoverColor="hover:border-emerald-500 hover:bg-emerald-50/30"
                  />
                  <PaymentBtn 
                    onClick={() => handleProcessTransaction('GCASH')}
                    icon={Wallet}
                    label="GCash"
                    sub="E-wallet transfer"
                    color="bg-blue-600"
                    hoverColor="hover:border-blue-500 hover:bg-blue-50/30"
                  />
                  <PaymentBtn 
                    onClick={() => handleProcessTransaction('OTHER')}
                    icon={CreditCard}
                    label="Others"
                    sub="Card / QR"
                    color="bg-slate-800"
                    hoverColor="hover:border-slate-800 hover:bg-slate-100"
                  />
               </div>

               <div className="mt-auto pt-8 flex flex-col items-center">
                  <div className="w-full flex justify-between items-center px-2 mb-4">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grand Total</span>
                     <span className="text-2xl font-black text-slate-900 font-anton">{formatPrice(cartTotal)}</span>
                  </div>
               </div>
            </div>
          )}
        </div>

        {checkoutStep === 'cart' && (
          <div className="p-6 bg-white border-t border-gray-100 flex flex-col gap-5 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] flex-shrink-0 z-10 pb-safe-area">
            <div className="flex justify-between items-center text-slate-800 text-lg font-black uppercase tracking-tighter px-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Sum</span>
                <span className="text-emerald-600 text-xl lg:text-2xl font-anton tracking-tight">{formatPrice(cartTotal)}</span>
            </div>

            {errorMessage && (
              <div className="flex flex-col gap-3 p-4 bg-rose-50 text-rose-600 rounded-xl border border-rose-100 animate-in slide-in-from-bottom-2">
                <div className="flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span className="text-[9px] font-black uppercase tracking-widest">Error Alert</span>
                </div>
                <p className="text-[10px] font-medium leading-relaxed">{errorMessage}</p>
              </div>
            )}

            <button 
              onClick={handleConfirmOrder}
              disabled={!canConfirm}
              className={`flex-1 font-black py-4 lg:py-5 px-6 rounded-2xl transition-all shadow-xl flex items-center justify-between active:scale-[0.98]
                ${canConfirm
                  ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/20' 
                  : 'bg-slate-100 text-slate-300 shadow-none'}
              `}
            >
              <span className="uppercase tracking-[0.25em] text-[10px] flex items-center gap-3">
                {isProcessing && <Loader2 size={16} className="animate-spin" />}
                {isProcessing ? 'Deploying...' : 'Proceed to Payment'}
              </span>
              {!isProcessing && <ArrowRight size={18} className="text-emerald-500" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const PaymentBtn: React.FC<{ onClick: () => void, icon: any, label: string, sub: string, color: string, hoverColor: string }> = ({ onClick, icon: Icon, label, sub, color, hoverColor }) => (
  <button 
    onClick={onClick}
    className={`w-full bg-slate-50 border-2 border-slate-100 ${hoverColor} p-4 lg:p-6 rounded-[1.5rem] flex items-center gap-5 transition-all group relative overflow-hidden active:scale-[0.98]`}
  >
    <div className={`w-10 h-10 lg:w-14 lg:h-14 rounded-xl lg:rounded-[1.2rem] ${color} text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
        <Icon size={20} className="lg:hidden" />
        <Icon size={28} className="hidden lg:block" />
    </div>
    <div className="text-left">
        <h3 className="text-sm lg:text-lg font-black text-slate-800 tracking-tight uppercase">{label}</h3>
        <p className="text-[8px] lg:text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{sub}</p>
    </div>
  </button>
);
