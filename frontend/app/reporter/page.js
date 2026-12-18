"use client";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function ReporterPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <ProtectedRoute allowedRoles={["reporter"]}>
      <div className="container mx-auto py-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Reporter Dashboard</h1>
            <p>Welcome, {user?.name}</p>
          </div>
          <Button onClick={handleLogout}>Logout</Button>
        </div>
        <p>Reporter-specific content will be here.</p>
      </div>
    </ProtectedRoute>
  );
}
