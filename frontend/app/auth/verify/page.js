"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "@/components/layout/SiteHeader";
import { homeFor, useAuth } from "@/features/auth/AuthContext";
import AuthScreen, { FormError } from "@/features/auth/components/AuthScreen";

/** Sign-in links from email land here; the link code is in the URL fragment. */
export default function VerifyEmailLinkPage() {
  const { finishEmailSignIn } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    // A link works once, so never run this twice (React dev double effects).
    if (started.current) return;
    started.current = true;
    finishEmailSignIn().then((result) => {
      if (!result.success) {
        setError(result.message);
        return;
      }
      toast.success("Signed in.");
      const next = result.next;
      const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login");
      router.replace(safe ? next : homeFor(result.user));
    });
  }, [finishEmailSignIn, router]);

  return (
    <>
      <SiteHeader />
      <AuthScreen
        title={error ? "Sign-in did not finish" : "Signing you in"}
        subtitle={error ? "Nothing was changed. You can ask for a new link." : "Checking your sign-in link. This takes a moment."}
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
