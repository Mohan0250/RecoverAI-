import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { mockChartData } from '../data/mockRecoveryData';

const failureCauses = [
  { name: 'Bank timeout', value: 45 },
  { name: 'Insufficient funds', value: 32 },
  { name: 'Network timeout', value: 15 },
  { name: 'Risk block', value: 8 },
];

export const Insights: React.FC = () => {
  return (
    <>
      <header className="page-header">
        <div>
          <h2 className="header-eyebrow">ANALYTICS</h2>
          <h1 className="header-title">Insights</h1>
        </div>
      </header>

      <div className="dashboard-grid" style={{ marginTop: '32px' }}>
        
        <section className="panel">
          <h3 className="panel-header">Recovery Volume by Day</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  cursor={{ fill: 'var(--surface-hover)' }}
                  contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', color: '#fff' }} 
                />
                <Bar dataKey="recovered" fill="var(--gold)" radius={[2, 2, 0, 0]} name="Recovered" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h3 className="panel-header">Top Failure Causes</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={failureCauses} layout="vertical" margin={{ top: 0, right: 0, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <Tooltip 
                  cursor={{ fill: 'var(--surface-hover)' }}
                  contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', color: '#fff' }} 
                />
                <Bar dataKey="value" fill="var(--rust)" radius={[0, 2, 2, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

      </div>
    </>
  );
};
