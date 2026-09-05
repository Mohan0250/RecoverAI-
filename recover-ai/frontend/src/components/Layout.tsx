import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Activity, BarChart2, Zap, Brain } from 'lucide-react';
import clsx from 'clsx';

export const Layout: React.FC = () => {
  return (
    <div className="flex h-screen bg-[#0d0d0f] text-[#f4f4f5] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-[#0a0a0c] flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-white text-black flex items-center justify-center">
            <Brain className="w-5 h-5" />
          </div>
          <span className="font-semibold text-lg tracking-tight">RecoverAI</span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          <NavItem to="/" icon={<LayoutDashboard className="w-4 h-4" />} label="Overview" />
          <NavItem to="/recovery" icon={<Activity className="w-4 h-4" />} label="Recovery" />
          <NavItem to="/transactions" icon={<BarChart2 className="w-4 h-4" />} label="Transactions" />
          <NavItem to="/insights" icon={<Zap className="w-4 h-4" />} label="Insights" />
        </nav>

        <div className="p-6">
          <p className="text-[10px] text-gray-500 mb-2 uppercase tracking-widest font-semibold">AI ENGINE</p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
            <span className="text-xs font-medium text-gray-300">Operational</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative bg-[#0d0d0f]">
        <div className="p-10 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        clsx(
          "flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-150",
          isActive 
            ? "bg-white/10 text-white font-medium" 
            : "text-gray-400 hover:text-white hover:bg-white/5"
        )
      }
    >
      {icon}
      <span className="text-sm">{label}</span>
    </NavLink>
  );
};
