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

/**
 * Sign-up page, built from the sign-up reference screen. The reference screen's role picker is
 * left out on purpose: staff assign roles, and people cannot choose their own.
 */
export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { register, isAuthenticated, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated && !isLoading) router.replace(nextPath(homeFor(user)));
  }, [loading, isAuthenticated, user, isLoading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setError("");
    if (password.length < 12) {
      setError("Use a password of at least 12 characters.");
      return;
    }
    setIsLoading(true);
    const result = await register(name, email, password);
    if (result.success) {
      toast.success("Account created. You are signed in.");
      router.replace(nextPath(homeFor(result.user)));
      return;
    }
    setIsLoading(false);
    setError(result.message);
  };

  return (
    <>
      <SiteHeader />
      <AuthScreen
        title="Create an account"
        subtitle="Get live hazard information and alerts for your team."
        footer={
          <>
            Already registered?
            <Link href="/login" className="ml-1 font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" aria-busy={isLoading}>
          <FormError message={error} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-name" className={LABEL}>Full name</label>
            <input
              id="signup-name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={FIELD}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-email" className={LABEL}>Work email</label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@agency.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={FIELD}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-password" className={LABEL}>Password</label>
            <PasswordField
              id="signup-password"
              autoComplete="new-password"
              placeholder="Minimum 12 characters"
              minLength={12}
              value={password}
              onChange={setPassword}
            />
          </div>
          <label className="flex cursor-pointer items-start gap-2 pt-1">
            <input
              type="checkbox"
              required
              className="mt-0.5 rounded-sm border-border accent-primary focus:ring-ring"
            />
            <span className="text-xs text-muted-foreground">
              I agree to the Action For Disaster{" "}
              <Link href="/terms" className="text-primary hover:underline">Terms</Link> and{" "}
              <Link href="/privacy" className="text-primary hover:underline">Privacy notice</Link>.
            </span>
          </label>
          <SubmitButton busy={isLoading} email>
            {isLoading ? "Creating account…" : "Sign up with email"}
          </SubmitButton>
        </form>
        <div className="mt-4">
          <SocialButtons verb="Sign up" next={nextPath("")} onError={setError} />
        </div>
      </AuthScreen>
    </>
  );
}
