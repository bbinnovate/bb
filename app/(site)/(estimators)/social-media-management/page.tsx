import EstimatorPage, { estimatorMeta } from "@/components/site/estimator-page";

export const revalidate = 300;
export const generateMetadata = () => estimatorMeta("social-media-management");
export default function Page() {
  return <EstimatorPage slug="social-media-management" />;
}
