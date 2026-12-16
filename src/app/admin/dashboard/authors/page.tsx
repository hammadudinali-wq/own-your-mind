"use client";

import { useEffect, useState, type FormEvent } from "react";

type Author = {
  id: string;
  link?: string | null;
  name: string;
  email: string;
  bio: string;
  image: string;
  slug: string;
};

const emptyForm = { name: "", link: "", email: "", bio: "", image: "" };

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadAuthors() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/authors", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load authors");
      setAuthors(data.authors || []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load authors");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAuthors();
  }, []);

  function change(field: keyof typeof emptyForm, value: string) {
    setForm((old) => ({ ...old, [field]: value }));
  }

  function edit(author: Author) {
    setEditingId(author.id);
    setForm({
      name: author.name || "",
      link: author.link || '',
      email: author.email || "",
      bio: author.bio || "",
      image: author.image || "",
    });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setEditingId("");
    setForm(emptyForm);
  }

  async function uploadPhoto(file?: File) {
    if (!file) return;

    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloud || !preset) {
      setMessage("Cloudinary settings missing.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", preset);
      body.append("folder", "own-your-mind/authors");

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
        { method: "POST", body }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "Upload failed");

      change("image", data.secure_url);
      setMessage("Photo uploaded.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Photo upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/authors", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editingId || undefined }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save author");

      setMessage(editingId ? "Author updated." : "Author added.");
      reset();
      await loadAuthors();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save author");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this author?")) return;

    try {
      const response = await fetch("/api/admin/authors", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Delete failed");

      if (editingId === id) reset();
      setMessage("Author deleted.");
      await loadAuthors();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 p-5 md:p-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6f9a86]">
          Content Management
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#1f3d34]">Authors</h1>
        <p className="mt-2 text-sm text-[#5d6d66]">
          Manage author names, email addresses, photos and biographies.
        </p>
      </header>

      <section className="rounded-2xl border border-[#dfe7e1] bg-white p-5 shadow-sm md:p-7">
        <h2 className="mb-5 text-xl font-semibold text-[#22312c]">
          {editingId ? "Edit Author" : "Add New Author"}
        </h2>

        <form onSubmit={save} className="grid gap-5 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-[#22312c]">
            Author Name *
            <input
              required
              value={form.name}
              onChange={(e) => change("name", e.target.value)}
              placeholder="OWN YOUR MIND Editorial Team"
              className="rounded-xl border border-[#dfe7e1] px-4 py-3"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-[#22312c]">
            Author Link
            <input type="url" value={form.link} onChange={(e) => change("link", e.target.value)} placeholder="https://example.com/author" className="rounded-xl border border-[#dfe7e1] px-4 py-3" />
          </label>

          <label className="grid gap-2 text-sm font-medium text-[#22312c]">
            Author Email *
            <input
              required={!form.link.trim()}
              type="email"
              value={form.email}
              onChange={(e) => change("email", e.target.value)}
              placeholder="author@example.com"
              className="rounded-xl border border-[#dfe7e1] px-4 py-3"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-[#22312c] md:col-span-2">
            Author Bio *
            <textarea
              required={!form.link.trim()}
              rows={5}
              value={form.bio}
              onChange={(e) => change("bio", e.target.value)}
              placeholder="Write author biography..."
              className="rounded-xl border border-[#dfe7e1] px-4 py-3"
            />
          </label>

          <div className="grid gap-3 md:col-span-2">
            <label className="text-sm font-medium text-[#22312c]">Author Photo</label>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => void uploadPhoto(e.target.files?.[0])}
            />
            {uploading && <p className="text-sm text-[#6f9a86]">Uploading...</p>}
            {form.image && (
              <div className="flex items-center gap-4">
                <img src={form.image} alt="Author preview" className="h-20 w-20 rounded-full object-cover" />
                <button type="button" onClick={() => change("image", "")} className="text-sm text-red-600">
                  Remove photo
                </button>
              </div>
            )}
          </div>

          {message && <p className="text-sm text-[#3f6b5a] md:col-span-2">{message}</p>}

          <div className="flex gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-xl bg-[#1f3d34] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Author"}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="rounded-xl border px-6 py-3 text-sm">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#1f3d34]">All Authors ({authors.length})</h2>

        {loading ? (
          <p className="text-sm text-[#5d6d66]">Loading authors...</p>
        ) : authors.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#dfe7e1] p-8 text-center text-sm text-[#5d6d66]">
            No authors added yet.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {authors.map((author) => (
              <article key={author.id} className="flex gap-4 rounded-2xl border border-[#dfe7e1] bg-white p-5">
                {author.image ? (
                  <img src={author.image} alt={author.name} className="h-16 w-16 rounded-full object-cover" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1f3d34] font-semibold text-[#F4B183]">OY</div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#22312c]">{author.name}</h3>
                  <p className="mt-1 break-all text-sm text-[#6f9a86]">{author.email}</p>
                  <p className="mt-2 line-clamp-3 text-sm text-[#5d6d66]">{author.bio}</p>
                  <div className="mt-4 flex flex-wrap gap-4">
                    <button type="button" onClick={() => edit(author)} className="text-sm font-semibold text-[#3f6b5a]">Edit</button>
                    <button type="button" onClick={() => void remove(author.id)} className="text-sm font-semibold text-red-600">Delete</button>
                    <a href={`/authors/${author.slug}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[#3f6b5a]">View Profile</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
