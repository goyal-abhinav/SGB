'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { XirrResponse, SGBWithMetrics } from '@/types';
import { formatCurrency, formatDate } from '@/lib/formatters';

function CalculatorContent() {
  const searchParams = useSearchParams();

  // Form state
  const [selectedIsin, setSelectedIsin] = useState(searchParams.get('isin') || '');
  const [buyPrice, setBuyPrice] = useState(searchParams.get('price') || '6250');
  const [buyDate, setBuyDate] = useState(new Date().toISOString().split('T')[0]);
  const [goldGrowthRate, setGoldGrowthRate] = useState('8');
  const [units, setUnits] = useState('1');

  // Data state
  const [sgbs, setSgbs] = useState<SGBWithMetrics[]>([]);
  const [result, setResult] = useState<XirrResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch SGBs for dropdown
  useEffect(() => {
    fetchSGBs();
  }, []);

  // Update buy price when SGB selection changes
  useEffect(() => {
    if (selectedIsin && sgbs.length > 0) {
      const selected = sgbs.find(s => s.isin === selectedIsin);
      if (selected?.bestPrice) {
        setBuyPrice(selected.bestPrice.toString());
      }
    }
  }, [selectedIsin, sgbs]);

  const fetchSGBs = async () => {
    try {
      const response = await fetch('/api/sgb/list');
      const data = await response.json();
      if (data.success) {
        setSgbs(data.data.sgbs);
      }
    } catch (err) {
      console.error('Error fetching SGBs:', err);
    }
  };

  const calculateReturns = async () => {
    const selected = sgbs.find(s => s.isin === selectedIsin);
    if (!selected) {
      setError('Please select an SGB');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/calculate-xirr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyPrice: parseFloat(buyPrice),
          buyDate,
          maturityDate: selected.maturityDate,
          currentGoldPrice: selected.goldPrice,
          goldGrowthRate: parseFloat(goldGrowthRate),
          couponRate: selected.couponRate,
          units: parseInt(units)
        })
      });

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.error || 'Calculation failed');
      }
    } catch (err) {
      setError('Failed to calculate returns');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectedSGB = sgbs.find(s => s.isin === selectedIsin);

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Input Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Investment Details</h2>

        <div className="space-y-5">
          {/* SGB Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select SGB
            </label>
            <select
              value={selectedIsin}
              onChange={(e) => setSelectedIsin(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 border p-2.5"
            >
              <option value="">Choose an SGB...</option>
              {sgbs.map((sgb) => (
                <option key={sgb.isin} value={sgb.isin}>
                  {sgb.shortName} - Matures {sgb.remainingDisplay} ({formatCurrency(sgb.bestPrice)})
                </option>
              ))}
            </select>
            {selectedSGB && (
              <p className="mt-1 text-xs text-gray-500">
                Maturity: {formatDate(selectedSGB.maturityDate)} | Current discount: {selectedSGB.discount.toFixed(1)}%
              </p>
            )}
          </div>

          {/* Buy Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buy Price (per unit)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
              <input
                type="number"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 border p-2.5 pl-8"
                placeholder="6250"
              />
            </div>
            {selectedSGB && (
              <p className="mt-1 text-xs text-gray-500">
                Current: BSE {formatCurrency(selectedSGB.bse?.ltp)} | NSE {formatCurrency(selectedSGB.nse?.ltp)}
              </p>
            )}
          </div>

          {/* Buy Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buy Date
            </label>
            <input
              type="date"
              value={buyDate}
              onChange={(e) => setBuyDate(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 border p-2.5"
            />
          </div>

          {/* Gold Growth Rate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expected Gold Growth Rate (% per year)
            </label>
            <input
              type="number"
              value={goldGrowthRate}
              onChange={(e) => setGoldGrowthRate(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 border p-2.5"
              placeholder="8"
              step="0.5"
            />
            <p className="mt-1 text-xs text-gray-500">
              Historical average: 8-10% p.a.
            </p>
          </div>

          {/* Units */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Number of Units
            </label>
            <input
              type="number"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 border p-2.5"
              placeholder="1"
              min="1"
            />
            <p className="mt-1 text-xs text-gray-500">
              1 unit = 1 gram of gold | Investment: {formatCurrency(parseFloat(buyPrice || '0') * parseInt(units || '1'))}
            </p>
          </div>

          {/* Calculate Button */}
          <button
            onClick={calculateReturns}
            disabled={loading || !selectedIsin}
            className="w-full bg-gold-500 text-white py-3 rounded-lg font-medium hover:bg-gold-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Calculating...' : 'Calculate Returns'}
          </button>

          {error && (
            <p className="text-red-600 text-sm text-center">{error}</p>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-6">
        {result ? (
          <>
            {/* XIRR Result */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Returns</h2>

              <div className="text-center py-6 bg-green-50 rounded-lg mb-6">
                <p className="text-sm text-gray-600 mb-1">XIRR (Annualized Return)</p>
                <p className="text-4xl font-bold text-green-600">{result.xirr.toFixed(2)}%</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Total Return</p>
                  <p className="text-xl font-bold text-gray-900">{formatCurrency(result.totalReturn)}</p>
                  <p className="text-xs text-green-600">{result.totalReturnPercent.toFixed(1)}%</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Maturity Value</p>
                  <p className="text-xl font-bold text-gray-900">{formatCurrency(result.maturityValue)}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Capital Gain</p>
                  <p className="text-lg font-bold text-green-600">{formatCurrency(result.capitalGain)}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Interest Income</p>
                  <p className="text-lg font-bold text-blue-600">{formatCurrency(result.interestIncome)}</p>
                </div>
              </div>
            </div>

            {/* Cashflow Table */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Cashflow Schedule</h2>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium text-gray-600">Date</th>
                      <th className="text-left py-2 font-medium text-gray-600">Type</th>
                      <th className="text-right py-2 font-medium text-gray-600">Amount</th>
                      <th className="text-right py-2 font-medium text-gray-600">Cumulative</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.cashflows.map((cf, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-2 text-gray-900">{formatDate(cf.date)}</td>
                        <td className="py-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            cf.type === 'investment' ? 'bg-red-100 text-red-700' :
                            cf.type === 'interest' ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {cf.type.charAt(0).toUpperCase() + cf.type.slice(1)}
                          </span>
                        </td>
                        <td className={`py-2 text-right font-medium tabular-nums ${
                          cf.amount < 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {cf.amount < 0 ? '-' : '+'}{formatCurrency(Math.abs(cf.amount))}
                        </td>
                        <td className={`py-2 text-right tabular-nums ${
                          cf.cumulative < 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {formatCurrency(cf.cumulative)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <p className="mt-4 text-gray-600">
              Select an SGB and enter your investment details to calculate returns
            </p>
          </div>
        )}

        {/* Tax Info */}
        <div className="bg-amber-50 rounded-lg border border-amber-200 p-4">
          <h3 className="font-semibold text-amber-900 mb-2">Tax Treatment</h3>
          <ul className="text-sm text-amber-800 space-y-1">
            <li>• <strong>Capital gains:</strong> Tax-free if held till maturity</li>
            <li>• <strong>Interest:</strong> Taxable as per your income slab</li>
            <li>• <strong>Early sale:</strong> LTCG after 3 years with indexation</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
        <div className="space-y-5">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i}>
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          ))}
          <div className="h-12 bg-gray-200 rounded"></div>
        </div>
      </div>
      <div className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 p-12"></div>
    </div>
  );
}

export default function CalculatorPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">SGB Returns Calculator</h1>
        <p className="text-gray-600 mt-1">
          Calculate your expected returns from Sovereign Gold Bond investment
        </p>
      </div>

      <Suspense fallback={<LoadingFallback />}>
        <CalculatorContent />
      </Suspense>
    </div>
  );
}
