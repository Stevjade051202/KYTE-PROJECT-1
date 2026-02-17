
import React from 'react';
import { 
  Settings as SettingsIcon, 
  ChevronRight, 
  Store, 
  LayoutGrid, 
  ShoppingBag, 
  FileText, 
  CreditCard, 
  Percent, 
  Truck, 
  Upload, 
  Puzzle,
  User as UserIcon
} from 'lucide-react';

interface SettingRowProps {
  icon: any;
  label: string;
  subtext?: string;
  badge?: string;
  onClick?: () => void;
}

const SettingRow: React.FC<SettingRowProps> = ({ icon: Icon, label, subtext, badge, onClick }) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center py-5 px-6 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors group"
  >
    <div className="mr-5 text-slate-400 group-hover:text-emerald-500 transition-colors">
      <Icon size={22} strokeWidth={1.5} />
    </div>
    <div className="flex-1 text-left flex flex-col">
      <div className="flex items-center gap-2">
        <span className="text-sm font-black text-slate-800 uppercase tracking-tight">{label}</span>
        {badge && (
          <span className="bg-emerald-400 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
            {badge}
          </span>
        )}
      </div>
      {subtext && (
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 opacity-60">{subtext}</span>
      )}
    </div>
    <ChevronRight className="text-slate-100 group-hover:text-emerald-500 transition-colors" size={18} />
  </button>
);

interface SettingsProps {
  onNavigate?: (view: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden items-center">
      <div className="w-full max-w-2xl bg-white h-full lg:h-auto lg:mt-8 lg:mb-8 flex flex-col shadow-2xl lg:rounded-[2rem] overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="px-10 py-8 border-b border-slate-50">
          <h1 className="text-xl font-black text-slate-800 tracking-tight uppercase">System Settings</h1>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1">Configure your business logic</p>
        </div>

        {/* Settings List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <SettingRow 
            icon={SettingsIcon} 
            label="General" 
            onClick={() => onNavigate?.('account')}
          />
          <SettingRow 
            icon={Store} 
            label="Business Information" 
            onClick={() => onNavigate?.('online-catalog')}
          />
          <SettingRow 
            icon={LayoutGrid} 
            label="Items" 
            badge="NEW" 
            subtext="Product categories and variations" 
            onClick={() => onNavigate?.('products')}
          />
          <SettingRow 
            icon={ShoppingBag} 
            label="Online Catalog" 
            onClick={() => onNavigate?.('online-catalog')}
          />
          <SettingRow 
            icon={FileText} 
            label="My Receipt" 
          />
          <SettingRow 
            icon={CreditCard} 
            label="Payment options"
            onClick={() => onNavigate?.('transactions')}           
          />
          <SettingRow 
            icon={Percent} 
            label="Orders and Sales" 
            onClick={() => onNavigate?.('orders')}
          />
          <SettingRow 
            icon={Truck} 
            label="Delivery rates" 
          />
          <SettingRow 
            icon={Upload} 
            label="Export Reports" 
            onClick={() => onNavigate?.('analytics')}
          />
          <SettingRow 
            icon={Puzzle} 
            label="Integrate with partners" 
            subtext="Instagram, Facebook, Google Shopping and more" 
          />
        </div>
      </div>
    </div>
  );
};
