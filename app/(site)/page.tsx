import Landing from "@/components/landing/Landing";
import { content } from "@/lib/cms";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.home.seo, "/");
export default function Home() {
  return <Landing />;
}
