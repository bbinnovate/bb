import casesJson from '@/content/cases.json';
import dims from '@/content/dims.json';
import meta from '@/content/meta.json';
import servicesJson from '@/content/services.json';

export type Case = { service: string; slug: string; client: string; line: string; title: string; metaTitle: string; metaDescription: string; hero: string; challenge: string[]; steps: { title: string; text: string }[]; result: string[]; gallery: string[]; growth?: { label: string; value: number }[] };
export type Service = { slug: string; metaTitle: string; metaDescription: string; headline: string; intro: string; statement: { title: string; text: string }; stops: { title: string; text: string; tags: string[] }[]; images: string[] };

export const cases = casesJson as Case[];
export const services = servicesJson as Service[];
export const SERVICE_NAME: Record<string, string> = {
  'website-development': 'Web development', 'design-branding': 'Design & branding', 'performance-marketing': 'Performance marketing',
  'social-media-marketing': 'Social media', 'seo-services': 'SEO', 'geo-services': 'GEO'
};
export const ESTIMATE_FOR: Record<string, string> = { 'website-development': '/website-development-services', 'performance-marketing': '/performance-marketing-services', 'social-media-marketing': '/social-media-management', 'seo-services': '/seo', 'geo-services': '/seo' };
/** Printed under the total on each estimator, unless it is on request. Blank prints nothing. */
export const PRICE_NOTE: Record<string, string> = { seo: 'Per month, plus GST', 'performance-marketing-services': 'Per month, plus GST', 'social-media-management': 'Per month, plus GST', 'website-development-services': 'One-time, plus GST' };
export const caseHref = (c: Pick<Case, 'service' | 'slug'>) => `/work/${c.service}/${c.slug}`;
export const size = (src: string) => { const [width, height] = (dims as Record<string, number[]>)[src] || [1600, 900]; return { src, width, height } };
export const pageMeta = (key: keyof typeof meta, path: string) => ({ title: meta[key].title, description: meta[key].description, alternates: { canonical: path }, openGraph: { title: meta[key].title, description: meta[key].description, url: path, images: ['/lp/poster-d.webp'] } });
