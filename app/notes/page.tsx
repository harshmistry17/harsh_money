"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import LockIcon from "@/components/icons/lock";
import AuthGuard from "@/components/auth/auth-guard";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Edit, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";

interface Note {
  id: string;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchNotes();
    }
  }, []);

  const fetchNotes = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_notes")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setNotes(data);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await supabase.from("m_notes").insert({
      title,
      description,
      user_id: user.id,
    });

    setTitle("");
    setDescription("");
    fetchNotes();
  };

  const handleEdit = (note: Note) => {
    setEditingNote(note);
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingNote || !user) return;

    await supabase
      .from("m_notes")
      .update({
        title: editingNote.title,
        description: editingNote.description,
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingNote.id)
      .eq("user_id", user.id);

    setIsEditDialogOpen(false);
    setEditingNote(null);
    fetchNotes();
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (confirm("Are you sure you want to delete this note?")) {
      await supabase.from("m_notes").delete().eq("id", id).eq("user_id", user.id);
      fetchNotes();
    }
  };

  return (
    <AuthGuard>
      <DashboardPageLayout
        header={{
          title: "Notes",
          description: "Manage your notes",
          icon: LockIcon,
      }}
    >
      {/* 12-column layout */}
      <div className="grid grid-cols-12 gap-6">
        {/* LEFT: Add Note Form (25%) */}
        <div className="col-span-12 lg:col-span-3">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="text-sm uppercase">Add Note</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <Label className="uppercase text-xs">Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Note title"
                    required
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Note description"
                    rows={4}
                  />
                </div>

                <Button type="submit" className="w-full uppercase text-xs">
                  Add Note
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: Notes Display (75%) */}
        <div className="col-span-12 lg:col-span-9">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {notes.map((note) => (
              <Card key={note.id}>
                <CardHeader className="pb-3 h-auto min-h-9">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <CardTitle className="text-xl font-display leading-tight break-words flex-1 min-w-0">
                      {note.title}
                    </CardTitle>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(note)}
                        className="h-7 w-7"
                      >
                        <Edit className="size-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(note.id)}
                        className="h-7 w-7 text-destructive"
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {note.description}
                  </p>
                </CardContent>
                <CardFooter className="justify-end pt-3">
                  <span className="text-xs text-muted-foreground">
                    {new Date(note.created_at).toLocaleDateString()}
                  </span>
                </CardFooter>
              </Card>
            ))}

            {notes.length === 0 && (
              <div className="col-span-full text-center text-muted-foreground py-12">
                No notes yet. Create your first note!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      {editingNote && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="uppercase text-sm">
                Edit Note
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <Label className="uppercase text-xs">Title</Label>
                <Input
                  value={editingNote.title}
                  onChange={(e) =>
                    setEditingNote({ ...editingNote, title: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Description</Label>
                <Textarea
                  value={editingNote.description}
                  onChange={(e) =>
                    setEditingNote({
                      ...editingNote,
                      description: e.target.value,
                    })
                  }
                  rows={4}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="uppercase text-xs">
                  Update
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  className="uppercase text-xs"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </DashboardPageLayout>
    </AuthGuard>
  );
}
