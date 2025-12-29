"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import type { TransactionTemplate } from "@/lib/types/transaction";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import TemplateForm from "./template-form";
import TemplateUsageDialog from "./template-usage-dialog";

interface QuickTemplatesProps {
  onTemplateUsed: () => void;
}

export default function QuickTemplates({ onTemplateUsed }: QuickTemplatesProps) {
  const [templates, setTemplates] = useState<TransactionTemplate[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TransactionTemplate | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<TransactionTemplate | null>(null);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchTemplates();
    }
  }, []);

  const fetchTemplates = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_template")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setTemplates(data);
  };

  const handleTemplateCreated = () => {
    setShowCreateDialog(false);
    fetchTemplates();
  };

  const handleTemplateClick = (template: TransactionTemplate) => {
    setSelectedTemplate(template);
  };

  const handleTemplateUsed = () => {
    setSelectedTemplate(null);
    onTemplateUsed();
  };

  const handleEditTemplate = (e: React.MouseEvent, template: TransactionTemplate) => {
    e.stopPropagation();
    setEditingTemplate(template);
    setShowEditDialog(true);
  };

  const handleDeleteTemplate = async (e: React.MouseEvent, templateId: string) => {
    e.stopPropagation();
    if (!user) return;
    if (!confirm("Are you sure you want to delete this template?")) return;

    await supabase.from("m_template").delete().eq("id", templateId).eq("user_id", user.id);
    fetchTemplates();
  };

  const handleTemplateUpdated = () => {
    setShowEditDialog(false);
    setEditingTemplate(null);
    fetchTemplates();
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="uppercase text-sm">Quick Templates</CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowCreateDialog(true)}
            className="h-7 gap-1"
          >
            <Plus className="size-3" />
            <span className="text-xs uppercase">New</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {templates.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">
              No templates yet. Create your first template!
            </p>
          ) : (
            templates.map((template) => (
              <Card
                key={template.id}
                className="cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => handleTemplateClick(template)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs text-muted-foreground">
                      {template.template_id}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => handleEditTemplate(e, template)}
                        className="h-6 w-6"
                      >
                        <Edit className="size-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => handleDeleteTemplate(e, template.id)}
                        className="h-6 w-6"
                      >
                        <Trash2 className="size-3 text-destructive" />
                      </Button>
                      <Badge
                        variant={
                          template.transaction_type === "income"
                            ? "default"
                            : template.transaction_type === "spending"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs ml-1"
                      >
                        {template.transaction_type}
                      </Badge>
                    </div>
                  </div>
                  <p className="font-medium text-sm">{template.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted-foreground">{template.category}</span>
                    <span className="font-mono text-sm font-medium">
                      ₹{template.amount.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>

      {/* Create Template Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="uppercase">Create Template</DialogTitle>
          </DialogHeader>
          <TemplateForm onSuccess={handleTemplateCreated} />
        </DialogContent>
      </Dialog>

      {/* Edit Template Dialog */}
      {editingTemplate && (
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="uppercase">Edit Template</DialogTitle>
            </DialogHeader>
            <TemplateForm
              onSuccess={handleTemplateUpdated}
              initialData={editingTemplate}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Use Template Dialog */}
      {selectedTemplate && (
        <TemplateUsageDialog
          template={selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
          onSuccess={handleTemplateUsed}
        />
      )}
    </>
  );
}
