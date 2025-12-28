"use client";

import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, RefreshCw } from "lucide-react";
import type { Project } from "@/lib/types/project";

interface ProjectCardsProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
  onUpdateStatus: (project: Project) => void;
}

export default function ProjectCards({
  projects,
  onEdit,
  onDelete,
  onUpdateStatus,
}: ProjectCardsProps) {
  const [expandedDescriptions, setExpandedDescriptions] = useState<{
    [key: string]: boolean;
  }>({});

  const toggleDescription = (projectId: string) => {
    setExpandedDescriptions((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      listed: "secondary",
      inprogress: "default",
      completed: "default",
      live: "default",
      archive: "secondary",
      paused: "secondary",
      discarded: "destructive",
    };
    return colors[status] || "secondary";
  };

  const formatDate = (date: string | null | undefined) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const truncateDescription = (desc: string, maxLines: number = 7) => {
    const avgCharsPerLine = 40;
    const maxChars = avgCharsPerLine * maxLines;

    if (desc.length <= maxChars) {
      return { text: desc, isTruncated: false };
    }

    const truncated = desc.slice(0, maxChars);
    const lastSpace = truncated.lastIndexOf(" ");
    return {
      text: truncated.slice(0, lastSpace) + "...",
      isTruncated: true,
    };
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
      {projects.length === 0 ? (
        <Card className="col-span-full">
          <CardContent className="p-6 text-center text-muted-foreground text-sm">
            No projects yet
          </CardContent>
        </Card>
      ) : (
        projects.map((project) => {
          const { text, isTruncated } = truncateDescription(project.description);
          const isExpanded = expandedDescriptions[project.id];

          return (
            <Card key={project.id} className="flex flex-col h-fit">
              {/* HEADER */}
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base font-medium uppercase">
                    {project.project_name}
                  </h3>

                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onEdit(project)}
                      className="h-7 w-7"
                    >
                      <Edit className="size-3" />
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onDelete(project.id)}
                      className="h-7 w-7"
                    >
                      <Trash2 className="size-3 text-destructive" />
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onUpdateStatus(project)}
                      className="h-7 w-7"
                    >
                      <RefreshCw className="size-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {/* CONTENT */}
              <CardContent className="flex-1 pb-3">
                <p className="text-sm text-muted-foreground mb-3">
                  {isExpanded || !isTruncated
                    ? project.description
                    : text}
                </p>

                {isTruncated && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => toggleDescription(project.id)}
                    className="h-auto p-0 text-xs"
                  >
                    {isExpanded ? "Show less" : "Read more"}
                  </Button>
                )}

                {project.reference_links?.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {project.reference_links.map((link, index) => (
                      <a
                        key={index}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-xs text-blue-600 hover:underline truncate"
                      >
                        {link.title}
                      </a>
                    ))}
                  </div>
                )}
              </CardContent>

              {/* FOOTER */}
              <CardFooter className="pt-3 border-t flex items-center justify-between">
                <Badge
                  variant={getStatusColor(project.status) as any}
                  className="text-xs"
                >
                  {project.status}
                </Badge>

                <p className="text-xs text-muted-foreground">
                  {formatDate(project.created_at)}
                </p>
              </CardFooter>
            </Card>
          );
        })
      )}
    </div>
  );
}
