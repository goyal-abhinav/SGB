import { SGBWithMetrics } from '@/types';
import { formatCurrency, formatDate } from '@/lib/formatters';

interface MaturityInfoProps {
  sgb: SGBWithMetrics;
  nextInterestDate: string;
  totalInterestRemaining: number;
}

export default function MaturityInfo({ sgb, nextInterestDate, totalInterestRemaining }: MaturityInfoProps) {
  const interestPerPayment = ((sgb.bestPrice || sgb.issuePrice) * sgb.couponRate / 100) / 2;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Bond Details</h2>

      <div className="space-y-4">
        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-2 top-3 bottom-3 w-0.5 bg-gray-200"></div>

          <div className="relative flex items-start gap-4 pb-4">
            <div className="w-4 h-4 rounded-full bg-gray-400 border-2 border-white shadow z-10"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Issue Date</p>
              <p className="text-sm text-gray-600">{formatDate(sgb.issueDate)}</p>
              <p className="text-xs text-gray-500">Issue Price: {formatCurrency(sgb.issuePrice)}</p>
            </div>
          </div>

          <div className="relative flex items-start gap-4 pb-4">
            <div className="w-4 h-4 rounded-full bg-gold-500 border-2 border-white shadow z-10"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Next Interest Payment</p>
              <p className="text-sm text-gray-600">{formatDate(nextInterestDate)}</p>
              <p className="text-xs text-gray-500">~{formatCurrency(interestPerPayment)}/unit</p>
            </div>
          </div>

          <div className="relative flex items-start gap-4">
            <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow z-10"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Maturity Date</p>
              <p className="text-sm text-gray-600">{formatDate(sgb.maturityDate)}</p>
              <p className="text-xs text-gray-500">Remaining: {sgb.remainingDisplay}</p>
            </div>
          </div>
        </div>

        {/* Key Details */}
        <div className="mt-6 pt-4 border-t border-gray-200 space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">ISIN</span>
            <span className="text-sm font-mono text-gray-900">{sgb.isin}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Coupon Rate</span>
            <span className="text-sm font-medium text-gray-900">{sgb.couponRate}% p.a.</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Interest Frequency</span>
            <span className="text-sm text-gray-900">Semi-annual</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Remaining Interest</span>
            <span className="text-sm font-medium text-green-600">~{formatCurrency(totalInterestRemaining)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Face Value</span>
            <span className="text-sm text-gray-900">1 gram of gold</span>
          </div>
        </div>

        {/* Early Redemption Notice */}
        {sgb.remainingYears <= 5 && sgb.remainingYears > 0 && (
          <div className="mt-4 p-3 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-800">
              <strong>Note:</strong> Early redemption is allowed after 5 years from issue date.
              {sgb.remainingYears <= 3 && ' This SGB may be eligible for early redemption.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
