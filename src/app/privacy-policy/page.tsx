import { connection } from "next/server";
import EditableEditorialPage from "@/components/site/EditableEditorialPage";
import { getEditorialPageContent } from "@/lib/get-editorial-page-content";

export const metadata = {
  title: "Privacy Policy | OWN YOUR MIND",
  description: "Read the OWN YOUR MIND Privacy Policy.",
};

export const instant = false;

export default async function PrivacyPolicyPage() {
    await connection();
const content = await getEditorialPageContent("privacy-policy");

  return (
    <EditableEditorialPage
      content={content}
      titleId="privacy-policy-title"
    />
  );
}


