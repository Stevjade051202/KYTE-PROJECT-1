import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, 
  Search, 
  LogIn, 
  LogOut, 
  Calendar, 
  User, 
  Clock,
  History,
  ArrowRightLeft,
  Filter,
  Activity,
  CalendarDays,
  XCircle,
  ChevronRight
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { AccessLog } from '../types';

interface AccessLogsProps {
  onBack: () => void;
}

export const AccessLogs: React.FC<AccessLogsProps> = ({ onBack }) => {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'login' | 'logout'>('all');
  const [selectedDate, setSelectedDate] = useState<string>(''); // YYYY-MM-DD

  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoading(true);
      try {
        const data = await backend.getAccessLogs();
        setLogs(data);
      } catch (err) {
        console.error("Failed to fetch logs:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = log.userName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === 'all' || log.type === filterType;
      const matchesDate = !selectedDate || log.timestamp.startsWith(selectedDate);
      return matchesSearch && matchesFilter && matchesDate;
    });
  }, [logs, searchTerm, filterType, selectedDate]);

  // Group logs by date for the list view
  const groupedLogs = useMemo(() => {
    const groups: { [key: string]: AccessLog[] } = {};
    filteredLogs.forEach(log => {
      const dateKey = log.timestamp.split('T')[0];
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(log);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredLogs]);

  const stats = useMemo(() => {
    const targetDate = selectedDate || new Date().toISOString().split('T')[0];
    const targetLogs = logs.filter(l => l.timestamp.startsWith(targetDate));
    return {
      logins: targetLogs.filter(l => l.type === 'login').length,
      activeUsers: new Set(targetLogs.map(l => l.userId)).size,
      isShowingFiltered: !!selectedDate
    };
  }, [logs, selectedDate]);

  const formatHeaderDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (dateStr === today) return 'TODAY';
    if (dateStr === yesterday) return 'YESTERDAY';
    
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).toUpperCase();
  };

  const formatDateLabel = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden items-center">
      <div className="w-full max-w-2xl bg-white h-full lg:h-[95%] lg:mt-4 flex flex-col shadow-2xl lg:rounded-2xl overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="px-8 py-6 flex items-center justify-between border-b border-slate-50 sticky top-0 bg-white z-20">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="text-slate-400 hover:text-slate-600 transition-colors active:scale-90 p-1">
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none">Access Logs</h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                <History size={10} />
                Security Audit
              </p>
            </div>
          </div>
          <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-lg shadow-slate-900/20">
            <Activity size={18} />
          </div>
        </div>

        {/* Stats & Date Filter Bar */}
        <div className="px-8 py-4 bg-slate-900">
          <div className="flex items-center gap-8 overflow-x-auto no-scrollbar mb-4 pb-2">
            <div className="flex-shrink-0">
              <span className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1">
                {stats.isShowingFiltered ? 'Logins on Selected' : 'Logins Today'}
              </span>
              <span className="text-xl font-black text-emerald-400">{stats.logins}</span>
            </div>
            <div className="w-px h-8 bg-white/10 flex-shrink-0" />
            <div className="flex-shrink-0">
              <span className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1">
                {stats.isShowingFiltered ? 'Users on Date' : 'Active Users'}
              </span>
              <span className="text-xl font-black text-blue-400">{stats.activeUsers}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
              {(['all', 'login', 'logout'] as const).map(type => (
                <button 
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1.5 rounded-md text-[9px] font-black uppercase tracking-widest transition-all ${filterType === type ? 'bg-white text-slate-900' : 'text-white/40 hover:text-white/60'}`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="relative ml-auto">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${selectedDate ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20'}`}>
                <CalendarDays size={14} />
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer [color-scheme:dark]"
                />
                {selectedDate && (
                  <button onClick={() => setSelectedDate('')} className="ml-1 hover:text-white transition-colors">
                    <XCircle size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-8 py-4 bg-slate-50 border-b border-slate-100">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm focus-within:border-emerald-500 transition-all">
            <Search size={18} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-slate-800 text-sm font-bold outline-none placeholder-slate-300" 
            />
          </div>
        </div>

        {/* Logs List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-20 bg-slate-50 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : groupedLogs.length > 0 ? (
            <div>
              {groupedLogs.map(([dateKey, entries]) => (
                <div key={dateKey}>
                  <div className="sticky top-0 bg-slate-50/90 backdrop-blur-sm px-8 py-2.5 border-y border-slate-100 z-10">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                      {formatHeaderDate(dateKey)}
                    </h4>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {entries.map((log) => (
                      <div key={log.id} className="p-6 flex items-center gap-5 hover:bg-slate-50/50 transition-colors group">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-110 ${
                          log.type === 'login' 
                            ? 'bg-emerald-50 text-emerald-500 border border-emerald-100' 
                            : 'bg-rose-50 text-rose-500 border border-rose-100'
                        }`}>
                          {log.type === 'login' ? <LogIn size={20} /> : <LogOut size={20} />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-black text-slate-800 truncate uppercase tracking-tight group-hover:text-emerald-600 transition-colors">
                              {log.userName}
                            </h3>
                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded tracking-[0.1em] uppercase ${
                              log.type === 'login' 
                                ? 'bg-emerald-500 text-white' 
                                : 'bg-rose-500 text-white'
                            }`}>
                              {log.type}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4 text-slate-400">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
                              <Calendar size={12} className="opacity-50" />
                              {formatDateLabel(log.timestamp)}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
                              <Clock size={12} className="opacity-50" />
                              {formatTime(log.timestamp)}
                            </div>
                          </div>
                        </div>

                        <div className="hidden sm:flex text-slate-100 group-hover:text-slate-300 transition-colors">
                           <ChevronRight size={18} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-slate-300">
              <History size={64} className="mb-6 opacity-10" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 text-center px-8">
                {selectedDate ? `No records found for ${selectedDate}` : 'No activity records found'}
              </p>
              {selectedDate && (
                <button 
                  onClick={() => setSelectedDate('')}
                  className="mt-6 text-[10px] font-black text-emerald-500 uppercase tracking-widest border-2 border-emerald-500/20 px-4 py-2 rounded-xl hover:bg-emerald-50 transition-all"
                >
                  Clear Date Filter
                </button>
              )}
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100">
           <div className="flex items-center justify-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
             <ShieldCheck size={12} className="text-emerald-500" />
             Live audit synchronization active
           </div>
        </div>
      </div>
    </div>
  );
};

const ShieldCheck = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 11 12 14 17 9"/>
  </svg>
);