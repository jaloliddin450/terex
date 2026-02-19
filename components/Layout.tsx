
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Wrench, 
  Package, 
  Bot, 
  Droplets,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { Employee } from '../types';
import { isSuperAdmin } from '../services/employeeService';

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (page: any) => void;
  currentUser: Employee;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activePage, onNavigate, currentUser, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Boshqaruv paneli', icon: LayoutDashboard },
    { id: 'customers', label: 'Mijozlar', icon: Users },
    { id: 'orders', label: 'Ish buyurtmalari', icon: Wrench },
    { id: 'machines', label: 'Mashinalar', icon: Truck },
    { id: 'inventory', label: 'Omborxona', icon: Package },
    { id: 'employees', label: 'Xodimlar', icon: ShieldCheck },
    { id: 'ai', label: 'AI Yordamchi', icon: Bot },
  ];

  const currentUserIsSuper = isSuperAdmin(currentUser.lavozim);

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 bg-slate-900 text-white flex flex-col z-40`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <Droplets className="text-blue-400 w-8 h-8 shrink-0" />
          {isSidebarOpen && <span className="text-xl font-black tracking-tighter italic">TEREX</span>}
        </div>
        
        <nav className="flex-1 mt-6 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                activePage === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${activePage === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
              {isSidebarOpen && <span className="font-semibold text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-rose-900/30 hover:text-rose-400 transition-colors"
          >
            <LogOut size={20} className="shrink-0" />
            {isSidebarOpen && <span className="font-semibold text-sm">Chiqish</span>}
          </button>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex justify-center p-2 text-slate-600 hover:text-white"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-30">
          <h1 className="text-lg font-bold text-slate-800">
            {menuItems.find(m => m.id === activePage)?.label}
          </h1>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900">{currentUser.ism} {currentUser.familya}</p>
              {!currentUserIsSuper && (
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">{currentUser.lavozim}</p>
              )}
              {currentUserIsSuper && (
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Tizim boshqaruvchisi</p>
              )}
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-black border border-blue-100 shadow-inner uppercase">
              {currentUser.ism[0]}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
