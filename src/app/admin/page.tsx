import { redirect } from "next/navigation";
import AdminDashboardClient from "@/components/AdminDashboardClient";
import { isAdminAuthenticated } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient />;
}
