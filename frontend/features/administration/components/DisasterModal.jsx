"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function DisasterModal({
  isOpen,
  onClose,
  onSave,
  disaster,
}) {
  const [name, setName] = useState(disaster?.name ?? "");
  const [description, setDescription] = useState(disaster?.description ?? "");

  // Reset the form when a different disaster is opened (adjust state during render, not in an effect).
  const [prevDisaster, setPrevDisaster] = useState(disaster);
  if (disaster !== prevDisaster) {
    setPrevDisaster(disaster);
    setName(disaster?.name ?? "");
    setDescription(disaster?.description ?? "");
  }

  const handleSave = () => {
    onSave({ ...disaster, name, description });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{disaster ? "Edit Disaster" : "Add Disaster"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
