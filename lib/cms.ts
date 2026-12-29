// Jobs, blog posts and estimator questions live in your Firestore. These functions return a
// snapshot of what was live in December 2026, in the same shape your Firestore documents have.
// To go live again, replace each body with your existing query: collections "careers",
// "careerCategories", "blogs" and "calculatorDepartments". Images may come from
// firebasestorage.googleapis.com or storage.googleapis.com; add any other host to next.config.mjs.
import estimators from '@/content/estimators.json';
import careers from '@/content/jobs.json';
import posts from '@/content/posts.json';

export type ListItem = string | { content: string; items?: ListItem[] };
export type Block = { id?: string; type: string; data: { text?: string; level?: number; style?: string; items?: ListItem[] } };
export type Job = { id: string; title: string; category: string; tag: string; description: { blocks: Block[] } };
export type Post = { slug: string; title: string; category: string; imageUrl: string; scheduledAt: { seconds: number }; isPublished: boolean; description: { blocks: Block[] } };
export type Question = { questionText: string; questionSubText: string; type: string; isDependent: boolean; dependentOn: { questionIndex: number; optionIndex: number }[]; options: { title: string; subtitle: string; price: string }[] };
export type Field = { id: string; label: string; question: string; placeholder: string; inputType: string; required: boolean; visibility: { mode: string; questionIndex?: number; optionIndex?: number } };
export type Estimator = {
  slug: string; name: string; service: string; metaTitle: string; metaDescription: string; why: { title: string; text: string };
  problem: { title: string; text: string; badTitle: string; bad: string[]; goodTitle: string; good: string[] };
  process: { title: string; text: string; steps: { title: string; text: string }[] };
  questions: Question[]; customFields: Field[]; faqs: { question: string; answer: string }[]; testimonials?: { quote: string; name: string }[];
};

export const getJobs = async () => ({ categories: careers.categories as { id: string; name: string; slug: string }[], jobs: careers.jobs as unknown as Job[] });
export const getJob = async (id: string) => (await getJobs()).jobs.find(j => j.id == id);
export const getPosts = async () => (posts as unknown as Post[]).filter(p => p.isPublished).sort((a, b) => b.scheduledAt.seconds - a.scheduledAt.seconds);
export const getPost = async (slug: string) => (await getPosts()).find(p => p.slug == slug);
export const getEstimator = async (slug: string) => (estimators as unknown as Record<string, Estimator>)[slug] as Estimator | undefined;
export const ESTIMATORS = Object.keys(estimators);
