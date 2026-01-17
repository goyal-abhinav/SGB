import { SGBWithMetrics, GoldPrice } from '@/types';
import { formatCurrency, formatPercentAbs, getDiscountBgColor } from '@/lib/formatters';

interface YieldCardProps {
  sgb: SGBWithMetrics;
  goldPrice: GoldPrice;
}

export default function YieldCard({ sgb, goldPrice }: YieldCardProps) {
  const isDiscount = sgb.discount > 0;
  const discountAmount = goldPrice.pricePerGram - (sgb.bestPrice || 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Yield Analysis</h2>

      {/* Discount Visualization */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600">
            {isDiscount ? 'Discount from Gold' : 'Premium over Gold'}
          </span>
          <span className={`font-bold text-lg ${isDiscount ? 'text-green-600' : 'text-red-600'}`}>
            {formatPercentAbs(isDiscount ? sgb.discount : sgb.premium)}
          </span>
        </div>
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${isDiscount ? 'bg-green-500' : 'bg-red-500'} transition-all duration-500`}
            style={{ width: `${Math.min(Math.abs(sgb.discount || sgb.premium), 30) * 3.33}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>SGB: {formatCurrency(sgb.bestPrice)}</span>
          <span>Gold: {formatCurrency(goldPrice.pricePerGram)}</span>
        </div>
      </div>

      {/* Yield Metrics */}
      <div className="space-y-4">
        <div className="flex justify-between items-center py-3 border-b border-gray-100">
          <div>
            <p className="font-medium text-gray-900">Effective Yield</p>
            <p className="text-xs text-gray-500">Annualized return estimate</p>
          </div>
          <span className="text-xl font-bold text-green-600">
            {sgb.effectiveYield.toFixed(2)}%
          </span>
        </div>

        <div className="flex justify-between items-center py-3 border-b border-gray-100">
          <div>
            <p className="font-medium text-gray-900">Coupon Rate</p>
            <p className="text-xs text-gray-500">Semi-annual interest</p>
          </div>
          <span className="text-lg font-semibold text-gray-900">
            {sgb.couponRate}% p.a.
          </span>
        </div>

        {sgb.xirr && (
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <div>
              <p className="font-medium text-gray-900">XIRR (Estimated)</p>
              <p className="text-xs text-gray-500">Assuming 8% gold growth</p>
            </div>
            <span className="text-lg font-semibold text-green-600">
              {sgb.xirr.toFixed(2)}%
            </span>
          </div>
        )}

        <div className="flex justify-between items-center py-3">
          <div>
            <p className="font-medium text-gray-900">You Save</p>
            <p className="text-xs text-gray-500">vs buying physical gold</p>
          </div>
          <span className={`text-lg font-bold ${isDiscount ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(Math.abs(discountAmount))}/gram
          </span>
        </div>
      </div>

      {/* Status Badge */}
      <div className={`mt-4 p-3 rounded-lg ${isDiscount ? 'bg-green-50' : 'bg-red-50'}`}>
        <p className={`text-sm font-medium ${isDiscount ? 'text-green-800' : 'text-red-800'}`}>
          {isDiscount
            ? '✓ This SGB is trading at a discount - good buying opportunity'
            : '⚠ This SGB is trading at a premium - consider other options'
          }
        </p>
      </div>
    </div>
  );
}
