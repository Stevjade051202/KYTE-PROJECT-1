
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { Home } from './components/Home.tsx';
import { NewProduct } from './components/NewProduct.tsx';
import { Checkout } from './components/Checkout.tsx';
import { Orders } from './components/Orders.tsx';
import { Products } from './components/Products.tsx';
import { SmartAssistant } from './components/SmartAssistant.tsx';
import { OnlineCatalog } from './components/OnlineCatalog.tsx';
import { Coupons } from './components/Coupons.tsx';
import { Customers } from './components/Customers.tsx';
import { Transactions } from './components/Transactions.tsx';
import { Analytics } from './components/Analytics.tsx';
import { Users } from './components/Users.tsx';
import { Settings } from './components/Settings.tsx';
import { Help } from './components/Help.tsx';
import { Login } from './components/Login.tsx';
import { AdminPanel } from './components/AdminPanel.tsx';
import { Account } from './components/Account.tsx';
import { AccessLogs } from './components/AccessLogs.tsx';
import { TerminatedUsers } from './components/TerminatedUsers.tsx';
import { Menu, Home as HomeIcon, ShoppingBag, LayoutGrid, UserCircle, BarChart2, CheckCircle } from 'lucide-react';
import { backend } from './lib/backend.ts';
import { UserRole } from './types.ts';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('staff');
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('home'); 
  const [isAppLoading, setIsAppLoading] = useState(true);

  const [initialSetupData, setInitialSetupData] = useState<{email: string, otp: string} | null>(null);

  useEffect(() => {
    const checkSession = async () => {
      const params = new URLSearchParams(window.location.search);
      const email = params.get('email');
      const otp = params.get('otp');
      if (email && otp) {
        setInitialSetupData({ email, otp });
      }

      const session = await backend.getSession();
      if (session) {
        setUserRole(session.role as UserRole);
        setSessionUser(session);
        setIsLoggedIn(true);
        if (session.role === 'staff' && activeView === 'home') {
          setActiveView('checkout');
        } else if (session.role === 'super-admin' || session.role === 'admin') {
          setActiveView('home');
        }
      }
      setIsAppLoading(false);
    };
    checkSession();
  }, []);

  const handleLogin = async (role: UserRole) => {
    const session = await backend.getSession();
    setSessionUser(session);
    setUserRole(role);
    setIsLoggedIn(true);
    setActiveView(role === 'staff' ? 'checkout' : 'home');
  };

  const handleLogout = async () => {
    await backend.logout();
    setSessionUser(null);
    setIsLoggedIn(false);
    setIsSidebarOpen(false);
  };

  const handleNavigate = async (view: string) => {
    const session = await backend.getSession();
    setSessionUser(session);
    
    if (userRole === 'staff') {
      const staffAllowedAlways = ['checkout', 'products', 'account'];
      const canManageUsers = session?.permissions?.canManageUsers;
      const canManageOrders = session?.permissions?.canManageOrders;
      
      if (view === 'users' && !canManageUsers) {
        setActiveView('checkout');
        return;
      }
      if (view === 'orders' && !canManageOrders) {
        setActiveView('checkout');
        return;
      }
      if (!staffAllowedAlways.includes(view) && !['users', 'orders'].includes(view)) {
        setActiveView('checkout');
        return;
      }
    }
    
    setActiveView(view);
    setIsSidebarOpen(false);
  };

  if (isAppLoading) {
    return (
      <div className="h-screen w-full bg-[#1e4cd7] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} initialSetup={initialSetupData} />;
  }

  const getViewTitle = () => {
    if (activeView === 'home') return 'DASHBOARD';
    if (activeView === 'products') return 'INVENTORY';
    if (activeView === 'analytics') return 'REPORTS';
    if (activeView === 'account') return 'PROFILE SETTINGS';
    
    const item = activeView.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    return item.toUpperCase();
  };

  const showBottomNav = ['home', 'orders', 'products', 'account', 'transactions', 'analytics', 'checkout'].includes(activeView);

  // Back to Settings Helper
  const onBackToSettings = () => setActiveView('settings');

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans text-slate-800">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[40] lg:hidden animate-in fade-in duration-200"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`
        fixed inset-y-0 left-0 z-[50] transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar 
          activeView={activeView} 
          onNavigate={handleNavigate} 
          onLogout={handleLogout}
          userRole={userRole} 
        />
      </div>

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg active:scale-90 transition-all"
            >
              <Menu size={24} />
            </button>
            <span className="font-black text-xs tracking-[0.1em] text-slate-800">{getViewTitle()}</span>
          </div>
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-black text-xs shadow-lg rotate-3 border border-white">
               EC
             </div>
             <button 
                onClick={() => handleNavigate('account')}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${activeView === 'account' ? 'bg-[#1e4cd7] text-white' : 'bg-slate-100 text-slate-400'}`}
              >
                <UserCircle size={20} />
              </button>
          </div>
        </div>

        <div className="flex-1 h-full overflow-hidden flex flex-col">
          {activeView === 'home' && <Home onNavigate={handleNavigate} />}
          {activeView === 'account' && <Account userRole={userRole} onLogout={handleLogout} />}
          {activeView === 'admin-panel' && <AdminPanel onBack={() => setActiveView('home')} onNavigateToUsers={() => setActiveView('users')} onNavigateToLogs={() => setActiveView('access-logs')} onNavigateToTerminated={() => setActiveView('revocation-archive')} />}
          {activeView === 'new-product' && <NewProduct onBack={() => setActiveView('home')} onProductCreated={() => setActiveView('products')} />}
          {activeView === 'checkout' && <Checkout />}
          {activeView === 'orders' && <Orders onBack={onBackToSettings} />}
          {activeView === 'products' && <Products onBack={onBackToSettings} userRole={userRole} sessionUser={sessionUser} />}
          {activeView === 'smart-assistant' && <SmartAssistant />}
          {activeView === 'online-catalog' && <OnlineCatalog onBack={onBackToSettings} />}
          {activeView === 'coupons' && <Coupons />}
          {activeView === 'customers' && <Customers />}
          {activeView === 'transactions' && <Transactions onBack={onBackToSettings} />}
          {activeView === 'analytics' && <Analytics onBack={onBackToSettings} />}
          {activeView === 'users' && <Users userRole={userRole} onAccountDeleted={handleLogout} />}
          {activeView === 'access-logs' && <AccessLogs onBack={() => setActiveView('admin-panel')} />}
          {activeView === 'revocation-archive' && <TerminatedUsers onBack={() => setActiveView('admin-panel')} />}
          {activeView === 'settings' && <Settings onNavigate={handleNavigate} />}
          {activeView === 'help' && <Help />}
        </div>

        {showBottomNav && (
          <div className="lg:hidden bg-white border-t border-gray-200 flex items-center justify-around py-1 pb-safe-area shadow-[0_-4px_10px_rgba(0,0,0,0.03)] z-30">
            {userRole !== 'staff' ? (
              <>
                <BottomNavItem icon={HomeIcon} label="Dashboard" active={activeView === 'home'} onClick={() => handleNavigate('home')} />
                <BottomNavItem icon={ShoppingBag} label="Orders" active={activeView === 'orders'} onClick={() => handleNavigate('orders')} />
                <BottomNavItem icon={BarChart2} label="Reports" active={activeView === 'analytics'} onClick={() => handleNavigate('analytics')} />
                <BottomNavItem icon={LayoutGrid} label="Inventory" active={activeView === 'products'} onClick={() => handleNavigate('products')} />
              </>
            ) : (
              <>
                <BottomNavItem icon={CheckCircle} label="Checkout" active={activeView === 'checkout'} onClick={() => handleNavigate('checkout')} />
                <BottomNavItem icon={LayoutGrid} label="Inventory" active={activeView === 'products'} onClick={() => handleNavigate('products')} />
                <BottomNavItem icon={UserCircle} label="Profile" active={activeView === 'account'} onClick={() => handleNavigate('account')} />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const BottomNavItem: React.FC<{ icon: any, label: string, active: boolean, onClick: () => void }> = ({ icon: Icon, label, active, onClick }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center flex-1 py-1 gap-1 transition-colors ${active ? 'text-[#1e4cd7]' : 'text-slate-400'}`}>
    <Icon size={22} strokeWidth={active ? 2.5 : 2} />
    <span className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'opacity-100' : 'opacity-60'}`}>{label}</span>
  </button>
);

export default App;
