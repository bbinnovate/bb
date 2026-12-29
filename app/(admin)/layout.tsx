import type { Metadata } from 'next';
import localFont from 'next/font/local';
import '@/legacy/legacy.css';

// Login, signup and the admin panel, unchanged from the previous site.
const miso = localFont({ src: [{ path: '../../legacy/VAG-Regular2.otf', weight: '400' }], variable: '--font-miso' });
export const metadata: Metadata = { title: 'Login | Bombay Blokes', icons: '/images/favicon.png', robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={miso.variable}><body>{children}</body></html>;
}
