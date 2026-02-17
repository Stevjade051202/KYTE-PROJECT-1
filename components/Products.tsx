
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  Share, 
  Plus, 
  Star, 
  BookOpen, 
  ChevronUp, 
  ArrowLeft,
  ChevronRight,
  Image as ImageIcon,
  Package,
  Edit2,
  AlertCircle,
  Camera,
  Crown,
  Zap,
  Leaf,
  Filter,
  X,
  Trash2,
  ChevronLeft,
  Lock,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { Product, UserRole } from '../types';
import { NewProduct } from './NewProduct.tsx';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price);
};

interface ProductsProps {
  onBack?: () => void;
  userRole?: UserRole;
  sessionUser?: any;
}

export const Products: React.FC<ProductsProps> = ({ onBack, userRole, sessionUser }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Derive editing permission from role or granular permission flag
  const canEdit = userRole === 'super-admin' || sessionUser?.permissions?.canManageInventory === true;

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getProducts();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSaveProduct = async (product: Product) => {
    if (!canEdit) return;
    await backend.saveProduct(product);
    await fetchProducts();
    setSelectedProduct(null);
    setIsCreating(false);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!canEdit) return;
    try {
      await backend.deleteProduct(id);
      await fetchProducts();
      setSelectedProduct(null);
    } catch (err) {
      alert("Failed to delete product from inventory.");
    }
  };

  if (isCreating) {
    return <NewProduct onBack={() => setIsCreating(false)} onProductCreated={fetchProducts} />;
  }

  if (selectedProduct) {
    return (
      <ProductDetail 
        product={selectedProduct} 
        onBack={() => setSelectedProduct(null)} 
        onSave={handleSaveProduct} 
        onDelete={handleDeleteProduct}
        canEdit={canEdit} 
      />
    );
  }

  return (
    <ProductList 
      products={products} 
      onSelectProduct={setSelectedProduct} 
      onAddProduct={() => setIsCreating(true)}
      isLoading={isLoading} 
      onBack={onBack}
      canEdit={canEdit}
    />
  );
};

interface ProductListProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddProduct: () => void;
  isLoading: boolean;
  onBack?: () => void;
  canEdit: boolean;
}

const ProductList: React.FC<ProductListProps> = ({ products, onSelectProduct, onAddProduct, isLoading, onBack, canEdit }) => {
  const [activeTab, setActiveTab] = useState<'ITEMS' | 'STOCK' | 'CATEGORIES'>('ITEMS');
  const [selectedTierFilter, setSelectedTierFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           (p.code && p.code.includes(searchTerm));
      const matchesTier = !selectedTierFilter || p.tier === selectedTierFilter || p.category === selectedTierFilter;
      return matchesSearch && matchesTier;
    });
  }, [products, searchTerm, selectedTierFilter]);

  const tierCounts = useMemo(() => {
    return {
      SIGNATURE: products.filter(p => p.tier === 'SIGNATURE' || p.category === 'SIGNATURE').length,
      'EASY PRO': products.filter(p => p.tier === 'EASY PRO' || p.category === 'EASY PRO').length,
      EASY: products.filter(p => p.tier === 'EASY' || p.category === 'EASY').length,
    };
  }, [products]);

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between px-6 py-5 bg-white border-b border-gray-100 shadow-sm z-10">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="text-slate-400 hover:text-slate-800 transition-all p-1 active:scale-90">
              <ChevronLeft size={24} />
            </button>
          )}
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-slate-800 tracking-tighter uppercase leading-none">
              {selectedTierFilter ? `${selectedTierFilter}` : 'Inventory Manager'}
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
              {filteredProducts.length} entries registered
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!canEdit && (
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-400 rounded-lg text-[9px] font-black uppercase tracking-widest">
                <Lock size={12} /> Read Only
             </div>
          )}
          {selectedTierFilter && (
            <button 
              onClick={() => setSelectedTierFilter(null)}
              className="text-[9px] font-black text-rose-500 uppercase tracking-widest bg-rose-50 px-3 py-2 rounded-xl border border-rose-100 flex items-center gap-2 active:scale-95 transition-all"
            >
              <X size={14} /> Reset View
            </button>
          )}
          <button className="text-gray-400 hover:text-slate-800 p-2"><Share size={22} /></button>
        </div>
      </div>

      <div className="flex items-center px-4 border-b border-gray-100 bg-white sticky top-0 z-20">
        <button 
          onClick={() => { setActiveTab('ITEMS'); }}
          className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-4 relative ${activeTab === 'ITEMS' ? 'text-emerald-500 border-emerald-500' : 'text-slate-300 border-transparent hover:text-slate-500'}`}
        >
          Items
        </button>
        <button 
          onClick={() => { setActiveTab('STOCK'); }}
          className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-4 relative ${activeTab === 'STOCK' ? 'text-emerald-500 border-emerald-500' : 'text-slate-300 border-transparent hover:text-slate-500'}`}
        >
          Stock
        </button>
        <button 
          onClick={() => { setActiveTab('CATEGORIES'); setSelectedTierFilter(null); }}
          className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-4 relative ${activeTab === 'CATEGORIES' ? 'text-emerald-500 border-emerald-500' : 'text-slate-300 border-transparent hover:text-slate-500'}`}
        >
          Categories
        </button>
      </div>

      <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-4 bg-slate-50/20">
        <div className="flex-1 bg-white border-2 border-slate-100 rounded-2xl px-5 py-3.5 flex items-center gap-4 shadow-sm focus-within:border-emerald-500 transition-all">
          <Search size={20} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by name, code or tier..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-slate-800 text-sm font-bold outline-none placeholder-slate-200" 
          />
        </div>
        {canEdit && (
          <button 
            onClick={onAddProduct}
            className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-xl shadow-emerald-500/30 active:scale-90 transition-all"
          >
            <Plus size={28} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto bg-white custom-scrollbar">
        {isLoading ? (
          <div className="p-10 space-y-6">
            {[1,2,3].map(i => <div key={i} className="h-24 bg-slate-50 rounded-2xl animate-pulse" />)}
          </div>
        ) : activeTab === 'CATEGORIES' && !selectedTierFilter ? (
          <div className="p-8 space-y-10 animate-in fade-in duration-500">
            <div className="space-y-2">
               <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Master Categories</h2>
               <p className="text-xs text-slate-300 px-1 font-medium">Items automatically sorted by tier</p>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
               <CategoryCard 
                icon={Crown} 
                label="SIGNATURE" 
                count={tierCounts.SIGNATURE} 
                color="bg-amber-500" 
                lightColor="bg-amber-50" 
                textColor="text-amber-600"
                description="Premium tiered products"
                onClick={() => { setSelectedTierFilter('SIGNATURE'); setActiveTab('ITEMS'); }}
               />
               <CategoryCard 
                icon={Zap} 
                label="EASY PRO" 
                count={tierCounts['EASY PRO']} 
                color="bg-blue-600" 
                lightColor="bg-blue-50" 
                textColor="text-blue-600"
                description="Professional standard products"
                onClick={() => { setSelectedTierFilter('EASY PRO'); setActiveTab('ITEMS'); }}
               />
               <CategoryCard 
                icon={Leaf} 
                label="EASY" 
                count={tierCounts.EASY} 
                color="bg-emerald-500" 
                lightColor="bg-emerald-50" 
                textColor="text-emerald-600"
                description="Essential core products"
                onClick={() => { setSelectedTierFilter('EASY'); setActiveTab('ITEMS'); }}
               />
            </div>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="bg-white animate-in slide-in-from-right duration-300">
            {selectedTierFilter && (
               <div className="px-6 py-4 bg-slate-50/50 flex items-center justify-between border-b border-slate-100">
                  <div className="flex items-center gap-2">
                     <Filter size={14} className="text-emerald-500" />
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Showing: <span className="text-slate-800">{selectedTierFilter}</span></span>
                  </div>
                  <button onClick={() => setSelectedTierFilter(null)} className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:underline">Clear Filter</button>
               </div>
            )}
            {filteredProducts.map((product) => (
              <div key={product.id} onClick={() => onSelectProduct(product)} className="flex items-center px-6 py-5 border-b border-gray-50 hover:bg-emerald-50/30 cursor-pointer transition-all group active:bg-emerald-100/20">
                <div className={`w-14 h-14 rounded-2xl ${product.imageColor} mr-5 flex-shrink-0 flex items-center justify-center relative overflow-hidden shadow-lg border-2 border-white group-hover:scale-105 transition-transform`}>
                   {product.imageUrl ? (
                      <img src={product.imageUrl} className="w-full h-full object-cover" alt={product.name} />
                   ) : (
                      <ImageIcon size={20} className="text-black/10" />
                   )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                     <h3 className="text-sm font-black text-slate-800 leading-tight line-clamp-1 uppercase tracking-tight group-hover:text-emerald-600 transition-colors">
                       {product.name}
                     </h3>
                     {product.isStarred && <Star size={12} className="text-orange-400 fill-orange-400 flex-shrink-0" />}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                    <span className={`text-[8px] font-black px-2 py-0.5 rounded tracking-tighter text-white shadow-sm ${
                      (product.tier || product.category) === 'SIGNATURE' ? 'bg-amber-500' : 
                      (product.tier || product.category) === 'EASY PRO' ? 'bg-blue-600' : 'bg-emerald-500'
                    }`}>
                      {product.tier || product.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                       <Package size={10} className={product.stock <= 5 ? 'text-rose-500' : 'text-slate-400'} />
                       <p className={`text-[10px] font-black uppercase tracking-tight ${product.stock <= 5 ? 'text-rose-600' : 'text-slate-400'}`}>
                         Stock: {product.stock}
                       </p>
                    </div>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-base font-black text-slate-900 tracking-tighter">
                    {formatPrice(product.price)}
                  </div>
                  <ChevronRight size={18} className="text-slate-100 group-hover:text-emerald-500 transition-all ml-auto mt-1" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-slate-300">
            <Package size={64} className="mb-6 opacity-10" />
            <p className="font-black uppercase tracking-[0.2em] text-[10px]">No items found in this category</p>
            {canEdit && (
              <button 
                onClick={() => { setSelectedTierFilter(null); onAddProduct(); }} 
                className="mt-8 bg-emerald-50 text-emerald-600 font-black text-[10px] uppercase tracking-widest px-6 py-3 rounded-2xl border border-emerald-100 hover:bg-emerald-100 transition-all"
              >
                Add New Product
              </button>
            )}
          </div>
        )}
      </div>

      <div className="bg-slate-900 px-8 py-5 flex items-center justify-between border-t border-white/5 shadow-2xl z-30">
        <div className="flex items-center gap-4">
          <BookOpen className="text-emerald-500" size={24} />
          <div>
            <h3 className="text-[11px] font-black text-white uppercase tracking-widest">Catalog Overview</h3>
            <p className="text-[9px] text-white/30 font-black uppercase tracking-widest mt-1">
              Syncing {products.length} products to online store
            </p>
          </div>
        </div>
        <button className="bg-white/5 hover:bg-white/10 text-white p-2.5 rounded-xl transition-all">
          <ChevronUp size={20} />
        </button>
      </div>
    </div>
  );
};

const CategoryCard: React.FC<{ 
  icon: any, 
  label: string, 
  count: number, 
  color: string, 
  lightColor: string, 
  textColor: string,
  description: string,
  onClick: () => void 
}> = ({ icon: Icon, label, count, color, lightColor, textColor, description, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full bg-white p-8 rounded-[3rem] border-2 border-slate-50 flex items-center justify-between group hover:border-emerald-100 transition-all shadow-xl shadow-slate-200/20 active:scale-[0.98] text-left relative overflow-hidden`}
  >
    <div className="flex items-center gap-8 relative z-10">
      <div className={`w-20 h-20 rounded-[1.8rem] ${color} text-white flex items-center justify-center shadow-2xl shadow-slate-900/10 group-hover:scale-110 transition-transform`}>
        <Icon size={36} />
      </div>
      <div>
        <h3 className={`text-2xl font-black tracking-tighter uppercase ${textColor}`}>{label}</h3>
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-1 mb-2">{description}</p>
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${lightColor} ${textColor} text-[9px] font-black uppercase tracking-widest`}>
           {count} Items Registered
        </div>
      </div>
    </div>
    <div className={`w-12 h-12 rounded-full ${lightColor} flex items-center justify-center ${textColor} shadow-inner group-hover:translate-x-2 transition-transform`}>
      <ChevronRight size={24} />
    </div>
  </button>
);

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onSave: (p: Product) => void;
  onDelete: (id: string) => void;
  canEdit: boolean;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onBack, onSave, onDelete, canEdit }) => {
  const [editedProduct, setEditedProduct] = useState(product);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canEdit) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedProduct({ ...editedProduct, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!canEdit) return;
    setIsProcessing(true);
    try {
      await onSave(editedProduct);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    if (!canEdit) return;
    setIsProcessing(true);
    try {
      await onDelete(product.id);
    } finally {
      setIsProcessing(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      <div className="bg-white px-6 py-5 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-4 overflow-hidden">
          <button onClick={onBack} className="text-slate-400 hover:text-slate-800 p-2 active:scale-90 transition-all flex-shrink-0">
            <ArrowLeft size={24} />
          </button>
          <div className="flex flex-col min-w-0">
             <h1 className="text-xl font-black text-slate-800 truncate uppercase tracking-tighter leading-none">{editedProduct.name}</h1>
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Product Details</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {canEdit && (
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="text-slate-300 hover:text-rose-500 p-2 transition-colors"
            >
              <Trash2 size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-2xl mx-auto p-8 space-y-12 pb-32">
           <div className="flex justify-center">
              <div 
                onClick={() => canEdit && fileInputRef.current?.click()}
                className={`w-48 h-48 ${product.imageColor || 'bg-slate-100'} rounded-[2.5rem] shadow-2xl flex items-center justify-center border-8 border-white relative overflow-hidden group transition-all ${canEdit ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
              >
                  {editedProduct.imageUrl ? (
                      <img src={editedProduct.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                      <ImageIcon size={64} className="text-black/10" />
                  )}
                  {canEdit && (
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera size={32} className="text-white" />
                    </div>
                  )}
              </div>
           </div>

           <div className={`bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 space-y-10 ${!canEdit ? 'opacity-80' : ''}`}>
              <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Display Name</label>
                  <input 
                    readOnly={!canEdit}
                    type="text" 
                    value={editedProduct.name} 
                    onChange={e => setEditedProduct({...editedProduct, name: e.target.value})} 
                    className={`w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-5 text-slate-800 font-black outline-none transition-all uppercase placeholder-slate-200 tracking-tight ${canEdit ? 'focus:bg-white focus:border-emerald-500' : 'cursor-default'}`} 
                    placeholder="ENTER ITEM NAME"
                  />
              </div>

              <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Current Category</label>
                  <div className="grid grid-cols-3 gap-3">
                     {[
                       { id: 'SIGNATURE', icon: Crown },
                       { id: 'EASY PRO', icon: Zap },
                       { id: 'EASY', icon: Leaf }
                     ].map(t => (
                       <button 
                        key={t.id}
                        type="button"
                        disabled={!canEdit}
                        onClick={() => setEditedProduct({...editedProduct, tier: t.id as any, category: t.id})}
                        className={`flex flex-col items-center gap-3 p-5 rounded-3xl border-2 transition-all ${
                          (editedProduct.tier === t.id || editedProduct.category === t.id)
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-md' 
                            : 'bg-white border-slate-100 text-slate-300 hover:border-slate-200'
                        } ${canEdit ? 'active:scale-95' : 'cursor-default opacity-80'}`}
                       >
                         <t.icon size={24} />
                         <span className="text-[9px] font-black uppercase tracking-widest">{t.id}</span>
                       </button>
                     ))}
                  </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Sale Price</label>
                    <div className="relative">
                      <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-300 text-lg">₱</span>
                      <input 
                        readOnly={!canEdit}
                        type="number" 
                        value={editedProduct.price} 
                        onChange={e => setEditedProduct({...editedProduct, price: parseFloat(e.target.value) || 0})} 
                        className={`w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-12 pr-6 py-5 text-slate-800 text-lg font-black outline-none transition-all ${canEdit ? 'focus:bg-white focus:border-emerald-500' : 'cursor-default'}`} 
                      />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Stock Level</label>
                    <div className="relative">
                      <Package className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                      <input 
                        readOnly={!canEdit}
                        type="number" 
                        value={editedProduct.stock} 
                        onChange={e => setEditedProduct({...editedProduct, stock: parseInt(e.target.value) || 0})} 
                        className={`w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-14 pr-6 py-5 text-slate-800 text-lg font-black outline-none transition-all ${canEdit ? 'focus:bg-white focus:border-emerald-500' : 'cursor-default'}`} 
                      />
                    </div>
                </div>
              </div>
           </div>
        </div>
      </div>

      {/* Confirmation Modal for Deletion */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => !isProcessing && setShowDeleteConfirm(false)} />
           <div className="relative w-full max-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="bg-rose-600 p-8 text-white text-center">
                 <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/30">
                    <AlertTriangle size={32} />
                 </div>
                 <h2 className="text-xl font-bold uppercase tracking-tight">Delete Product?</h2>
                 <p className="text-xs text-rose-100 font-medium mt-2 leading-relaxed">Identity of <strong>{product.name}</strong> will be permanently removed from inventory catalog.</p>
              </div>
              <div className="p-8 flex flex-col gap-3">
                 <button 
                  disabled={isProcessing}
                  onClick={handleDelete}
                  className="w-full bg-rose-600 text-white font-black py-4 rounded-xl hover:bg-rose-700 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest active:scale-95 disabled:opacity-50"
                 >
                   {isProcessing ? <Loader2 size={16} className="animate-spin" /> : 'Confirm Deletion'}
                 </button>
                 <button 
                  disabled={isProcessing}
                  onClick={() => setShowDeleteConfirm(false)}
                  className="w-full bg-slate-50 text-slate-400 font-black py-4 rounded-xl hover:bg-slate-100 transition-all text-xs uppercase tracking-widest"
                 >
                   Cancel
                 </button>
              </div>
           </div>
        </div>
      )}

      <div className="p-8 bg-white border-t border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] sticky bottom-0 z-30">
          {canEdit ? (
            <button 
              disabled={isProcessing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-6 rounded-[1.8rem] text-xs shadow-2xl shadow-emerald-500/30 transition-all uppercase tracking-[0.3em] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3" 
              onClick={handleSave}
            >
              {isProcessing ? <Loader2 size={18} className="animate-spin" /> : 'Update Catalog Entry'}
            </button>
          ) : (
            <div className="w-full bg-slate-100 text-slate-400 font-black py-6 rounded-[1.8rem] text-xs flex items-center justify-center gap-3 uppercase tracking-[0.3em] cursor-default">
              <Lock size={16} /> Restricted Authorization
            </div>
          )}
      </div>
    </div>
  );
};
