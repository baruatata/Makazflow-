import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import SplashScreen from '@/components/SplashScreen';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
export const metadata: Metadata = { title: 'MakaziFlow', description: 'Simamia nyumba za kupanga kwa urahisi', manifest: '/manifest.webmanifest' };
export const viewport: Viewport = { themeColor: '#0F6B4F', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = cookies().get('lang')?.value === 'en' ? 'en' : 'sw';
  return (
    <html lang={lang}>
      <body className={`${inter.variable} font-sans`}>
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}
