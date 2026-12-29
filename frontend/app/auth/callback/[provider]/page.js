"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "@/components/layout/SiteHeader";
import { homeFor, useAuth } from "@/features/auth/AuthContext";
import AuthScreen, { FormError } from "@/features/auth/components/AuthScreen";
import { PROVIDERS } from "@/features/auth/components/SocialButtons";

/** The provider sends people back here; this finishes the social sign-in. */
export default function SocialCallbackPage() {
  const { provider } = useParams();
  const { completeSocialSignIn } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const started = useRef(false);
  const label = PROVIDERS.find((p) => p.id === provider)?.label ?? "your account";

  useEffect(() => {
    // The provider's code works once, so never run this twice (React dev double effects).
    if (started.current) return;
    started.current = true;
    completeSocialSignIn().then((result) => {
      if (!result.success) {
        setError(result.message);
        return;
      }
      toast.success("Signed in.");
      const next = result.next;
      const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login");
      router.replace(safe ? next : homeFor(result.user));
    });
  }, [completeSocialSignIn, router]);

  return (
    <>
      <SiteHeader />
      <AuthScreen
        title={error ? "Sign-in did not finish" : `Signing in with ${label}`}
        subtitle={error ? "Nothing was changed. You can try again." : "Checking your account. This takes a moment."}
        footer={
          error && (
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Back to sign in
            </Link>
          )
        }
      >
        {error ? (
          <FormError message={error} />
        ) : (
          <p role="status" className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
            Finishing sign-in…
          </p>
        )}
      </AuthScreen>
    </>
  );
}
