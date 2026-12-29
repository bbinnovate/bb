import Link from 'next/link';
import { Button } from '@/components/ui/button';

/** The last thing before the next station: a plain way to hire us for what the page was about. */
export default function Ask({ title, est }: { title: string; est?: string }) {
  return (
    <section data-tone="light" className="flex flex-wrap items-center justify-between gap-x-10 gap-y-7 border-t-3 border-ink bg-paper px-pad py-[clamp(48px,8vh,88px)]">
      <h2 className="mid max-w-[13em]">{title}</h2>
      <div className="flex flex-wrap gap-3"><Button asChild size="lg" variant="ink"><Link href="/contactus">Start a project</Link></Button>{est && <Button asChild size="lg" variant="outline"><Link href={est}>Estimate the cost</Link></Button>}</div>
    </section>
  );
}
