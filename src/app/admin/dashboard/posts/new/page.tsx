
"use client";
import AuthorSelector from "@/components/blog/AuthorSelector";
import RegionsSelector from "@/components/admin/RegionsSelector";


import NextImage from "next/image";import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";

import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { TableKit } from "@tiptap/extension-table";
import { handleTablePaste } from "@/lib/tiptap-table-paste";

type Category = {
  id: string;
  name: string;
  slug: string;
  status?: string;
};

type FeaturedImage = {
  url: string;
  altText: string;
  caption: string;
};

const initialImage: FeaturedImage = {
  url: "",
  altText: "",
  caption: "",
};

const inputClass =
  "w-full rounded-xl border border-[#e4e8df] bg-white px-4 py-3 text-sm text-[#35483b] outline-none transition placeholder:text-[#a2aaa0] focus:border-[#78927a] focus:ring-2 focus:ring-[#78927a]/10";

const cardClass =
  "rounded-2xl border border-[#e8e9e1] bg-white p-5 shadow-[0_3px_15px_rgba(42,62,45,0.035)] sm:p-6";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function FieldLabel({
  children,
  required = false,
}: {
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="mb-2 block text-sm font-semibold text-[#35483b]">
      {children}
      {required && (
        <span className="ml-1 text-[#c17c57]">*</span>
      )}
    </label>
  );
}

function ToolbarButton({
  label,
  active = false,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
        active
          ? "border-[#46664f] bg-[#46664f] text-white"
          : "border-[#e5e9e1] bg-white text-[#526555] hover:bg-[#f0f3ed]"
      }`}
    >
      {label}
    </button>
  );
}

export default function NewPostPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");

  // Author profile
  const [authorName, setAuthorName] = useState("");
  const [selectedAuthorId, setSelectedAuthorId] = useState("");
  const [selectedAuthorEmail, setSelectedAuthorEmail] = useState("");
  const [selectedAuthorSlug, setSelectedAuthorSlug] = useState("");
  const [authorBio, setAuthorBio] = useState("");
  const [authorImage, setAuthorImage] = useState("");
  const [authorImageUploading, setAuthorImageUploading] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [featuredImage, setFeaturedImage] =
    useState<FeaturedImage>(initialImage);

  const [imagePreview, setImagePreview] = useState("");
  const [imageUploading, setImageUploading] = useState(false);

  const [tags, setTags] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [htmlMode, setHtmlMode] = useState(false);
  const [htmlSource, setHtmlSource] = useState("");
  const [cssMode, setCssMode] = useState(false);
  const [cssSource, setCssSource] = useState("");
  const [customCss, setCustomCss] = useState("");
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkSelection, setLinkSelection] = useState<{ from: number; to: number } | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [role, setRole] = useState<"administrator" | "editor" | "author">("author");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/verify", { credentials: "include" })
      .then((response) => response.json())
      .then((data) => {
        if (active && data?.authenticated && data?.admin?.role) {
          setRole(data.admin.role);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      TableKit.configure({ table: { resizable: true } }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-[#527c60] underline underline-offset-4",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
      }),
      Placeholder.configure({
        placeholder: "Start writing your article here...",
      }),
    ],
    content: {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[380px] px-5 py-5 text-[15px] leading-8 text-[#48584b] outline-none",
      },
      handlePaste: handleTablePaste,
    },
  });

  useEffect(() => {
    if (!slugEdited) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSlug(slugify(title));
    }
  }, [title, slugEdited]);

  const loadCategories = useCallback(async () => {
    setLoadingCategories(true);

    try {
      const response = await fetch("/api/admin/categories", {
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load categories.");
      }

      const list = Array.isArray(data.categories)
        ? data.categories
        : [];

      setCategories(
        list
          .filter(
            (item: Record<string, unknown>) =>
              true
          )
          .map((item: Record<string, unknown>) => ({
            id: String(item.id ?? ""),
            name: String(item.name ?? item.title ?? ""),
            slug: String(item.slug ?? ""),
            status: String(item.status ?? "active"),
          }))
          .filter((item: Category) => item.id && item.name)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load categories."
      );
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories();
  }, [loadCategories]);

  const selectedCategory = categories.find(
    (category) => category.id === categoryId
  );

  // Preselect category when opening the editor from a category dashboard.
  useEffect(() => {
    const requestedCategory = new URLSearchParams(
      window.location.search
    ).get("category");

    if (!requestedCategory || categories.length === 0) return;

    const matchingCategory = categories.find(
      (item) =>
        String(item.slug ?? "").toLowerCase() ===
        requestedCategory.toLowerCase()
    );

    if (matchingCategory?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCategoryId(matchingCategory.id);
    }
  }, [categories]);

  function addTag() {
    const value = tagInput.trim().slice(0, 40);

    if (!value) return;

    if (tags.length >= 20) {
      setError("You can add a maximum of 20 tags.");
      return;
    }

    if (
      !tags.some(
        (tag) => tag.toLowerCase() === value.toLowerCase()
      )
    ) {
      setTags((previous) => [...previous, value]);
    }

    setTagInput("");
    setError("");
  }

  function handleTagKeyDown(
    event: KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  }

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const cloudName =
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    const uploadPreset =
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError(
        "Cloudinary configuration is missing. Please check your .env.local file."
      );
      event.target.value = "";
      return;
    }

    setImageUploading(true);

    const localPreview = URL.createObjectURL(file);
    setImagePreview(localPreview);

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || "Cloudinary image upload failed."
        );
      }

      if (
        typeof data.secure_url !== "string" ||
        !data.secure_url.startsWith("https://")
      ) {
        throw new Error("Cloudinary did not return a valid image URL.");
      }

      setFeaturedImage((previous) => ({
        ...previous,
        url: data.secure_url,
      }));

      setImagePreview(data.secure_url);

      URL.revokeObjectURL(localPreview);

      setSuccess("Featured image uploaded successfully to Cloudinary.");
    } catch (err) {
      console.error("Cloudinary image upload failed:", err);

      URL.revokeObjectURL(localPreview);

      setImagePreview("");
      setFeaturedImage(initialImage);

      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed. Please try again."
      );
    } finally {
      setImageUploading(false);
      event.target.value = "";
    }
  }

  function removeImage() {
    setFeaturedImage(initialImage);
    setImagePreview("");
    setError("");
    setSuccess("");
  }

  function insertLink() {
    if (!editor) return;

    if (editor.state.selection.empty && editor.isActive("link")) {
      editor.chain().extendMarkRange("link").run();
    }

    const { from, to } = editor.state.selection;

    if (from === to) {
      setError("Please select the word or sentence you want to link.");
      return;
    }

    setLinkSelection({ from, to });
    setLinkUrl(editor.getAttributes("link").href || "https://");
    setLinkDialogOpen(true);
    setError("");
  }

  function applyArticleLink() {
    if (!editor || !linkSelection) return;

    const url = linkUrl.trim();

    if (!url) {
      editor.chain().focus()
        .setTextSelection(linkSelection)
        .unsetLink()
        .run();

      setLinkDialogOpen(false);
      setLinkSelection(null);
      return;
    }

    try {
      const parsed = new URL(url);

      if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
        setError("Please enter a valid HTTP, HTTPS or email link.");
        return;
      }

      editor.chain().focus()
        .setTextSelection(linkSelection)
        .setLink({ href: url })
        .run();

      setLinkDialogOpen(false);
      setLinkSelection(null);
      setLinkUrl("");
      setError("");
      setSuccess("Link added successfully.");
    } catch {
      setError("Please enter a valid link URL.");
    }
  }

  function removeArticleLink() {
    if (!editor || !linkSelection) return;

    editor.chain().focus()
      .setTextSelection(linkSelection)
      .unsetLink()
      .run();

    setLinkDialogOpen(false);
    setLinkSelection(null);
    setLinkUrl("");
    setError("");
    setSuccess("Link removed successfully.");
  }

  async function handleAuthorImageUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Author photo must be JPG, PNG or WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Author photo must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError("Cloudinary configuration is missing.");
      event.target.value = "";
      return;
    }

    setAuthorImageUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );

      const data = await response.json();

      if (!response.ok || typeof data.secure_url !== "string") {
        throw new Error(data.error?.message || "Author photo upload failed.");
      }

      setAuthorImage(data.secure_url);
      setSuccess("Author photo uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Author photo upload failed."
      );
    } finally {
      setAuthorImageUploading(false);
      event.target.value = "";
    }
  }

  async function saveArticle(status: "draft" | "published" | "pending" | "scheduled") {
    if (status === "scheduled" && (!scheduledAt || new Date(scheduledAt).getTime() <= Date.now())) {
      setError("Please select a future date and time for scheduling.");
      return;
    }
    setError("");
    setSuccess("");

    if (title.trim().length < 3) {
      setError("Article title must be at least 3 characters.");
      return;
    }

    if (!slug.trim()) {
      setError("Please enter a valid article URL slug.");
      return;
    }

    if (!editor || editor.isEmpty) {
      setError("Please write some article content.");
      return;
    }

    if (!featuredImage.url) {
      setError("Please upload a featured image before saving the article.");
      return;
    }

    if (imageUploading) {
      setError("Please wait until the image upload finishes.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/posts", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          slug: slugify(slug),
          excerpt: excerpt.trim(),
          content: editor.getJSON(), customCss,
          categoryId,
          category: selectedCategory?.name ?? "",
          categorySlug: selectedCategory?.slug ?? "",
          featuredImage,
          author: {
            id: selectedAuthorId,
            name: authorName.trim(),
            email: selectedAuthorEmail,
            slug: selectedAuthorSlug,
            bio: authorBio.trim(),
            image: authorImage,
          },
          tags,
          regions,
          seoTitle: seoTitle.trim() || title.trim(),
          metaDescription:
            metaDescription.trim() ||
            excerpt.trim() ||
            editor.getText().replace(/\s+/g, " ").trim().slice(0, 300),
          status: role === "author" ? "pending" : status,
          scheduledAt: status === "scheduled" ? new Date(scheduledAt).toISOString() : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not save the article."
        );
      }

      setSuccess(
        role === "author"
          ? "Article submitted for review successfully!"
          : status === "published"
            ? "Article published successfully!"
            : status === "scheduled"
              ? "Article scheduled successfully!"
              : "Article saved as draft successfully!"
      );

      router.push("/admin/dashboard/posts");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    void saveArticle(role === "author" ? "pending" : "published");
  }

  return (
    <main className="min-h-screen bg-[#f6f7f2] px-4 py-6 sm:px-7 lg:px-9">
      <div className="mx-auto max-w-[1180px]">

        {/* Header */}

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#81917e]">
              <span>Blog Management</span>
              <span>/</span>
              <span>Articles</span>
            </div>

            <h1 className="font-serif text-3xl font-bold tracking-tight text-[#2d4534] sm:text-4xl">
              Create New Article
            </h1>

            <p className="mt-2 text-sm text-[#849084]">
              Create thoughtful content for your readers.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              router.push("/admin/dashboard/posts")
            }
            className="w-fit rounded-xl border border-[#dfe5da] bg-white px-5 py-3 text-sm font-semibold text-[#526552] transition hover:bg-[#eff2eb]"
          >
            Back to All Posts
          </button>
        </div>

        {/* Alerts */}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">

            {/* Main Editor */}

            <div className="min-w-0 space-y-6">

              {/* Article Details */}

              <section className={cardClass}>
                <div className="mb-6 border-b border-[#edf0e9] pb-4">
                  <h2 className="font-serif text-xl font-bold text-[#354b39]">
                    Article Details
                  </h2>
                  <p className="mt-1 text-xs text-[#899487]">
                    Add the basic information about your article.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <FieldLabel required>
                      Article Title
                    </FieldLabel>

                    <input
                      value={title}
                      onChange={(event) =>
                        setTitle(event.target.value)
                      }
                      maxLength={180}
                      placeholder="Enter your article title..."
                      className={`${inputClass} text-base`}
                      required
                    />

                    <p className="mt-2 text-right text-xs text-[#9aa398]">
                      {title.length}/180
                    </p>
                  </div>

                  <div>
                    <FieldLabel required>
                      URL Slug
                    </FieldLabel>

                    <div className="flex overflow-hidden rounded-xl border border-[#e4e8df] bg-[#f8f9f5]">
                      <span className="flex items-center border-r border-[#e4e8df] px-3 text-xs text-[#929b8f]">
                        /blog/
                      </span>

                      <input
                        value={slug}
                        onChange={(event) => {
                          setSlug(event.target.value);
                          setSlugEdited(true);
                        }}
                        placeholder="article-url"
                        className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-[#35483b] outline-none"
                        required
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSlugEdited(false);
      setSlug(slugify(title));
                      }}
                      className="mt-2 text-xs font-semibold text-[#63836a] hover:underline"
                    >
                      Reset from title
                    </button>
                  </div>

                  <div>
                    <FieldLabel>
                      Short Description / Excerpt
                    </FieldLabel>

                    <textarea
                      value={excerpt}
                      onChange={(event) =>
                        setExcerpt(event.target.value)
                      }
                      rows={3}
                      maxLength={500}
                      placeholder="Write a short introduction for your article..."
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-2 text-right text-xs text-[#9aa398]">
                      {excerpt.length}/500
                    </p>
                  </div>
                </div>
              </section>

              {/* Rich Text Editor */}

              <section className={cardClass}>
                <div className="mb-5 border-b border-[#edf0e9] pb-4">
                  <h2 className="font-serif text-xl font-bold text-[#354b39]">
                    Article Content
                  </h2>
                  <p className="mt-1 text-xs text-[#899487]">
                    Write and format your article.
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#e4e8df]">
                  <div className="flex flex-wrap gap-2 border-b border-[#e4e8df] bg-[#fafbf8] p-3">
  <ToolbarButton label="Paragraph" active={editor?.isActive("paragraph")} onClick={() => editor?.chain().focus().setParagraph().run()} />
  <ToolbarButton label="H1" active={editor?.isActive("heading", { level: 1 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} />
  <ToolbarButton label="H2" active={editor?.isActive("heading", { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} />
  <ToolbarButton label="H3" active={editor?.isActive("heading", { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} />

  <ToolbarButton label="B" active={editor?.isActive("bold")} onClick={() => editor?.chain().focus().toggleBold().run()} />
  <ToolbarButton label="I" active={editor?.isActive("italic")} onClick={() => editor?.chain().focus().toggleItalic().run()} />
  <ToolbarButton label="U" active={editor?.isActive("underline")} onClick={() => editor?.chain().focus().toggleUnderline().run()} />
  <ToolbarButton label="S" active={editor?.isActive("strike")} onClick={() => editor?.chain().focus().toggleStrike().run()} />


  <ToolbarButton label=" List" active={editor?.isActive("bulletList")} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
  <ToolbarButton label="1. List" active={editor?.isActive("orderedList")} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
  <ToolbarButton label="Quote" active={editor?.isActive("blockquote")} onClick={() => editor?.chain().focus().toggleBlockquote().run()} />
  <ToolbarButton label="Code" active={editor?.isActive("code")} onClick={() => editor?.chain().focus().toggleCode().run()} />
  <ToolbarButton label="Code Block" active={editor?.isActive("codeBlock")} onClick={() => editor?.chain().focus().toggleCodeBlock().run()} />
  <ToolbarButton label="Divider" onClick={() => editor?.chain().focus().setHorizontalRule().run()} />
  <ToolbarButton label="Link" active={editor?.isActive("link")} onClick={insertLink} />
  <ToolbarButton label="Clear Format" onClick={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()} />
  <ToolbarButton label="Undo" onClick={() => editor?.chain().focus().undo().run()} />
  <ToolbarButton label="Redo" onClick={() => editor?.chain().focus().redo().run()} />

  <details className="relative">
  <summary
    title="Insert a code block"
    className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-[#dfe7e1] bg-white text-2xl font-medium text-[#174D42] shadow-sm transition hover:border-[#174D42] hover:bg-[#eaf2ec] [&::-webkit-details-marker]:hidden"
  >
    +
  </summary>

  <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-[#e1e8e2] bg-white p-2 shadow-xl">
    <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#899487]">
      Insert Code Block
    </p>

    <button
      type="button"
      onClick={(event) => {
        event.currentTarget.closest("details")?.removeAttribute("open");
        if (!htmlMode) {
          setHtmlSource(editor?.getHTML() ?? "");
          setHtmlMode(true);
        } else {
          setHtmlMode(false);
        }
      }}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-[#354b39] transition hover:bg-[#edf4ef]"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eaf2ec] font-mono text-sm text-[#174D42]">
        &lt;/&gt;
      </span>
      <span>
        HTML Code
        <span className="mt-0.5 block text-xs font-normal text-[#899487]">
          Edit article HTML
        </span>
      </span>
    </button>

    <button
      type="button"
      onClick={(event) => {
        event.currentTarget.closest("details")?.removeAttribute("open");
        setCssSource(customCss);
        setCssMode(true);
        setHtmlMode(false);
      }}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-[#354b39] transition hover:bg-[#edf4ef]"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eaf2ec] font-mono text-sm font-bold text-[#174D42]">
        #
      </span>
      <span>
        CSS Code
        <span className="mt-0.5 block text-xs font-normal text-[#899487]">
          Customize article styling
        </span>
      </span>
    </button>
  </div>
</details>
</div>

{linkDialogOpen && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#17251f]/50 p-4 backdrop-blur-sm">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-link-title"
      className="w-full max-w-md rounded-2xl border border-[#dfe7e1] bg-white p-6 shadow-2xl"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 id="article-link-title" className="text-lg font-semibold text-[#1f3d34]">
            Add article link
          </h3>
          <p className="mt-1 text-sm text-[#718078]">
            Add a URL to your selected word or sentence.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLinkDialogOpen(false)}
          className="rounded-lg px-2 py-1 text-xl text-[#718078] hover:bg-[#eaf2ec]"
          aria-label="Close link dialog"
        >
          Ã—
        </button>
      </div>

      <label htmlFor="article-link-url" className="mb-2 block text-sm font-semibold text-[#354b39]">
        Link URL
      </label>
      <input
        id="article-link-url"
        type="url"
        value={linkUrl}
        onChange={(event) => setLinkUrl(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") applyArticleLink();
          if (event.key === "Escape") setLinkDialogOpen(false);
        }}
        placeholder="https://example.com"
        autoFocus
        className="w-full rounded-xl border border-[#dfe7e1] px-4 py-3 text-sm text-[#22312c] outline-none transition focus:border-[#6f9a86] focus:ring-2 focus:ring-[#eaf2ec]"
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={removeArticleLink}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-[#a05245] hover:bg-[#fff2ef]"
        >
          Remove link
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLinkDialogOpen(false)}
            className="rounded-lg border border-[#dfe7e1] px-4 py-2.5 text-sm font-semibold text-[#52645a] hover:bg-[#fafbf8]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={applyArticleLink}
            className="rounded-lg bg-[#3f6b5a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#315544]"
          >
            Apply Link
          </button>
        </div>
      </div>
    </div>
  </div>
)}

{cssMode ? (
                    <div className="bg-[#fafbf8] p-4">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#354b39]">Article CSS Editor</p>
                          <p className="mt-1 text-xs text-[#899487]">CSS applies only inside this article. Save the article to persist your CSS.</p>
                        </div>
                        <span className="rounded-full bg-[#eaf2ec] px-3 py-1 text-xs font-medium text-[#174D42]">CSS Mode</span>
                      </div>
                      <textarea
                        value={cssSource}
                        onChange={(event) => setCssSource(event.target.value)}
                        spellCheck={false}
                        aria-label="Article custom CSS"
                        placeholder=".article-custom-scope h2 { color: #174D42; }"
                        className="min-h-[420px] w-full resize-y rounded-xl border border-[#dfe7e1] bg-[#17251f] p-4 font-mono text-[13px] leading-6 text-[#e6eee8] outline-none focus:border-[#6f9a86]"
                      />
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCustomCss(cssSource);
                            setCssMode(false);
                            setSuccess("CSS saved in the editor. Save the article to persist it.");
                            setError("");
                          }}
                          className="rounded-lg bg-[#174D42] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123b33]"
                        >
                          Save CSS
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCssSource(customCss);
                            setCssMode(false);
                            setError("");
                          }}
                          className="rounded-lg border border-[#dfe7e1] bg-white px-4 py-2.5 text-sm font-semibold text-[#52665a] hover:bg-[#f3f6ef]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : htmlMode ? (
  <div className="bg-[#fafbf8] p-4">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-[#354b39]">
          HTML Source Editor
        </p>
        <p className="mt-1 text-xs text-[#899487]">
          Edit your article HTML. Apply changes to update the visual editor.
        </p>
      </div>
      <span className="rounded-full bg-[#eaf2ec] px-3 py-1 text-xs font-medium text-[#3f6b5a]">
        HTML Mode
      </span>
    </div>

    <textarea
      value={htmlSource}
      onChange={(event) => setHtmlSource(event.target.value)}
      spellCheck={false}
      aria-label="Article HTML source"
      className="min-h-[420px] w-full resize-y rounded-xl border border-[#dfe7e1] bg-[#17251f] p-4 font-mono text-[13px] leading-6 text-[#e6eee8] outline-none focus:border-[#6f9a86]"
    />

    <div className="mt-3 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => {
          try {
            editor?.commands.setContent(htmlSource, { emitUpdate: true });
            setHtmlMode(false);
            setSuccess("HTML changes applied to the visual editor.");
            setError("");
          } catch {
            setError("Could not apply this HTML. Please check the markup.");
          }
        }}
        className="rounded-lg bg-[#3f6b5a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315544]"
      >
        Apply Changes
      </button>

      <button
        type="button"
        onClick={() => {
          setHtmlSource(editor?.getHTML() ?? "");
          setHtmlMode(false);
          setError("");
        }}
        className="rounded-lg border border-[#dfe7e1] bg-white px-4 py-2.5 text-sm font-semibold text-[#52665a] hover:bg-[#f3f6ef]"
      >
        Cancel
      </button>
    </div>
  </div>
) : (
  <EditorContent editor={editor} />
)}
                </div>

                <p className="mt-3 text-xs text-[#939c91]">
                  Use headings and paragraphs to keep your article easy to read.
                </p>
              </section>

              {/* Featured Image */}

              <section className={cardClass}>
                <div className="mb-5 border-b border-[#edf0e9] pb-4">
                  <h2 className="font-serif text-xl font-bold text-[#354b39]">
                    Featured Image
                    <span className="ml-1 text-[#c17c57]">*</span>
                  </h2>
                  <p className="mt-1 text-xs text-[#899487]">
                    Upload the main image for your article. It will be stored online using Cloudinary.
                  </p>
                </div>

                {!imagePreview && !featuredImage.url ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d9e2d5] bg-[#fafbf8] px-5 py-12 text-center transition hover:border-[#8ca58b] hover:bg-[#f3f6ef]">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#eaf0e5] text-2xl text-[#638269]">
                      
                    </div>

                    <span className="font-semibold text-[#415943]">
                      Upload featured image
                    </span>

                    

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={imageUploading}
                    />
                  </label>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-[#e5e9e1]">
                    <NextImage
                      src={imagePreview || featuredImage.url} width={1200} height={800} unoptimized
                      alt={featuredImage.altText || "Featured image preview"}
                      className="block h-auto max-h-[320px] w-full bg-[#f4f5f0] object-contain"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                      <span className="text-xs text-[#7f8c7e]">
                        {imageUploading
                          ? "Uploading image..."
                          : featuredImage.url
                            ? "Image uploaded to Cloudinary"
                            : "Image preview"}
                      </span>

                      <div className="flex gap-2">
                        <label className="cursor-pointer rounded-lg border border-[#dfe6dc] px-3 py-2 text-xs font-semibold text-[#536b54] hover:bg-[#f1f4ed]">
                          Replace
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageUpload}
                            className="hidden"
                            disabled={imageUploading}
                          />
                        </label>

                        <button
                          type="button"
                          onClick={removeImage}
                          disabled={imageUploading}
                          className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {imageUploading && (
                  <p className="mt-3 text-xs text-[#648168]">
                    Uploading your image to Cloudinary. Please wait...
                  </p>
                )}

                <div className="mt-5 space-y-4">
                  <div>
                    <FieldLabel>Image Alt Text</FieldLabel>
                    <input
                      value={featuredImage.altText}
                      onChange={(event) =>
                        setFeaturedImage((previous) => ({
                          ...previous,
                          altText: event.target.value,
                        }))
                      }
                      maxLength={300}
                      placeholder="Describe the image for accessibility..."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <FieldLabel>Image Caption</FieldLabel>
                    <input
                      value={featuredImage.caption}
                      onChange={(event) =>
                        setFeaturedImage((previous) => ({
                          ...previous,
                          caption: event.target.value,
                        }))
                      }
                      maxLength={500}
                      placeholder="Enter image caption..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* SEO */}

              <section className={cardClass}>
                <div className="mb-5 border-b border-[#edf0e9] pb-4">
                  <h2 className="font-serif text-xl font-bold text-[#354b39]">
                    Search Engine Optimization
                  </h2>
                  <p className="mt-1 text-xs text-[#899487]">
                    Improve how your article appears in search results.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <FieldLabel>SEO Title</FieldLabel>

                    <input
                      value={seoTitle}
                      onChange={(event) => setSeoTitle(event.target.value)}
                      maxLength={180}
                      placeholder="SEO title for Google..."
                      className={inputClass}
                    />

                    <p className="mt-2 text-right text-xs text-[#9aa398]">
                      {seoTitle.length} characters  Recommended: 50“60
                    </p>
                  </div>

                  <div>
                    <FieldLabel>Meta Description</FieldLabel>

                    <textarea
                      value={metaDescription}
                      onChange={(event) => setMetaDescription(event.target.value)}
                      maxLength={300}
                      rows={3}
                      placeholder="Write a search description..."
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-2 text-right text-xs text-[#9aa398]">
                      {metaDescription.length} characters  Recommended: 150“160
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-[#e7ebe2] bg-[#fafbf8] p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#839080]">
                    Search preview
                  </p>

                  <p className="font-medium text-[#52765b]">
                    {seoTitle.trim() || title.trim() || "Your article title"}
                  </p>

                  <p className="mt-1 text-xs text-[#89948a]">
                    yourdomain.com/blog/{slug || "article-url"}
                  </p>

                  <p className="mt-2 text-sm text-[#788478]">
                    {metaDescription.trim() ||
                      excerpt.trim() ||
                      "Your article description will appear here."}
                  </p>
                </div>
              </section>
            </div>

            {/* Sidebar */}

            <aside className="space-y-6">

              {/* Author Profile */}

              <section className={cardClass}>
                <h2 className="mb-2 font-serif text-xl font-bold text-[#354b39]">
                  Author Profile
                </h2>
                <p className="mb-4 text-xs leading-5 text-[#899487]">
                  Add the author details that readers will see on this article.
                </p>

                <div className="space-y-4">
                  <div>
                    <FieldLabel>Author Name</FieldLabel>
                    <AuthorSelector
                      value={selectedAuthorId}
                      onSelect={(author) => {
                        setSelectedAuthorId(author?.id || "");
                        setAuthorName(author?.name || "");
                        setAuthorBio(author?.bio || "");
                        setAuthorImage(author?.image || "");
                        setSelectedAuthorEmail(author?.email || "");
                        setSelectedAuthorSlug(author?.slug || "");
                      }}
                    />
                  </div>

                  <div>
                    <FieldLabel>Author Biography</FieldLabel>
                    <textarea
                      value={authorBio}
                      onChange={(event) => setAuthorBio(event.target.value)}
                      maxLength={500}
                      rows={4}
                      placeholder="Write a short author introduction..."
                      className={`${inputClass} resize-y`}
                    />
                    <p className="mt-1 text-right text-xs text-[#9aa398]">
                      {authorBio.length}/500
                    </p>
                  </div>

                  <div>
                    <FieldLabel>Author Profile Photo</FieldLabel>

                    {authorImage && (
                      <div className="mb-3 flex items-center gap-3">
                        <NextImage
                          src={authorImage}
                          alt="Author profile preview"
                          width={72}
                          height={72}
                          unoptimized
                          className="h-[72px] w-[72px] rounded-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setAuthorImage("")}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Remove photo
                        </button>
                      </div>
                    )}

                    <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-[#cfdacb] bg-[#fafbf8] px-4 py-4 text-center text-sm font-semibold text-[#526b54] hover:bg-[#f1f5ee]">
                      {authorImageUploading
                        ? "Uploading photo..."
                        : authorImage
                          ? "Replace author photo"
                          : "Upload author photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleAuthorImageUpload}
                        disabled={authorImageUploading}
                        className="hidden"
                      />
                    </label>
                    <p className="mt-2 text-xs text-[#929b8f]">
                      JPG, PNG or WebP  Maximum 5 MB
                    </p>
                  </div>
                </div>
              </section>

              {/* Publishing */}

              <section className={cardClass}>
                <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                  Publishing
                </h2>

                <div className="mb-5 flex items-center justify-between rounded-xl bg-[#f5f7f1] px-4 py-3">
                  <span className="text-sm font-medium text-[#53634f]">
                    Article status
                  </span>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#53634f]">
                    <span className="h-2 w-2 rounded-full bg-[#c69a64]" />
                    Draft
                  </span>
                </div>

                {role !== "author" && (
                  <div className="mb-4 rounded-xl border border-[#dbe4d8] p-4">
                    <button
                      type="button"
                      aria-expanded={scheduleEnabled}
                      onClick={() => setScheduleEnabled((current) => !current)}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-[#354b39]">
                          Schedule for later
                        </span>
                        <span className="mt-1 block text-xs text-[#929b8e]">
                          Choose a future date to publish automatically.
                        </span>
                      </span>
                      <span className="shrink-0 text-lg font-medium text-[#496b50]">
                        {scheduleEnabled ? "−" : "+"}
                      </span>
                    </button>

                    {scheduleEnabled && (
                      <div className="mt-4 border-t border-[#e7ece4] pt-4">
                        <FieldLabel>Publish date &amp; time</FieldLabel>
                        <input
                          type="datetime-local"
                          value={scheduledAt}
                          onChange={(event) => setScheduledAt(event.target.value)}
                          className={inputClass}
                        />
                        <p className="mt-2 text-xs text-[#929b8e]">
                          Your article will be published automatically at this time.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  {role !== "author" && (
                    <button
                      type="button"
                      disabled={saving || imageUploading}
                      onClick={() => void saveArticle("draft")}
                      className="w-full rounded-xl border border-[#dbe4d8] bg-white px-4 py-3 text-sm font-semibold text-[#526b54] transition hover:bg-[#f1f5ee] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save as Draft"}
                    </button>
                  )}

                  {role !== "author" && scheduleEnabled ? (
                    <button
                      type="button"
                      disabled={saving || imageUploading || !scheduledAt}
                      onClick={() => void saveArticle("scheduled")}
                      className="w-full rounded-xl border border-[#496b50] bg-[#f1f5ee] px-4 py-3 text-sm font-semibold text-[#38583f] transition hover:bg-[#e6eee3] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Scheduling..." : "Schedule Article"}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={saving || imageUploading}
                      className="w-full rounded-xl bg-[#496b50] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#38583f] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving
                        ? (role === "author" ? "Submitting..." : "Publishing...")
                        : (role === "author" ? "Submit for Review" : "Publish Article")}
                    </button>
                  )}
                </div>

                <p className="mt-3 text-center text-xs leading-5 text-[#929b8e]">
                  Add a featured image before saving or publishing.
                </p>
              </section>
              {/* Category */}

              <section className={cardClass}>
                <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                  Category
                </h2>

                <FieldLabel>Select Category</FieldLabel>

                <select
                  value={categoryId}
                  onChange={(event) =>
                    setCategoryId(event.target.value)
                  }
                  disabled={loadingCategories}
                  className={inputClass}
                >
                  <option value="">
                    {loadingCategories
                      ? "Loading categories..."
                      : "Select a category"}
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}{category.status === "hidden" ? " (Hidden)" : ""}
                    </option>
                  ))}
                </select>

                {!loadingCategories &&
                  categories.length === 0 && (
                    <p className="mt-3 text-xs leading-5 text-[#a27b58]">
                      No active categories found. Add a category from the Categories page first.
                    </p>
                  )}

                {selectedCategory && (
                  <p className="mt-3 text-xs text-[#839080]">
                    Selected: {selectedCategory.name}
                  </p>
                )}
              </section>

              <RegionsSelector regions={regions} setRegions={setRegions} />

            {/* Tags */}

              <section className={cardClass}>
                <h2 className="mb-2 font-serif text-xl font-bold text-[#354b39]">
                  Article Tags
                </h2>

                <p className="mb-4 text-xs text-[#899487]">
                  Add keywords related to your article.
                </p>

                <div className="flex gap-2">
                  <input
                    value={tagInput}
                    onChange={(event) =>
                      setTagInput(event.target.value)
                    }
                    onKeyDown={handleTagKeyDown}
                    maxLength={40}
                    placeholder="Add a tag..."
                    className={`${inputClass} min-w-0`}
                  />

                  <button
                    type="button"
                    onClick={addTag}
                    className="rounded-xl bg-[#eaf0e5] px-4 text-sm font-bold text-[#526c54] hover:bg-[#dfe9d9]"
                  >
                    +
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-2 rounded-full border border-[#e2e9dd] bg-[#f3f6ef] px-3 py-2 text-xs font-medium text-[#526750]"
                    >
                      {tag}

                      <button
                        type="button"
                        onClick={() =>
                          setTags((previous) =>
                            previous.filter((item) => item !== tag)
                          )
                        }
                        aria-label={`Remove ${tag}`}
                        className="font-bold text-[#8d998b] hover:text-red-600"
                      >
                        Ã—
                      </button>
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-xs text-[#9aa398]">
                  {tags.length}/20 tags
                </p>
              </section>

              {/* Article Summary */}

              <section className={cardClass}>
                <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                  Article Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#899487]">Title</span>
                    <span className="max-w-[150px] truncate text-right font-medium text-[#435646]">
                      {title || "Not added"}
                    </span>
                  </div>

                  <div className="h-px bg-[#edf0e9]" />

                  <div className="flex justify-between gap-3">
                    <span className="text-[#899487]">Category</span>
                    <span className="text-right font-medium text-[#435646]">
                      {selectedCategory?.name || "None"}
                    </span>
                  </div>

                  <div className="h-px bg-[#edf0e9]" />

                  <div className="flex justify-between gap-3">
                    <span className="text-[#899487]">Tags</span>
                    <span className="font-medium text-[#435646]">
                      {tags.length}
                    </span>
                  </div>

                  <div className="h-px bg-[#edf0e9]" />

                  <div className="flex justify-between gap-3">
                    <span className="text-[#899487]">Featured image</span>
                    <span className="font-medium text-[#435646]">
                      {featuredImage.url ? "Added" : "None"}
                    </span>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        </form>
      </div>

      <style jsx global>{`
        .tiptap p {
          margin-bottom: 1rem;
        }

        .tiptap h1 {
          margin: 1.5rem 0 0.8rem;
          font-family: Georgia, serif;
          font-size: 2rem;
          font-weight: 700;
          line-height: 1.3;
          color: #354b39;
        }

        .tiptap h2 {
          margin: 1.4rem 0 0.7rem;
          font-family: Georgia, serif;
          font-size: 1.55rem;
          font-weight: 700;
          line-height: 1.4;
          color: #354b39;
        }

        .tiptap h3 {
          margin: 1.2rem 0 0.6rem;
          font-family: Georgia, serif;
          font-size: 1.2rem;
          font-weight: 700;
          color: #354b39;
        }

        .tiptap ul {
          list-style: disc;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }

        .tiptap ol {
          list-style: decimal;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }

        .tiptap blockquote {
          margin: 1.5rem 0;
          border-left: 3px solid #91a88c;
          padding: 0.75rem 1rem;
          background: #f5f7f1;
          color: #607360;
          font-family: Georgia, serif;
          font-style: italic;
        }

        .tiptap img {
          display: block;
          max-width: 100%;
          height: auto;
          border-radius: 12px;
          margin: 1.5rem auto;
        }

        .tiptap a {
          color: #527c60;
          text-decoration: underline;
        }

        .tiptap p.is-editor-empty:first-child::before {
          color: #a2aaa0;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }
      `}</style>
    </main>
  );
}










