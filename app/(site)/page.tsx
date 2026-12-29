import type { Metadata } from 'next';
import Landing from '@/components/landing/Landing';
import { pageMeta } from '@/lib/content';

export const metadata: Metadata = pageMeta('home', '/');
export default function Home() { return <Landing /> }
