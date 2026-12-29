import type { Metadata, Viewport } from 'next';
import Analytics from '@/components/site/analytics';
import PassingTrain from '@/components/site/passing-train';
import Smooth from '@/components/site/smooth';
import { anek, deva } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = { metadataBase: new URL('https://www.bombayblokes.com'), verification: { google: 'vcgYWAz5xbO_xhFBzKSTAJuBzaum2orDl7K2CaoMTPw' } };
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${anek.variable} ${deva.variable}`}>
      <body>
        <Analytics />
        <Smooth>{children}</Smooth>
        <PassingTrain />
      </body>
    </html>
  );
}
