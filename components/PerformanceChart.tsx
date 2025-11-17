
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PerformanceTrend } from '../types';

interface PerformanceChartProps {
  data: PerformanceTrend[];
  theme: 'light' | 'dark';
}

const PerformanceChart: React.FC<PerformanceChartProps> = ({ data, theme }) => {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#4b5563' : '#e5e7eb'} />
          <XAxis dataKey="term" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <YAxis domain={[0, 100]} stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <Tooltip 
            contentStyle={{ 
                backgroundColor: theme === 'dark' ? '#1f2937' : '#fff', 
                border: `1px solid ${theme === 'dark' ? '#4b5563' : '#ddd'}`, 
                borderRadius: '0.5rem' 
            }}
            labelStyle={{ fontWeight: 'bold', color: theme === 'dark' ? '#f3f4f6' : '#1f2937' }}
            itemStyle={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }}
          />
          <Legend wrapperStyle={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }} />
          <Line type="monotone" dataKey="average" stroke="#007bff" strokeWidth={2} activeDot={{ r: 8 }} name="Average Score (%)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceChart;