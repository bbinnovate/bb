import Image from 'next/image';
import { cn } from '@/lib/utils';

/** A blog cover. A post saved without one gets a plain gold panel, so the grid still lines up. */
export default function Cover({ src, className, ...rest }: { src: string; width: number; height: number; sizes: string; priority?: boolean; className?: string }) {
  if (!src) return <span aria-hidden="true" className={cn('block bg-gold', className)} />;
  return <Image src={src} alt="" unoptimized={!/^\/|^https:\/\/(firebasestorage|storage)\.googleapis\.com\//.test(src)} className={className} {...rest} />;
}
