'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatCurrency, formatPercent } from '@/lib/formatters';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Mock gold price - in production, this would come from an API/context
  const goldPrice = 7850;
  const goldChange = 0.58;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 sticky-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">SGB</span>
            </div>
            <span className="text-xl font-semibold text-gray-900 hidden sm:block">
              SGB Analyzer
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/calculator"
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Calculator
            </Link>
            <Link
              href="/learn"
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Learn
            </Link>
          </nav>

          {/* Gold Price Badge */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-gold-50 px-3 py-1.5 rounded-lg border border-gold-200">
              <span className="text-xs text-gray-500">Gold</span>
              <span className="font-semibold text-gray-900 tabular-nums">
                {formatCurrency(goldPrice)}
              </span>
              <span className={`text-xs font-medium ${goldChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {goldChange >= 0 ? '▲' : '▼'} {formatPercent(goldChange)}
              </span>
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="sr-only">Open menu</span>
              {mobileMenuOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-3">
            <Link
              href="/"
              className="block text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              href="/calculator"
              className="block text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Calculator
            </Link>
            <Link
              href="/learn"
              className="block text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Learn
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
