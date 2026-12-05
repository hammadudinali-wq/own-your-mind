export const instant = false;

import { redirect } from "next/navigation";

export default async function OldBlogPostRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/post/${encodeURIComponent(slug)}`);
}

