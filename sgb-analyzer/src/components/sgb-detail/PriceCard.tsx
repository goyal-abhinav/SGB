import { SGBWithMetrics } from '@/types';
import { formatCurrency, formatPercent, formatVolume, getChangeIndicator } from '@/lib/formatters';

interface PriceCardProps {
  sgb: SGBWithMetrics;
}

export default function PriceCard({ sgb }: PriceCardProps) {
  const bseChange = getChangeIndicator(sgb.bse?.change_percent);
  const nseChange = getChangeIndicator(sgb.nse?.change_percent);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Prices</h2>

      <div className="grid grid-cols-2 gap-6">
        {/* BSE Price */}
        <div className={`p-4 rounded-lg ${sgb.bestExchange === 'BSE' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">BSE</span>
            {sgb.bestExchange === 'BSE' && (
              <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded">Best</span>
            )}
          </div>
          {sgb.bse?.ltp ? (
            <>
              <p className="text-2xl font-bold text-gray-900 tabular-nums">
                {formatCurrency(sgb.bse.ltp)}
              </p>
              <p className={`text-sm mt-1 ${bseChange.color}`}>
                {bseChange.arrow} {formatCurrency(sgb.bse.change, false)} ({formatPercent(sgb.bse.change_percent)})
              </p>
              <div className="mt-3 space-y-1 text-xs text-gray-500">
                <p>Open: {formatCurrency(sgb.bse.open)}</p>
                <p>High: {formatCurrency(sgb.bse.high)} / Low: {formatCurrency(sgb.bse.low)}</p>
                <p>Volume: {formatVolume(sgb.bse.volume)}</p>
              </div>
            </>
          ) : (
            <p className="text-gray-400">No trading data</p>
          )}
        </div>

        {/* NSE Price */}
        <div className={`p-4 rounded-lg ${sgb.bestExchange === 'NSE' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">NSE</span>
            {sgb.bestExchange === 'NSE' && (
              <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded">Best</span>
            )}
          </div>
          {sgb.nse?.ltp ? (
            <>
              <p className="text-2xl font-bold text-gray-900 tabular-nums">
                {formatCurrency(sgb.nse.ltp)}
              </p>
              <p className={`text-sm mt-1 ${nseChange.color}`}>
                {nseChange.arrow} {formatCurrency(sgb.nse.change, false)} ({formatPercent(sgb.nse.change_percent)})
              </p>
              <div className="mt-3 space-y-1 text-xs text-gray-500">
                <p>Open: {formatCurrency(sgb.nse.open)}</p>
                <p>High: {formatCurrency(sgb.nse.high)} / Low: {formatCurrency(sgb.nse.low)}</p>
                <p>Volume: {formatVolume(sgb.nse.volume)}</p>
              </div>
            </>
          ) : (
            <p className="text-gray-400">No trading data</p>
          )}
        </div>
      </div>

      {/* Price Comparison */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> {sgb.bestExchange} offers a better price by{' '}
          {formatCurrency(Math.abs((sgb.bse?.ltp || 0) - (sgb.nse?.ltp || 0)), false)}
        </p>
      </div>
    </div>
  );
}
