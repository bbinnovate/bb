import type { Metadata, Viewport } from "next";
import { draftMode } from "next/headers";
import Preview from "@/components/cms/preview";
import Analytics from "@/components/site/analytics";
import PassingTrain from "@/components/site/passing-train";
import Smooth from "@/components/site/smooth";
import { OPEN } from "@/lib/cms/open";
import { anek, deva } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bombayblokes.com"),
  verification: { google: "vcgYWAz5xbO_xhFBzKSTAJuBzaum2orDl7K2CaoMTPw" },
};
export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

// Changes published in /admin show at once. This is for what changes by itself, like a post reaching its date.
export const revalidate = 300;
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const draft = OPEN && (await draftMode()).isEnabled;
  return (
    <html
      lang="en-IN"
      data-draft={draft || undefined}
      className={`${anek.variable} ${deva.variable}`}
    >
      <body>
        {draft ? <Preview /> : <Analytics />}
        <Smooth>{children}</Smooth>
        <PassingTrain />
      </body>
    </html>
  );
}
