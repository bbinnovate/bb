import { redirect } from "next/navigation";
import { Suspense } from "react";
import Admin from "@/components/admin/app";
import { me } from "@/lib/cms/access";

export default async function AdminPage() {
  const who = await me();
  if (!who) redirect("/login");
  return (
    <Suspense>
      <Admin me={{ email: who.email, role: who.role }} />
    </Suspense>
  );
}
