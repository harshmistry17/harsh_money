"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import type { Project, ProjectStatus } from "@/lib/types/project";

interface ProjectStatusUpdateDialogProps {
  project: Project;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProjectStatusUpdateDialog({
  project,
  onClose,
  onSuccess,
}: ProjectStatusUpdateDialogProps) {
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [startDate, setStartDate] = useState(project.start_date || "");
  const [endDate, setEndDate] = useState(project.end_date || "");

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const updatedData = {
      status,
      start_date: startDate || null,
      end_date: endDate || null,
      updated_at: new Date().toISOString(),
    };

    await supabase
      .from("m_projects_management")
      .update(updatedData)
      .eq("id", project.id);

    onSuccess();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="uppercase">Update Status: {project.project_name}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="uppercase text-xs">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as ProjectStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="listed">Listed</SelectItem>
                <SelectItem value="inprogress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="archive">Archive</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="discarded">Discarded</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="uppercase text-xs">Start Date (Optional)</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div>
            <Label className="uppercase text-xs">End Date (Optional)</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1 uppercase text-xs">
              Update Status
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="uppercase text-xs"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
