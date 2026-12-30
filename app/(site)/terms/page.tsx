import Legal from "@/components/site/legal";
import { content } from "@/lib/cms";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.terms.seo, "/terms");
export default function Page() {
  return <Legal kind="terms" />;
}
