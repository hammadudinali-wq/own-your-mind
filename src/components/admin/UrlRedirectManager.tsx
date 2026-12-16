"use client";

import { useCallback, useEffect, useState } from "react";

type RedirectItem = {
  id: string;
  oldPath: string;
  newPath: string;
  statusCode: 301 | 302;
  active: boolean;
};

const inputClass =
  "w-full rounded-xl border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#22312c] outline-none focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/15";

export default function UrlRedirectManager() {
  const [items, setItems] = useState<RedirectItem[]>([]);
  const [oldPath, setOldPath] = useState("");
  const [newPath, setNewPath] = useState("");
  const [statusCode, setStatusCode] = useState<301 | 302>(301);
  const [active, setActive] = useState(true);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRedirects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/url-redirects", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load redirects.");
      }

      setItems(Array.isArray(data) ? data : Array.isArray(data.redirects) ? data.redirects : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load redirects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadRedirects();
  }, [loadRedirects]);

  function resetForm() {
    setOldPath("");
    setNewPath("");
    setStatusCode(301);
    setActive(true);
    setEditingId("");
  }

  async function saveRedirect() {
    setError("");
    setNotice("");

    if (!oldPath.trim() || !newPath.trim()) {
      setError("Please enter both the old URL and the new URL.");
      return;
    }

    setSaving(true);

    try {
      const editing = Boolean(editingId);
      const response = await fetch("/api/admin/url-redirects", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editingId } : {}),
          oldPath: oldPath.trim(),
          newPath: newPath.trim(),
          statusCode,
          active,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save redirect.");
      }

      resetForm();
      setNotice(editing ? "Redirect updated successfully." : "Redirect created successfully.");
      await loadRedirects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save redirect.");
    } finally {
      setSaving(false);
    }
  }

  function editRedirect(item: RedirectItem) {
    setEditingId(item.id);
    setOldPath(item.oldPath);
    setNewPath(item.newPath);
    setStatusCode(item.statusCode === 302 ? 302 : 301);
    setActive(item.active);
    setError("");
    setNotice("");
    document.getElementById("redirect-editor")?.scrollIntoView({ behavior: "smooth" });
  }

  async function deleteRedirect(id: string) {
    if (!window.confirm("Are you sure you want to delete this redirect?")) return;

    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/url-redirects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete redirect.");
      }

      if (editingId === id) resetForm();
      setNotice("Redirect deleted successfully.");
      await loadRedirects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete redirect.");
    }
  }

  return (
    <div className="space-y-6">
      <div id="redirect-editor" className="rounded-2xl border border-[#e5eae3] bg-[#fbfcfa] p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="font-serif text-xl font-bold text-[#1f3d34]">
            {editingId ? "Edit Redirect" : "Create URL Redirect"}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[#718078]">
            Send visitors from an old URL to its correct destination.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[#40584c]">Old URL</span>
            <input
              value={oldPath}
              onChange={(event) => setOldPath(event.target.value)}
              placeholder="/old-article-url"
              className={inputClass}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[#40584c]">New URL</span>
            <input
              value={newPath}
              onChange={(event) => setNewPath(event.target.value)}
              placeholder="/new-article-url"
              className={inputClass}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[#40584c]">Redirect type</span>
            <select
              value={statusCode}
              onChange={(event) => setStatusCode(Number(event.target.value) as 301 | 302)}
              className={inputClass}
            >
              <option value={301}>301 - Permanent Redirect</option>
              <option value={302}>302 - Temporary Redirect</option>
            </select>
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-[#e5eae3] bg-white px-4 py-3">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              className="h-4 w-4 accent-[#3f6b5a]"
            />
            <span className="text-sm font-semibold text-[#40584c]">Redirect is active</span>
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#a14a3b]">
            {error}
          </p>
        )}

        {notice && (
          <p role="status" className="mt-4 rounded-xl bg-[#eaf2ec] px-4 py-3 text-sm text-[#315b47]">
            {notice}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={saveRedirect}
            disabled={saving}
            className="rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-7 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            {saving ? "Saving..." : editingId ? "Update Redirect" : "Add Redirect"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#dce5dc] px-6 py-3 text-sm font-semibold text-[#52745e] hover:bg-[#f0f5ef]"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1f3d34]">Saved Redirects</h3>
            <p className="mt-1 text-sm text-[#718078]">Manage your website URL redirect rules.</p>
          </div>
          <span className="rounded-full bg-[#eaf2ec] px-4 py-2 text-xs font-bold text-[#3f6b5a]">
            {items.length} Total
          </span>
        </div>

        {loading ? (
          <p className="rounded-2xl border border-[#e5eae3] bg-white p-6 text-sm text-[#718078]">
            Loading redirects...
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd9ce] bg-[#fbfcfa] p-8 text-center">
            <p className="font-semibold text-[#40584c]">No redirects added yet</p>
            <p className="mt-1 text-sm text-[#89968d]">Your saved URL redirects will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#e5eae3] bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <p className="break-all text-sm font-semibold text-[#40584c]">{item.oldPath}</p>
                    <p className="text-xs text-[#9aa69e]">↓ redirects to</p>
                    <p className="break-all text-sm font-semibold text-[#1f3d34]">{item.newPath}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="rounded-full bg-[#f3eee7] px-3 py-1 text-xs font-bold text-[#936b49]">
                        {item.statusCode} {item.statusCode === 301 ? "Permanent" : "Temporary"}
                      </span>
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.active
                          ? "bg-[#eaf2ec] text-[#3f6b5a]"
                          : "bg-[#f1f1ef] text-[#858b86]"
                      }`}>
                        {item.active ? "Active" : "Disabled"}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => editRedirect(item)}
                      className="rounded-full border border-[#dce5dc] px-4 py-2 text-xs font-bold text-[#3f6b5a] hover:bg-[#eaf2ec]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteRedirect(item.id)}
                      className="rounded-full border border-[#eedbd6] px-4 py-2 text-xs font-bold text-[#a14a3b] hover:bg-[#fff0ed]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
