import type { ReactNode } from "react";
import EditorialPageLayout, {
  EditorialSection,
} from "@/components/site/EditorialPageLayout";
import type { EditorialPageContent } from "@/lib/editorial-page-content";

type Props = {
  content: EditorialPageContent;
  titleId: string;
};

function renderParagraph(text: string, key: string): ReactNode {
  const pattern =
    /\[([^\]]+)\]\((\/[^)\s]*|mailto:[^)\s]*|https?:\/\/[^)\s]*)\)/g;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const label = match[1];
    const href = match[2];

    nodes.push(
      <a
        key={`${key}-link-${index}`}
        href={href}
        className="font-semibold text-[#3F7560] underline decoration-[#B9825A]/60 underline-offset-4 transition hover:text-[#104D45]"
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        {label}
      </a>,
    );

    lastIndex = pattern.lastIndex;
    index += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <p key={key}>{nodes.length ? nodes : text}</p>;
}

export default function EditableEditorialPage({
  content,
  titleId,
}: Props) {
  return (
    <EditorialPageLayout
      eyebrow={content.eyebrow}
      titleId={titleId}
      title={content.title}
      intro={content.intro}
    >
      {content.sections.map((section, sectionIndex) => (
        <EditorialSection
          key={`${sectionIndex}-${section.heading}`}
          number={String(sectionIndex + 1).padStart(2, "0")}
          title={section.heading}
        >
          {section.paragraphs.map((paragraph, paragraphIndex) =>
            renderParagraph(
              paragraph,
              `${sectionIndex}-${paragraphIndex}`,
            ),
          )}
        </EditorialSection>
      ))}
    </EditorialPageLayout>
  );
}
