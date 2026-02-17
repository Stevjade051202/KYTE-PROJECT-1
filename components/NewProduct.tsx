
import React, { useState, useRef } from 'react';
import { 
  ChevronLeft, 
  Sparkles, 
  Camera,
  Loader2,
  AlertCircle,
  Crown,
  Zap,
  Leaf,
  Edit2
} from 'lucide-react';
import { backend } from '../lib/backend.ts';

interface NewProductProps {
  onBack?: () => void;
  onProductCreated?: () => void;
}

export const NewProduct: React.FC<NewProductProps> = ({ onBack, onProductCreated }) => {
  const [activeTab, setActiveTab] = useState<'PRODUCT' | 'STOCK'>('PRODUCT');
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [selectedTier, setSelectedTier] = useState<'SIGNATURE' | 'EASY PRO' | 'EASY'>('EASY');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = async () => {
    if (!productName || !price) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const colors = {
        'SIGNATURE': 'bg-amber-100',
        'EASY PRO': 'bg-blue-100',
        'EASY': 'bg-emerald-100'
      };
      
      await backend.saveProduct({
        id: '', 
        name: productName,
        code: Math.floor(Math.random() * 10000000000000).toString(),
        price: parseFloat(price),
        stock: 0,
        tier: selectedTier,
        category: selectedTier, 
        imageColor: colors[selectedTier],
        imageUrl: imageUrl,
        isStarred: selectedTier === 'SIGNATURE'
      });
      
      if (onProductCreated) onProductCreated();
      if (onBack) onBack();
    } catch (err: any) {
      console.error("Failed to create product:", err);
      setSaveError(err.message || "Unknown error occurred while saving.");
    } finally {
      setIsSaving(false);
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

      <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-slate-100 sticky top-0 z-20">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="text-slate-400 hover:text-slate-600 transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-black text-slate-800 tracking-tight uppercase">New registration</h1>
        </div>
        
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-lg border border-emerald-200 text-emerald-500 text-[10px] font-black uppercase tracking-widest shadow-sm">
          <Sparkles size={14} className="fill-emerald-500" />
          <span>Quick Setup</span>
        </div>
      </div>

      <div className="bg-white flex px-6 border-b border-slate-100">
        <button
          onClick={() => setActiveTab('PRODUCT')}
          className={`flex-1 py-4 text-[10px] font-black tracking-[0.2em] transition-all relative ${
            activeTab === 'PRODUCT' ? 'text-emerald-500' : 'text-slate-300'
          }`}
        >
          PRODUCT INFO
          {activeTab === 'PRODUCT' && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-emerald-500 rounded-full mx-8" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('STOCK')}
          className={`flex-1 py-4 text-[10px] font-black tracking-[0.2em] transition-all relative ${
            activeTab === 'STOCK' ? 'text-emerald-500' : 'text-slate-300'
          }`}
        >
          INITIAL STOCK
          {activeTab === 'STOCK' && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-emerald-500 rounded-full mx-8" />
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-white custom-scrollbar">
        <div className="max-w-2xl mx-auto w-full px-6 py-10 space-y-12 pb-32">
          
          {saveError && (
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-start gap-3 text-rose-600 animate-in fade-in slide-in-from-top-4">
              <AlertCircle size={20} className="flex-shrink-0" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest mb-1 text-rose-700">Database Error</p>
                <p className="text-sm font-medium">{saveError}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col items-center">
             <div 
               onClick={() => fileInputRef.current?.click()}
               className={`w-36 h-36 rounded-[2rem] cursor-pointer transition-all border-4 border-white shadow-2xl flex items-center justify-center relative overflow-hidden group
                 ${imageUrl ? 'bg-white' : 'bg-slate-50 border-dashed border-slate-200'}
               `}
             >
                {imageUrl ? (
                  <img src={imageUrl} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                     <Camera size={32} className="text-slate-200" />
                     <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest text-center">Upload Photo</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <Edit2 size={24} className="text-white" />
                </div>
             </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">
              Select Product Category <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button 
                type="button"
                onClick={() => setSelectedTier('SIGNATURE')}
                className={`p-6 rounded-[2.2rem] flex flex-col items-center gap-3 border-2 transition-all relative overflow-hidden active:scale-95 ${
                  selectedTier === 'SIGNATURE' 
                    ? 'bg-amber-50 border-amber-500 text-amber-700 shadow-xl' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${selectedTier === 'SIGNATURE' ? 'bg-amber-500 text-white shadow-lg' : 'bg-slate-50 text-slate-300'}`}>
                   <Crown size={24} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest">Signature</span>
                {selectedTier === 'SIGNATURE' && <div className="absolute top-2 right-2 w-2 h-2 bg-amber-500 rounded-full" />}
              </button>
              
              <button 
                type="button"
                onClick={() => setSelectedTier('EASY PRO')}
                className={`p-6 rounded-[2.2rem] flex flex-col items-center gap-3 border-2 transition-all relative overflow-hidden active:scale-95 ${
                  selectedTier === 'EASY PRO' 
                    ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-xl' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${selectedTier === 'EASY PRO' ? 'bg-blue-500 text-white shadow-lg' : 'bg-slate-50 text-slate-300'}`}>
                   <Zap size={24} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest">Easy Pro</span>
                {selectedTier === 'EASY PRO' && <div className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full" />}
              </button>

              <button 
                type="button"
                onClick={() => setSelectedTier('EASY')}
                className={`p-6 rounded-[2.2rem] flex flex-col items-center gap-3 border-2 transition-all relative overflow-hidden active:scale-95 ${
                  selectedTier === 'EASY' 
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-xl' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${selectedTier === 'EASY' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-50 text-slate-300'}`}>
                   <Leaf size={24} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest">Easy</span>
                {selectedTier === 'EASY' && <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full" />}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">
                Item Name
              </label>
              <div className="bg-white border-2 border-slate-100 p-5 rounded-2xl shadow-sm focus-within:border-emerald-500 transition-colors">
                <input 
                  type="text" 
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="E.G. CLASSIC DARK ROAST"
                  className="w-full bg-transparent text-slate-800 text-base font-black outline-none placeholder-slate-200 uppercase tracking-tight"
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">
                Selling Price
              </label>
              <div className="bg-white border-2 border-slate-100 p-5 rounded-2xl shadow-sm focus-within:border-emerald-500 transition-colors">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-slate-300">₱</span>
                  <input 
                    type="number" 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-transparent text-slate-800 text-xl font-black outline-none placeholder-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 bg-white border-t border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] sticky bottom-0 z-20">
        <button 
          onClick={handleCreate}
          disabled={!productName || !price || isSaving}
          className={`w-full py-5 rounded-[1.8rem] text-[11px] font-black uppercase tracking-[0.35em] transition-all flex items-center justify-center shadow-2xl active:scale-[0.98]
            ${productName && price && !isSaving
              ? 'bg-emerald-600 text-white shadow-emerald-500/40 hover:bg-emerald-700' 
              : 'bg-slate-100 text-slate-300 shadow-none cursor-not-allowed'}
          `}
        >
          {isSaving ? <Loader2 size={24} className="animate-spin" /> : 'Confirm Product Entry'}
        </button>
      </div>
    </div>
  );
};
