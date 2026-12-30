import type { Metadata } from "next";
import { anek } from "@/lib/fonts";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin | Bombay Blokes",
  icons: "/images/favicon.png",
  robots: { index: false, follow: false },
};
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={anek.variable}>
      <body>{children}</body>
    </html>
  );
}
