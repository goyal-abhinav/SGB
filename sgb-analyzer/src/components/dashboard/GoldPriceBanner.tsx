import { GoldPrice } from '@/types';
import { formatCurrency, formatPercent, formatRelativeTime } from '@/lib/formatters';

interface GoldPriceBannerProps {
  goldPrice: GoldPrice;
}

export default function GoldPriceBanner({ goldPrice }: GoldPriceBannerProps) {
  const isPositive = goldPrice.change >= 0;

  return (
    <div className="bg-gradient-to-r from-gold-50 to-amber-50 border border-gold-200 rounded-lg p-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-sm text-gray-600">24K Gold Price</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900 tabular-nums">
                {formatCurrency(goldPrice.pricePerGram)}
              </span>
              <span className="text-sm text-gray-500">/gram</span>
            </div>
          </div>
          <div className="border-l border-gold-200 pl-4">
            <span className="text-sm text-gray-600">Per 10g</span>
            <div className="text-lg font-semibold text-gray-900 tabular-nums">
              {formatCurrency(goldPrice.pricePer10g)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            <span className="text-lg">{isPositive ? '▲' : '▼'}</span>
            <span className="font-semibold tabular-nums">
              {formatCurrency(Math.abs(goldPrice.change), false)}
            </span>
            <span className="text-sm">
              ({formatPercent(goldPrice.changePercent)})
            </span>
          </div>
          <div className="text-xs text-gray-500">
            Updated {formatRelativeTime(goldPrice.asOf)}
          </div>
        </div>
      </div>
    </div>
  );
}
