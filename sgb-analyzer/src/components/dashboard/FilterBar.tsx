'use client';

import { SGBFilters } from '@/types';

interface FilterBarProps {
  filters: SGBFilters;
  onFilterChange: (filters: Partial<SGBFilters>) => void;
}

export default function FilterBar({ filters, onFilterChange }: FilterBarProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
      <div className="flex flex-wrap gap-4 items-center">
        {/* Exchange Filter */}
        <div className="flex-shrink-0">
          <label className="block text-xs text-gray-500 mb-1">Exchange</label>
          <select
            value={filters.exchange}
            onChange={(e) => onFilterChange({ exchange: e.target.value as SGBFilters['exchange'] })}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 text-sm py-1.5 px-3 border"
          >
            <option value="all">All</option>
            <option value="BSE">BSE Only</option>
            <option value="NSE">NSE Only</option>
          </select>
        </div>

        {/* Min Discount Filter */}
        <div className="flex-shrink-0">
          <label className="block text-xs text-gray-500 mb-1">Min Discount</label>
          <select
            value={filters.minDiscount}
            onChange={(e) => onFilterChange({ minDiscount: parseFloat(e.target.value) })}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 text-sm py-1.5 px-3 border"
          >
            <option value="0">Any</option>
            <option value="5">5%+</option>
            <option value="10">10%+</option>
            <option value="15">15%+</option>
            <option value="20">20%+</option>
          </select>
        </div>

        {/* Max Maturity Filter */}
        <div className="flex-shrink-0">
          <label className="block text-xs text-gray-500 mb-1">Maturity</label>
          <select
            value={filters.maxMaturityYears}
            onChange={(e) => onFilterChange({ maxMaturityYears: parseFloat(e.target.value) })}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 text-sm py-1.5 px-3 border"
          >
            <option value="100">All</option>
            <option value="1">Less than 1 year</option>
            <option value="2">Less than 2 years</option>
            <option value="3">Less than 3 years</option>
            <option value="5">Less than 5 years</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="flex-shrink-0 ml-auto">
          <label className="block text-xs text-gray-500 mb-1">Sort By</label>
          <select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('-') as [SGBFilters['sortBy'], SGBFilters['sortOrder']];
              onFilterChange({ sortBy, sortOrder });
            }}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gold-500 focus:ring-gold-500 text-sm py-1.5 px-3 border"
          >
            <option value="discount-desc">Highest Discount</option>
            <option value="discount-asc">Lowest Discount</option>
            <option value="yield-desc">Highest Yield</option>
            <option value="maturity-asc">Nearest Maturity</option>
            <option value="maturity-desc">Furthest Maturity</option>
            <option value="volume-desc">Highest Volume</option>
            <option value="price-asc">Lowest Price</option>
          </select>
        </div>
      </div>
    </div>
  );
}
