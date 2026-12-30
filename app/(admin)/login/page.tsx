import { redirect } from "next/navigation";
import Login from "@/components/admin/login";
import { me } from "@/lib/cms/access";

export default async function LoginPage() {
  if (await me()) redirect("/admin");
  return <Login />;
}
