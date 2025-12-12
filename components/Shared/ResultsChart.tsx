import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ResultsChartProps {
  data: { option: string; count: number; isCorrect: boolean }[];
}

export const ResultsChart: React.FC<ResultsChartProps> = ({ data }) => {
  return (
    <div className="h-64 w-full bg-white rounded-xl shadow-sm p-4 border border-gray-100">
      <h3 className="text-gray-500 text-sm font-semibold mb-4 uppercase tracking-wider">Answer Distribution</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis 
            dataKey="option" 
            tick={{fontSize: 12}} 
            axisLine={false} 
            tickLine={false}
            interval={0}
          />
          <YAxis hide />
          <Tooltip 
            cursor={{fill: 'transparent'}}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.isCorrect ? '#22c55e' : '#94a3b8'} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
