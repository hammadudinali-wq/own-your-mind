import { connection } from "next/server";
import EditableEditorialPage from "@/components/site/EditableEditorialPage";
import { getEditorialPageContent } from "@/lib/get-editorial-page-content";

export const metadata = {
  title: "Write for Us | OWN YOUR MIND",
  description: "Contributor guidelines and submission details for OWN YOUR MIND.",
};

export const instant = false;

export default async function WriteForUsPage() {
    await connection();
const content = await getEditorialPageContent("write-a-story");

  return (
    <EditableEditorialPage
      content={content}
      titleId="write-for-us-title"
    />
  );
}


