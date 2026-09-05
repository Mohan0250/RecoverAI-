import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { mockChartData } from '../data/mockRecoveryData';

export const RecoveryChart: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
          <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--gold)' }}></div> Recovered
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
          <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--border-focus)' }}></div> Lost
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={mockChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="fillRecovered" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--gold)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--gold)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="fillLost" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--border-focus)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--border-focus)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }} 
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              tickFormatter={(val) => `₹${val / 1000}k`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
              itemStyle={{ color: 'var(--text)' }}
            />
            <Area 
              type="monotone" 
              dataKey="lost" 
              stroke="var(--border-focus)" 
              strokeWidth={2}
              fill="url(#fillLost)" 
              name="Lost"
            />
            <Area 
              type="monotone" 
              dataKey="recovered" 
              stroke="var(--gold)" 
              strokeWidth={2}
              fill="url(#fillRecovered)" 
              name="Recovered"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
