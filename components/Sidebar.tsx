
import React, { useEffect, useState } from 'react';
import { MENU_ITEMS } from '../constants.tsx';
import { LogOut, ShieldCheck, Crown, ShieldAlert, Sparkles } from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

interface SidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  userRole: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onNavigate, onLogout, userRole }) => {
  const [sessionUser, setSessionUser] = useState<any>(null);

  useEffect(() => {
    backend.getSession().then(setSessionUser);
  }, []);

  const isSuperAdmin = userRole === 'super-admin';
  const isAdmin = userRole === 'admin';
  const isManagement = isSuperAdmin || isAdmin;

  const filteredItems = MENU_ITEMS.filter(item => {
    if (isManagement) return true; 
    
    const staffAllowedAlways = ['checkout', 'products', 'account'];
    if (staffAllowedAlways.includes(item.id)) return true;
    if (item.id === 'users' && sessionUser?.permissions?.canManageUsers) return true;
    if (item.id === 'orders' && sessionUser?.permissions?.canManageOrders) return true;
    
    return false;
  });

  return (
    <div className="flex flex-col h-full w-80 max-w-[85vw] bg-[#1e2532] text-gray-300 flex-shrink-0 shadow-2xl overflow-hidden">
      
      {/* Dynamic Header based on Rank */}
      <div className={`p-8 border-b border-white/5 transition-all duration-700 relative overflow-hidden
        ${isSuperAdmin ? 'bg-gradient-to-br from-indigo-900 to-slate-900' : isManagement ? 'bg-slate-900' : 'bg-[#151a23]'}`}>
        
        {isSuperAdmin && (
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none" />
        )}

        <div className="flex items-center gap-4 mb-8">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-2xl rotate-3 transition-all duration-500
            ${isSuperAdmin ? 'bg-amber-400 text-slate-900 border-4 border-amber-300/20' : 
              isManagement ? 'bg-indigo-500 text-white' : 'bg-white text-[#1e2532]'}`}>
            EC
          </div>
          <div>
            <h2 className="text-white font-black text-lg tracking-tighter leading-none uppercase">Easy Cebu</h2>
            <div className="flex items-center gap-2 mt-2">
              {isSuperAdmin ? (
                  <div className="flex items-center gap-1.5">
                      <Sparkles size={10} className="text-amber-400 fill-amber-400" />
                      <span className="text-[10px] uppercase tracking-[0.3em] font-black text-amber-400">Super Admin Authority</span>
                  </div>
              ) : (
                  <div className="flex items-center gap-1.5">
                      <ShieldCheck size={10} className={isAdmin ? "text-indigo-400" : "text-slate-500"} />
                      <span className={`text-[10px] uppercase tracking-[0.2em] font-black ${isAdmin ? 'text-indigo-400' : 'text-white/40'}`}>
                        {isAdmin ? 'ADMINISTRATOR' : 'STAFF'}
                      </span>
                  </div>
              )}
            </div>
          </div>
        </div>
        
        {isManagement && (
          <button 
            onClick={() => onNavigate('admin-panel')}
            className={`w-full text-[10px] font-black py-3 rounded-[1.1rem] transition-all tracking-[0.3em] uppercase border flex items-center justify-center gap-2 group
              ${isSuperAdmin 
                ? 'bg-amber-400/10 border-amber-400/30 text-amber-400 hover:bg-amber-400 hover:text-slate-900' 
                : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-600 hover:text-white'}`}
          >
            {isSuperAdmin ? <Crown size={12} className="group-hover:animate-bounce" /> : <ShieldAlert size={12} />}
            {isSuperAdmin ? 'Super Admin' : 'Admin Panel'}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar py-6">
        <nav className="space-y-2 px-4">
          {filteredItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center px-4 py-4 text-sm transition-all rounded-2xl relative group
                  ${isActive 
                    ? 'text-white bg-white/5 shadow-inner' 
                    : 'hover:text-white hover:bg-white/5'
                  }`}
              >
                {isActive && <div className={`absolute left-0 top-3 bottom-3 w-1.5 rounded-full ${isSuperAdmin ? 'bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)]' : 'bg-indigo-50'}`} />}
                
                <item.icon 
                  size={20} 
                  className={`mr-4 ${isActive ? (isSuperAdmin ? 'text-amber-400' : 'text-indigo-400') : 'text-slate-500 group-hover:text-white'} transition-colors`} 
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className={`font-black uppercase tracking-[0.2em] text-[10px] ${isActive ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'}`}>
                    {item.label}
                </span>
                
                {item.badge && (
                  <span className={`ml-auto text-[9px] font-black px-2 py-0.5 rounded-full tracking-widest
                    ${item.badgeColor === 'green' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto bg-[#151a23]/50 border-t border-white/5 p-4">
        <button onClick={onLogout} className="w-full flex items-center px-6 py-5 text-sm text-slate-500 hover:text-rose-400 hover:bg-rose-400/5 transition-all rounded-2xl group">
          <LogOut size={20} className="mr-4 group-hover:translate-x-1 transition-transform" />
          <span className="font-black uppercase tracking-[0.3em] text-[10px]">Log Out</span>
        </button>
      </div>
    </div>
  );
};
