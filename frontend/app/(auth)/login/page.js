"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import SocialButtons from "@/features/auth/components/SocialButtons";

/** Email sign-in (SuperTokens emailpassword recipe, docs/AUTH.md § 11). */
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { login, isAuthenticated, user, loading } = useAuth();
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
        <form onSubmit={handleSubmit} noValidate={false} className="flex flex-col gap-4" aria-busy={busy}>
          <FormError message={error} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-email" className={LABEL}>Work email</label>
            <input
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
          <SubmitButton busy={busy} email>
            {busy ? "Signing in…" : "Sign in with email"}
          </SubmitButton>
        </form>
        <div className="mt-4">
          <SocialButtons next={nextPath("")} onError={setError} />
        </div>
      </AuthScreen>
    </>
  );
}
