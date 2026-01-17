import Link from 'next/link';

export const metadata = {
  title: 'Learn About Sovereign Gold Bonds | SGB Analyzer',
  description: 'Everything you need to know about Sovereign Gold Bonds - taxation, returns, benefits, and how to invest.',
};

export default function LearnPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Learn About Sovereign Gold Bonds</h1>
        <p className="text-gray-600 mt-2">
          A comprehensive guide to understanding SGBs and making informed investment decisions
        </p>
      </div>

      {/* Table of Contents */}
      <nav className="bg-gray-50 rounded-lg p-6 mb-8">
        <h2 className="font-semibold text-gray-900 mb-3">Contents</h2>
        <ul className="space-y-2 text-sm">
          <li><a href="#what-is-sgb" className="text-gold-600 hover:underline">What is a Sovereign Gold Bond?</a></li>
          <li><a href="#benefits" className="text-gold-600 hover:underline">Benefits of SGBs</a></li>
          <li><a href="#how-it-works" className="text-gold-600 hover:underline">How SGB Pricing Works</a></li>
          <li><a href="#taxation" className="text-gold-600 hover:underline">Taxation Rules</a></li>
          <li><a href="#interest" className="text-gold-600 hover:underline">Interest Payment Mechanism</a></li>
          <li><a href="#redemption" className="text-gold-600 hover:underline">Redemption Options</a></li>
          <li><a href="#comparison" className="text-gold-600 hover:underline">SGB vs Physical Gold vs Gold ETF</a></li>
          <li><a href="#faq" className="text-gold-600 hover:underline">Frequently Asked Questions</a></li>
        </ul>
      </nav>

      {/* Content Sections */}
      <div className="prose prose-gold max-w-none space-y-12">

        {/* What is SGB */}
        <section id="what-is-sgb">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">What is a Sovereign Gold Bond?</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-gray-700 mb-4">
              Sovereign Gold Bonds (SGBs) are government securities denominated in grams of gold.
              They are issued by the Reserve Bank of India (RBI) on behalf of the Government of India
              as a substitute for holding physical gold.
            </p>
            <div className="grid md:grid-cols-2 gap-4 mt-6">
              <div className="bg-gold-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gold-900">Issuer</h4>
                <p className="text-sm text-gold-800">Government of India via RBI</p>
              </div>
              <div className="bg-gold-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gold-900">Tenure</h4>
                <p className="text-sm text-gold-800">8 years (with exit option after 5 years)</p>
              </div>
              <div className="bg-gold-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gold-900">Interest Rate</h4>
                <p className="text-sm text-gold-800">2.5% p.a. (paid semi-annually)</p>
              </div>
              <div className="bg-gold-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gold-900">Minimum Investment</h4>
                <p className="text-sm text-gold-800">1 gram of gold</p>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section id="benefits">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Benefits of Investing in SGBs</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
              <h3 className="font-semibold text-green-900 mb-2">No Storage Hassle</h3>
              <p className="text-sm text-green-800">
                SGBs are held in demat form. No need for lockers or insurance.
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
              <h3 className="font-semibold text-green-900 mb-2">Additional Interest</h3>
              <p className="text-sm text-green-800">
                Earn 2.5% annual interest on top of gold price appreciation.
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
              <h3 className="font-semibold text-green-900 mb-2">Tax-Free Capital Gains</h3>
              <p className="text-sm text-green-800">
                No capital gains tax if held till maturity (8 years).
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
              <h3 className="font-semibold text-green-900 mb-2">Sovereign Guarantee</h3>
              <p className="text-sm text-green-800">
                Backed by the Government of India - zero default risk.
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
              <h3 className="font-semibold text-green-900 mb-2">No Making Charges</h3>
              <p className="text-sm text-green-800">
                Unlike physical gold, no 8-15% making charges.
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
              <h3 className="font-semibold text-green-900 mb-2">Tradeable on Exchange</h3>
              <p className="text-sm text-green-800">
                Buy/sell anytime on BSE and NSE like stocks.
              </p>
            </div>
          </div>
        </section>

        {/* How Pricing Works */}
        <section id="how-it-works">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">How SGB Pricing Works</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-gray-700 mb-4">
              SGBs trade on stock exchanges (BSE/NSE) at market-determined prices, which can differ
              from the underlying gold price. This creates opportunities for investors.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-6">
              <h4 className="font-semibold text-blue-900 mb-2">Discount vs Premium</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li><strong>Discount:</strong> SGB price &lt; Gold price = Good buying opportunity</li>
                <li><strong>Premium:</strong> SGB price &gt; Gold price = Consider alternatives</li>
              </ul>
            </div>

            <h4 className="font-semibold text-gray-900 mt-6 mb-2">Example Calculation</h4>
            <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm">
              <p>Gold Price: ₹7,850/gram</p>
              <p>SGB Price: ₹6,250</p>
              <p>Discount = (7850 - 6250) / 7850 × 100 = <span className="text-green-600 font-bold">20.4%</span></p>
            </div>
          </div>
        </section>

        {/* Taxation */}
        <section id="taxation">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Taxation Rules</h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 font-semibold">Scenario</th>
                  <th className="text-left p-4 font-semibold">Capital Gains Tax</th>
                  <th className="text-left p-4 font-semibold">Interest Tax</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-4">Held till Maturity (8 years)</td>
                  <td className="p-4 text-green-600 font-semibold">Exempt (NIL)</td>
                  <td className="p-4">As per income slab</td>
                </tr>
                <tr className="border-t bg-gray-50">
                  <td className="p-4">Early Redemption (after 5 years)</td>
                  <td className="p-4 text-green-600 font-semibold">Exempt (NIL)</td>
                  <td className="p-4">As per income slab</td>
                </tr>
                <tr className="border-t">
                  <td className="p-4">Sold on Exchange (after 3 years)</td>
                  <td className="p-4">20% with indexation (LTCG)</td>
                  <td className="p-4">As per income slab</td>
                </tr>
                <tr className="border-t bg-gray-50">
                  <td className="p-4">Sold on Exchange (before 3 years)</td>
                  <td className="p-4">As per income slab (STCG)</td>
                  <td className="p-4">As per income slab</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-600 mt-3">
            TDS is not applicable on interest payments. However, interest must be declared in ITR.
          </p>
        </section>

        {/* Interest Payment */}
        <section id="interest">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Interest Payment Mechanism</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start gap-3">
                <span className="text-gold-500 font-bold">•</span>
                <span>Interest is paid <strong>semi-annually</strong> (every 6 months)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-gold-500 font-bold">•</span>
                <span>Rate: <strong>2.5% per annum</strong> on the initial investment amount</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-gold-500 font-bold">•</span>
                <span>Payment dates are on the anniversary of the issue date</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-gold-500 font-bold">•</span>
                <span>Interest is credited directly to your linked bank account</span>
              </li>
            </ul>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-6">
              <h4 className="font-semibold text-amber-900 mb-2">Example</h4>
              <p className="text-sm text-amber-800">
                If you buy 10 units at ₹6,250 each (₹62,500 total), you'll receive
                ₹62,500 × 2.5% ÷ 2 = <strong>₹781.25</strong> every 6 months as interest.
              </p>
            </div>
          </div>
        </section>

        {/* Redemption */}
        <section id="redemption">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Redemption Options</h2>
          <div className="space-y-4">
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-2">1. Maturity Redemption (8 years)</h3>
              <p className="text-gray-700 text-sm">
                At maturity, you receive the prevailing gold price for your units. Capital gains
                are completely tax-free.
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-2">2. Early Redemption (after 5 years)</h3>
              <p className="text-gray-700 text-sm">
                You can opt for premature redemption on interest payment dates after 5 years.
                Apply through your bank/post office. Capital gains remain tax-free.
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-2">3. Sell on Exchange (anytime)</h3>
              <p className="text-gray-700 text-sm">
                Sell your SGBs on BSE or NSE like any other stock. Subject to capital gains
                tax based on holding period.
              </p>
            </div>
          </div>
        </section>

        {/* Comparison */}
        <section id="comparison">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">SGB vs Physical Gold vs Gold ETF</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm bg-white rounded-lg border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 font-semibold">Parameter</th>
                  <th className="text-left p-4 font-semibold text-gold-600">SGB</th>
                  <th className="text-left p-4 font-semibold">Physical Gold</th>
                  <th className="text-left p-4 font-semibold">Gold ETF</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-4 font-medium">Additional Interest</td>
                  <td className="p-4 text-green-600">2.5% p.a.</td>
                  <td className="p-4 text-red-600">None</td>
                  <td className="p-4 text-red-600">None</td>
                </tr>
                <tr className="border-t bg-gray-50">
                  <td className="p-4 font-medium">Capital Gains Tax (at maturity)</td>
                  <td className="p-4 text-green-600">Nil</td>
                  <td className="p-4">20% with indexation</td>
                  <td className="p-4">20% with indexation</td>
                </tr>
                <tr className="border-t">
                  <td className="p-4 font-medium">Making/Management Charges</td>
                  <td className="p-4 text-green-600">None</td>
                  <td className="p-4 text-red-600">8-15%</td>
                  <td className="p-4">0.5-1% p.a.</td>
                </tr>
                <tr className="border-t bg-gray-50">
                  <td className="p-4 font-medium">Storage</td>
                  <td className="p-4 text-green-600">Demat</td>
                  <td className="p-4 text-red-600">Locker required</td>
                  <td className="p-4 text-green-600">Demat</td>
                </tr>
                <tr className="border-t">
                  <td className="p-4 font-medium">Liquidity</td>
                  <td className="p-4">Exchange traded</td>
                  <td className="p-4">Jeweller/Bank</td>
                  <td className="p-4 text-green-600">High (Exchange)</td>
                </tr>
                <tr className="border-t bg-gray-50">
                  <td className="p-4 font-medium">Purity Risk</td>
                  <td className="p-4 text-green-600">None</td>
                  <td className="p-4 text-red-600">Exists</td>
                  <td className="p-4 text-green-600">None</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              {
                q: 'Can NRIs invest in SGBs?',
                a: 'No, only resident Indians can invest in SGBs. NRIs are not eligible.'
              },
              {
                q: 'What is the maximum investment limit?',
                a: '4 kg per individual per financial year. For trusts, the limit is 20 kg.'
              },
              {
                q: 'Can I use SGB as collateral for loans?',
                a: 'Yes, SGBs can be used as collateral for loans from banks and financial institutions.'
              },
              {
                q: 'What happens if I miss the early redemption window?',
                a: 'Early redemption is allowed only on interest payment dates after 5 years. If you miss one, wait for the next interest payment date or sell on exchange.'
              },
              {
                q: 'Are SGBs available in physical form?',
                a: 'No, SGBs are issued only in demat form or as a Certificate of Holding.'
              },
              {
                q: 'Can I gift or transfer SGBs?',
                a: 'Yes, SGBs can be gifted or transferred to relatives. They are also eligible for succession/nomination.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-lg border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-700 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="bg-gold-50 border border-gold-200 rounded-lg p-8 text-center">
          <h3 className="text-xl font-bold text-gold-900 mb-3">Ready to Invest?</h3>
          <p className="text-gold-800 mb-6">
            Compare current SGB prices and find the best investment opportunity.
          </p>
          <Link
            href="/"
            className="inline-block bg-gold-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-gold-600 transition-colors"
          >
            View SGB Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
