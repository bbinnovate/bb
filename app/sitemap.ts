import type { MetadataRoute } from 'next';
import { ESTIMATORS, getJobs, getPosts } from '@/lib/cms';
import { caseHref, cases, services } from '@/lib/content';

export const revalidate = 300; // picks up new jobs and posts without a redeploy
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/aboutus', '/services', '/work', '/clients', '/teams', '/join-our-team', '/blogs', '/contactus', '/client-registration', '/investment-estimate-guide', '/tools', '/privacy', '/terms', '/terms-of-engagement', ...ESTIMATORS.map(e => `/${e}`), ...services.map(s => `/services/${s.slug}`), ...cases.map(caseHref), ...(await getJobs()).jobs.map(j => `/join-our-team/${j.id}`), ...(await getPosts()).map(p => `/blogs/${p.slug}`)];
  return pages.map(p => ({ url: `https://www.bombayblokes.com${p}` }));
}
