"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, MailCheck, RotateCw } from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import { FIELD, FormError, LABEL, SubmitButton } from "@/features/auth/components/AuthScreen";

/** Seconds before "Resend link" works again, so people do not flood their inbox. */
const RESEND_WAIT = 30;

/**
 * Shown after a sign-in link is emailed: open the link (any device), or type the code
 * here. "Resend link" sends a fresh one after a short wait.
 */
export default function EmailLinkSent({ email, onSignedIn, onChangeEmail }) {
  const { resendEmailLink, finishEmailSignIn, cancelEmailLink } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [wait, setWait] = useState(RESEND_WAIT);
  const codeRef = useRef(null);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const changeEmail = async () => {
    await cancelEmailLink();
    onChangeEmail();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    setBusy(true);
    const result = await finishEmailSignIn(code);
    if (result.success) {
      onSignedIn(result);
      return;
    }
    setBusy(false);
    setError(result.message);
    if (result.restart) onChangeEmail();
    else codeRef.current?.focus();
  };

  const resend = async () => {
    if (resending || wait > 0) return;
    setError("");
    setNotice("");
    setResending(true);
    const result = await resendEmailLink();
    setResending(false);
    if (result.success) {
      setNotice("We sent a new link. Use the newest email.");
      setWait(RESEND_WAIT);
      setCode("");
    } else {
      setError(result.message);
      if (result.restart) onChangeEmail();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="status" className="flex gap-3 rounded-sm border border-primary/25 bg-primary/5 p-3 text-sm">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <p>
          We sent a sign-in link to <strong className="break-words">{email}</strong>. Open it on this device or any other. It works
          once and expires in 5 minutes.
        </p>
      </div>
      <FormError message={error} />
      {notice && <p className="text-sm text-primary" role="status">{notice}</p>}
      <form onSubmit={submit} className="flex flex-col gap-3" aria-busy={busy}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email-code" className={LABEL}>Or enter the code from the email</label>
          <input
            ref={codeRef}
            id="email-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={8}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit code"
            aria-invalid={Boolean(error)}
            className={`${FIELD} tracking-[0.3em] tabular-nums placeholder:tracking-normal`}
          />
        </div>
        <SubmitButton busy={busy}>{busy ? "Signing in…" : "Sign in with code"}</SubmitButton>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button
          type="button"
          onClick={resend}
          disabled={resending || wait > 0}
          className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:font-normal disabled:text-muted-foreground disabled:no-underline"
        >
          {resending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RotateCw className="h-4 w-4" aria-hidden />}
          {wait > 0 ? `Resend link in ${wait}s` : "Resend link"}
        </button>
        <button type="button" onClick={changeEmail} className="rounded-sm text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          Use a different email
        </button>
      </div>
      <p className="text-xs text-muted-foreground">No email after a minute? Check spam or promotions, then resend.</p>
    </div>
  );
}
