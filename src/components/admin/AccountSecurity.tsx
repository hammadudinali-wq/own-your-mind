"use client";

import { useEffect, useState } from "react";
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  updatePassword,
  verifyBeforeUpdateEmail,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

type Notice = {
  type: "success" | "error";
  message: string;
} | null;

type PasswordInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
  visible: boolean;
  onToggle: () => void;
  disabled?: boolean;
  minLength?: number;
};

const inputClass =
  "w-full rounded-2xl border border-[#dce5dc] bg-white px-4 py-3 pr-12 text-[14px] text-[#22312c] outline-none transition focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/15";

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {visible ? (
        <>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.9" />
          <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.3 0 2.5-.3 3.5-.7" />
        </>
      )}
    </svg>
  );
}

function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  visible,
  onToggle,
  disabled = false,
  minLength,
}: PasswordInputProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-[13px] font-semibold text-[#22312c]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          minLength={minLength}
          disabled={disabled}
          className={inputClass}
        />

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#89968d] transition-colors hover:text-[#1f3d34] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <EyeIcon visible={visible} />
        </button>
      </div>
    </div>
  );
}

function getFirebaseErrorCode(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return "";
}

export default function AccountSecurity({
  adminEmail,
}: {
  adminEmail: string;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [currentEmail, setCurrentEmail] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setCurrentEmail(firebaseUser?.email ?? adminEmail);
    });
  }, [adminEmail]);

  async function handleEmailChange() {
    setNotice(null);

    const email = newEmail.trim().toLowerCase();

    if (!user || !user.email) {
      setNotice({
        type: "error",
        message:
          "Your Firebase login session is unavailable. Please sign in again.",
      });
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice({
        type: "error",
        message: "Enter a valid new email address.",
      });
      return;
    }

    if (email === user.email.toLowerCase()) {
      setNotice({
        type: "error",
        message: "Your new email is the same as your current email.",
      });
      return;
    }

    if (!emailPassword) {
      setNotice({
        type: "error",
        message: "Enter your current password to verify your identity.",
      });
      return;
    }

    setEmailLoading(true);

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        emailPassword
      );

      await reauthenticateWithCredential(user, credential);

      const syncResponse = await fetch("/api/admin/account/email-change", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ newEmail: email }),
      });

      if (!syncResponse.ok) {
        const syncData = await syncResponse.json().catch(() => null);

        throw new Error(
          typeof syncData?.error === "string"
            ? syncData.error
            : "Could not prepare email synchronization."
        );
      }

      await verifyBeforeUpdateEmail(user, email, {
        url: `${window.location.origin}/admin/login`,
        handleCodeInApp: false,
      });

      setNewEmail("");
      setEmailPassword("");
      setShowEmailPassword(false);

      setNotice({
        type: "success",
        message:
          "Verification email sent. Open the verification link to confirm your new email. Then sign in again using the new address.",
      });
    } catch (error: unknown) {
      const code = getFirebaseErrorCode(error);

      const messages: Record<string, string> = {
        "auth/invalid-credential":
          "Your current password is incorrect.",
        "auth/wrong-password":
          "Your current password is incorrect.",
        "auth/email-already-in-use":
          "This email is already being used by another account.",
        "auth/invalid-email":
          "The new email address is invalid.",
        "auth/requires-recent-login":
          "Please sign in again and retry.",
        "auth/too-many-requests":
          "Too many attempts. Please try again later.",
        "auth/unauthorized-continue-uri":
          "This website domain is not authorized in Firebase Authentication.",
        "auth/invalid-continue-uri":
          "The verification return address is invalid. Check Firebase Authentication settings.",
        "auth/operation-not-allowed":
          "Email and password authentication is not enabled in Firebase.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
      };

      setNotice({
        type: "error",
        message:
          messages[code] ||
          (error instanceof Error
            ? error.message
            : "Could not start email verification."),
      });
    } finally {
      setEmailLoading(false);
    }
  }

  async function handlePasswordChange() {
    setNotice(null);

    if (!user || !user.email) {
      setNotice({
        type: "error",
        message:
          "Your Firebase login session is unavailable. Please sign in again.",
      });
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setNotice({
        type: "error",
        message: "Complete all password fields.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setNotice({
        type: "error",
        message: "New password must contain at least 8 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setNotice({
        type: "error",
        message: "New password and confirmation do not match.",
      });
      return;
    }

    if (currentPassword === newPassword) {
      setNotice({
        type: "error",
        message: "Choose a password different from your current password.",
      });
      return;
    }

    setPasswordLoading(true);

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
      );

      await reauthenticateWithCredential(user, credential);

      await updatePassword(user, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      setNotice({
        type: "success",
        message: "Your password has been changed successfully.",
      });
    } catch (error: unknown) {
      const code = getFirebaseErrorCode(error);

      const messages: Record<string, string> = {
        "auth/invalid-credential":
          "Your current password is incorrect.",
        "auth/wrong-password":
          "Your current password is incorrect.",
        "auth/weak-password":
          "Choose a stronger password with at least 8 characters.",
        "auth/requires-recent-login":
          "Please sign in again and retry.",
        "auth/too-many-requests":
          "Too many attempts. Please try again later.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
        "auth/operation-not-allowed":
          "Email and password authentication is not enabled in Firebase.",
      };

      setNotice({
        type: "error",
        message:
          messages[code] ||
          (error instanceof Error
            ? error.message
            : "Could not change your password."),
      });
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="space-y-7">
      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-[13px] leading-relaxed ${
            notice.type === "success"
              ? "border-[#c9dfcf] bg-[#eff7f0] text-[#315d43]"
              : "border-[#e8c7c0] bg-[#fff4f1] text-[#a14a3b]"
          }`}
        >
          {notice.message}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <p className="mb-2 text-[14px] font-semibold text-[#22312c]">
            Current admin email
          </p>

          <div className="rounded-2xl border border-[#e5eae3] bg-[#f8faf7] px-4 py-3 text-[14px] text-[#52645a]">
            {currentEmail || adminEmail || "Not available"}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[14px] font-semibold text-[#22312c]">
            Account role
          </p>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#e5eae3] bg-[#f8faf7] px-4 py-3 text-[14px] font-semibold text-[#3f6b5a]">
            <span className="h-2 w-2 rounded-full bg-[#6f9a86]" />
            Administrator
          </div>
        </div>
      </div>

      {/* CHANGE EMAIL */}

      <div className="rounded-2xl border border-[#e5eae3] bg-[#fbfcfa] p-5">
        <h3 className="text-[17px] font-bold text-[#1f3d34]">
          Change admin email
        </h3>

        <p className="mt-1 text-[13px] leading-relaxed text-[#89968d]">
          A verification link will be sent to your new email address. Your
          Contact page email will synchronize after you verify and sign in
          again.
        </p>

        <div className="mt-5 grid gap-4">
          <div>
            <label
              htmlFor="account-new-email"
              className="mb-2 block text-[13px] font-semibold text-[#22312c]"
            >
              New email address
            </label>

            <input
              id="account-new-email"
              type="email"
              autoComplete="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              placeholder="new-email@example.com"
              disabled={emailLoading}
              className={inputClass}
            />
          </div>

          <PasswordInput
            id="account-email-password"
            label="Current password"
            value={emailPassword}
            onChange={setEmailPassword}
            placeholder="Enter current password"
            autoComplete="current-password"
            visible={showEmailPassword}
            onToggle={() => setShowEmailPassword((value) => !value)}
            disabled={emailLoading}
          />

          <div>
            <button
              type="button"
              onClick={handleEmailChange}
              disabled={emailLoading || passwordLoading}
              className="rounded-full bg-gradient-to-b from-[#6f9a86] to-[#3f6b5a] px-6 py-3 text-[13px] font-bold text-white shadow-md transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {emailLoading ? "Sending verification..." : "Verify new email"}
            </button>
          </div>
        </div>
      </div>

      {/* CHANGE PASSWORD */}

      <div className="rounded-2xl border border-[#e5eae3] bg-[#fbfcfa] p-5">
        <h3 className="text-[17px] font-bold text-[#1f3d34]">
          Change password
        </h3>

        <p className="mt-1 text-[13px] leading-relaxed text-[#89968d]">
          Verify your current password before setting a new one. Passwords
          are handled securely by Firebase Authentication.
        </p>

        <div className="mt-5 grid gap-4">
          <PasswordInput
            id="account-current-password"
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            placeholder="Enter current password"
            autoComplete="current-password"
            visible={showCurrentPassword}
            onToggle={() => setShowCurrentPassword((value) => !value)}
            disabled={passwordLoading}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <PasswordInput
              id="account-new-password"
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              visible={showNewPassword}
              onToggle={() => setShowNewPassword((value) => !value)}
              disabled={passwordLoading}
              minLength={8}
            />

            <PasswordInput
              id="account-confirm-password"
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Repeat new password"
              autoComplete="new-password"
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((value) => !value)}
              disabled={passwordLoading}
              minLength={8}
            />
          </div>

          <div>
            <button
              type="button"
              onClick={handlePasswordChange}
              disabled={passwordLoading || emailLoading}
              className="rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-6 py-3 text-[13px] font-bold text-white shadow-md transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordLoading ? "Updating password..." : "Update password"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}