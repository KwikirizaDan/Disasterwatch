"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";

/**
 * Hides a page until the session is known. Signed-out people go to sign-in and come back
 * afterwards; people without the role see a plain refusal. The API enforces the same rules.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !isAuthenticated) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isAuthenticated, loading, router, pathname]);

  if (loading || !isAuthenticated) {
    return (
      <p role="status" className="mx-auto max-w-md px-4 py-16 text-center text-muted-foreground">
        Checking your session…
      </p>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-sm border bg-card px-6 py-8 text-center shadow-card">
        <h1 className="font-display text-lg font-semibold">You do not have access to this page</h1>
        <p className="mt-2 text-sm text-muted-foreground">Ask an administrator to change your role if you need it.</p>
      </div>
    );
  }

  return children;
}
