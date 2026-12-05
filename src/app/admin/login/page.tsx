
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

/* ---------- ICONS ---------- */

function LeafLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 4c-9 0-15 4.5-15 11 0 2 .6 3.6 1.6 4.7C8 20.2 9.6 20.6 11 20.6 17 20.6 20 15 20 4z" />
      <path d="M5.5 20C8 14 12 10.5 16 8.5" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

const features = [
  "Write and publish blog posts",
  "Manage categories and media",
  "Track your blog at a glance",
];

/* ---------- PAGE ---------- */

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);

  /* ---------- PASSWORD RESET ---------- */

  async function handleForgotPassword() {
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter your registered email address first.");
      setResetMessage("");
      return;
    }

    setError("");
    setResetMessage("");
    setResetting(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());

      setResetMessage(
        "Password reset email sent. Please check your Gmail inbox and Spam folder."
      );
    } catch (err: unknown) {
      const firebaseError = err as {
        code?: string;
        message?: string;
      };

      console.error("Password reset error:", firebaseError);

      const resetErrors: Record<string, string> = {
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/user-not-found":
          "No account found with this email address.",
        "auth/too-many-requests":
          "Too many requests. Please try again later.",
        "auth/network-request-failed":
          "Network error. Please check your internet connection.",
        "auth/operation-not-allowed":
          "Password reset is not enabled in Firebase Authentication.",
      };

      setError(
        (firebaseError.code &&
          resetErrors[firebaseError.code]) ||
          "Unable to send password reset email. Please try again."
      );
    } finally {
      setResetting(false);
    }
  }

  /* ---------- LOGIN ---------- */

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError("");
    setResetMessage("");
    setLoading(true);

    try {
      await setPersistence(
        auth,
        remember ? browserLocalPersistence : browserSessionPersistence
      );

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const idToken = await credential.user.getIdToken(true);

      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ idToken, rememberMe: remember }),
      });

      const data = await response.json();

      if (!response.ok) {
        await signOut(auth);

        if (response.status === 403) {
          throw new Error(
            "Your account does not have admin permission. Please contact the administrator."
          );
        }

        throw new Error(
          data.error || "Unable to create admin session."
        );
      }

      if (!data.success) {
        await signOut(auth);
        throw new Error("Admin session could not be created.");
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch (err: unknown) {
      console.error("Admin login error:", err);

      const firebaseError = err as {
        code?: string;
        message?: string;
      };

      const errorMessages: Record<string, string> = {
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/user-not-found": "No account found with this email.",
        "auth/wrong-password": "Incorrect email or password.",
        "auth/invalid-credential": "Incorrect email or password.",
        "auth/user-disabled": "This account has been disabled.",
        "auth/too-many-requests":
          "Too many attempts. Please try again later.",
        "auth/network-request-failed":
          "Network error. Please check your internet connection.",
      };

      const message = firebaseError.code
        ? errorMessages[firebaseError.code] ||
          firebaseError.message
        : firebaseError.message;

      setError(message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* LEFT: BRAND PANEL */}

      <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-[#e8b88a]/25 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/15 backdrop-blur-sm">
            <LeafLogo />
          </span>

          <span className="font-serif text-[28px] font-bold tracking-tight">
            OWN YOUR MIND
          </span>
        </div>

        <div className="relative max-w-[480px]">
          <span className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.22em] backdrop-blur-sm">
            Admin Panel
          </span>

          <h1 className="mt-6 font-serif text-[52px] font-bold leading-[1.08]">
            Welcome back to your{" "}
            <span className="bg-gradient-to-r from-[#f9ead9] to-[#e8b88a] bg-clip-text text-transparent">
              calm corner
            </span>
          </h1>

          <p className="mt-5 text-[17px] leading-relaxed text-white/80">
            Everything you need to run OWN YOUR MIND, in one gentle and simple
            place.
          </p>

          <ul className="mt-9 space-y-4">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-3 text-[16px] text-white/90"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-[#F4B183]">
                  <CheckIcon />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[13px] text-white/60">
          Copyright © 2026 OWN YOUR MIND. All rights reserved.
        </p>
      </section>

      {/* RIGHT: LOGIN FORM */}

      <section className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-[440px]">
          <Link href="/" className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1f3d34] text-white">
              <LeafLogo />
            </span>

            <span className="font-serif text-[26px] font-bold text-[#1f3d34]">
              OWN YOUR MIND
            </span>
          </Link>

          <h2 className="font-serif text-[40px] font-bold leading-tight text-[var(--forest)]">
            Sign in
          </h2>

          <div className="mt-4 h-1 w-14 rounded-full bg-[var(--gold)]" />

          <p className="mt-5 text-[16px] leading-relaxed text-[var(--muted)]">
            Enter your details to access the dashboard.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-9 space-y-6"
            noValidate
          >
            {/* EMAIL */}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[14px] font-semibold text-[var(--ink)]"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setResetMessage("");
                }}
                placeholder="admin@example.com"
                autoComplete="email"
                required
                disabled={loading || resetting}
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-5 py-3.5 text-[15px] text-[var(--ink)] outline-none transition-all placeholder:text-[#9aa8a1] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/20"
              />
            </div>

            {/* PASSWORD */}

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[14px] font-semibold text-[var(--ink)]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading || resetting}
                  className="w-full rounded-2xl border border-[var(--line)] bg-white py-3.5 pl-5 pr-14 text-[15px] text-[var(--ink)] outline-none transition-all placeholder:text-[#9aa8a1] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/20"
                />

                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] transition-colors hover:text-[var(--forest)]"
                >
                  <EyeIcon off={show} />
                </button>
              </div>
            </div>

            {/* REMEMBER + FORGOT PASSWORD */}

            <div className="flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-[var(--muted)]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#3f6b5a]"
                />
                Remember me
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading || resetting}
                className="text-[14px] font-semibold text-[var(--coffee)] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resetting ? "Sending..." : "Forgot password?"}
              </button>
            </div>

            {/* RESET SUCCESS MESSAGE */}

            {resetMessage && (
              <div
                role="status"
                className="rounded-2xl border border-[#cce8d5] bg-[#effaf2] px-5 py-3 text-[14px] font-medium text-[#286b40]"
              >
                {resetMessage}
              </div>
            )}

            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-[#f1d3cd] bg-[#fdf0ee] px-5 py-3 text-[14px] font-medium text-[#a14a3b]"
              >
                {error}
              </div>
            )}

            {/* SIGN IN BUTTON */}

            <button
              type="submit"
              disabled={loading || resetting}
              className="group flex w-full items-center justify-between rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] py-3 pl-8 pr-3 text-[16px] font-semibold text-white shadow-[0_18px_32px_-16px_rgba(31,61,52,0.75)] ring-1 ring-inset ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_38px_-16px_rgba(31,61,52,0.85)] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {loading ? "Signing in..." : "Sign in"}

              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowIcon />
              </span>
            </button>
          </form>

          <p className="mt-9 text-center text-[14px] text-[var(--muted)]">
            <Link
              href="/"
              className="font-semibold text-[var(--sage-dark)] hover:underline"
            >
              Back to website
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

