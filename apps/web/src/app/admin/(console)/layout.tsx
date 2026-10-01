import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminSession } from "@/lib/admin/server-api";

export default async function AdminConsoleLayout({ children }: { children: React.ReactNode }) {
  const user = await getAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
