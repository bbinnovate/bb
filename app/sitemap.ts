import type { MetadataRoute } from "next";
import { live } from "@/lib/cms";
import { PATH } from "@/lib/cms/paths";
import { caseHref } from "@/lib/content";

export const revalidate = 300; // picks up new jobs and posts without a redeploy
const HIDDEN = ["notFound", "thanks", "adsPaid", "adsSocial"];
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { services, cases, estimators, jobs, posts } = await live();
  const pages = [
    ...Object.entries(PATH)
      .filter(([k]) => !HIDDEN.includes(k))
      .map(([, p]) => (p == "/" ? "" : p)),
    ...estimators.map((e) => `/${e.slug}`),
    ...services.map((s) => `/services/${s.slug}`),
    ...cases.map(caseHref),
    ...jobs.map((j) => `/join-our-team/${j._id.slice(5)}`),
    ...posts.map((p) => `/blogs/${p.slug}`),
  ];
  return pages.map((p) => ({ url: `https://www.bombayblokes.com${p}` }));
}
