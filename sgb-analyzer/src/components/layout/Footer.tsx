import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-amber-800">
            <strong>Disclaimer:</strong> This platform is for informational purposes only and does not constitute investment advice.
            Always verify data with official sources (BSE/NSE) before making investment decisions.
            Past performance does not guarantee future returns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              About SGB Analyzer
            </h3>
            <p className="text-sm text-gray-600">
              Compare Sovereign Gold Bonds across BSE and NSE, calculate returns,
              and find the best investment opportunities in gold.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-sm text-gray-600 hover:text-gold-600">
                  SGB Dashboard
                </Link>
              </li>
              <li>
                <Link href="/calculator" className="text-sm text-gray-600 hover:text-gold-600">
                  XIRR Calculator
                </Link>
              </li>
              <li>
                <Link href="/learn" className="text-sm text-gray-600 hover:text-gold-600">
                  Learn About SGBs
                </Link>
              </li>
            </ul>
          </div>

          {/* Data Sources */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              Data Sources
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>BSE India</li>
              <li>NSE India</li>
              <li>RBI (Reserve Bank of India)</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} SGB Analyzer. Data updated every 30 minutes during market hours.
          </p>
        </div>
      </div>
    </footer>
  );
}
