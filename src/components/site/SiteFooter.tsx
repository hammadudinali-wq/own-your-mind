"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type SocialKey = "facebook" | "instagram" | "x" | "youtube" | "linkedin";
type SiteSettings = {
  siteName: string;
  description: string;
  facebook: string;
  instagram: string;
  x: string;
  youtube: string;
  linkedin: string;
};

const defaultSiteSettings: SiteSettings = {
  siteName: "OWN YOUR MIND",
  description: "Blogs, stories, quizzes and resources for mental and emotional wellbeing.",
  facebook: "",
  instagram: "",
  x: "",
  youtube: "",
  linkedin: "",
};
const socials: { label: string; key: SocialKey; path: string }[] = [
  {
    label: "Facebook",
    key: "facebook",
    path: "M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.3-1.6 1.7-1.6h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.3h2.9V22h3.3z",
  },
  {
    label: "Instagram",
    key: "instagram",
    path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.3 5.8a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z",
  },
  {
    label: "X",
    key: "x",
    path: "M18.2 2.5h3.3l-7.2 8.3 8.5 11.2h-6.7l-5.2-6.8-6 6.8H1.6l7.7-8.8L1.2 2.5H8l4.7 6.2 5.5-6.2zm-1.2 17.5h1.8L7.1 4.4H5.2L17 20z",
  },
  {
    label: "YouTube",
    key: "youtube",
    path: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2C.5 9.1.5 12 .5 12s0 2.9.5 4.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-4.8.5-4.8s0-2.9-.5-4.8zM9.8 15.3V8.7l5.8 3.3-5.8 3.3z",
  },
  {
    label: "LinkedIn",
    key: "linkedin",
    path: "M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z",
  },
];

const quickLinks = [
  { label: "About Us", href: "/about" },
  { label: "Blogs", href: "/blogs" },
  { label: "Freebies", href: "/freebies" },
  { label: "Contact us", href: "/contact" },
  
];

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSiteSettings() {
      try {
        const response = await fetch("/api/public/settings", { cache: "no-store" });
        if (!response.ok) return;

        const result: { success?: boolean; settings?: Partial<SiteSettings> } =
          await response.json();

        if (active && result.success && result.settings) {
          setSiteSettings({
            ...defaultSiteSettings,
            ...result.settings,
          });
        }
      } catch (error) {
        console.error("Unable to load footer settings:", error);
      }
    }

    void loadSiteSettings();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Subscription failed.");
      }

      setEmail("");
      setStatus({ type: "success", message: result.message });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <footer className="relative bg-[#1f3d34] text-white">
      <div className="h-1 w-full bg-gradient-to-r from-[#6f9a86] via-[#e8b88a] to-[#6f9a86]" />
      <div className="mx-auto grid grid-cols-1 max-w-[1240px] gap-12 px-4 py-16 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 4c-9 0-15 4.5-15 11 0 2 .6 3.6 1.6 4.7C8 20.2 9.6 20.6 11 20.6 17 20.6 20 15 20 4z" />
                <path d="M5.5 20C8 14 12 10.5 16 8.5" />
              </svg>
            </span>
            <span className="font-serif text-[22px] font-bold tracking-[0.1em]">{siteSettings.siteName}</span>
          </div>
          <p className="mt-5 text-[15px] leading-relaxed text-white/70">
            {siteSettings.description}
          </p>
        </div>

        <div>
          <h3 className="text-[15px] font-bold uppercase tracking-[0.18em] text-[#e8b88a]">Quick Links</h3>
          <ul className="mt-5 space-y-3 text-[15px] text-white/75">
            {quickLinks.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[15px] font-bold uppercase tracking-[0.18em] text-[#e8b88a]">Follow us on</h3>
          <div className="mt-5 flex flex-wrap gap-3">
            {socials.filter((s) => siteSettings[s.key]).map((s) => (
              <a
                key={s.label}
                href={siteSettings[s.key]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all hover:-translate-y-0.5 hover:bg-[#e8b88a] hover:text-[#1f3d34]"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-[15px] font-bold uppercase tracking-[0.18em] text-[#e8b88a]">Subscribe Our Newsletter</h3>
          <form onSubmit={handleSubscribe} className="mt-5 flex overflow-hidden rounded-full bg-white p-1.5">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={254}
              disabled={isSubmitting}
              className="min-w-0 flex-1 bg-transparent px-5 py-2.5 text-[14px] text-[#22312c] outline-none"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-gradient-to-b from-[#d79b6b] to-[#b9825a] px-6 text-[14px] font-bold text-white shadow-md transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Subscribing..." : "Subscribe"}
            </button>
          </form>

          {status && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-3 text-sm ${
                status.type === "success" ? "text-[#b8e4c8]" : "text-[#ffd0c8]"
              }`}
            >
              {status.message}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto max-w-[1240px] px-4 py-7 text-center text-[13px] leading-relaxed text-white/60">
          <p>Copyright Â© 2026 {siteSettings.siteName}. All rights reserved.</p>
          <p className="mt-2">
            Disclaimer: Content on OWN YOUR MIND is for information purposes only and is not a substitute for
            professional medical advice. Please consult a qualified professional for any health concerns.
          </p>
        </div>
      </div>
    </footer>
  );
}



