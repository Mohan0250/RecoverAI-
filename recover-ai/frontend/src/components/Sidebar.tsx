import React from 'react';
import { NavLink } from 'react-router-dom';

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-[240px] border-r border-[#2D2D26] bg-[#14140F] flex flex-col h-full flex-shrink-0">
      <div className="p-6 pb-8 border-b border-[#2D2D26] mb-4">
        <h1 className="font-serif font-semibold text-xl tracking-tight text-white">RecoverAI</h1>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        <NavItem to="/" label="Overview" />
        <NavItem to="/recovery" label="Recovery" />
        <NavItem to="/transactions" label="Transactions" />
        <NavItem to="/insights" label="Insights" />
      </nav>

      <div className="px-6 py-4 border-t border-[#2D2D26]">
        <p className="text-[10px] text-muted mb-2 uppercase tracking-widest font-semibold font-inter">SYSTEM</p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-successful animate-pulse"></div>
          <span className="text-xs font-medium text-white font-inter">Recovery engine operational</span>
        </div>
      </div>

      <div className="p-4 bg-[#1E1E19] border-t border-[#2D2D26] text-center">
        <p className="text-[10px] text-muted uppercase tracking-widest font-semibold font-inter mb-1">Environment</p>
        <p className="text-xs font-mono text-at-risk">DEMO / SIMULATED</p>
      </div>
    </aside>
  );
};

const NavItem = ({ to, label }: { to: string; label: string }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center px-3 py-2 rounded transition-colors font-inter text-sm ${
          isActive 
            ? "bg-[#2D2D26] text-white font-medium" 
            : "text-muted hover:text-white hover:bg-[#1E1E19]"
        }`
      }
    >
      {label}
    </NavLink>
  );
};
