'use client';

import { PriceHistoryItem } from '@/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { formatCurrency } from '@/lib/formatters';

interface MiniChartProps {
  priceHistory: PriceHistoryItem[];
  currentGoldPrice: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
      <p className="text-xs text-gray-500 mb-2">
        {new Date(label || '').toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })}
      </p>
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-xs font-medium text-gray-700">{entry.name}</span>
            </div>
            <span className="text-xs font-semibold tabular-nums">
              {formatCurrency(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MiniChart({ priceHistory, currentGoldPrice }: MiniChartProps) {
  // Calculate min/max for Y axis
  const allPrices = priceHistory.flatMap(item => [
    item.bse,
    item.nse,
    item.gold
  ]).filter((p): p is number => p !== null);

  const minPrice = Math.min(...allPrices) * 0.98;
  const maxPrice = Math.max(...allPrices) * 1.02;

  // Format date for X axis
  const formatXAxis = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  // Calculate price changes
  const firstDay = priceHistory[0];
  const lastDay = priceHistory[priceHistory.length - 1];

  const bseChange = firstDay?.bse && lastDay?.bse
    ? ((lastDay.bse - firstDay.bse) / firstDay.bse * 100)
    : null;
  const nseChange = firstDay?.nse && lastDay?.nse
    ? ((lastDay.nse - firstDay.nse) / firstDay.nse * 100)
    : null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">30-Day Price History</h2>
        <div className="flex items-center gap-4 text-xs">
          {bseChange !== null && (
            <div className="flex items-center gap-1">
              <span className="text-gray-500">BSE:</span>
              <span className={bseChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                {bseChange >= 0 ? '+' : ''}{bseChange.toFixed(1)}%
              </span>
            </div>
          )}
          {nseChange !== null && (
            <div className="flex items-center gap-1">
              <span className="text-gray-500">NSE:</span>
              <span className={nseChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                {nseChange >= 0 ? '+' : ''}{nseChange.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={priceHistory}
            margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="date"
              tickFormatter={formatXAxis}
              tick={{ fontSize: 10, fill: '#6b7280' }}
              tickLine={false}
              axisLine={{ stroke: '#e5e7eb' }}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[minPrice, maxPrice]}
              tick={{ fontSize: 10, fill: '#6b7280' }}
              tickLine={false}
              axisLine={{ stroke: '#e5e7eb' }}
              tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
              width={45}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
            />

            {/* Reference line for current gold price */}
            <ReferenceLine
              y={currentGoldPrice}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={1}
            />

            {/* BSE price line */}
            <Line
              type="monotone"
              dataKey="bse"
              name="BSE"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#3b82f6' }}
              connectNulls
            />

            {/* NSE price line */}
            <Line
              type="monotone"
              dataKey="nse"
              name="NSE"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#10b981' }}
              connectNulls
            />

            {/* Gold price reference line */}
            <Line
              type="monotone"
              dataKey="gold"
              name="Gold"
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              activeDot={{ r: 4, fill: '#f59e0b' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend explanation */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          Dashed gold line shows the reference gold price. SGBs trading below this line are at a discount.
        </p>
      </div>
    </div>
  );
}
