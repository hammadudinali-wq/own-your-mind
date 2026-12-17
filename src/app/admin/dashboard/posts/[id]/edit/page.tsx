"use client";
import RegionsSelector from "@/components/admin/RegionsSelector";
import AuthorSelector from "@/components/blog/AuthorSelector";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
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
};

type FeaturedImage = {
  url: string;
  altText: string;
  caption: string;
};

type Post = {
  author?: { name?: string; bio?: string; image?: string } | null;
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  customCss?: string;
  content: JSONContent;
  categoryId: string;
  category: string;
  categorySlug: string;
  featuredImage: FeaturedImage | null;
  tags: string[];
  regions?: string[];
  seoTitle: string;
  metaDescription?: string;
  seoDescription?: string;
  status: "draft" | "pending" | "published" | "scheduled";
  scheduledAt?: string | null;
};

const inputClass =
  "w-full min-w-0 max-w-full rounded-xl border border-[#e4e8df] bg-white px-4 py-3 text-sm text-[#35483b] outline-none transition placeholder:text-[#a2aaa0] focus:border-[#78927a] focus:ring-2 focus:ring-[#78927a]/10";

const cardClass =
  "min-w-0 rounded-2xl border border-[#e8e9e1] bg-white p-5 shadow-[0_3px_15px_rgba(42,62,45,0.035)] sm:p-6";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-sm font-semibold text-[#35483b]">
      {children}
    </label>
  );
}

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const postId = params.id;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [selectedAuthorId, setSelectedAuthorId] = useState("");
  const [selectedAuthorEmail, setSelectedAuthorEmail] = useState("");
  const [selectedAuthorSlug, setSelectedAuthorSlug] = useState("");
  const [authorBio, setAuthorBio] = useState("");
  const [authorImage, setAuthorImage] = useState("");
  const [authorImageUploading, setAuthorImageUploading] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredImage, setFeaturedImage] = useState<FeaturedImage>({
    url: "",
    altText: "",
    caption: "",
  });
  const [tags, setTags] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [status, setStatus] = useState<"draft" | "pending" | "published" | "scheduled">("draft");
  const [scheduledAt, setScheduledAt] = useState("");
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [htmlMode, setHtmlMode] = useState(false);
  const [htmlSource, setHtmlSource] = useState("");
  const [cssMode, setCssMode] = useState(false);
  const [cssSource, setCssSource] = useState("");
  const [customCss, setCustomCss] = useState("");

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
    content: { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: {
      attributes: {
        class:
          "min-h-[380px] px-5 py-5 text-[15px] leading-8 text-[#48584b] outline-none",
      },
      handlePaste: handleTablePaste,
    },
  });

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/posts?id=${encodeURIComponent(postId)}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.post) {
        throw new Error(data.error || "Could not load this article.");
      }

      const post: Post = data.post;

      setTitle(post.title || "");
      setSlug(post.slug || "");
      setExcerpt(post.excerpt || "");
      setCustomCss(post.customCss || "");
      setCssSource(post.customCss || "");
      setAuthorName(post.author?.name ?? "");
      setAuthorBio(post.author?.bio ?? "");
      setAuthorImage(post.author?.image ?? "");
      setCategoryId(post.categoryId || "");
      setFeaturedImage({
        url: post.featuredImage?.url || "",
        altText: post.featuredImage?.altText || "",
        caption: post.featuredImage?.caption || "",
      });
      setTags(Array.isArray(post.tags) ? post.tags : []);
      setRegions(Array.isArray(post.regions) ? post.regions : []);
      setSeoTitle(post.seoTitle || "");
      setMetaDescription(post.metaDescription || post.seoDescription || "");
      setStatus(post.status === "published" ? "published" : post.status === "pending" ? "pending" : post.status === "scheduled" ? "scheduled" : "draft");
      setScheduledAt(post.scheduledAt ? new Date(post.scheduledAt).toISOString().slice(0, 16) : "");

      if (editor) {
        editor.commands.setContent(
          post.content && Object.keys(post.content).length
            ? post.content
            : { type: "doc", content: [{ type: "paragraph" }] }
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load article."
      );
    } finally {
      setLoading(false);
    }
  }, [postId, editor]);

  const loadCategories = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/categories", {
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load categories.");
      }

      const list = Array.isArray(data.categories) ? data.categories : [];

      setCategories(
        list
          .filter(
            (item: Record<string, unknown>) =>
              item.status !== "hidden" && item.isActive !== false
          )
          .map((item: Record<string, unknown>) => ({
            id: String(item.id ?? ""),
            name: String(item.name ?? item.title ?? ""),
            slug: String(item.slug ?? ""),
          }))
          .filter((item: Category) => item.id && item.name)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load categories."
      );
    }
  }, []);

  useEffect(() => {
    if (!editor || !postId) return;
    void Promise.resolve().then(() => loadPost());
  }, [editor, postId, loadPost]);

  useEffect(() => {
    void Promise.resolve().then(() => loadCategories());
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

    if (!tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) {
      setTags((previous) => [...previous, value]);
    }

    setTagInput("");
    setError("");
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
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

    setImageUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );

      const data = await response.json();

      if (!response.ok || !data.secure_url) {
        throw new Error(data.error?.message || "Image upload failed.");
      }

      setFeaturedImage((previous) => ({
        ...previous,
        url: data.secure_url,
      }));

      setSuccess("Featured image uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setImageUploading(false);
      event.target.value = "";
    }
  }

  async function handleAuthorImageUpload(event: ChangeEvent<HTMLInputElement>) {

    const file = event.target.files?.[0];

    if (!file) return;


    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {

      setError("Choose a JPG, PNG or WebP photo up to 5 MB.");

      event.target.value = "";

      return;

    }


    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;


    if (!cloudName || !uploadPreset) {

      setError("Cloudinary upload is not configured.");

      return;

    }


    setAuthorImageUploading(true);

    setError("");


    try {

      const formData = new FormData();

      formData.append("file", file);

      formData.append("upload_preset", uploadPreset);

      formData.append("folder", "own-your-mind/authors");


      const response = await fetch(

        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,

        { method: "POST", body: formData }

      );


      const result = await response.json();


      if (!response.ok || typeof result.secure_url !== "string") {

        throw new Error(result.error?.message || "Author photo upload failed.");

      }


      setAuthorImage(result.secure_url);

      setSuccess("Author photo uploaded.");

    } catch (error) {

      setError(error instanceof Error ? error.message : "Author photo upload failed.");

    } finally {

      setAuthorImageUploading(false);

      event.target.value = "";

    }

  }


  async function saveArticle() {
    setError("");
    if (role !== "author" && status === "scheduled" && (!scheduledAt || new Date(scheduledAt).getTime() <= Date.now())) {
      setError("Please select a future date and time for scheduling.");
      return;
    }
    setSuccess("");

    if (title.trim().length < 3) {
      setError("Article title must be at least 3 characters.");
      return;
    }

    if (!slugify(slug)) {
      setError("Please enter a valid article slug.");
      return;
    }

    if (!editor || editor.isEmpty) {
      setError("Please write some article content.");
      return;
    }

    if (imageUploading) {
      setError("Please wait until the image upload finishes.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/posts", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: postId,
          title: title.trim(),
          slug: slugify(slug),
          excerpt: excerpt.trim(),
          content: editor.getJSON(), customCss,
          categoryId,
          category: selectedCategory?.name || "",
          categorySlug: selectedCategory?.slug || "",
          featuredImage: featuredImage.url ? featuredImage : null,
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
        throw new Error(data.error || "Could not update the article.");
      }

      setSuccess(role === "author" ? "Changes submitted for review successfully." : "Article updated successfully.");

      router.push("/admin/dashboard/posts");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7f2]">
        <p className="text-sm font-medium text-[#718076]">
          Loading article...
        </p>
      </main>
    );
  }

  if (error && !title) {
    return (
      <main className="min-h-screen bg-[#f6f7f2] p-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-100 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-[#263d32]">
            Unable to open article
          </h1>
          <p className="mt-3 text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => router.push("/admin/dashboard/posts")}
            className="mt-6 rounded-xl bg-[#263d32] px-5 py-3 text-sm font-semibold text-white"
          >
            Back to All Posts
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full min-w-0 max-w-full overflow-x-clip bg-[#f6f7f2] px-4 py-6 sm:px-7 lg:px-9">
      <div className="mx-auto w-full min-w-0 max-w-[1180px]">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#81917e]">
              Blog Management / Articles
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#2d4534] sm:text-4xl">
              Edit Article
            </h1>
            <p className="mt-2 text-sm text-[#849084]">
              Update your article and save your changes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/admin/dashboard/posts")}
            className="w-fit rounded-xl border border-[#dfe5da] bg-white px-5 py-3 text-sm font-semibold text-[#526552] transition hover:bg-[#eff2eb]"
          >
            Back to All Posts
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {success}
          </div>
        )}

        <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
          <div className="min-w-0 w-full space-y-6">
            <section className={cardClass}>
              <h2 className="mb-5 font-serif text-xl font-bold text-[#354b39]">
                Article Details
              </h2>

              <div className="space-y-5">
                <div>
                  <FieldLabel>Article Title *</FieldLabel>
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className={inputClass}
                    maxLength={180}
                    placeholder="Enter article title"
                  />
                </div>

                <div>
                  <FieldLabel>URL Slug *</FieldLabel>
                  <input
                    value={slug}
                    onChange={(event) => setSlug(event.target.value)}
                    className={inputClass}
                    maxLength={180}
                    placeholder="article-url"
                  />
                  <p className="mt-2 text-xs text-[#929b8e]">
                    Website URL: /blogs/{slugify(slug)}
                  </p>
                </div>

                <div>
                  <FieldLabel>Excerpt</FieldLabel>
                  <textarea
                    value={excerpt}
                    onChange={(event) => setExcerpt(event.target.value)}
                    className={`${inputClass} min-h-24 resize-y`}
                    maxLength={500}
                    placeholder="Short article description..."
                  />
                  <p className="mt-1 text-right text-xs text-[#929b8e]">
                    {excerpt.length}/500
                  </p>
                </div>
              </div>
            </section>

            <section className={cardClass}>
              <h2 className="mb-5 font-serif text-xl font-bold text-[#354b39]">
                Article Content
              </h2>

              {editor && (
                <div className="article-editor overflow-hidden rounded-xl border border-[#e4e8df]">
                  <div className="flex flex-wrap gap-2 border-b border-[#e8e9e1] bg-[#fafbf8] p-3">
                    <button type="button" title="Paragraph" onClick={() => editor.chain().focus().setParagraph().run()} className="rounded-lg border px-3 py-2 text-xs font-semibold text-[#526555]">Paragraph</button>
                    <button type="button" title="Heading 1" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${editor.isActive("heading", { level: 1 }) ? "border-[#174D42] bg-[#174D42] text-white" : "text-[#526555]"}`}>H1</button>
                    <button type="button" title="Heading 2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${editor.isActive("heading", { level: 2 }) ? "border-[#174D42] bg-[#174D42] text-white" : "text-[#526555]"}`}>H2</button>
                    <button type="button" title="Heading 3" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${editor.isActive("heading", { level: 3 }) ? "border-[#174D42] bg-[#174D42] text-white" : "text-[#526555]"}`}>H3</button>
                    <button type="button" title="Bold" onClick={() => editor.chain().focus().toggleBold().run()} className="rounded-lg border px-3 py-2 text-sm font-bold text-[#526555]">B</button>
                    <button type="button" title="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} className="rounded-lg border px-3 py-2 text-sm italic text-[#526555]">I</button>
                    <button type="button" title="Underline" onClick={() => editor.chain().focus().toggleUnderline().run()} className="rounded-lg border px-3 py-2 text-sm underline text-[#526555]">U</button>
                    <button type="button" title="Strike" onClick={() => editor.chain().focus().toggleStrike().run()} className="rounded-lg border px-3 py-2 text-sm line-through text-[#526555]">S</button>
                    <button type="button" title="Bullet list" onClick={() => editor.chain().focus().toggleBulletList().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">• List</button>
                    <button type="button" title="Numbered list" onClick={() => editor.chain().focus().toggleOrderedList().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">1. List</button>
                    <button type="button" title="Blockquote" onClick={() => editor.chain().focus().toggleBlockquote().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Quote</button>
                    <button type="button" title="Inline code" onClick={() => editor.chain().focus().toggleCode().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Code</button>
                    <button type="button" title="Code block" onClick={() => editor.chain().focus().toggleCodeBlock().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Code Block</button>
                    <button type="button" title="Horizontal divider" onClick={() => editor.chain().focus().setHorizontalRule().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Divider</button>
                    <button type="button" title="Add link" onClick={() => {
                      const selection = editor.state.selection;
                      if (selection.empty) {
                        setError("Please select the word or sentence you want to link.");
                        return;
                      }
                      const url = window.prompt("Enter link URL:", editor.getAttributes("link").href || "https://");
                      if (url === null) return;
                      try {
                        const parsed = new URL(url);
                        if (["http:", "https:", "mailto:"].includes(parsed.protocol)) {
                          editor.chain().focus().setLink({ href: url.trim() }).run();
                          setError("");
                        } else {
                          setError("Please enter a valid HTTP, HTTPS or email link.");
                        }
                      } catch {
                        setError("Please enter a valid link URL.");
                      }
                    }} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Link</button>
                    <button type="button" title="Remove link" onClick={() => editor.chain().focus().unsetLink().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Remove Link</button>
                    <button type="button" title="Clear formatting" onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Clear Format</button>
                    <button type="button" title="Undo" onClick={() => editor.chain().focus().undo().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Undo</button>
                    <button type="button" title="Redo" onClick={() => editor.chain().focus().redo().run()} className="rounded-lg border px-3 py-2 text-xs text-[#526555]">Redo</button>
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
          setHtmlSource(editor.getHTML());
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
                          <p className="text-sm font-semibold text-[#354b39]">HTML Source Editor</p>
                          <p className="mt-1 text-xs text-[#899487]">Edit your article HTML. Apply changes to update the visual editor.</p>
                        </div>
                        <span className="rounded-full bg-[#eaf2ec] px-3 py-1 text-xs font-medium text-[#174D42]">HTML Mode</span>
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
                              editor.commands.setContent(htmlSource, { emitUpdate: true });
                              setHtmlMode(false);
                              setSuccess("HTML changes applied to the visual editor.");
                              setError("");
                            } catch {
                              setError("Could not apply this HTML. Please check the markup.");
                            }
                          }}
                          className="rounded-lg bg-[#174D42] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123b33]"
                        >
                          Apply Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setHtmlSource(editor.getHTML());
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
              )}
            </section>

            <section className={cardClass}>
              <h2 className="mb-5 font-serif text-xl font-bold text-[#354b39]">
                Featured Image
              </h2>

              {featuredImage.url && (
                <div className="mb-4 overflow-hidden rounded-xl border border-[#e5e9e1]">
                  <img
                    src={featuredImage.url}
                    alt={featuredImage.altText || "Featured image"}
                    className="max-h-[320px] w-full bg-[#f4f5f0] object-cover"
                  />
                </div>
              )}

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d9e2d5] bg-[#fafbf8] px-5 py-8 text-center transition hover:border-[#8ca58b] hover:bg-[#f3f6ef]">
                <span className="font-semibold text-[#415943]">
                  {featuredImage.url ? "Replace featured image" : "Upload featured image"}
                </span>
                <span className="mt-2 text-xs text-[#929b8f]">
                  JPG, PNG or WebP · Maximum 5 MB
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={imageUploading}
                  className="hidden"
                />
              </label>

              {imageUploading && (
                <p className="mt-3 text-sm text-[#718076]">Uploading image...</p>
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
                    className={inputClass}
                    maxLength={300}
                    placeholder="Describe the image"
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
                    className={inputClass}
                    maxLength={500}
                    placeholder="Optional image caption"
                  />
                </div>
              </div>
            </section>
          </div>

          <aside className="min-w-0 w-full space-y-6">

            <section className={cardClass}>

              <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">Author Profile</h2>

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

                  <FieldLabel>Author Bio</FieldLabel>

                  <textarea value={authorBio} onChange={(event) => setAuthorBio(event.target.value)} maxLength={500} rows={4} placeholder="Write a short author biography" className={inputClass} />

                  <p className="mt-1 text-right text-xs text-[#859181]">{authorBio.length}/500</p>

                </div>

                <div>

                  <FieldLabel>Author Photo</FieldLabel>

                  {authorImage ? (

                    <div className="mb-3 flex min-w-0 flex-wrap items-center gap-3">

                      <img src={authorImage} alt="Author preview" className="h-16 w-16 rounded-full object-cover" />

                      <button type="button" onClick={() => setAuthorImage("")} className="text-sm font-medium text-red-600">Remove photo</button>

                    </div>

                  ) : null}

                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAuthorImageUpload} disabled={authorImageUploading} className="block w-full min-w-0 max-w-full text-sm" />

                  <p className="mt-2 text-xs text-[#859181]">JPG, PNG or WebP. Maximum 5 MB.</p>

                  {authorImageUploading ? <p className="mt-2 text-xs text-[#3f6b5a]">Uploading author photo...</p> : null}

                </div>

              </div>

            </section>
            <section className={cardClass}>
              <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                Publish Settings
              </h2>

              {role !== "author" ? (
  <>
    <FieldLabel>Article Status</FieldLabel>
    <select
      value={status}
      onChange={(event) =>
        setStatus(event.target.value as "draft" | "pending" | "published" | "scheduled")
      }
      className={inputClass}
    >
      <option value="draft">Draft</option>
      <option value="pending">Pending Review</option>
      <option value="published">Published</option>
      <option value="scheduled">Scheduled</option>
    </select>
    {status === "scheduled" && (
      <div className="mt-4">
        <FieldLabel>Schedule Date &amp; Time</FieldLabel>
        <input
          type="datetime-local"
          value={scheduledAt}
          onChange={(event) => setScheduledAt(event.target.value)}
          className={inputClass}
        />
      </div>
    )}
  </>
) : (
  <p className="rounded-xl bg-[#f1f5ee] p-3 text-sm text-[#526b54]">
    Your changes will be submitted for review.
  </p>
)}

              <button
                type="button"
                onClick={() => void saveArticle()}
                disabled={saving || imageUploading}
                className="mt-5 w-full rounded-xl bg-[#496b50] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#38583f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (role === "author" ? "Submitting..." : "Saving Changes...") : (role === "author" ? "Submit for Review" : "Save Changes")}
              </button>

              <p className="mt-3 text-center text-xs text-[#929b8e]">
                Your article will be saved with the selected status.
              </p>
            </section>

            <section className={cardClass}>
              <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                Category
              </h2>

              <FieldLabel>Select Category</FieldLabel>
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className={inputClass}
              >
                <option value="">No category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </section>

            <RegionsSelector regions={regions} setRegions={setRegions} />

            <section className={cardClass}>
              <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                Tags
              </h2>

              <div className="flex gap-2">
                <input
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTag();
                    }
                  }}
                  className={inputClass}
                  placeholder="Add a tag"
                  maxLength={40}
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="rounded-xl bg-[#496b50] px-4 text-sm font-semibold text-white"
                >
                  Add
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-2 rounded-full bg-[#edf2eb] px-3 py-2 text-xs font-semibold text-[#526555]"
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
                      className="text-[#9b6655]"
                    >
                    ×
                    </button>
                  </span>
                ))}
              </div>
            </section>

            <section className={cardClass}>
              <h2 className="mb-4 font-serif text-xl font-bold text-[#354b39]">
                SEO Settings
              </h2>

              <div className="space-y-4">
                <div>
                  <FieldLabel>SEO Title</FieldLabel>
                  <input
                    value={seoTitle}
                    onChange={(event) => setSeoTitle(event.target.value)}
                    className={inputClass}
                    maxLength={180}
                    placeholder="SEO title"
                  />
                  <p className="mt-2 text-right text-xs text-[#929b8e]">
                    {seoTitle.length} characters · Recommended: 50–60
                  </p>
                </div>
                <div>
                  <FieldLabel>Meta Description</FieldLabel>
                  <textarea
                    value={metaDescription}
                    onChange={(event) => setMetaDescription(event.target.value)}
                    className={`${inputClass} min-h-28 resize-y`}
                    maxLength={300}
                    rows={3}
                    placeholder="Meta description"
                  />
                  <p className="mt-2 text-right text-xs text-[#929b8e]">
                    {metaDescription.length} characters · Recommended: 150–160
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}









