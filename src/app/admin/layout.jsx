import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import DatabaseUnavailable from "@/components/Admin/DatabaseUnavailable";
import { isDatabaseUnavailable } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAdminNotifications } from "@/lib/adminNotifications";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  let auth;
  try {
    auth = await getAdminSession();
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DatabaseUnavailable />;
    throw error;
  }
  if (!auth) redirect("/login?next=/admin");
  const { name, email, role } = auth.user;
  const notifications = getAdminNotifications().catch(error => {
    console.error("Could not load admin notifications", error.code || error.name);
    return [];
  });
  return <AdminShell notifications={notifications} admin={{ name, email, role: role.replaceAll("_", " ") }}>
    {children}
  </AdminShell>;
}
