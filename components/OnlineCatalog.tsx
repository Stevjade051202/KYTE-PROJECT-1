
import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Store, 
  Layout, 
  Settings, 
  Share2, 
  ExternalLink, 
  CheckCircle2, 
  Globe, 
  Info, 
  ShieldCheck, 
  ShoppingCart,
  Image as ImageIcon,
  Save,
  Copy
} from 'lucide-react';

type CatalogSubView = 'main' | 'business-info' | 'identification' | 'display' | 'orders' | 'social';

interface OnlineCatalogProps {
  onBack?: () => void;
}

export const OnlineCatalog: React.FC<OnlineCatalogProps> = ({ onBack }) => {
  const [subView, setSubView] = useState<CatalogSubView>('main');
  const [isPublished, setIsPublished] = useState(true);
  const [orderSettingsOn, setOrderSettingsOn] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  
  // Simulated Business Data
  const [businessName, setBusinessName] = useState('Easy Cebu');
  const [businessDescription, setBusinessDescription] = useState('Premium coffee beans and signature blends delivered straight to your door.');
  const [catalogUrl] = useState('easycebu.kyte.site');

  const handleShare = async () => {
    const shareData = {
      title: businessName,
      text: businessDescription,
      url: `https://${catalogUrl}`,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`https://${catalogUrl}`);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const handleOpenCatalog = () => {
    window.open(`https://${catalogUrl}`, '_blank');
  };

  // Main Dashboard View
  if (subView === 'main') {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-hidden items-center animate-in fade-in duration-300">
        <div className="w-full max-w-2xl bg-white h-full lg:h-auto lg:mt-8 lg:mb-8 flex flex-col shadow-2xl lg:rounded-[2rem] overflow-hidden border border-slate-100">
          
          <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <button 
                  onClick={onBack}
                  className="text-slate-400 hover:text-slate-800 transition-all p-1 active:scale-90"
                >
                  <ChevronLeft size={28} />
                </button>
              )}
              <h1 className="text-xl font-black text-slate-800 tracking-tight uppercase">Online Catalog</h1>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
              <Globe size={20} />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {/* Publish Section */}
            <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between hover:bg-slate-50/30 transition-colors">
              <div>
                <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">Publish my catalog</h3>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-sm text-emerald-500 font-bold hover:underline cursor-pointer">
                    {catalogUrl}
                  </span>
                  <span className="text-[10px] text-slate-300 font-black uppercase tracking-widest cursor-pointer hover:text-slate-500 transition-colors">edit</span>
                </div>
              </div>
              
              <button 
                onClick={() => setIsPublished(!isPublished)}
                className={`w-14 h-7 rounded-full p-1 transition-all duration-300 ease-in-out relative ${
                  isPublished ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-slate-200'
                }`}
              >
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-300 ${
                  isPublished ? 'translate-x-7' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Catalog Version */}
            <button className="w-full px-10 py-8 flex items-center justify-between hover:bg-slate-50 transition-colors border-b border-slate-50 group">
              <div className="text-left max-w-[80%]">
                <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">Catalog version</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-bold uppercase tracking-widest opacity-60">
                  Compare and choose the catalog version that best fits your business!
                </p>
              </div>
              <div className="flex items-center gap-4">
                 <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em] bg-blue-50 px-3 py-1 rounded-full">NEW</span>
                 <ChevronRight className="text-slate-200 group-hover:text-slate-400 transition-colors" size={24} />
              </div>
            </button>

            {/* List Items */}
            <div className="divide-y divide-slate-50">
              <SettingRow icon={Store} label="Business Information" onClick={() => setSubView('business-info')} />
              <SettingRow icon={ShieldCheck} label="Identification" onClick={() => setSubView('identification')} />
              <SettingRow icon={Layout} label="Display options" onClick={() => setSubView('display')} />
              <SettingRow 
                icon={ShoppingCart} 
                label="Order settings" 
                value={orderSettingsOn ? "ON" : "OFF"} 
                valueColor={orderSettingsOn ? "text-emerald-500" : "text-slate-300"}
                onClick={() => setSubView('orders')}
              />
              <SettingRow icon={Share2} label="Social Media & Others" onClick={() => setSubView('social')} />
            </div>

            {/* Actions */}
            <div className="p-10 space-y-4">
              <button 
                onClick={handleOpenCatalog}
                className="w-full bg-white border-2 border-slate-100 text-slate-600 font-black py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-sm hover:border-slate-300 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <ExternalLink size={14} /> Open catalog
              </button>
              <button 
                onClick={handleShare}
                className="w-full bg-emerald-500 text-white font-black py-5 rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-2xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2 relative overflow-hidden"
              >
                {copySuccess ? (
                  <>
                    <CheckCircle2 size={16} /> Link Copied
                  </>
                ) : (
                  <>
                    <Share2 size={16} /> Share catalog
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Generic Sub-View Renderer
  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden items-center animate-in slide-in-from-right duration-300">
      <div className="w-full max-w-2xl bg-white h-full lg:h-auto lg:mt-8 lg:mb-8 flex flex-col shadow-2xl lg:rounded-[2rem] overflow-hidden border border-slate-100">
        
        <div className="px-10 py-8 border-b border-slate-50 flex items-center gap-6">
          <button 
            onClick={() => setSubView('main')}
            className="text-slate-400 hover:text-slate-800 transition-all p-1 active:scale-90"
          >
            <ChevronLeft size={28} />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight uppercase">
              {subView.replace('-', ' ')}
            </h1>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1">Catalog Preferences</p>
          </div>
        </div>

        <div className="p-10 space-y-8 flex-1">
          {subView === 'business-info' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Online Store Name</label>
                <input 
                  type="text" 
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 font-black text-slate-800 outline-none focus:bg-white focus:border-emerald-500 transition-all uppercase"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Description</label>
                <textarea 
                  rows={4}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-800 outline-none focus:bg-white focus:border-emerald-500 transition-all resize-none"
                />
              </div>
            </div>
          )}

          {subView === 'orders' && (
            <div className="space-y-8">
              <div className="bg-slate-50 p-8 rounded-[2rem] flex items-center justify-between group border-2 border-transparent hover:border-emerald-100 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${orderSettingsOn ? 'bg-emerald-500 text-white' : 'bg-white text-slate-300'}`}>
                    <ShoppingCart size={24} />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-slate-800 uppercase tracking-tight">Enable Orders</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Allow customers to checkout</p>
                  </div>
                </div>
                <button 
                  onClick={() => setOrderSettingsOn(!orderSettingsOn)}
                  className={`w-14 h-7 rounded-full p-1 transition-all duration-300 relative ${
                    orderSettingsOn ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                >
                  <div className={`bg-white w-5 h-5 rounded-full shadow transform transition-transform ${
                    orderSettingsOn ? 'translate-x-7' : 'translate-x-0'
                  }`} />
                </button>
              </div>
              
              <div className="p-6 bg-blue-50 text-blue-600 rounded-3xl flex items-start gap-4 border border-blue-100">
                <Info size={20} className="flex-shrink-0 mt-0.5" />
                <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
                  When enabled, customers can select products and place orders directly from your catalog. You will receive notifications for new orders.
                </p>
              </div>
            </div>
          )}

          {subView === 'identification' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4">
                 <div className="aspect-square bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center gap-3 text-slate-300 hover:border-emerald-500 hover:text-emerald-500 transition-all cursor-pointer">
                    <ImageIcon size={32} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Store Logo</span>
                 </div>
                 <div className="aspect-square bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center gap-3 text-slate-300 hover:border-emerald-500 hover:text-emerald-500 transition-all cursor-pointer">
                    <Layout size={32} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Banner Image</span>
                 </div>
              </div>
            </div>
          )}

          {/* Fallback for other coming soon views */}
          {(subView === 'display' || subView === 'social') && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-300">
               <Settings size={64} className="opacity-10 mb-6 animate-spin-slow" />
               <h3 className="text-base font-black text-slate-400 uppercase tracking-widest">Configuring Tier...</h3>
               <p className="text-[9px] font-bold uppercase tracking-widest mt-2">Extended preference manifest loading</p>
            </div>
          )}
        </div>

        <div className="p-10 border-t border-slate-50 bg-slate-50/30">
          <button 
            onClick={() => setSubView('main')}
            className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl text-[10px] uppercase tracking-[0.25em] shadow-xl hover:bg-slate-800 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
          >
            <Save size={16} /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

interface SettingRowProps {
  icon: any;
  label: string;
  value?: string;
  valueColor?: string;
  onClick?: () => void;
}

const SettingRow: React.FC<SettingRowProps> = ({ icon: Icon, label, value, valueColor = "text-slate-400", onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="w-full px-10 py-8 flex items-center justify-between hover:bg-slate-50 transition-all group text-left"
    >
      <div className="flex items-center gap-6">
        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-all">
          <Icon size={20} />
        </div>
        <span className="text-base font-black text-slate-800 uppercase tracking-tight">{label}</span>
      </div>
      <div className="flex items-center gap-4">
        {value && (
          <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${valueColor}`}>
            {value}
          </span>
        )}
        <ChevronRight className="text-slate-100 group-hover:text-slate-300 transition-colors" size={24} />
      </div>
    </button>
  );
};
