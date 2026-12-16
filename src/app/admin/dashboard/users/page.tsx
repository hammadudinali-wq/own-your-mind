"use client";

import { useCallback, useEffect, useState } from "react";

type Role = "administrator" | "editor" | "author";

type UserRecord = {
  uid: string;
  email: string | null;
  displayName: string | null;
  disabled: boolean;
  role: Role | null;
  createdAt: string;
  lastSignInAt: string | null;
  isCurrentUser: boolean;
};

const roleLabels: Record<Role, string> = {
  administrator: "Administrator",
  editor: "Editor",
  author: "Author",
};

export default function UsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("author");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/users", {
        credentials: "include",
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load users.");
      }

      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadUsers();
  }, [loadUsers]);

  async function updateRole(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setInviteLink("");
    setCopied(false);

    if (!email.trim()) {
      setError("Enter the user's email address.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update user role.");
      }

      setSuccess(data.message || "User access updated.");
      setInviteLink(data.passwordSetupLink || "");
      setEmail("");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update user role.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteUser(user: UserRecord) {
    if (user.isCurrentUser) {
      setError("You cannot delete your own account.");
      return;
    }

    const identity = user.email || user.uid;

    const confirmed = window.confirm(
      `Permanently delete ${identity}? Their account and website access will be removed. This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingUid(user.uid);

    try {
      const response = await fetch("/api/admin/users", {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: user.uid }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete user.");
      }

      setSuccess(data.message || "User deleted successfully.");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete user.");
    } finally {
      setDeletingUid(null);
    }
  }
  async function copyInviteLink() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
    } catch {
      setError("Could not copy automatically. Select and copy the link manually.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f7f2] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#81917e]">
            Dashboard / Administration
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#2d4534] sm:text-4xl">
            Users Management
          </h1>
          <p className="mt-2 text-sm text-[#849084]">
            Create accounts and manage website access using the available roles.
          </p>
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

        <section className="mb-7 rounded-2xl border border-[#e1e7dc] bg-white p-5 shadow-sm sm:p-7">
          <h2 className="font-serif text-xl font-bold text-[#354b39]">
            Create Account or Update a Role
          </h2>
          <p className="mt-2 text-sm text-[#849084]">
            Enter an email address. New users will receive a password setup link that you can share with them.
          </p>

          <form onSubmit={updateRole} className="mt-5 grid gap-4 sm:grid-cols-[1fr_220px_auto] sm:items-end">
            <div>
              <label htmlFor="user-email" className="mb-2 block text-sm font-semibold text-[#526552]">
                User Email
              </label>
              <input
                id="user-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="user@example.com"
                className="w-full rounded-xl border border-[#dfe5da] bg-[#fcfdfb] px-4 py-3 text-sm text-[#354b39] outline-none focus:border-[#78947b]"
              />
            </div>

            <div>
              <label htmlFor="user-role" className="mb-2 block text-sm font-semibold text-[#526552]">
                Assign Role
              </label>
              <select
                id="user-role"
                value={role}
                onChange={(event) => setRole(event.target.value as Role)}
                className="w-full rounded-xl border border-[#dfe5da] bg-[#fcfdfb] px-4 py-3 text-sm text-[#354b39] outline-none focus:border-[#78947b]"
              >
                <option value="administrator">Administrator</option>
                <option value="editor">Editor</option>
                <option value="author">Author</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#496b50] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#38583f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Create / Save Role"}
            </button>
          </form>

          {inviteLink && (
            <div className="mt-6 rounded-xl border border-[#dfe7dc] bg-[#f7faf5] p-4">
              <h3 className="text-sm font-bold text-[#354b39]">
                Password Setup Link
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#68776a]">
                Share this private link with the new user so they can set their password. Do not post it publicly.
              </p>
              <input
                type="text"
                readOnly
                value={inviteLink}
                className="mt-3 w-full rounded-lg border border-[#dfe5da] bg-white px-3 py-3 text-xs text-[#354b39]"
              />
              <button
                type="button"
                onClick={() => void copyInviteLink()}
                className="mt-3 rounded-lg bg-[#496b50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#38583f]"
              >
                {copied ? "Copied" : "Copy Setup Link"}
              </button>
            </div>
          )}

          <p className="mt-4 text-xs leading-5 text-[#929b8e]">
            Existing users keep their account. Role changes revoke existing sessions, requiring the user to sign in again.
          </p>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#e1e7dc] bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0e9] px-5 py-5 sm:px-7">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#354b39]">Registered Users</h2>
              <p className="mt-1 text-xs text-[#929b8e]">
                {users.length} account{users.length === 1 ? "" : "s"} found
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadUsers()}
              disabled={loading}
              className="rounded-lg border border-[#dfe5da] px-4 py-2 text-sm font-semibold text-[#526552] hover:bg-[#f5f7f2] disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-[#849084]">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#849084]">No registered users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#f8faf6] text-xs uppercase tracking-wide text-[#81917e]">
                  <tr>
                    <th className="px-6 py-4 font-semibold">User</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Account</th>
                    <th className="px-6 py-4 font-semibold">Last Sign In</th>
                    <th className="px-6 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.uid} className="border-t border-[#edf0e9]">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#354b39]">
                          {user.displayName || "Unnamed user"}
                        </p>
                        <p className="mt-1 text-xs text-[#929b8e]">
                          {user.email || "No email"}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {user.role ? (
                          <span className="rounded-full bg-[#edf2eb] px-3 py-1.5 text-xs font-semibold text-[#526b53]">
                            {roleLabels[user.role]}
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#f2f2ee] px-3 py-1.5 text-xs font-semibold text-[#777d70]">
                            No role assigned
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-[#68776a]">
                        {user.disabled ? "Disabled" : "Active"}
                      </td>
                      <td className="px-6 py-4 text-xs text-[#849084]">
                        {user.lastSignInAt || "Never"}
                      </td>
                      <td className="px-6 py-4">
                        {user.isCurrentUser ? (
                          <span className="text-xs font-medium text-[#849084]">
                            Current account
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void deleteUser(user)}
                            disabled={deletingUid !== null}
                            className="rounded-lg border border-[#e7caca] px-3 py-2 text-xs font-semibold text-[#a33d3d] transition hover:bg-[#fff1f1] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingUid === user.uid ? "Deleting..." : "Delete"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}