import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { verifyAdminSession } from "@/lib/admin-session";
import DashboardShell from "@/components/admin/DashboardShell";

async function AdminAuthGate({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const admin = await verifyAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  return <DashboardShell role={admin.role}>{children}</DashboardShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f6f7f3]">
          <p className="text-sm font-medium text-[#829087]">Loading dashboard...</p>
        </main>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}
