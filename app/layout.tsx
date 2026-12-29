import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import PassingTrain from '@/components/site/passing-train';
import Smooth from '@/components/site/smooth';
import { anek, deva } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = { metadataBase: new URL('https://www.bombayblokes.com'), verification: { google: 'vcgYWAz5xbO_xhFBzKSTAJuBzaum2orDl7K2CaoMTPw' } };
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };
const GTM = process.env.VERCEL_ENV == 'production' ? 'GTM-KXDJ77M' : ''; // live site only, so previews stay out of your analytics

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${anek.variable} ${deva.variable}`}>
      <body>
        {GTM && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${GTM}')`}</Script>}
        <Smooth>{children}</Smooth>
        <PassingTrain />
      </body>
    </html>
  );
}
