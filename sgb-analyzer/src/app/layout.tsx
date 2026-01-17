import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SGB Analyzer - Sovereign Gold Bond Analysis & Comparison',
  description: 'Compare and analyze Sovereign Gold Bonds (SGBs) traded on BSE and NSE. Find the best discounts, calculate XIRR returns, and make informed investment decisions.',
  keywords: ['SGB', 'Sovereign Gold Bond', 'Gold Investment', 'BSE', 'NSE', 'XIRR', 'Gold Price'],
  authors: [{ name: 'SGB Analyzer' }],
  openGraph: {
    title: 'SGB Analyzer - Find the Best Sovereign Gold Bonds',
    description: 'Compare SGBs, calculate returns, and find the best gold investment opportunities.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
