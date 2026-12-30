import EstimatorPage, { estimatorMeta } from "@/components/site/estimator-page";

export const revalidate = 300;
export const generateMetadata = () =>
  estimatorMeta("website-development-services");
export default function Page() {
  return <EstimatorPage slug="website-development-services" />;
}
