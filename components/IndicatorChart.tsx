
import React from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend, ReferenceLine, AreaChart, Area 
} from 'recharts';
import { KPIIndicator, MonthlyData } from '../types';

interface Props {
  indicator: KPIIndicator;
}

const IndicatorChart: React.FC<Props> = ({ indicator }) => {
  const isIncidence = indicator.type === 'Incidence';
  const isPercentage = indicator.unit === 'ร้อยละ' || indicator.unit === 'อัตราส่วน';
  const color = isIncidence ? '#ef4444' : '#0ea5e9';
  
  // Custom Y-Axis settings for percentage indicators
  const yAxisProps = isPercentage ? {
    domain: [0, 100] as [number, number],
    ticks: [0, 20, 40, 60, 80, 100],
    tickFormatter: (val: number) => `${val}%`
  } : {
    domain: [0, (dataMax: number) => Math.max(dataMax, indicator.threshold) * 1.2],
    tickFormatter: (val: number) => val.toString()
  };

  return (
    <div className="h-64 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart 
          data={indicator.data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`gradient-${indicator.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.15}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="month" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#94a3b8', fontSize: 10 }} 
            dy={10}
            padding={{ left: 10, right: 10 }}
            interval={0} // Forces all labels to show
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            {...yAxisProps}
          />
          <Tooltip 
            cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '4 4' }}
            contentStyle={{ 
              borderRadius: '12px', 
              border: 'none', 
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
            formatter={(value: number, name: string, props: any) => {
              const payload = props.payload as MonthlyData;
              const fraction = (payload.numerator !== undefined && payload.denominator !== undefined && payload.denominator > 0)
                ? ` (${payload.numerator}/${payload.denominator})`
                : '';
              return [`${value}${isPercentage ? '%' : ''}${fraction}`, 'Actual Value'];
            }}
          />
          <Legend 
            verticalAlign="top" 
            align="right"
            height={36} 
            iconType="circle"
            wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}
          />
          <ReferenceLine 
            y={indicator.threshold} 
            stroke="#cbd5e1" 
            strokeDasharray="5 5"
            label={{ 
              position: 'insideBottomRight', 
              value: `Target: ${indicator.threshold}${isPercentage ? '%' : ''}`, 
              fill: '#94a3b8', 
              fontSize: 10,
              fontWeight: 'bold',
              dy: -5
            }} 
          />
          <Area 
            name="Actual Value"
            type="monotone" 
            dataKey="value" 
            stroke={color} 
            fillOpacity={1} 
            fill={`url(#gradient-${indicator.id})`} 
            strokeWidth={3}
            dot={{ r: 4, fill: '#fff', strokeWidth: 2, stroke: color }}
            activeDot={{ r: 6, fill: color, strokeWidth: 3, stroke: '#fff' }}
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default IndicatorChart;
