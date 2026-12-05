import type { ReactNode } from "react";
import AdminOnlyLayout from "@/components/admin/AdminOnlyLayout";

export default function RestrictedDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AdminOnlyLayout>{children}</AdminOnlyLayout>;
}