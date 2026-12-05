"use client";

import { useEffect, useState, type ReactNode } from "react";

type HeadingItem = {
  id: string;
  text: string;
};

let headingsRequest: Promise<HeadingItem[]> | null = null;

function loadHeadings(): Promise<HeadingItem[]> {
  if (!headingsRequest) {
    headingsRequest = fetch("/api/public/website-content", {
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Headings load failed");
        }

        const data = await response.json();
        return Array.isArray(data.headings) ? data.headings : [];
      })
      .catch(() => {
        return [];
      })
      .finally(() => {
        headingsRequest = null;
      });
  }

  return headingsRequest;
}

type Props = {
  id: string;
  fallback: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p";
  className?: string;
  children?: ReactNode;
};

export default function WebsiteHeading({
  id,
  fallback,
  as: Tag = "h2",
  className,
  children,
}: Props) {
  const [text, setText] = useState(fallback);
  const [hasDashboardText, setHasDashboardText] = useState(false);

  useEffect(() => {
    let active = true;

    loadHeadings().then((items) => {
      if (!active) return;

      const match = items.find((item) => item.id === id);

      if (match && typeof match.text === "string" && match.text.trim()) {
        setText(match.text.trim());
        setHasDashboardText(true);
      }
    });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <Tag className={className}>
      {hasDashboardText ? text : text || children}
    </Tag>
  );
}
