import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { STATIONS } from '@/content/stations';
import { pageMeta } from '@/lib/content';

export const metadata = pageMeta('tools', '/tools');
const TOOLS = [
  ['Pix', 'Bulk upload product images and match them to your Shopify SKUs.', 'pix'],
  ['Image compression', 'Compress many images at once, with your own quality and size settings.', 'compress'],
  ['Image effects', 'Apply filters and adjust brightness, contrast and more.', 'effects'],
  ['Image resizer', 'Resize one image or many and keep the aspect ratio.', 'resize'],
  ['PDF to image', 'Turn PDF pages into high-quality images.', 'pdf-to-image'],
  ['Metadata editor', 'See the EXIF data in your images and strip what you don’t want.', 'metadata']
];

export default function Tools() {
  return (
    <Page>
      <Hero short station={STATIONS.tools} next="Your files"><p className="mid max-w-[18em]">Compress, resize and fix images without opening an editor</p></Hero>
      <section data-tone="light" aria-label="Tools" className="border-t-3 border-ink bg-paper px-pad py-gap">
        <ul>
          {TOOLS.map(([name, text, path]) => (
            <li key={path} className="border-t-3 border-ink last:border-b-3">
              <a href={`https://pix-swart-seven.vercel.app/${path}`} className="group grid items-center gap-x-10 gap-y-2 py-6 no-underline transition-colors duration-150 hover:bg-gold hover:px-5 lg:grid-cols-[1fr_1fr_2rem]">
                <b className="text-[clamp(1.8rem,3.6vw,3.6rem)] leading-none font-extrabold condensed">{name}</b><span className="lede">{text}</span>
                <i aria-hidden="true" className="hidden h-6 w-7 bg-current [clip-path:polygon(0_40%,66%_40%,42%_14%,56%_0,100%_50%,56%_100%,42%_86%,66%_60%,0_60%)] lg:block" />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <NextStation to="contact" />
    </Page>
  );
}
