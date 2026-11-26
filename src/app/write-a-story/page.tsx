"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

export default function WriteStoryPage() {
  const [form, setForm] = useState({
    authorName: "",
    email: "",
    title: "",
    content: "",
    isAnonymous: false,
    consentToPublish: false,
    website: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function updateField(
    field: keyof typeof form,
    value: string | boolean
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.consentToPublish) {
      setError("Please confirm the publication consent before submitting.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/public/personal-stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit your story.");
      }

      setMessage(
        "Your story has been submitted successfully! Our team will review it before publication."
      );

      setForm({
        authorName: "",
        email: "",
        title: "",
        content: "",
        isAnonymous: false,
        consentToPublish: false,
        website: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#22312c]">
      <SiteHeader />

      <section className="relative overflow-hidden border-b border-[#dfe7e1] bg-[#eaf2ec] px-5 py-16 sm:py-24">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#b9d7c2]/40 blur-3xl" />

        <div className="relative mx-auto max-w-3xl text-center">
          <Link
            href="/personal-stories"
            className="text-sm font-semibold text-[#527461] hover:text-[#1f3d34]"
          >
            ← Back to Personal Stories
          </Link>

          <p className="mt-10 text-xs font-bold uppercase tracking-[0.25em] text-[#6f9a86]">
            Your voice matters
          </p>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">
            Share your <span className="font-serif italic text-[#6f9a86]">story.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-[#64756c] sm:text-base">
            Every experience is different. Share a lesson, a meaningful
            moment, or something you have learned along the way.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <div className="rounded-3xl border border-[#e0e7df] bg-white p-6 shadow-[0_15px_50px_rgba(31,61,52,0.05)] sm:p-10">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6f9a86]">
              Community submission
            </p>
            <h2 className="mt-3 text-2xl font-semibold">
              Tell us your story
            </h2>
            <p className="mt-2 text-sm leading-7 text-[#87948c]">
              Fields marked with * are required.
            </p>
          </div>

          {message && (
            <div className="mb-6 rounded-2xl border border-[#b9d7c2] bg-[#eaf6ed] p-5 text-sm leading-7 text-[#285c3b]">
              <strong className="block text-base">Submission received!</strong>
              {message}
              <Link
                href="/personal-stories"
                className="mt-3 inline-block font-bold underline"
              >
                Explore Personal Stories
              </Link>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Your name *
              </label>
              <input
                required
                minLength={2}
                maxLength={80}
                value={form.authorName}
                onChange={(event) =>
                  updateField("authorName", event.target.value)
                }
                placeholder="Enter your name"
                className="w-full rounded-xl border border-[#dfe7e1] bg-[#fffefa] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#aab4ac] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Email address *
              </label>
              <input
                required
                type="email"
                maxLength={254}
                value={form.email}
                onChange={(event) =>
                  updateField("email", event.target.value)
                }
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#dfe7e1] bg-[#fffefa] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#aab4ac] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/10"
              />
              <p className="mt-2 text-xs leading-5 text-[#87948c]">
                Your email is kept private and is not displayed with your story.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e5ebe4] bg-[#f8faf7] p-4">
              <input
                type="checkbox"
                checked={form.isAnonymous}
                onChange={(event) =>
                  updateField("isAnonymous", event.target.checked)
                }
                className="mt-1 h-4 w-4 accent-[#3f6b5a]"
              />
              <span>
                <span className="block text-sm font-semibold">
                  Publish my story anonymously
                </span>
                <span className="mt-1 block text-xs leading-5 text-[#87948c]">
                  Your public author name will appear as Anonymous.
                </span>
              </span>
            </label>

            <div className="border-t border-[#edf0eb] pt-6">
              <label className="mb-2 block text-sm font-semibold">
                Story title *
              </label>
              <input
                required
                minLength={8}
                maxLength={120}
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="Give your story a meaningful title"
                className="w-full rounded-xl border border-[#dfe7e1] bg-[#fffefa] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#aab4ac] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/10"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-sm font-semibold">
                  Your story *
                </label>
                <span className="text-xs text-[#98a39c]">
                  {form.content.length}/12000
                </span>
              </div>

              <textarea
                required
                minLength={100}
                maxLength={12000}
                rows={12}
                value={form.content}
                onChange={(event) =>
                  updateField("content", event.target.value)
                }
                placeholder="Start writing here... Share only what you feel comfortable making public."
                className="w-full resize-y rounded-xl border border-[#dfe7e1] bg-[#fffefa] px-4 py-4 text-sm leading-8 outline-none transition placeholder:text-[#aab4ac] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/10"
              />

              <p className="mt-2 text-xs leading-6 text-[#87948c]">
                Your story should be between 100 and 12,000 characters.
                Please avoid sharing passwords, addresses, contact details,
                or other private information.
              </p>
            </div>

            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) =>
                  updateField("website", event.target.value)
                }
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#dfe7e1] p-4">
              <input
                required
                type="checkbox"
                checked={form.consentToPublish}
                onChange={(event) =>
                  updateField("consentToPublish", event.target.checked)
                }
                className="mt-1 h-4 w-4 accent-[#3f6b5a]"
              />
              <span className="text-sm leading-6 text-[#64756c]">
                I confirm that this is my story or that I have permission to
                share it. I agree that OWN YOUR MIND may review it and,
                if approved, publish it on the website.
              </span>
            </label>

            <div className="rounded-xl bg-[#f2f6f1] p-4 text-xs leading-6 text-[#718078]">
              <strong className="text-[#3f6b5a]">Review process:</strong>
              Every submission stays private until an administrator approves
              it. Submission does not guarantee publication.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#1f3d34] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#1f3d34]/10 transition hover:-translate-y-0.5 hover:bg-[#315b4d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting your story..." : "Submit your story"}
              {!loading && <span aria-hidden="true">↗</span>}
            </button>
          </form>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
