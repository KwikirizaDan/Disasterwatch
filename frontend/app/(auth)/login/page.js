"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import SiteHeader from "@/components/layout/SiteHeader";
import { useAuth } from "@/features/auth/AuthContext";
import AuthScreen, { FIELD, LABEL, PasswordField, SubmitButton } from "@/features/auth/components/AuthScreen";

/** Sign-in page, built from the sign-in reference screen. */
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const { success, message } = await login(email, password);
    setIsLoading(false);
    if (success) {
      toast.success("Signed in.");
      router.push("/dashboard");
    } else {
      toast.error(message);
    }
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
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          <SubmitButton busy={isLoading}>Sign in</SubmitButton>
        </form>
      </AuthScreen>
    </>
  );
}
