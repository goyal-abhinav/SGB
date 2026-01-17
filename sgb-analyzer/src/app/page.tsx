'use client';

import { useState, useEffect } from 'react';
import { SGBListResponse, SGBFilters } from '@/types';
import GoldPriceBanner from '@/components/dashboard/GoldPriceBanner';
import QuickStats from '@/components/dashboard/QuickStats';
import FilterBar from '@/components/dashboard/FilterBar';
import SGBTable from '@/components/dashboard/SGBTable';

const defaultFilters: SGBFilters = {
  exchange: 'all',
  minDiscount: 0,
  maxMaturityYears: 100,
  minVolume: 0,
  sortBy: 'discount',
  sortOrder: 'desc'
};

export default function Dashboard() {
  const [data, setData] = useState<SGBListResponse | null>(null);
  const [filters, setFilters] = useState<SGBFilters>(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        exchange: filters.exchange,
        minDiscount: filters.minDiscount.toString(),
        maxMaturity: filters.maxMaturityYears.toString(),
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder
      });

      const response = await fetch(`/api/sgb/list?${params}`);
      const result = await response.json();

      if (result.success) {
        setData(result.data);
        setError(null);
      } else {
        setError(result.error || 'Failed to fetch data');
      }
    } catch (err) {
      setError('Failed to fetch data. Please try again.');
      console.error('Error fetching SGB data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: Partial<SGBFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-24 bg-gray-200 rounded-lg mb-6"></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="h-16 bg-gray-200 rounded-lg mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Sovereign Gold Bond Dashboard
        </h1>
        <p className="text-gray-600 mt-1">
          Compare {data?.totalCount || 0} SGBs trading on BSE and NSE
        </p>
      </div>

      {/* Gold Price Banner */}
      {data?.goldPrice && (
        <GoldPriceBanner goldPrice={data.goldPrice} />
      )}

      {/* Quick Stats */}
      {data?.sgbs && (
        <QuickStats sgbs={data.sgbs} />
      )}

      {/* Filter Bar */}
      <FilterBar filters={filters} onFilterChange={handleFilterChange} />

      {/* SGB Table */}
      {data?.sgbs && (
        <SGBTable sgbs={data.sgbs} />
      )}

      {/* Last Updated */}
      {data?.lastUpdated && (
        <p className="text-center text-sm text-gray-500 mt-6">
          Last updated: {new Date(data.lastUpdated).toLocaleString('en-IN')}
        </p>
      )}
    </div>
  );
}
