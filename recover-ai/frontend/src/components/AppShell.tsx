import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ComplianceStrip } from './ComplianceStrip';

export const AppShell: React.FC = () => {
  return (
    <div className="app-shell">
      <nav className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">RecoverAI</div>
          <div className="sidebar-subtitle">Revenue Recovery Intelligence</div>
        </div>

        <div className="sidebar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            OVERVIEW
          </NavLink>
          <NavLink to="/recovery" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            RECOVERY
          </NavLink>
          <NavLink to="/transactions" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            TRANSACTIONS
          </NavLink>
          <NavLink to="/insights" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            INSIGHTS
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <div className="engine-status">
            <div className="status-dot"></div>
            RECOVERY ENGINE OPERATIONAL
          </div>
          <div className="env-label">ENVIRONMENT: DEMO / SIMULATED</div>
        </div>
      </nav>

      <main className="main-content relative">
        <Outlet />
        <ComplianceStrip />
      </main>
    </div>
  );
};
