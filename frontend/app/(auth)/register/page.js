"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import SiteHeader from "@/components/layout/SiteHeader";
import { useAuth } from "@/features/auth/AuthContext";
import AuthScreen, { FIELD, LABEL, PasswordField, SubmitButton } from "@/features/auth/components/AuthScreen";

/**
 * Sign-up page, built from the sign-up reference screen. The reference screen's role picker is
 * left out on purpose: staff assign roles, and people cannot choose their own.
 */
export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const { success, message } = await register(name, email, password);
    setIsLoading(false);
    if (success) {
      toast.success("Account created. Sign in to continue.");
      router.push("/login");
    } else {
      toast.error(message);
    }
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
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          <SubmitButton busy={isLoading}>Create account</SubmitButton>
        </form>
      </AuthScreen>
    </>
  );
}
