import type { Metadata } from "next";
import localFont from "next/font/local";
import { draftMode } from "next/headers";
import { Toaster } from "sonner";
import Preview from "@/components/cms/preview";
import Analytics from "@/components/site/analytics";
import ClickBurst from "@/legacy/components/ClickBurst";
import PageLoader from "@/legacy/components/PageLoader";
import SmoothScroll from "@/legacy/components/SmoothScroll";
import { OPEN } from "@/lib/cms/open";
import "@/legacy/legacy.css";

// Paid ad landing pages, unchanged from the previous site. Their styles load only here.
const miso = localFont({
  src: [{ path: "../../legacy/VAG-Regular2.otf", weight: "400" }],
  variable: "--font-miso",
});
export const metadata: Metadata = {
  metadataBase: new URL("https://www.bombayblokes.com"),
  icons: "/images/favicon.png",
  verification: { google: "vcgYWAz5xbO_xhFBzKSTAJuBzaum2orDl7K2CaoMTPw" },
  title: "Mumbai’s leading Digital Marketing Agency | Bombay Blokes",
  description:
    "Looking for a Digital Marketing agency in Mumbai? Want a partner that's dedicated to your success? Choose Bombay Blokes for customized and result-driven Digital Solutions. Visit us now!",
  openGraph: {
    title: "Bombay Blokes",
    siteName: "Bombay Blokes",
    locale: "en_IN",
    type: "website",
    images: ["/lp/poster-d.webp"],
  },
};

export default async function AdsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const draft = OPEN && (await draftMode()).isEnabled;
  return (
    <html lang="en" data-draft={draft || undefined} className={miso.variable}>
      <body>
        {draft ? <Preview /> : <Analytics />}
        <SmoothScroll>
          <PageLoader>{children}</PageLoader>
        </SmoothScroll>
        <ClickBurst burstImage="/images/star.png" />
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
