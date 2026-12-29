import { content } from '@/lib/cms';
import { size } from '@/lib/content';
import Footer from './footer';
import Header from './header';

export default async function Page({ tone = 'light', children }: { tone?: 'light' | 'dark' | 'gold'; children: React.ReactNode }) {
  const { header, menu, logos } = (await content()).page.site;
  return (
    <>
      <a href="#main" className="fixed top-[-80px] left-3 z-50 bg-gold px-4.5 py-3 text-ink focus:top-3">{header.skip}</a>
      <Header tone={tone} copy={header} menu={menu} logos={{ ink: size(logos.dark), paper: size(logos.light), gold: size(logos.onGold) }} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
    </>
  );
}
