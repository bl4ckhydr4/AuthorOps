
import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Image as ImageIcon, Lightbulb, Settings, Feather, Upload, Sparkles, LogOut } from 'lucide-react';
import GlobalAssistant from './GlobalAssistant';

const SidebarItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 group ${
        isActive 
          ? 'bg-[#3e352f] text-stone-50 border-l-2 border-amber-600' 
          : 'text-stone-400 hover:text-stone-100 hover:bg-[#2c2520]'
      }`
    }
  >
    <Icon size={18} className="opacity-80 group-hover:opacity-100" />
    <span className="text-sm font-medium tracking-wide">{label}</span>
  </NavLink>
);

interface LayoutProps {
    onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ onLogout }) => {
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#fcfaf8] text-stone-900 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1c1917] flex-shrink-0 flex flex-col justify-between border-r border-stone-800 shadow-2xl z-20 relative">
        <div>
          <div className="p-8 flex items-center gap-3 border-b border-stone-800/50">
            <div className="p-2 bg-amber-900/20 rounded-lg border border-amber-900/30">
              <Feather className="text-amber-600" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-stone-100 font-serif leading-none tracking-tight">AuthorOps</h1>
              <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-semibold">Suite</span>
            </div>
          </div>
          
          <nav className="p-4 space-y-1 mt-4">
            <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
            <SidebarItem to="/projects" icon={BookOpen} label="Projects" />
            <SidebarItem to="/assets" icon={ImageIcon} label="Illustration Studio" />
            <SidebarItem to="/ideas" icon={Lightbulb} label="Idea Vault" />
            <SidebarItem to="/publishing" icon={Upload} label="Publishing Center" />
          </nav>
        </div>

        <div className="p-4 border-t border-stone-800/50 space-y-2 bg-[#171412]">
             <button 
                onClick={() => setIsAssistantOpen(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-md bg-amber-900/20 border border-amber-900/30 text-amber-500 hover:bg-amber-900/40 transition-all mb-2"
             >
                 <Sparkles size={18} />
                 <span className="text-sm font-bold uppercase tracking-wider">Open Assistant</span>
             </button>

            <SidebarItem to="/settings" icon={Settings} label="Settings" />
             <div className="px-4 py-4 mt-2 border-t border-stone-800">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">Authenticated as</p>
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-stone-700 flex items-center justify-center text-xs text-stone-300 font-serif">A</div>
                            <p className="text-xs font-medium text-stone-300 truncate w-24">author@scopex.ai</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="p-2 text-stone-500 hover:text-stone-300 hover:bg-stone-800 rounded transition-colors" title="Logout">
                        <LogOut size={16} />
                    </button>
                </div>
             </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto bg-[#f5f5f4] relative">
         <Outlet />
      </main>

      {/* Global AI Assistant Panel */}
      <GlobalAssistant isOpen={isAssistantOpen} onClose={() => setIsAssistantOpen(false)} />
    </div>
  );
};

export default Layout;
