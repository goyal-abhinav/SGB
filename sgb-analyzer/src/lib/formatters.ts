import { format, parseISO } from 'date-fns';

/**
 * Format currency in INR
 */
export function formatCurrency(value: number | null | undefined, showSymbol: boolean = true): string {
  if (value === null || value === undefined) return '-';

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(value));

  return showSymbol ? `₹${formatted}` : formatted;
}

/**
 * Format currency with decimals
 */
export function formatCurrencyDecimal(value: number | null | undefined): string {
  if (value === null || value === undefined) return '-';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

/**
 * Format percentage
 */
export function formatPercent(value: number | null | undefined, decimals: number = 2): string {
  if (value === null || value === undefined) return '-';
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

/**
 * Format percentage without sign
 */
export function formatPercentAbs(value: number | null | undefined, decimals: number = 2): string {
  if (value === null || value === undefined) return '-';
  return `${Math.abs(value).toFixed(decimals)}%`;
}

/**
 * Format number with Indian numbering system
 */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return '-';

  return new Intl.NumberFormat('en-IN').format(value);
}

/**
 * Format date as "15 Jan 2026"
 */
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '-';

  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'd MMM yyyy');
}

/**
 * Format date as "Jan 2026"
 */
export function formatMonthYear(date: string | Date | null | undefined): string {
  if (!date) return '-';

  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM yyyy');
}

/**
 * Format relative time "2 hours ago"
 */
export function formatRelativeTime(date: string | Date | null | undefined): string {
  if (!date) return '-';

  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return format(d, 'd MMM');
}

/**
 * Format volume
 */
export function formatVolume(value: number | null | undefined): string {
  if (value === null || value === undefined || value === 0) return '-';

  if (value >= 10000000) {
    return `${(value / 10000000).toFixed(2)} Cr`;
  }
  if (value >= 100000) {
    return `${(value / 100000).toFixed(2)} L`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }

  return value.toString();
}

/**
 * Get color class for discount value
 */
export function getDiscountColor(discount: number | null | undefined): string {
  if (discount === null || discount === undefined) return 'text-gray-500';
  if (discount >= 15) return 'text-green-600 font-semibold';
  if (discount >= 5) return 'text-green-600';
  if (discount >= 0) return 'text-gray-600';
  return 'text-red-600'; // Premium
}

/**
 * Get background color class for discount badge
 */
export function getDiscountBgColor(discount: number | null | undefined): string {
  if (discount === null || discount === undefined) return 'bg-gray-100 text-gray-600';
  if (discount >= 15) return 'bg-green-100 text-green-800';
  if (discount >= 5) return 'bg-green-50 text-green-700';
  if (discount >= 0) return 'bg-gray-100 text-gray-600';
  return 'bg-red-100 text-red-800'; // Premium
}

/**
 * Get change indicator arrow and color
 */
export function getChangeIndicator(change: number | null | undefined): {
  arrow: string;
  color: string;
} {
  if (change === null || change === undefined || change === 0) {
    return { arrow: '', color: 'text-gray-500' };
  }
  if (change > 0) {
    return { arrow: '▲', color: 'text-green-600' };
  }
  return { arrow: '▼', color: 'text-red-600' };
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}
