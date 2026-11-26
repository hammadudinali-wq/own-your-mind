
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type FormStatus = "idle" | "loading" | "success" | "error";

export default function ContactPage() {
  const [status, setStatus] = useState<FormStatus>("idle");
const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "loading") return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;

    if (!accessKey) {
      setStatus("error");
      setErrorMessage(
        "Contact form configuration is missing. Please try again later."
      );
      return;
    }

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const subject =
      String(formData.get("subject") || "").trim() ||
      "New message from OWN YOUR MIND";
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      setStatus("error");
      setErrorMessage("Please complete all required fields.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name,
          email,
          subject,
          message,
          from_name: "OWN YOUR MIND Contact Form",
          botcheck: "",
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
        setErrorMessage(
          result.message ||
            "Your message could not be sent. Please try again."
        );
      }
    } catch {
      setStatus("error");
      setErrorMessage(
        "Unable to connect right now. Please check your internet connection and try again."
      );
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f5ef] text-[#22312c]">
      {/* Navigation */}
      <header className="relative z-10 border-b border-[#e5e7df] bg-[#f7f5ef]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link href="/" className="group flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#16322a] text-xl font-semibold text-[#e8b88a] shadow-lg shadow-[#16322a]/10 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-105">
              O
            </div>

            <div>
              <p className="font-serif text-xl font-semibold tracking-wide text-[#16322a]">
                OWN YOUR MIND
              </p>
              <p className="mt-0.5 text-[9px] font-semibold tracking-[0.28em] text-[#8a948d]">
                READ · REFLECT · GROW
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#5d6d66] md:flex">
            <Link href="/" className="transition-colors hover:text-[#b9825a]">
              Home
            </Link>
            <Link href="/blogs" className="transition-colors hover:text-[#b9825a]">
              Blogs
            </Link>
            <Link href="/about" className="transition-colors hover:text-[#b9825a]">
              About
            </Link>
            <Link
              href="/contact"
              className="relative font-semibold text-[#3f6b5a] after:absolute after:-bottom-2 after:left-0 after:h-[2px] after:w-full after:rounded-full after:bg-[#b9825a]"
            >
              Contact
            </Link>
          </nav>

          <Link
            href="/blogs"
            className="rounded-full bg-[#16322a] px-5 py-3 text-xs font-semibold tracking-wide text-white shadow-md shadow-[#16322a]/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2c5646] hover:shadow-lg"
          >
            Explore Articles
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative px-6 pb-16 pt-20 lg:px-10 lg:pb-24 lg:pt-28">
        <div className="pointer-events-none absolute -right-32 -top-28 h-[420px] w-[420px] rounded-full bg-[#dce9df]/70 blur-[100px]" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-[300px] w-[300px] rounded-full bg-[#f0dfce]/60 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#dce5dc] bg-white/75 px-5 py-2.5 text-[10px] font-bold tracking-[0.24em] text-[#557565] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b9825a]" />
              WE WOULD LOVE TO HEAR FROM YOU
            </div>

            <h1 className="font-serif text-5xl font-medium leading-[1.12] tracking-tight text-[#16322a] sm:text-6xl lg:text-7xl">
              Every thought
              <br />
              <span className="relative inline-block italic text-[#9b7656]">
                deserves a voice.
                <svg
                  className="absolute -bottom-3 left-0 w-full"
                  viewBox="0 0 340 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10C83 1 224 1 337 8"
                    stroke="#b9825a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mx-auto mt-9 max-w-xl text-base leading-8 text-[#718078] sm:text-lg">
              Have a question, an idea, or something on your mind? We are
              always open to meaningful conversations. Drop us a message
              and let&apos;s connect.
            </p>

            <div className="mt-8 flex items-center justify-center gap-3 text-xs font-medium text-[#718078]">
              <span className="h-px w-8 bg-[#b9825a]/60" />
              Every message matters
              <span className="h-px w-8 bg-[#b9825a]/60" />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="relative px-6 pb-24 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Information Panel */}
          <aside className="group relative overflow-hidden rounded-[30px] bg-[#16322a] p-8 text-white shadow-[0_25px_70px_rgba(22,50,42,0.15)] transition-shadow duration-500 hover:shadow-[0_30px_80px_rgba(22,50,42,0.22)] sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10 transition-transform duration-700 group-hover:scale-110" />
            <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#2c5646]/70 blur-3xl" />

            <div className="relative z-10">
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#d9b18c]">
                GET IN TOUCH
              </p>

              <h2 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl">
                Let&apos;s start a
                <br />
                conversation.
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-[#c0cec5]">
                Whether it&apos;s feedback, collaboration, or simply saying
                hello, your message matters to us.
              </p>

              <div className="my-10 h-px w-full bg-white/15" />

              <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.06] p-5 transition-colors duration-300 hover:bg-white/[0.09]">
                <p className="font-serif text-xl italic text-[#e8b88a]">
                  &ldquo;A little conversation can open a new perspective.&rdquo;
                </p>
                <p className="mt-3 text-[10px] font-semibold tracking-[0.2em] text-[#aebeb4]">
                  OWN YOUR MIND
                </p>
              </div>
            </div>
          </aside>

          {/* Contact Form */}
          <div className="relative overflow-hidden rounded-[30px] border border-[#e7e8df] bg-white p-7 shadow-[0_20px_60px_rgba(34,49,44,0.06)] transition-shadow duration-500 hover:shadow-[0_25px_70px_rgba(34,49,44,0.09)] sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#dce9df]/40 blur-3xl" />

            <div className="relative mb-9">
              <p className="text-[10px] font-bold tracking-[0.25em] text-[#a47b59]">
                SEND A MESSAGE
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#16322a] sm:text-4xl">
                Write to us
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#87928b]">
                Fill in the details below. We&apos;ll be glad to hear from you.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2.5 block text-xs font-semibold text-[#3f5148]"
                  >
                    Your Name <span className="text-[#b9825a]">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-[#e6e9e2] bg-[#fafbf8] px-4 py-4 text-sm text-[#22312c] outline-none transition-all duration-300 placeholder:text-[#aab2ac] hover:border-[#cbd8cc] focus:border-[#6f9a86] focus:bg-white focus:ring-4 focus:ring-[#6f9a86]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2.5 block text-xs font-semibold text-[#3f5148]"
                  >
                    Your Email <span className="text-[#b9825a]">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#e6e9e2] bg-[#fafbf8] px-4 py-4 text-sm text-[#22312c] outline-none transition-all duration-300 placeholder:text-[#aab2ac] hover:border-[#cbd8cc] focus:border-[#6f9a86] focus:bg-white focus:ring-4 focus:ring-[#6f9a86]/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2.5 block text-xs font-semibold text-[#3f5148]"
                >
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  maxLength={150}
                  placeholder="What would you like to discuss?"
                  className="w-full rounded-xl border border-[#e6e9e2] bg-[#fafbf8] px-4 py-4 text-sm text-[#22312c] outline-none transition-all duration-300 placeholder:text-[#aab2ac] hover:border-[#cbd8cc] focus:border-[#6f9a86] focus:bg-white focus:ring-4 focus:ring-[#6f9a86]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2.5 block text-xs font-semibold text-[#3f5148]"
                >
                  Your Message <span className="text-[#b9825a]">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  minLength={5}
                  maxLength={5000}
                  rows={6}
                  placeholder="Write your message here..."
                  className="w-full resize-y rounded-xl border border-[#e6e9e2] bg-[#fafbf8] px-4 py-4 text-sm leading-7 text-[#22312c] outline-none transition-all duration-300 placeholder:text-[#aab2ac] hover:border-[#cbd8cc] focus:border-[#6f9a86] focus:bg-white focus:ring-4 focus:ring-[#6f9a86]/10"
                />
              </div>

              {/* Success Message */}
              {status === "success" && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-3 rounded-2xl border border-[#cfe2d2] bg-[#edf6ed] p-4 text-sm leading-6 text-[#3f6b5a]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#d8ead9] font-bold">
                    ✓
                  </span>
                  <span>
                    Your message has been sent successfully! Thank you for
                    contacting OWN YOUR MIND.
                  </span>
                </div>
              )}

              {/* Error Message */}
              {status === "error" && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#ead4c8] bg-[#fbf1eb] p-4 text-sm leading-6 text-[#945d43]"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#16322a] px-7 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#16322a]/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#2c5646] hover:shadow-xl hover:shadow-[#16322a]/20 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              >
                {status === "loading" ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    Send Message
                    <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </>
                )}
              </button>

              <p className="text-xs leading-6 text-[#9aa39d]">
                Your information will only be used to respond to your message.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5e7df] bg-[#f1f2eb] px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="font-serif text-lg font-semibold tracking-wide text-[#16322a]">
            OWN YOUR MIND
          </p>
          <p className="text-xs text-[#87928b]">
            © 2026 OWN YOUR MIND. All rights reserved.
          </p>
          <Link
            href="/"
            className="text-xs font-semibold text-[#557565] transition-colors hover:text-[#b9825a]"
          >
            Back to Home ↑
          </Link>
        </div>
      </footer>
    </main>
  );
}
