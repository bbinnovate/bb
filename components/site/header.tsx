'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export const MENU = [
  ['About', '/aboutus'], ['Services', '/services'], ['Case studies', '/work'], ['Clients', '/clients'], ['Team', '/teams'],
  ['BB Studios', 'https://bbstudios.bombayblokes.com'], ['Bomb.AI', 'https://bbstudios.bombayblokes.com/bomb.ai'], ['Careers', '/join-our-team'], ['Cost estimator', '/investment-estimate-guide'], ['Contact', '/contactus']
] as const;
const NAV = [['Work', '/work'], ['Services', '/services'], ['Clients', '/clients'], ['About', '/aboutus'], ['Careers', '/join-our-team']] as const;
const box = 'min-h-11 border-2 border-current px-4 pt-[3px] font-bold leading-none max-[380px]:px-2.5';

export default function Header({ tone: first = 'light' }: { tone?: string }) {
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
        {['ink', 'paper', 'gold'].map(l => <Image key={l} src={`/lp/logo-${l}.webp`} width={1000} height={149} alt="" priority unoptimized className={cn('col-start-1 row-start-1 transition-opacity duration-200', l != logo && 'opacity-0')} />)}
      </Link>
      <nav aria-label="Main" className="ml-auto hidden gap-[clamp(14px,1.8vw,28px)] px-3.5 lg:flex">{NAV.map(([n, h]) => <Link key={h} href={h} className="py-3 font-semibold no-underline hover:underline">{n}</Link>)}</nav>
      <Button asChild size="sm" variant={tone == 'gold' ? 'onGold' : 'default'} className={cn('ml-auto px-3 max-[340px]:px-2 max-[340px]:text-sm md:px-4.5 lg:ml-0', tone == 'light' && 'hover:bg-ink hover:text-paper')}><Link href="/contactus">Start a project</Link></Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={cn(box, 'hover:bg-ink hover:text-paper', tone == 'dark' && 'hover:bg-paper hover:text-ink')}>Menu</DialogTrigger>
        <DialogContent data-lenis-prevent aria-describedby={undefined} className="z-40">
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <DialogClose className={cn(box, 'ml-auto block hover:bg-ink hover:text-paper')}>Close</DialogClose>
          <ul className="mt-[3vh] gap-10 sm:columns-2">
            {MENU.map(([n, h]) => <li key={h}><Link href={h} onClick={() => setOpen(false)} className="block py-[.16em] text-[clamp(1.9rem,6vw,4.6rem)] leading-[1.02] font-extrabold tracking-[-.02em] no-underline condensed hover:underline">{n}</Link></li>)}
          </ul>
        </DialogContent>
      </Dialog>
    </header>
  );
}
