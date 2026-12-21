"use client";
import SiteHeader from "@/components/layout/SiteHeader";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <>
    <SiteHeader />
    <ProtectedRoute>
      <main id="main" className="flex min-h-[calc(100dvh-5rem)] flex-col items-center justify-center">
        <h1 className="text-3xl font-bold">Welcome, {user?.name}</h1>
        <p>Your role is: {user?.role}</p>
        <Button onClick={handleLogout} className="mt-4">
          Logout
        </Button>
      </main>
    </ProtectedRoute>
    </>
  );
}
