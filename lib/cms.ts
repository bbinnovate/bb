// Jobs, blog posts and estimator questions come from Firestore, where /admin edits them.
// Pages refresh within five minutes of a change. Without FIREBASE_SERVICE_ACCOUNT (on your own
// computer, say) they use the December 2026 copy in content/. If Firestore fails while the site
// is running, visitors keep the last good page.
import { cache } from 'react';
import estimators from '@/content/estimators.json';
import careers from '@/content/jobs.json';
import copy from '@/content/posts.json';
import { adminDB } from '@/lib/firebase-admin';

export type ListItem = string | { content?: string; text?: string; checked?: boolean; items?: ListItem[] };
export type Block = { id?: string; type: string; data: { text?: string; level?: number; style?: string; items?: ListItem[]; file?: { url?: string }; caption?: string; embed?: string; html?: string } };
export type Job = { id: string; slug: string; title: string; category: string; tag: string; description: { blocks: Block[] } };
export type Category = { id: string; name: string; slug: string };
export type Post = { slug: string; title: string; category: string; imageUrl: string; scheduledAt: { seconds: number }; description: { blocks: Block[] } };
export type Question = { questionText: string; questionSubText: string; type: string; isDependent: boolean; dependentOn: { questionIndex: number; optionIndex: number }[]; options: { title: string; subtitle: string; price: string }[] };
export type Field = { id: string; label: string; question: string; placeholder: string; inputType: string; required: boolean; visibility: { mode: string; questionIndex?: number; optionIndex?: number } };
export type Estimator = {
  slug: string; name: string; service: string; metaTitle: string; metaDescription: string; why: { title: string; text: string };
  problem: { title: string; text: string; badTitle: string; bad: string[]; goodTitle: string; good: string[] };
  process: { title: string; text: string; steps: { title: string; text: string }[] };
  questions: Question[]; customFields: Field[]; faqs: { question: string; answer: string }[]; testimonials?: { quote: string; name: string }[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;
const live = () => !!process.env.FIREBASE_SERVICE_ACCOUNT;
const secs = (t: Doc | null | undefined): number => t?.seconds ?? t?._seconds ?? 0;
const now = () => Date.now() / 1000;
const read = async (name: string): Promise<Doc[]> => (await adminDB().collection(name).get()).docs.map(d => ({ ...d.data(), id: d.id }));
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x));
/** Editor.js saves { blocks }. Anything older was saved as text. */
const body = (d: unknown): { blocks: Block[] } => {
  if (typeof d == 'string') { try { const j = JSON.parse(d); if (Array.isArray(j?.blocks)) return { blocks: j.blocks } } catch { } return { blocks: d.split(/\n{2,}/).filter(Boolean).map(text => ({ type: 'paragraph', data: { text } })) } }
  const b = (d as { blocks?: Block[] } | null)?.blocks; return { blocks: Array.isArray(b) ? plain(b).filter(x => x?.data) : [] };
};

// Shown when published or live, when a scheduled time has passed, or when no status was ever set.
const open = (j: Doc) => j.status == 'published' || j.status == 'live' || !j.status || (j.status == 'scheduled' && !!j.scheduledAt && secs(j.scheduledAt) <= now());

export const getJobs = cache(async (): Promise<{ categories: Category[]; jobs: Job[] }> => {
  if (!live()) return { categories: careers.categories, jobs: careers.jobs as unknown as Job[] };
  const [jobs, cats] = await Promise.all([read('careers'), read('careerCategories')]);
  return {
    categories: cats.sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).map(c => ({ id: c.id, name: c.name ?? '', slug: c.slug ?? '' })),
    jobs: jobs.filter(j => j.title && open(j)).sort((a, b) => secs(b.updatedAt ?? b.postedAt) - secs(a.updatedAt ?? a.postedAt))
      .map(j => ({ id: j.id, slug: j.slug ?? '', title: j.title, category: j.category ?? '', tag: j.isImmediate ? 'Immediate' : '', description: body(j.description) }))
  };
});
export const getJob = async (id: string) => (await getJobs()).jobs.find(j => j.id == id || (j.slug && j.slug == id));

// Shown when marked published, when its date has passed, or when it has no date.
export const getPosts = cache(async (): Promise<Post[]> => {
  const all: Doc[] = live() ? await read('blogs') : copy;
  return all.filter(p => p.slug && p.title && (p.isPublished || secs(p.scheduledAt) <= now()))
    .map(p => ({ slug: p.slug, title: p.title, category: p.category || 'ALL', imageUrl: p.imageUrl ?? '', scheduledAt: { seconds: secs(p.scheduledAt) || secs(p.postedAt) }, description: body(p.description) }))
    .sort((a, b) => b.scheduledAt.seconds - a.scheduledAt.seconds);
});
export const getPost = async (slug: string) => (await getPosts()).find(p => p.slug == slug);

// The words around each estimator live in content/estimators.json. Questions, prices and search text come from Firestore.
export const getEstimator = cache(async (slug: string): Promise<Estimator | undefined> => {
  const base = (estimators as unknown as Record<string, Estimator>)[slug]; if (!base || !live()) return base;
  const d = (await adminDB().collection('calculatorDepartments').doc(slug).get()).data(); if (!d) return base;
  return { ...base, metaTitle: d.metaTitle || base.metaTitle, metaDescription: d.metaDescription || base.metaDescription, ...(d.questions?.length && { questions: plain(d.questions), customFields: plain(d.customFields ?? []) }) };
});
export const ESTIMATORS = Object.keys(estimators);
