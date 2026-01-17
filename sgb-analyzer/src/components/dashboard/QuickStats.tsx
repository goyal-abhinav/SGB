import { SGBWithMetrics } from '@/types';
import { formatPercentAbs } from '@/lib/formatters';

interface QuickStatsProps {
  sgbs: SGBWithMetrics[];
}

export default function QuickStats({ sgbs }: QuickStatsProps) {
  // Calculate stats
  const totalActive = sgbs.length;

  const bestDiscount = sgbs.reduce((best, sgb) => {
    if (sgb.discount > (best?.discount || 0)) {
      return sgb;
    }
    return best;
  }, sgbs[0]);

  const highestYield = sgbs.reduce((best, sgb) => {
    if (sgb.effectiveYield > (best?.effectiveYield || 0)) {
      return sgb;
    }
    return best;
  }, sgbs[0]);

  const maturingSoon = sgbs.filter(sgb => sgb.remainingYears < 0.5).length;

  const stats = [
    {
      label: 'Active SGBs',
      value: totalActive.toString(),
      subtext: 'Trading on BSE/NSE',
      color: 'text-gray-900'
    },
    {
      label: 'Best Discount',
      value: formatPercentAbs(bestDiscount?.discount),
      subtext: bestDiscount?.shortName || '-',
      color: 'text-green-600'
    },
    {
      label: 'Highest Yield',
      value: formatPercentAbs(highestYield?.effectiveYield),
      subtext: highestYield?.shortName || '-',
      color: 'text-green-600'
    },
    {
      label: 'Maturing Soon',
      value: maturingSoon.toString(),
      subtext: '< 6 months',
      color: 'text-amber-600'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-lg border border-gray-200 p-4 card-hover"
        >
          <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
          <p className={`text-2xl font-bold ${stat.color} tabular-nums`}>
            {stat.value}
          </p>
          <p className="text-xs text-gray-400 mt-1">{stat.subtext}</p>
        </div>
      ))}
    </div>
  );
}
