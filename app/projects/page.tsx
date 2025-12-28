"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import EmailIcon from "@/components/icons/email";
import AuthGuard from "@/components/auth/auth-guard";
import ProjectForm from "@/components/projects/project-form";
import ProjectCards from "@/components/projects/project-cards";
import ProjectEditDialog from "@/components/projects/project-edit-dialog";
import ProjectStatusUpdateDialog from "@/components/projects/project-status-update-dialog";
import { createClient } from "@/lib/supabase/client";
import type { Project } from "@/lib/types/project";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [updatingStatusProject, setUpdatingStatusProject] = useState<Project | null>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const { data } = await supabase
      .from("m_projects_management")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setProjects(data);
    setLoading(false);
  };

  const handleProjectAdded = () => {
    fetchProjects();
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
  };

  const handleProjectUpdated = () => {
    setEditingProject(null);
    fetchProjects();
  };

  const handleUpdateStatus = (project: Project) => {
    setUpdatingStatusProject(project);
  };

  const handleStatusUpdated = () => {
    setUpdatingStatusProject(null);
    fetchProjects();
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    await supabase.from("m_projects_management").delete().eq("id", projectId);
    fetchProjects();
  };

  if (loading) {
    return (
      <DashboardPageLayout
        header={{
          title: "Projects",
          description: "Manage your projects",
          icon: EmailIcon,
        }}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </DashboardPageLayout>
    );
  }

  return (
    <AuthGuard requireAdmin={true}>
      <DashboardPageLayout
        header={{
          title: "Projects",
          description: "Manage your projects",
          icon: EmailIcon,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Form (25%) */}
        <div className="lg:col-span-1">
          <ProjectForm onSubmit={handleProjectAdded} />
        </div>

        {/* Display Cards (75%) */}
        <div className="lg:col-span-3">
          <ProjectCards
            projects={projects}
            onEdit={handleEditProject}
            onDelete={handleDeleteProject}
            onUpdateStatus={handleUpdateStatus}
          />
        </div>
      </div>

      {/* Edit Dialog */}
      {editingProject && (
        <ProjectEditDialog
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onSuccess={handleProjectUpdated}
        />
      )}

      {/* Status Update Dialog */}
      {updatingStatusProject && (
        <ProjectStatusUpdateDialog
          project={updatingStatusProject}
          onClose={() => setUpdatingStatusProject(null)}
          onSuccess={handleStatusUpdated}
        />
      )}
    </DashboardPageLayout>
    </AuthGuard>
  );
}
