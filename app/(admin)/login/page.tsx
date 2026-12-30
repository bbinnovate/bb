import { redirect } from "next/navigation";
import Login from "@/components/admin/login";
import Soon from "@/components/admin/soon";
import { me } from "@/lib/cms/access";
import { OPEN } from "@/lib/cms/open";

export default async function LoginPage() {
  if (!OPEN) return <Soon />;
  if (await me()) redirect("/admin");
  return <Login />;
}
