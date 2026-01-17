'use client';

import Link from 'next/link';
import { SGBWithMetrics } from '@/types';
import {
  formatCurrency,
  formatPercent,
  formatVolume,
  getDiscountBgColor,
  getChangeIndicator
} from '@/lib/formatters';

interface SGBTableProps {
  sgbs: SGBWithMetrics[];
}

export default function SGBTable({ sgbs }: SGBTableProps) {
  if (sgbs.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <p className="text-gray-500">No SGBs found matching your filters.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="sgb-table">
          <thead>
            <tr>
              <th>Series</th>
              <th>Maturity</th>
              <th className="text-right">BSE Price</th>
              <th className="text-right">NSE Price</th>
              <th className="text-right">Discount</th>
              <th className="text-right">Yield</th>
              <th className="text-right">Volume</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sgbs.map((sgb) => {
              const bseChange = getChangeIndicator(sgb.bse?.change_percent);
              const nseChange = getChangeIndicator(sgb.nse?.change_percent);

              return (
                <tr key={sgb.isin} className="group">
                  <td>
                    <div>
                      <p className="font-medium text-gray-900">{sgb.shortName}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[200px]">
                        {sgb.seriesName}
                      </p>
                    </div>
                  </td>
                  <td>
                    <div>
                      <p className="font-medium text-gray-900">{sgb.remainingDisplay}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(sgb.maturityDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </td>
                  <td className="text-right">
                    {sgb.bse?.ltp ? (
                      <div>
                        <p className="font-medium text-gray-900 tabular-nums">
                          {formatCurrency(sgb.bse.ltp)}
                        </p>
                        <p className={`text-xs tabular-nums ${bseChange.color}`}>
                          {bseChange.arrow} {formatPercent(sgb.bse.change_percent)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="text-right">
                    {sgb.nse?.ltp ? (
                      <div>
                        <p className="font-medium text-gray-900 tabular-nums">
                          {formatCurrency(sgb.nse.ltp)}
                        </p>
                        <p className={`text-xs tabular-nums ${nseChange.color}`}>
                          {nseChange.arrow} {formatPercent(sgb.nse.change_percent)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="text-right">
                    <span className={`badge-discount ${getDiscountBgColor(sgb.discount)}`}>
                      {sgb.discount > 0 ? sgb.discount.toFixed(1) : sgb.premium.toFixed(1)}%
                    </span>
                  </td>
                  <td className="text-right">
                    <span className="font-medium text-gray-900 tabular-nums">
                      {sgb.effectiveYield.toFixed(1)}%
                    </span>
                  </td>
                  <td className="text-right text-gray-500 tabular-nums">
                    {formatVolume((sgb.bse?.volume || 0) + (sgb.nse?.volume || 0))}
                  </td>
                  <td>
                    <Link
                      href={`/sgb/${sgb.isin}`}
                      className="text-gold-600 hover:text-gold-700 font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden divide-y divide-gray-100">
        {sgbs.map((sgb) => (
          <Link
            key={sgb.isin}
            href={`/sgb/${sgb.isin}`}
            className="block p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-medium text-gray-900">{sgb.shortName}</p>
                <p className="text-xs text-gray-500">Matures: {sgb.remainingDisplay}</p>
              </div>
              <span className={`badge-discount ${getDiscountBgColor(sgb.discount)}`}>
                {sgb.discount.toFixed(1)}% off
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <div>
                <span className="text-gray-500">Best: </span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(sgb.bestPrice)} ({sgb.bestExchange})
                </span>
              </div>
              <div className="text-gray-500">
                Yield: <span className="font-medium text-gray-900">{sgb.effectiveYield.toFixed(1)}%</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
