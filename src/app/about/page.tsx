import { connection } from "next/server";
import EditableEditorialPage from "@/components/site/EditableEditorialPage";
import { getEditorialPageContent } from "@/lib/get-editorial-page-content";

export const metadata = {
  title: "About Us | OWN YOUR MIND",
  description: "Learn about the mission, vision and approach of OWN YOUR MIND.",
};

export const instant = false;

export default async function AboutPage() {
    await connection();
const content = await getEditorialPageContent("about");

  return (
    <EditableEditorialPage
      content={content}
      titleId="about-page-title"
    />
  );
}


