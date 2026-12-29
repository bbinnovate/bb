import Footer from './footer';
import Header from './header';

export default function Page({ tone = 'light', children }: { tone?: 'light' | 'dark' | 'gold'; children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="fixed top-[-80px] left-3 z-50 bg-gold px-4.5 py-3 text-ink focus:top-3">Skip to content</a>
      <Header tone={tone} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
    </>
  );
}
