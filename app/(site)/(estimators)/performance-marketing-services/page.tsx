import EstimatorPage, { estimatorMeta } from "@/components/site/estimator-page";

export const revalidate = 300;
export const generateMetadata = () =>
  estimatorMeta("performance-marketing-services");
export default function Page() {
  return <EstimatorPage slug="performance-marketing-services" />;
}
