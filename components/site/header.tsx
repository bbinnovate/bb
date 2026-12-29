'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { PAGES } from '@/content/pages';
import { quiet } from '@/lib/cms/marks';
import type { Link as Go } from '@/lib/cms/types';
import { cn } from '@/lib/utils';

type Pic = { src: string; width: number; height: number; alt: string };
type Props = { tone?: string; copy: typeof PAGES.site.header; menu: Go[]; logos: { ink: Pic; paper: Pic; gold: Pic } };
const box = 'min-h-11 border-2 border-current px-4 pt-[3px] font-bold leading-none max-[380px]:px-2.5';

export default function Header({ tone: first = 'light', copy, menu, logos }: Props) {
  const [tone, setTone] = useState(first), [open, setOpen] = useState(false), bar = useRef<HTMLElement>(null);
  // the bar takes the colour of whatever section is under it
  useEffect(() => {
    let raf = 0; const read = () => { raf = 0; const s = [...document.querySelectorAll<HTMLElement>('[data-tone]')].find(e => { const r = e.getBoundingClientRect(); return r.top <= 36 && r.bottom > 36 }); setTone(s?.dataset.tone || first) };
    const on = () => { raf ||= requestAnimationFrame(read) }; read(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) };
  }, [first]);
  const logo = tone == 'dark' ? 'paper' : tone == 'gold' ? 'gold' : 'ink';
  return (
    <header ref={bar} className={cn('fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-2 px-pad transition-colors duration-200 md:h-18 md:gap-[2vw]', tone == 'dark' ? 'bg-ink text-paper' : tone == 'gold' ? 'bg-gold text-ink' : 'bg-paper text-ink')}>
      <Link href="/" aria-label="Bombay Blokes, home" className="-ml-2 grid w-[126px] shrink-0 p-2 box-content md:w-[clamp(150px,15vw,212px)] max-[380px]:w-[100px] max-[340px]:w-[84px]">
        {(['ink', 'paper', 'gold'] as const).map(l => <Image key={l} {...quiet(logos[l])} priority unoptimized className={cn('col-start-1 row-start-1 transition-opacity duration-200', l != logo && 'opacity-0')} />)}
      </Link>
      <nav aria-label="Main" className="ml-auto hidden gap-[clamp(14px,1.8vw,28px)] px-3.5 lg:flex">{copy.links.map((l, i) => <Link key={i} href={l.href} className="py-3 font-semibold no-underline hover:underline">{l.label}</Link>)}</nav>
      <Button asChild size="sm" variant={tone == 'gold' ? 'onGold' : 'default'} className={cn('ml-auto px-3 max-[340px]:px-2 max-[340px]:text-sm md:px-4.5 lg:ml-0', tone == 'light' && 'hover:bg-ink hover:text-paper')}><Link href={copy.button.href}>{copy.button.label}</Link></Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={cn(box, 'hover:bg-ink hover:text-paper', tone == 'dark' && 'hover:bg-paper hover:text-ink')}>{copy.menuButton}</DialogTrigger>
        <DialogContent data-lenis-prevent aria-describedby={undefined} className="z-40">
          <DialogTitle className="sr-only">{copy.menuButton}</DialogTitle>
          <DialogClose className={cn(box, 'ml-auto block hover:bg-ink hover:text-paper')}>{copy.closeButton}</DialogClose>
          <ul className="mt-[3vh] gap-10 sm:columns-2">
            {menu.map((l, i) => <li key={i}><Link href={l.href} onClick={() => setOpen(false)} className="block py-[.16em] text-[clamp(1.9rem,6vw,4.6rem)] leading-[1.02] font-extrabold tracking-[-.02em] no-underline condensed hover:underline">{l.label}</Link></li>)}
          </ul>
        </DialogContent>
      </Dialog>
    </header>
  );
}
