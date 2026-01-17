'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { SGBDetailResponse } from '@/types';
import PriceCard from '@/components/sgb-detail/PriceCard';
import YieldCard from '@/components/sgb-detail/YieldCard';
import MaturityInfo from '@/components/sgb-detail/MaturityInfo';
import MiniChart from '@/components/sgb-detail/MiniChart';

export default function SGBDetailPage() {
  const params = useParams();
  const isin = params.isin as string;

  const [data, setData] = useState<SGBDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isin) {
      fetchData();
    }
  }, [isin]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/sgb/${isin}`);
      const result = await response.json();

      if (result.success) {
        setData(result.data);
        setError(null);
      } else {
        setError(result.error || 'SGB not found');
      }
    } catch (err) {
      setError('Failed to fetch SGB details');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-96 mb-8"></div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="h-64 bg-gray-200 rounded-lg"></div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-red-800 mb-2">SGB Not Found</h2>
          <p className="text-red-600 mb-4">{error}</p>
          <Link
            href="/"
            className="inline-block bg-gold-500 text-white px-4 py-2 rounded-md hover:bg-gold-600 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { sgb, goldPrice, priceHistory, nextInterestDate, totalInterestRemaining } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Link */}
      <Link
        href="/"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{sgb.shortName}</h1>
            <p className="text-gray-600 mt-1">{sgb.seriesName}</p>
            <p className="text-sm text-gray-500 mt-1 font-mono">{sgb.isin}</p>
          </div>
          <Link
            href={`/calculator?isin=${sgb.isin}&price=${sgb.bestPrice}`}
            className="bg-gold-500 text-white px-4 py-2 rounded-lg hover:bg-gold-600 transition-colors font-medium"
          >
            Calculate Returns
          </Link>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <PriceCard sgb={sgb} />
          <MaturityInfo
            sgb={sgb}
            nextInterestDate={nextInterestDate}
            totalInterestRemaining={totalInterestRemaining}
          />
          {priceHistory && priceHistory.length > 0 && (
            <MiniChart
              priceHistory={priceHistory}
              currentGoldPrice={goldPrice.pricePerGram}
            />
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <YieldCard sgb={sgb} goldPrice={goldPrice} />

          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                href={`/calculator?isin=${sgb.isin}&price=${sgb.bestPrice}`}
                className="block w-full text-center bg-gold-500 text-white px-4 py-3 rounded-lg hover:bg-gold-600 transition-colors font-medium"
              >
                Calculate XIRR Returns
              </Link>
              <a
                href={`https://www.bseindia.com/stock-share-price/sovereign-gold-bond/${sgb.shortName.toLowerCase()}/${sgb.isin}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                View on BSE
              </a>
            </div>
          </div>

          {/* Investment Tips */}
          <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
            <h3 className="font-semibold text-blue-900 mb-3">Investment Tips</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>SGBs at higher discounts offer better value for money</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>Capital gains are tax-free if held till maturity</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>Compare prices on both BSE and NSE before buying</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>Interest is taxable as per your income slab</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
