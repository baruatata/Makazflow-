import type { Metadata, Viewport } from 'next';
import { Ubuntu } from 'next/font/google';
import { cookies } from 'next/headers';
import SplashScreen from '@/components/SplashScreen';
import './globals.css';

const ubuntu = Ubuntu({ subsets: ['latin'], weight: ['300', '400', '500', '700'], variable: '--font-ubuntu' });
export const metadata: Metadata = { title: 'MakaziFlow', description: 'Simamia nyumba za kupanga kwa urahisi', manifest: '/manifest.webmanifest' };
export const viewport: Viewport = { themeColor: '#101216', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = cookies().get('lang')?.value === 'en' ? 'en' : 'sw';
  return (
    <html lang={lang}>
      <body className={`${ubuntu.variable} font-sans`}>
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}
