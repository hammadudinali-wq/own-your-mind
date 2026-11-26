import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OWN YOUR MIND Admin",
  robots: { index: false, follow: false },
};

/* Admin ke sab pages isi theme ke rang use karenge */
const THEME = {
  "--bg": "#f7f5ef",
  "--soft": "#eaf2ec",
  "--sage": "#6f9a86",
  "--sage-dark": "#3f6b5a",
  "--forest": "#1f3d34",
  "--coffee": "#b9825a",
  "--gold": "#e8b88a",
  "--ink": "#22312c",
  "--muted": "#5d6d66",
  "--line": "#dfe7e1",
} as CSSProperties;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div style={THEME} className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {children}
    </div>
  );
}