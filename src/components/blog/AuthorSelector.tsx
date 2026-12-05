"use client";

import { useEffect, useState } from "react";

type Author = {
  id: string;
  name: string;
  slug?: string;
  email?: string;
  bio?: string;
  image?: string;
  photo?: string;
};

export default function AuthorSelector({
  value,
  onSelect,
}: {
  value: string;
  onSelect: (author: Author | null) => void;
}) {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/admin/authors", { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load authors.");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data.authors || [];
        setAuthors(list);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load authors.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#22312c]">
        Article Author
      </label>
      <select
        value={value}
        disabled={loading}
        onChange={(event) => {
          const selected = authors.find((author) => author.id === event.target.value);
          onSelect(selected || null);
        }}
        className="w-full rounded-xl border border-[#dfe7e1] bg-white px-4 py-3 text-sm text-[#22312c] outline-none focus:border-[#6f9a86]"
      >
        <option value="">
          {loading ? "Loading authors..." : "Select an author"}
        </option>
        {authors.map((author) => (
          <option key={author.id} value={author.id}>
            {author.name}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

