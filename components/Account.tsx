
import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  ShieldCheck, 
  Calendar, 
  LogOut, 
  Lock, 
  ChevronRight, 
  TrendingUp,
  Clock,
  ShieldAlert,
  X,
  CheckCircle2,
  Crown
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

interface AccountProps {
  userRole: UserRole;
  onLogout: () => void;
}

export const Account: React.FC<AccountProps> = ({ userRole, onLogout }) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    backend.getSession().then(setCurrentUser);
  }, []);

  if (!currentUser) return <div className="flex-1 flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-indigo-500" /></div>;

  const isSuperAdmin = userRole === 'super-admin';
  const isManagement = isSuperAdmin || userRole === 'admin';

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { setError('Passwords mismatch'); return; }
    setIsUpdating(true);
    try {
      await backend.updatePassword(currentUser.id, newPassword);
      setUpdateSuccess(true);
      setTimeout(() => setShowPasswordModal(false), 2000);
    } catch (err: any) { setError(err.message); }
    finally { setIsUpdating(false); }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden items-center relative">
      <div className="w-full max-w-2xl bg-white h-full lg:h-[95%] lg:mt-4 flex flex-col shadow-2xl lg:rounded-2xl overflow-hidden border border-slate-100">
        
        <div className={`h-40 flex-shrink-0 ${isManagement ? 'bg-slate-900' : 'bg-[#1e4cd7]'}`} />

        <div className="px-8 -mt-16 relative z-10 flex flex-col items-center">
          <div className="w-32 h-32 rounded-3xl bg-white p-1.5 shadow-2xl">
            <div className={`w-full h-full rounded-[1.4rem] flex items-center justify-center text-white text-3xl font-black ${isManagement ? 'bg-indigo-600' : 'bg-slate-900'}`}>
              {currentUser.initials}
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-black text-slate-800 tracking-tight uppercase">{currentUser.name}</h1>
          <div className="flex items-center gap-2 mt-1">
             <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest flex items-center gap-1.5 ${isManagement ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {isManagement && (isSuperAdmin ? <Crown size={10} /> : <ShieldCheck size={10} />)}
                {isSuperAdmin ? 'SUPER ADMIN' : userRole === 'admin' ? 'ADMINISTRATOR' : 'STAFF'}
             </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-50">
            <ProfileItem icon={Mail} label="Email Address" value={currentUser.email} />
            <ProfileItem icon={Calendar} label="Member Since" value="Jan 12, 2023" />
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Security & Settings</h3>
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-50">
              {!isSuperAdmin ? (
                <ActionItem icon={Lock} label="Change Password" onClick={() => setShowPasswordModal(true)} />
              ) : (
                <div className="flex items-center justify-between p-5 bg-indigo-50">
                  <div className="flex items-center gap-4 text-indigo-600">
                    <ShieldCheck size={20} />
                    <span className="text-sm font-black uppercase">Super Admin Auth Enforced</span>
                  </div>
                  <span className="text-[9px] font-black bg-indigo-600 text-white px-2 py-0.5 rounded tracking-widest">LOCKED</span>
                </div>
              )}
              <ActionItem icon={ShieldAlert} label="System Access" badge="AUTHORIZED" />
            </div>
          </div>

          <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 bg-rose-50 text-rose-500 py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all">
            <LogOut size={20} /> Log Out
          </button>
        </div>
      </div>

      {showPasswordModal && !isSuperAdmin && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6">
            <h2 className="text-lg font-black uppercase tracking-widest mb-6">Change Password</h2>
            <form onSubmit={handlePasswordChange} className="space-y-4">
               <input type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl border border-slate-100" />
               <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl border border-slate-100" />
               <button type="submit" className="w-full bg-indigo-600 text-white font-black py-4 rounded-xl uppercase tracking-widest">
                 {isUpdating ? <Loader2 className="animate-spin mx-auto" /> : 'Update Password'}
               </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const ProfileItem: React.FC<{ icon: any, label: string, value: string }> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-4 p-5">
    <div className="text-slate-300"><Icon size={20} /></div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-800">{value}</p>
    </div>
  </div>
);

const ActionItem: React.FC<{ icon: any, label: string, badge?: string, onClick?: () => void }> = ({ icon: Icon, label, badge, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors group">
    <div className="text-slate-300 group-hover:text-indigo-600 transition-colors"><Icon size={20} /></div>
    <div className="flex-1 text-left"><span className="text-sm font-bold text-slate-800">{label}</span>{badge && <span className="ml-2 text-[9px] font-black bg-slate-100 px-1.5 py-0.5 rounded uppercase">{badge}</span>}</div>
    <ChevronRight size={18} className="text-slate-200" />
  </button>
);

const Loader2 = ({ className }: { className?: string }) => <div className={`w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin ${className}`} />;
