import Image from 'next/image';
import Link from 'next/link';
import { SERVICE_NAME, caseHref, size, type Case } from '@/lib/content';

export default function CaseCard({ c, priority }: { c: Pick<Case, 'service' | 'slug' | 'client' | 'hero' | 'line'>; priority?: boolean }) {
  return (
    <Link href={caseHref(c)} className="group flex h-full flex-col border-3 border-ink bg-paper text-ink no-underline">
      <span className="block overflow-hidden border-b-3 border-ink"><Image {...size(c.hero)} alt="" priority={priority} sizes="(max-width:760px) 92vw, 46vw" className="aspect-[8/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" /></span>
      <span className="block grow px-4 pt-4 pb-3 transition-colors duration-150 group-hover:bg-gold md:px-5"><span className="flex items-baseline justify-between gap-4 font-semibold"><span>{c.client}</span><span className="text-right condensed">{SERVICE_NAME[c.service]}</span></span><b className="small-h mt-1.5 block text-balance">{c.line}</b></span>
    </Link>
  );
}
