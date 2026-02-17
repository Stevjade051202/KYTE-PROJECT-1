
import React, { useState, useEffect } from 'react';
import { 
  Loader2,
  Lock,
  ShieldAlert
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

interface LoginProps {
  onLogin: (role: UserRole) => void;
  initialSetup?: { email: string, otp: string } | null;
}

export const Login: React.FC<LoginProps> = ({ onLogin, initialSetup }) => {
  const [view, setView] = useState<'LOGIN' | 'SETUP_OTP' | 'SETUP_FINALIZE'>('LOGIN');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [setupEmail, setSetupEmail] = useState('');
  const [setupOtp, setSetupOtp] = useState('');
  const [setupUser, setSetupUser] = useState<any>(null);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (initialSetup) {
      setSetupEmail(initialSetup.email);
      setSetupOtp(initialSetup.otp);
      setView('SETUP_OTP');
    }
  }, [initialSetup]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await backend.login(username, password);
      // Removed SMTP/OTP verification gate. Direct login authorized.
      onLogin(user.role as UserRole);
    } catch (err: any) {
      setError(err.message === 'ACCOUNT_PENDING_SETUP' ? 'Account activation required.' : 'Invalid credentials.');
    } finally { setIsLoading(false); }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await backend.verifyOtp(setupEmail, setupOtp);
      setSetupUser(user);
      setView('SETUP_FINALIZE');
    } catch (err: any) {
      setError(err.message || 'Verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalizeSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await backend.finalizeSetup(setupUser.id, newUsername, newPassword);
      const user = await backend.login(newUsername, newPassword);
      onLogin(user.role as UserRole);
    } catch (err: any) {
      setError(err.message || 'Finalization failed.');
    } finally {
      setIsLoading(false);
    }
  };

  if (view === 'LOGIN') {
    return (
      <div className="min-h-screen w-full bg-[#f3f4f6] flex items-center justify-center p-4">
        <div className="w-full max-w-[733px] h-auto md:h-[475px] bg-white rounded-[25px] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in zoom-in-95 duration-500">
          <div className="login-gradient w-full md:w-[374px] p-10 flex flex-col relative">
             <div className="w-[282px] h-[26px] bg-[#79C788] rounded-[50px] flex items-center justify-center mb-10">
                <span className="font-anton text-[14px] text-[#F5F5F5] tracking-[0.2em] uppercase">CEBU SOUTH EASY</span>
             </div>
             <h1 className="font-staatliches text-[45px] leading-[56px] text-white max-w-[290px]">Grow your successful food business with</h1>
             <div className="mt-auto hidden md:block opacity-40 flex flex-col items-center">
                <Lock size={48} className="text-white mb-4" /><p className="font-inter text-[10px] text-white uppercase tracking-[0.3em] font-black">Secure Terminal Access</p>
             </div>
          </div>
          <div className="flex-1 p-10 flex flex-col items-center justify-center bg-white">
             <div className="w-[88px] h-[70px] mb-4 flex items-center justify-center"><div className="w-full h-full bg-[#1e2532] text-white font-anton text-3xl flex items-center justify-center rounded-xl rotate-3">EC</div></div>
             <h2 className="font-anton text-[25px] text-[#355D3D] mb-8">Log In as</h2>
             <form onSubmit={handleLoginSubmit} className="w-full max-w-[182px] flex flex-col gap-4">
                <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="w-full h-[29px] bg-[#D9D9D9] rounded-[10px] px-3 text-[12px] font-bold outline-none focus:ring-1 focus:ring-[#4B8556]" />
                <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full h-[29px] bg-[#D9D9D9] rounded-[10px] px-3 text-[12px] font-bold outline-none focus:ring-1 focus:ring-[#4B8556]" />
                {error && <p className="text-[10px] text-rose-500 font-bold text-center mt-1">{error}</p>}
                <button disabled={isLoading} className="w-[83px] h-[29px] bg-[#4B8556] rounded-[10px] font-anton text-[12px] text-[#F5F5F5] mx-auto mt-4 hover:bg-[#355E3D] transition-colors flex items-center justify-center shadow-lg">
                  {isLoading ? <Loader2 size={14} className="animate-spin" /> : 'Log In'}
                </button>
             </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center login-gradient p-4">
      <div className="w-full max-w-md bg-white rounded-[2rem] p-10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 font-anton text-2xl rotate-3">EC</div>
          <h2 className="font-anton text-2xl text-slate-800 uppercase">Profile Activation</h2>
        </div>
        
        {view === 'SETUP_OTP' && (
          <div className="space-y-6">
            <div className="p-4 bg-emerald-50 rounded-2xl flex items-start gap-3">
              <ShieldAlert className="text-emerald-600 mt-1" size={20} />
              <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest leading-relaxed">Identity verification required for node activation.</p>
            </div>
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <input readOnly value={setupEmail} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-400 outline-none" />
              <input placeholder="ENTER 6-DIGIT CODE" value={setupOtp} onChange={e => setSetupOtp(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-black text-center tracking-[0.5em] outline-none focus:border-emerald-500" />
              <button disabled={isLoading} className="w-full bg-slate-900 text-white font-anton py-4 rounded-xl hover:bg-emerald-600 transition-all uppercase tracking-widest shadow-xl">
                 {isLoading ? <Loader2 className="animate-spin mx-auto" /> : 'Verify SMTP Node'}
              </button>
            </form>
          </div>
        )}

        {view === 'SETUP_FINALIZE' && (
          <form onSubmit={handleFinalizeSetup} className="space-y-6">
             <div className="space-y-4">
                <input 
                  type="text" 
                  required 
                  placeholder="Set Username"
                  value={newUsername}
                  onChange={e => setNewUsername(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                />
                <input 
                  type="password" 
                  required 
                  placeholder="Set Password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                />
             </div>
             {error && <p className="text-rose-500 text-xs font-bold text-center">{error}</p>}
             <button disabled={isLoading} className="w-full bg-slate-900 text-white font-anton py-4 rounded-xl hover:bg-emerald-600 transition-all uppercase tracking-widest shadow-xl">
                {isLoading ? <Loader2 className="animate-spin mx-auto" /> : 'FINISH SETUP'}
             </button>
          </form>
        )}
      </div>
    </div>
  );
};
