"use client";
import SiteHeader from "@/components/layout/SiteHeader";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import DisasterTable from "@/features/administration/components/DisasterTable";
import DisasterModal from "@/features/administration/components/DisasterModal";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function AdminPage() {
  const {
    user,
    logout,
    createDisaster,
    updateDisaster,
    deleteDisaster,
    getAuthHeaders,
  } = useAuth();
  const router = useRouter();
  const [disasters, setDisasters] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDisaster, setSelectedDisaster] = useState(null);

  useEffect(() => {
    const fetchDisasters = async () => {
      const response = await fetch("http://127.0.0.1:5000/api/disasters", {
        headers: getAuthHeaders(),
      });
      const data = await response.json();
      setDisasters(data);
    };
    fetchDisasters();
  }, [getAuthHeaders]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleAdd = () => {
    setSelectedDisaster(null);
    setIsModalOpen(true);
  };

  const handleEdit = (disaster) => {
    setSelectedDisaster(disaster);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const { success, message } = await deleteDisaster(id);
    if (success) {
      toast.success(message);
      setDisasters(disasters.filter((d) => d.id !== id));
    } else {
      toast.error(message);
    }
  };

  const handleSave = async (disasterData) => {
    if (selectedDisaster) {
      const { success, message } = await updateDisaster(
        selectedDisaster.id,
        disasterData
      );
      if (success) {
        toast.success(message);
        setDisasters(
          disasters.map((d) =>
            d.id === selectedDisaster.id ? { ...d, ...disasterData } : d
          )
        );
      } else {
        toast.error(message);
      }
    } else {
      const { success, message, disaster } = await createDisaster(disasterData);
      if (success) {
        toast.success(message);
        setDisasters([...disasters, disaster]);
      } else {
        toast.error(message);
      }
    }
  };

  return (
    <>
    <SiteHeader />
    <ProtectedRoute allowedRoles={["admin"]}>
      <main id="main" className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p>Welcome, {user?.name}</p>
          </div>
          <div>
            <Button onClick={handleAdd} className="mr-4">
              Add Disaster
            </Button>
            <Button onClick={handleLogout}>Logout</Button>
          </div>
        </div>
        <DisasterTable
          disasters={disasters}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
        <DisasterModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          disaster={selectedDisaster}
        />
      </main>
    </ProtectedRoute>
    </>
  );
}
