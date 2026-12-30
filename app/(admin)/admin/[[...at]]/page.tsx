import { redirect } from "next/navigation";
import { Suspense } from "react";
import Admin from "@/components/admin/app";
import Soon from "@/components/admin/soon";
import { me } from "@/lib/cms/access";
import { OPEN } from "@/lib/cms/open";

export default async function AdminPage() {
  if (!OPEN) return <Soon />;
  const who = await me();
  if (!who) redirect("/login");
  return (
    <Suspense>
      <Admin me={{ email: who.email, role: who.role }} />
    </Suspense>
  );
}
