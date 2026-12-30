import "server-only";
import { unstable_cache } from "next/cache";
import { adminDB, connected } from "@/lib/firebase-admin";

// Where the CMS keeps its work. All of it is separate from the collections the site already had
// (blogs, careers, careerApplications and the rest), which are only ever read. The database rules
// refuse these collections to browsers: everything goes through /api/cms on the server.
export const DRAFTS = "cmsDrafts",
  PUBLISHED = "cmsPublished",
  HISTORY = "cmsHistory",
  MEDIA = "cmsMedia",
  INBOX = "cmsInbox",
  ACCESS = "cmsAccess";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any>;
export type Saved = { data: Doc; rev: number; at: number; by: string };
/** Content is saved as text, because Firestore can't hold a list inside a list. */
const open = (d: Doc): Saved => ({
  data: JSON.parse(d.json),
  rev: d.rev ?? 0,
  at: d.at ?? 0,
  by: d.by ?? "",
});
export async function readAll(
  name: typeof DRAFTS | typeof PUBLISHED,
): Promise<Record<string, Saved>> {
  if (!connected()) return {};
  return Object.fromEntries(
    (await adminDB().collection(name).get()).docs.map((d) => [
      d.id,
      open(d.data()),
    ]),
  );
}
/** Published changes. Publishing clears this at once; otherwise it refreshes every five minutes. */
export const published = unstable_cache(
  () => readAll(PUBLISHED),
  ["cms-published"],
  { tags: ["cms"], revalidate: 300 },
);

const rows = async (name: string): Promise<Doc[]> =>
  (await adminDB().collection(name).get()).docs.map((d) => ({
    ...JSON.parse(JSON.stringify(d.data())),
    _id: d.id,
  }));
/** Jobs, posts and estimator questions from the collections the current admin panel edits. */
export const legacy = unstable_cache(
  async () => {
    if (!connected()) return null;
    const [careers, categories, blogs, calculators] = await Promise.all(
      ["careers", "careerCategories", "blogs", "calculatorDepartments"].map(
        rows,
      ),
    );
    return { careers, categories, blogs, calculators };
  },
  ["cms-legacy"],
  { tags: ["cms-legacy"], revalidate: 300 },
);
