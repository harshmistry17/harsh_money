"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import ProcessorIcon from "@/components/icons/proccesor";
import AuthGuard from "@/components/auth/auth-guard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import { Pencil, Trash2, Plus, ExternalLink, X, Image, Video } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MediaItem {
  title: string;
  url: string;
  type: "image" | "video";
}

interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  technologies: string;
  tags: string | null;
  live_url: string | null;
  github_url: string | null;
  media: MediaItem[];
  status: "in_progress" | "completed" | "archived";
  start_date: string | null;
  end_date: string | null;
  featured: boolean;
  user_id: string;
  created_at: string;
}

export default function PortfolioProjectsPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [tags, setTags] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [status, setStatus] = useState<"in_progress" | "completed" | "archived">("in_progress");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [featured, setFeatured] = useState(false);

  // Media dialog
  const [isMediaDialogOpen, setIsMediaDialogOpen] = useState(false);
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, []);

  const fetchProjects = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_portfolio_projects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setProjects(data);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setTechnologies("");
    setTags("");
    setLiveUrl("");
    setGithubUrl("");
    setMedia([]);
    setStatus("in_progress");
    setStartDate("");
    setEndDate("");
    setFeatured(false);
    setEditingProject(null);
  };

  const handleOpenDialog = (project?: PortfolioProject) => {
    if (project) {
      setEditingProject(project);
      setTitle(project.title);
      setDescription(project.description);
      setTechnologies(project.technologies);
      setTags(project.tags || "");
      setLiveUrl(project.live_url || "");
      setGithubUrl(project.github_url || "");
      setMedia(project.media || []);
      setStatus(project.status);
      setStartDate(project.start_date || "");
      setEndDate(project.end_date || "");
      setFeatured(project.featured);
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  const handleAddMedia = () => {
    if (mediaTitle && mediaUrl) {
      setMedia([...media, { title: mediaTitle, url: mediaUrl, type: mediaType }]);
      setMediaTitle("");
      setMediaUrl("");
      setMediaType("image");
      setIsMediaDialogOpen(false);
    }
  };

  const handleRemoveMedia = (index: number) => {
    setMedia(media.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!user) return;

      const projectData = {
        title,
        description,
        technologies,
        tags: tags || null,
        live_url: liveUrl || null,
        github_url: githubUrl || null,
        media,
        status,
        start_date: startDate || null,
        end_date: endDate || null,
        featured,
        user_id: user.id,
      };

      if (editingProject) {
        const { error } = await supabase
          .from("m_portfolio_projects")
          .update(projectData)
          .eq("id", editingProject.id)
          .eq("user_id", user.id);

        if (error) throw error;
        setMessage({ type: "success", text: "Project updated successfully!" });
      } else {
        const { error } = await supabase
          .from("m_portfolio_projects")
          .insert(projectData);

        if (error) throw error;
        setMessage({ type: "success", text: "Project created successfully!" });
      }

      handleCloseDialog();
      fetchProjects();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to save project" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      if (!user) return;

      const { error } = await supabase
        .from("m_portfolio_projects")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      setMessage({ type: "success", text: "Project deleted successfully!" });
      fetchProjects();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to delete project" });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500";
      case "in_progress":
        return "bg-blue-500/10 text-blue-500";
      case "archived":
        return "bg-gray-500/10 text-gray-500";
      default:
        return "bg-gray-500/10 text-gray-500";
    }
  };

  return (
    <AuthGuard requireAdmin={true}>
      <DashboardPageLayout
        header={{
          title: "Portfolio Projects",
          description: "Showcase your work and achievements",
          icon: ProcessorIcon,
        }}
      >
        {message && (
          <div
            className={`mb-6 p-4 rounded ${
              message.type === "success" ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="mb-6">
          <Button onClick={() => handleOpenDialog()} className="uppercase text-xs">
            <Plus className="w-4 h-4 mr-2" />
            Add New Project
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.length === 0 ? (
            <div className="col-span-full text-center text-muted-foreground py-12">
              No projects yet. Create your first project to showcase your work!
            </div>
          ) : (
            projects.map((project) => (
              <Card key={project.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-base uppercase flex items-center gap-2">
                        {project.title}
                        {project.featured && (
                          <span className="text-xs bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded">
                            Featured
                          </span>
                        )}
                      </CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-4">
                  <CardDescription className="text-sm">
                    {project.description}
                  </CardDescription>

                  <div className="space-y-3 text-sm">
                    {/* Project Tags */}
                    {project.tags && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.split(',').map((tag, index) => (
                          <span
                            key={index}
                            className="bg-primary/10 text-primary px-2 py-1 rounded text-xs"
                          >
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Technologies as tags */}
                    <div>
                      <span className="text-muted-foreground uppercase text-xs block mb-2">Technologies:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.split(',').map((tech, index) => (
                          <span
                            key={index}
                            className="bg-accent px-2 py-1 rounded text-xs"
                          >
                            {tech.trim()}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Media as attachments */}
                    {project.media && project.media.length > 0 && (
                      <div>
                        <span className="text-muted-foreground uppercase text-xs block mb-2">
                          Attachments ({project.media.length}):
                        </span>
                        <div className="space-y-1.5">
                          {project.media.map((item, index) => (
                            <a
                              key={index}
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 p-2 bg-accent rounded hover:bg-accent/80 transition-colors group"
                            >
                              <div className="w-8 h-8 bg-background rounded overflow-hidden flex-shrink-0 flex items-center justify-center">
                                {item.type === "video" ? (
                                  <Video className="w-4 h-4 text-muted-foreground" />
                                ) : (
                                  <img
                                    src={item.url}
                                    alt={item.title}
                                    className="object-cover w-full h-full"
                                  />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-xs group-hover:text-blue-500 transition-colors truncate block">
                                  {item.title}
                                </span>
                                <span className="text-xs text-muted-foreground uppercase">
                                  {item.type || "image"}
                                </span>
                              </div>
                              <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-50 group-hover:opacity-100" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Status badge */}
                    <div>
                      <span className={`text-xs uppercase px-2 py-1 rounded ${getStatusColor(project.status)}`}>
                        {project.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                </CardContent>

                {/* Card Footer with buttons */}
                <div className="border-t border-border p-4 mt-auto">
                  <div className="flex gap-2 flex-wrap">
                    {project.live_url && (
                      <Button
                        asChild
                        variant="secondary"
                        size="sm"
                        className="flex-1 uppercase text-xs"
                      >
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Live Demo
                        </a>
                      </Button>
                    )}
                    {project.github_url && (
                      <Button
                        asChild
                        variant="secondary"
                        size="sm"
                        className="flex-1 uppercase text-xs"
                      >
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          GitHub
                        </a>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="uppercase text-xs"
                      onClick={() => handleOpenDialog(project)}
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="uppercase text-xs"
                      onClick={() => handleDelete(project.id)}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Add/Edit Project Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="uppercase">
                {editingProject ? "Edit Project" : "Add New Project"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="uppercase text-xs">Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Project name"
                  required
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of the project"
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Technologies</Label>
                <Input
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                  placeholder="React, Node.js, MongoDB, etc."
                  required
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Tags</Label>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="Video Game, PC, Android, Web, etc."
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Comma-separated project categories
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="uppercase text-xs">Live URL</Label>
                  <Input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://project.com"
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">GitHub URL</Label>
                  <Input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/user/repo"
                  />
                </div>
              </div>

              {/* Media Section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="uppercase text-xs">Media</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="uppercase text-xs"
                    onClick={() => setIsMediaDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Media
                  </Button>
                </div>
                <div className="space-y-2">
                  {media.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-accent rounded"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.title}</p>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-500 hover:underline"
                        >
                          {item.url}
                        </a>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRemoveMedia(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {media.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No media added yet
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="uppercase text-xs">Status</Label>
                  <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="uppercase text-xs">Start Date</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">End Date</Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="featured" className="uppercase text-xs cursor-pointer">
                  Mark as Featured
                </Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1 uppercase text-xs" disabled={loading}>
                  {loading ? "Saving..." : editingProject ? "Update Project" : "Create Project"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                  className="uppercase text-xs"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Add Media Dialog */}
        <Dialog open={isMediaDialogOpen} onOpenChange={setIsMediaDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="uppercase">Add Media</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="uppercase text-xs">Media Type</Label>
                <Select value={mediaType} onValueChange={(v) => setMediaType(v as "image" | "video")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">
                      <span className="flex items-center gap-2">
                        <Image className="w-4 h-4" />
                        Image
                      </span>
                    </SelectItem>
                    <SelectItem value="video">
                      <span className="flex items-center gap-2">
                        <Video className="w-4 h-4" />
                        Video
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="uppercase text-xs">Media Title</Label>
                <Input
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="e.g., Screenshot 1, Gameplay Video"
                />
              </div>
              <div>
                <Label className="uppercase text-xs">Media URL</Label>
                <Input
                  type="url"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleAddMedia}
                  className="flex-1 uppercase text-xs"
                  disabled={!mediaTitle || !mediaUrl}
                >
                  Add Media
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsMediaDialogOpen(false);
                    setMediaTitle("");
                    setMediaUrl("");
                    setMediaType("image");
                  }}
                  className="uppercase text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DashboardPageLayout>
    </AuthGuard>
  );
}
