import type { ReactNode } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/admin-session";

export default async function AdminOnlyLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const admin = await requireAdminSession();

  if (!admin) {
    redirect("/admin/dashboard");
  }

  return children;
}