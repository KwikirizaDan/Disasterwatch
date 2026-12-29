"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "@/components/layout/SiteHeader";
import { homeFor, useAuth } from "@/features/auth/AuthContext";
import AuthScreen, {
  FIELD,
  FormError,
  LABEL,
  PasswordField,
  SubmitButton,
  nextPath,
} from "@/features/auth/components/AuthScreen";
import EmailLinkSent from "@/features/auth/components/EmailLinkSent";
import SocialButtons from "@/features/auth/components/SocialButtons";

/**
 * Sign-in: email and password, an emailed sign-in link (passwordless recipe, sent by
 * Resend), or a social account. docs/AUTH.md § 11.
 */
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkSentTo, setLinkSentTo] = useState("");
  const emailRef = useRef(null);
  const { login, sendEmailLink, isAuthenticated, user, loading } = useAuth();
  const router = useRouter();

  // Already signed in: this page has nothing to offer.
  useEffect(() => {
    if (!loading && isAuthenticated && !busy) router.replace(nextPath(homeFor(user)));
  }, [loading, isAuthenticated, user, busy, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    const result = await login(email, password);
    if (result.success) {
      toast.success("Signed in.");
      router.replace(nextPath(homeFor(result.user)));
      return;
    }
    setBusy(false);
    setError(result.message);
  };

  const emailLink = async () => {
    if (linkBusy) return;
    setError("");
    if (!emailRef.current?.checkValidity()) {
      emailRef.current?.reportValidity();
      emailRef.current?.focus();
      return;
    }
    setLinkBusy(true);
    const result = await sendEmailLink(email, nextPath(""));
    setLinkBusy(false);
    if (result.success) setLinkSentTo(email.trim());
    else setError(result.message);
  };

  const signedIn = (result) => {
    toast.success("Signed in.");
    const next = result.next;
    const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login");
    router.replace(safe ? next : homeFor(result.user));
  };

  return (
    <>
      <SiteHeader />
      <AuthScreen
        title="Sign in"
        subtitle="Access live disaster information and agency response views."
        footer={
          <>
            New to Action For Disaster?
            <Link href="/register" className="ml-1 font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </>
        }
      >
        {linkSentTo ? (
          <EmailLinkSent email={linkSentTo} onSignedIn={signedIn} onChangeEmail={() => setLinkSentTo("")} />
        ) : (
        <>
        <form onSubmit={handleSubmit} noValidate={false} className="flex flex-col gap-4" aria-busy={busy}>
          <FormError message={error} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-email" className={LABEL}>Work email</label>
            <input
              ref={emailRef}
              id="signin-email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@agency.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              className={FIELD}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-password" className={LABEL}>Password</label>
            <PasswordField
              id="signin-password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={setPassword}
            />
          </div>
          <SubmitButton busy={busy}>
            {busy ? "Signing in…" : "Sign in with password"}
          </SubmitButton>
          <button
            type="button"
            onClick={emailLink}
            disabled={linkBusy || busy}
            className="-mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-primary/40 bg-transparent px-6 text-sm font-semibold text-primary transition-colors duration-200 ease-in hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          >
            {linkBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Mail className="h-4 w-4" aria-hidden />}
            {linkBusy ? "Sending link…" : "Email me a sign-in link"}
          </button>
          <p className="-mt-2 text-center text-xs text-muted-foreground">No password needed: we email you a link and a code.</p>
        </form>
        <div className="mt-4">
          <SocialButtons next={nextPath("")} onError={setError} />
        </div>
        </>
        )}
      </AuthScreen>
    </>
  );
}
