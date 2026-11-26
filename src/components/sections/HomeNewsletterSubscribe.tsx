"use client";

import { useState, type FormEvent } from "react";

export default function HomeNewsletterSubscribe() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to subscribe. Please try again.");
      }

      setEmail("");
      setMessage({
        type: "success",
        text: result.message || "Thank you for subscribing!",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <h3 className="text-[15px] font-bold uppercase tracking-[0.18em] text-[var(--gold)]">
        Subscribe Our Newsletter
      </h3>

      <form
        onSubmit={handleSubscribe}
        className="mt-5 flex overflow-hidden rounded-full bg-white p-1.5"
      >
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          maxLength={254}
          disabled={isSubmitting}
          className="min-w-0 flex-1 bg-transparent px-5 py-2.5 text-[14px] text-[var(--ink)] outline-none"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-gradient-to-b from-[#d79b6b] to-[#b9825a] px-6 text-[14px] font-bold text-white shadow-md transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Subscribing..." : "Subscribe"}
        </button>
      </form>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-3 text-sm ${
            message.type === "success"
              ? "text-[#b8e4c8]"
              : "text-[#ffd0c8]"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
