
"use client";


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

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [featuredImage, setFeaturedImage] =
    useState<FeaturedImage>(initialImage);

  const [imagePreview, setImagePreview] = useState("");
  const [imageUploading, setImageUploading] = useState(false);

  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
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
              item.status !== "hidden" &&
              item.isActive !== false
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
      setError("Pehle article mein woh text select karo jise link banana hai.");
      return;
    }

    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt(
      "Enter the link URL:",
      previousUrl || "https://"
    );

    if (url === null) return;

    if (!url.trim()) {
      editor
        .chain()
        .focus()
        .setTextSelection({ from, to })
        .unsetLink()
        .run();
      return;
    }

    try {
      const parsed = new URL(url.trim());

      if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
        setError("Please enter a valid HTTP, HTTPS or email link.");
        return;
      }

      editor
        .chain()
        .focus()
        .setTextSelection({ from, to })
        .setLink({ href: url.trim() })
        .run();

      setError("");
    } catch {
      setError("Please enter a valid link URL.");
    }
  }
  async function saveArticle(status: "draft" | "published") {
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
          content: editor.getJSON(),
          categoryId,
          category: selectedCategory?.name ?? "",
          categorySlug: selectedCategory?.slug ?? "",
          featuredImage,
          tags,
          seoTitle: seoTitle.trim(),
          seoDescription: seoDescription.trim(),
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not save the article."
        );
      }

      setSuccess(
        status === "published"
          ? "Article published successfully!"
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
    void saveArticle("published");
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
            â† Back to Posts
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

                    <ToolbarButton
                      label="H1"
                      active={editor?.isActive("heading", { level: 1 })}
                      onClick={() =>
                        editor?.chain().focus().toggleHeading({ level: 1 }).run()
                      }
                    />

                    <ToolbarButton
                      label="H2"
                      active={editor?.isActive("heading", { level: 2 })}
                      onClick={() =>
                        editor?.chain().focus().toggleHeading({ level: 2 }).run()
                      }
                    />

                    <ToolbarButton
                      label="H3"
                      active={editor?.isActive("heading", { level: 3 })}
                      onClick={() =>
                        editor?.chain().focus().toggleHeading({ level: 3 }).run()
                      }
                    />

                    <ToolbarButton
                      label="B"
                      active={editor?.isActive("bold")}
                      onClick={() =>
                        editor?.chain().focus().toggleBold().run()
                      }
                    />

                    <ToolbarButton
                      label="I"
                      active={editor?.isActive("italic")}
                      onClick={() =>
                        editor?.chain().focus().toggleItalic().run()
                      }
                    />

                    <ToolbarButton
                      label="U"
                      active={editor?.isActive("underline")}
                      onClick={() =>
                        editor?.chain().focus().toggleUnderline().run()
                      }
                    />

                    <ToolbarButton
                      label="â€¢ List"
                      active={editor?.isActive("bulletList")}
                      onClick={() =>
                        editor?.chain().focus().toggleBulletList().run()
                      }
                    />

                    <ToolbarButton
                      label="1. List"
                      active={editor?.isActive("orderedList")}
                      onClick={() =>
                        editor?.chain().focus().toggleOrderedList().run()
                      }
                    />

                    <ToolbarButton
                      label="Quote"
                      active={editor?.isActive("blockquote")}
                      onClick={() =>
                        editor?.chain().focus().toggleBlockquote().run()
                      }
                    />

                    <ToolbarButton
                      label="Link"
                      active={editor?.isActive("link")}
                      onClick={insertLink}
                    />

                    <ToolbarButton
                      label="Undo"
                      onClick={() =>
                        editor?.chain().focus().undo().run()
                      }
                    />

                    <ToolbarButton
                      label="Redo"
                      onClick={() =>
                        editor?.chain().focus().redo().run()
                      }
                    />
                  </div>

                  <EditorContent editor={editor} />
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
                      â†‘
                    </div>

                    <span className="font-semibold text-[#415943]">
                      Upload featured image
                    </span>

                    <span className="mt-2 text-xs text-[#929b8f]">
                      JPG, PNG or WebP Â· Maximum 5 MB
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
                      className="max-h-[320px] w-full bg-[#f4f5f0] object-cover"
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
                      onChange={(event) =>
                        setSeoTitle(event.target.value)
                      }
                      maxLength={180}
                      placeholder="SEO title for Google..."
                      className={inputClass}
                    />

                    <p className="mt-2 text-right text-xs text-[#9aa398]">
                      {seoTitle.length}/180
                    </p>
                  </div>

                  <div>
                    <FieldLabel>SEO Description</FieldLabel>

                    <textarea
                      value={seoDescription}
                      onChange={(event) =>
                        setSeoDescription(event.target.value)
                      }
                      maxLength={300}
                      rows={3}
                      placeholder="Write a search description..."
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-2 text-right text-xs text-[#9aa398]">
                      {seoDescription.length}/300
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-[#e7ebe2] bg-[#fafbf8] p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#839080]">
                    Search preview
                  </p>

                  <p className="font-medium text-[#52765b]">
                    {seoTitle || title || "Your article title"}
                  </p>

                  <p className="mt-1 text-xs text-[#89948a]">
                    yourdomain.com/blog/{slug || "article-url"}
                  </p>

                  <p className="mt-2 text-sm text-[#788478]">
                    {seoDescription ||
                      excerpt ||
                      "Your article description will appear here."}
                  </p>
                </div>
              </section>
            </div>

            {/* Sidebar */}

            <aside className="space-y-6">

              {/* Publishing */}

              <section className={cardClass}>
                <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                  Publishing
                </h2>

                <div className="mb-5 rounded-xl bg-[#f5f7f1] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#859181]">
                    Current status
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#c69a64]" />
                    <span className="text-sm font-semibold text-[#53634f]">
                      Unsaved Draft
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={saving || imageUploading}
                    onClick={() => void saveArticle("draft")}
                    className="w-full rounded-xl border border-[#dbe4d8] bg-white px-4 py-3 text-sm font-semibold text-[#526b54] transition hover:bg-[#f1f5ee] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save as Draft"}
                  </button>

                  <button
                    type="submit"
                    disabled={saving || imageUploading}
                    className="w-full rounded-xl bg-[#496b50] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#38583f] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Publishing..." : "Publish Article"}
                  </button>
                </div>

                <p className="mt-4 text-center text-xs leading-5 text-[#929b8e]">
                  A featured image is required before saving or publishing.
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
                      {category.name}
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

