"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import type { ProjectStatus, ReferenceLink } from "@/lib/types/project";

interface ProjectFormProps {
  onSubmit: () => void;
}

export default function ProjectForm({ onSubmit }: ProjectFormProps) {
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [referenceLinks, setReferenceLinks] = useState<ReferenceLink[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("listed");

  // Temp states for adding new reference link
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkTitle, setLinkTitle] = useState("");

  const supabase = createClient();
  const user = getCurrentUser();

  const handleAddLink = () => {
    if (linkUrl && linkTitle) {
      setReferenceLinks([...referenceLinks, { url: linkUrl, title: linkTitle }]);
      setLinkUrl("");
      setLinkTitle("");
      setShowLinkForm(false);
    }
  };

  const handleRemoveLink = (index: number) => {
    setReferenceLinks(referenceLinks.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const project = {
      project_name: projectName,
      description,
      reference_links: referenceLinks,
      start_date: startDate || null,
      end_date: endDate || null,
      status,
      user_id: user.id,
    };

    await supabase.from("m_projects_management").insert(project);

    // Reset form
    setProjectName("");
    setDescription("");
    setReferenceLinks([]);
    setStartDate("");
    setEndDate("");
    setStatus("listed");

    onSubmit();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="uppercase text-sm">Add Project</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label className="uppercase text-xs">Project Name</Label>
            <Input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Enter project name"
              required
            />
          </div>

          <div>
            <Label className="uppercase text-xs">Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter project description"
              rows={3}
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="uppercase text-xs">Reference Links</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowLinkForm(!showLinkForm)}
                className="h-7 gap-1"
              >
                <Plus className="size-3" />
                <span className="text-xs uppercase">Add</span>
              </Button>
            </div>

            {showLinkForm && (
              <div className="space-y-2 p-3 bg-muted rounded mb-2">
                <Input
                  placeholder="URL"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  className="text-sm"
                />
                <Input
                  placeholder="Title"
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  className="text-sm"
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAddLink}
                    className="uppercase text-xs"
                  >
                    Add Link
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowLinkForm(false);
                      setLinkUrl("");
                      setLinkTitle("");
                    }}
                    className="uppercase text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {referenceLinks.length > 0 && (
              <div className="space-y-1">
                {referenceLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-muted rounded text-sm"
                  >
                    <span className="truncate">{link.title}</span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => handleRemoveLink(index)}
                      className="h-6 w-6"
                    >
                      <X className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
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

          <Button type="submit" className="w-full uppercase text-xs">
            Add Project
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
