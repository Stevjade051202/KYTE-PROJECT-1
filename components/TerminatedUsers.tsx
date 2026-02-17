
import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ShieldAlert, 
  UserX, 
  Search, 
  Calendar, 
  Shield, 
  Clock,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { backend } from '../lib/backend.ts';

interface TerminatedUsersProps {
  onBack: () => void;
}

export const TerminatedUsers: React.FC<TerminatedUsersProps> = ({ onBack }) => {
  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchArchive();
  }, []);

  const fetchArchive = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getTerminatedUsers();
      setRecords(data);
    } catch (err) {
      console.error("Archive fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRecords = records.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden items-center">
      <div className="w-full max-w-3xl bg-white h-full lg:h-[95%] lg:mt-4 flex flex-col shadow-2xl lg:rounded-[3rem] overflow-hidden border border-slate-100">
        
        <div className="px-10 py-8 flex items-center justify-between border-b sticky top-0 z-30 bg-rose-600 text-white">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="text-white/40 hover:text-white transition-all active:scale-90">
              <ChevronLeft size={28} />
            </button>
            <div>
                <h1 className="text-2xl font-black tracking-tight uppercase">
                    Revocation Archive
                </h1>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-1.5 text-rose-200">
                    Terminated Account Database
                </p>
            </div>
          </div>
          <div className="p-4 rounded-2xl shadow-2xl bg-white/10">
            <ShieldAlert size={24} />
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-b border-slate-100">
          <div className="bg-white border-2 border-slate-100 rounded-2xl px-5 py-3.5 flex items-center gap-4 shadow-sm focus-within:border-rose-500 transition-all">
            <Search size={20} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search terminated profile..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-slate-800 text-sm font-bold outline-none placeholder-slate-200 uppercase" 
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
              <Loader2 className="text-rose-500 animate-spin" size={32} />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Accessing Secure Archive...</p>
            </div>
          ) : filteredRecords.length > 0 ? (
            <div className="divide-y divide-slate-50">
               {filteredRecords.map((record) => (
                 <div key={record.id} className="p-8 flex items-center gap-6 hover:bg-rose-50/30 transition-colors group">
                   <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center font-black text-xl flex-shrink-0 group-hover:bg-rose-100 group-hover:text-rose-500 transition-colors">
                     {record.name.substring(0, 2).toUpperCase()}
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight truncate">{record.name}</h3>
                        <span className="text-[8px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 uppercase tracking-widest">
                           {record.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                         <span className="flex items-center gap-1.5"><UserX size={12} /> {record.username}</span>
                         <span className="flex items-center gap-1.5"><Calendar size={12} /> {new Date(record.terminated_at).toLocaleDateString()}</span>
                      </div>
                   </div>
                   <div className="text-right flex flex-col items-end gap-1.5">
                      <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Revoked By</span>
                      <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{record.terminated_by_name}</span>
                   </div>
                 </div>
               ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-40 text-slate-200">
               <UserX size={80} className="opacity-10" />
               <p className="mt-6 text-[10px] font-black uppercase tracking-widest">Archive is empty</p>
            </div>
          )}
        </div>

        <div className="p-8 border-t bg-slate-50 flex items-center gap-4">
           <AlertTriangle className="text-rose-500" size={20} />
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
             This database contains irreversible termination logs. Removal of active staff clones identity data here for regulatory compliance.
           </p>
        </div>
      </div>
    </div>
  );
};
