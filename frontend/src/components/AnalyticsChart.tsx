'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, PieLabelRenderProps } from 'recharts';

interface AnalyticsChartProps {
  data: Record<string, unknown>[];
  type: 'bar' | 'line' | 'pie';
  xKey: string;
  yKey: string;
  xLabel?: string;
  yLabel?: string;
  colors?: string[];
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function AnalyticsChart({ 
  data, 
  type, 
  xKey, 
  yKey, 
  xLabel = 'X', 
  yLabel = 'Y',
  colors = COLORS 
}: AnalyticsChartProps) {
  const chartComponent = useMemo(() => {
    if (!data || data.length === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-500">
          No data available
        </div>
      );
    }
    switch (type) {
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey={xKey} 
              label={{ value: xLabel, position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              label={{ value: yLabel, angle: -90, position: 'insideLeft' }}
            />
            <Tooltip />
            <Bar dataKey={yKey} fill={colors[0]} />
          </BarChart>
        );
      
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey={xKey} 
              label={{ value: xLabel, position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              label={{ value: yLabel, angle: -90, position: 'insideLeft' }}
            />
            <Tooltip />
            <Line 
              type="monotone" 
              dataKey={yKey} 
              stroke={colors[0]} 
              strokeWidth={2}
            />
          </LineChart>
        );
      
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(props: PieLabelRenderProps) => `${props.name} ${(Number(props.percent) * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey={yKey}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );
      
      default:
        return <div>Unsupported chart type</div>;
    }
  }, [data, type, xKey, yKey, xLabel, yLabel, colors]);

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        {chartComponent}
      </ResponsiveContainer>
    </div>
  );
}
