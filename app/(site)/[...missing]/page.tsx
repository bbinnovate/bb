import { notFound } from "next/navigation";

// Any address with no page lands here, so the 404 keeps the site's design.
export default function Missing() {
  notFound();
}
