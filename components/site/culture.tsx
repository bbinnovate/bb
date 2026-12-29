import Image from 'next/image';
import { size } from '@/lib/content';

const SHOTS = [['rubberr1', 'Young passionate crowd', 'The team in kurtas under a tricolour backdrop'], ['rubberr2', 'Jugged masters', 'Five of the team posing beside the office Christmas tree'], ['rubberr3', 'Creative experts', 'The team dressed up for Diwali in the office'], ['rubberr4', 'Goldi cricket champs', 'The team on a floodlit turf after a match']] as const;
// Office photos pasted edge to edge, like the poster wall on the homepage.
export default function Culture({ title = 'Ideate, innovate, create' }: { title?: string }) {
  return (
    <section data-tone="light" className="bg-paper pt-gap text-ink">
      <h2 className="big max-w-[10em] px-pad pb-10">{title}</h2>
      <ul className="grid grid-cols-2 lg:grid-cols-4">
        {SHOTS.map(([f, cap, alt]) => <li key={f} className="relative"><Image {...size(`/site/${f}.webp`)} alt={alt} sizes="(max-width:1023px) 50vw, 25vw" className="aspect-[4/5] w-full object-cover" /><span className="absolute bottom-0 left-0 bg-paper px-3 pt-1.5 pb-0.5 font-bold">{cap}</span></li>)}
      </ul>
    </section>
  );
}
