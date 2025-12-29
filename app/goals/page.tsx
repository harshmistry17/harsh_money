"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import LockIcon from "@/components/icons/lock";
import AuthGuard from "@/components/auth/auth-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";

interface Goal {
  id: string;
  type: "goal" | "wishlist";
  title: string;
  value_cost: string | null;
  deadline: string | null;
  remark: string | null;
  dedication: string | null;
  clarity: number | null;
  created_at: string;
  updated_at: string;
}

const DEDICATION_LEVELS = [
  { value: "not_sure", label: "Not Sure" },
  { value: "low_flame", label: "Low Flame" },
  { value: "steady_fire", label: "Steady Fire" },
  { value: "strong_as_mountain", label: "Strong as a Mountain" },
  { value: "higher_than_sky", label: "Higher Than the Sky" },
  { value: "limitless", label: "Limitless" },
];

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [wishlists, setWishlists] = useState<Goal[]>([]);

  // Life Goal form state
  const [goalTitle, setGoalTitle] = useState("");
  const [goalValue, setGoalValue] = useState("");
  const [dedication, setDedication] = useState("");
  const [goalDeadline, setGoalDeadline] = useState("");
  const [clarity, setClarity] = useState("");

  // Wishlist form state
  const [wishlistTitle, setWishlistTitle] = useState("");
  const [cost, setCost] = useState("");
  const [remark, setRemark] = useState("");
  const [wishlistDeadline, setWishlistDeadline] = useState("");

  // Edit states
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editingWishlist, setEditingWishlist] = useState<Goal | null>(null);
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  const [isWishlistDialogOpen, setIsWishlistDialogOpen] = useState(false);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchGoals();
    }
  }, []);

  const fetchGoals = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_goal")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setGoals(data.filter((item) => item.type === "goal"));
      setWishlists(data.filter((item) => item.type === "wishlist"));
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await supabase.from("m_goal").insert({
      type: "goal",
      title: goalTitle,
      value_cost: goalValue || null,
      dedication,
      deadline: goalDeadline || null,
      clarity: clarity ? parseInt(clarity) : null,
      user_id: user.id,
    });

    setGoalTitle("");
    setGoalValue("");
    setDedication("");
    setGoalDeadline("");
    setClarity("");
    fetchGoals();
  };

  const handleAddWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await supabase.from("m_goal").insert({
      type: "wishlist",
      title: wishlistTitle,
      value_cost: cost || null,
      remark,
      deadline: wishlistDeadline || null,
      user_id: user.id,
    });

    setWishlistTitle("");
    setCost("");
    setRemark("");
    setWishlistDeadline("");
    fetchGoals();
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsGoalDialogOpen(true);
  };

  const handleEditWishlist = (wishlist: Goal) => {
    setEditingWishlist(wishlist);
    setIsWishlistDialogOpen(true);
  };

  const handleUpdateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal || !user) return;

    await supabase
      .from("m_goal")
      .update({
        title: editingGoal.title,
        value_cost: editingGoal.value_cost,
        dedication: editingGoal.dedication,
        deadline: editingGoal.deadline,
        clarity: editingGoal.clarity,
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingGoal.id)
      .eq("user_id", user.id);

    setIsGoalDialogOpen(false);
    setEditingGoal(null);
    fetchGoals();
  };

  const handleUpdateWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWishlist || !user) return;

    await supabase
      .from("m_goal")
      .update({
        title: editingWishlist.title,
        value_cost: editingWishlist.value_cost,
        remark: editingWishlist.remark,
        deadline: editingWishlist.deadline,
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingWishlist.id)
      .eq("user_id", user.id);

    setIsWishlistDialogOpen(false);
    setEditingWishlist(null);
    fetchGoals();
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (confirm("Are you sure you want to delete this?")) {
      await supabase.from("m_goal").delete().eq("id", id).eq("user_id", user.id);
      fetchGoals();
    }
  };

  const getDedicationColor = (dedication: string | null) => {
    switch (dedication) {
      case "limitless":
        return "text-violet-500 border-violet-500";
      case "higher_than_sky":
        return "text-purple-500 border-purple-500";
      case "strong_as_mountain":
        return "text-blue-500 border-blue-500";
      case "steady_fire":
        return "text-yellow-500 border-yellow-500";
      case "low_flame":
        return "text-orange-500 border-orange-500";
      case "not_sure":
        return "text-gray-500 border-gray-500";
      default:
        return "text-muted-foreground border-border";
    }
  };

  return (
    <AuthGuard>
      <DashboardPageLayout
        header={{
          title: "Goals",
          description: "Manage your life goals and wishlists",
          icon: LockIcon,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Life Goals Column */}
        <div className="flex flex-col gap-6">
          <h2 className="text-lg font-display uppercase">Life Goals</h2>
          <div className="grid grid-cols-2 gap-6">
            {/* Add Goal Form */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="text-sm uppercase">Add Goal</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddGoal} className="space-y-4">
                  <div>
                    <Label className="uppercase text-xs">Question/Title</Label>
                    <Input
                      value={goalTitle}
                      onChange={(e) => setGoalTitle(e.target.value)}
                      placeholder="What do you want to achieve?"
                      required
                    />
                  </div>

                  <div>
                    <Label className="uppercase text-xs">Answer/Value</Label>
                    <Input
                      type="text"
                      value={goalValue}
                      onChange={(e) => setGoalValue(e.target.value)}
                      placeholder="Target value (optional)"
                    />
                  </div>

                  <div>
                    <Label className="uppercase text-xs">Dedication Level</Label>
                    <Select value={dedication} onValueChange={setDedication} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select dedication" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEDICATION_LEVELS.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="uppercase text-xs">Clarity (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={clarity}
                      onChange={(e) => setClarity(e.target.value)}
                      placeholder="0-100"
                      required
                    />
                  </div>

                  <div>
                    <Label className="uppercase text-xs">Deadline (Optional)</Label>
                    <Input
                      type="date"
                      value={goalDeadline}
                      onChange={(e) => setGoalDeadline(e.target.value)}
                    />
                  </div>

                  <Button type="submit" className="uppercase text-xs w-full">
                    Add Goal
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Display Goals */}
            <div className="space-y-4">
              {goals.map((goal) => {
                const dedicationColor = getDedicationColor(goal.dedication);
                return (
                  <Card key={goal.id} className={`border-l-4 ${dedicationColor}`}>
                    <CardHeader className="pb-3 h-auto min-h-9">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <CardTitle className="text-2xl font-display leading-tight break-words flex-1 min-w-0">
                          {goal.title}
                        </CardTitle>
                        <div className="flex gap-1 flex-shrink-0">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEditGoal(goal)}
                            className="h-7 w-7"
                          >
                            <Edit className="size-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(goal.id)}
                            className="h-7 w-7 text-destructive"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs uppercase text-muted-foreground">
                          Dedication
                        </span>
                        <span className={`text-sm font-medium ${dedicationColor}`}>
                          {DEDICATION_LEVELS.find((d) => d.value === goal.dedication)?.label}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs uppercase text-muted-foreground">
                          Clarity
                        </span>
                        <span className="text-sm font-medium">
                          {goal.clarity}%
                        </span>
                      </div>
                      {goal.value_cost && (
                        <div className="flex flex-col gap-1">
                          <span className="text-xs uppercase text-muted-foreground">
                            Target Value
                          </span>
                          <span className="text-sm font-medium">
                            {goal.value_cost}
                          </span>
                        </div>
                      )}
                      {goal.deadline && (
                        <div className="flex flex-col gap-1">
                          <span className="text-xs uppercase text-muted-foreground">
                            Deadline
                          </span>
                          <span className="text-sm font-medium">
                            {new Date(goal.deadline).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              {goals.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  No goals yet. Create your first life goal!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Wishlist Column */}
        <div className="flex flex-col gap-6">
          <h2 className="text-lg font-display uppercase">Wishlists</h2>
          <div className="grid grid-cols-2 gap-6">
            {/* Add Wishlist Form */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="text-sm uppercase">Add Wishlist</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddWishlist} className="space-y-4">
                  <div>
                    <Label className="uppercase text-xs">Title</Label>
                    <Input
                      value={wishlistTitle}
                      onChange={(e) => setWishlistTitle(e.target.value)}
                      placeholder="What do you wish for?"
                      required
                    />
                  </div>

                  <div>
                    <Label className="uppercase text-xs">Cost</Label>
                    <Input
                      type="text"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                      placeholder="Estimated cost"
                      required
                    />
                  </div>

                  <div>
                    <Label className="uppercase text-xs">Remark</Label>
                    <Textarea
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="Why is this special to you?"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label className="uppercase text-xs">Deadline (Optional)</Label>
                    <Input
                      type="date"
                      value={wishlistDeadline}
                      onChange={(e) => setWishlistDeadline(e.target.value)}
                    />
                  </div>

                  <Button type="submit" className="uppercase text-xs w-full">
                    Add Wishlist
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Display Wishlists */}
            <div className="space-y-4">
              {wishlists.map((wishlist) => (
                <Card key={wishlist.id} className="border-l-4 border-amber-500">
                  <CardHeader className="pb-3 h-auto min-h-9">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <CardTitle className="text-2xl font-display leading-tight break-words flex-1 min-w-0">
                        {wishlist.title}
                      </CardTitle>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEditWishlist(wishlist)}
                          className="h-7 w-7"
                        >
                          <Edit className="size-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(wishlist.id)}
                          className="h-7 w-7 text-destructive"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs uppercase text-muted-foreground">
                        Cost
                      </span>
                      <span className="text-3xl font-bold text-amber-500">
                        {wishlist.value_cost}
                      </span>
                    </div>
                    {wishlist.remark && (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs uppercase text-muted-foreground">
                          Remark
                        </span>
                        <p className="text-sm text-muted-foreground italic">
                          "{wishlist.remark}"
                        </p>
                      </div>
                    )}
                    {wishlist.deadline && (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs uppercase text-muted-foreground">
                          Deadline
                        </span>
                        <span className="text-sm font-medium">
                          {new Date(wishlist.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}

              {wishlists.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  No wishlists yet. Add your first wish!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Goal Dialog */}
      {editingGoal && (
        <Dialog open={isGoalDialogOpen} onOpenChange={setIsGoalDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="uppercase text-sm">Edit Life Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateGoal} className="space-y-4">
              <div>
                <Label className="uppercase text-xs">Question/Title</Label>
                <Input
                  value={editingGoal.title}
                  onChange={(e) =>
                    setEditingGoal({ ...editingGoal, title: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Answer/Value</Label>
                <Input
                  type="text"
                  value={editingGoal.value_cost || ""}
                  onChange={(e) =>
                    setEditingGoal({
                      ...editingGoal,
                      value_cost: e.target.value || null,
                    })
                  }
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Dedication Level</Label>
                <Select
                  value={editingGoal.dedication || ""}
                  onValueChange={(value) =>
                    setEditingGoal({ ...editingGoal, dedication: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEDICATION_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="uppercase text-xs">Clarity (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={editingGoal.clarity || ""}
                  onChange={(e) =>
                    setEditingGoal({
                      ...editingGoal,
                      clarity: e.target.value ? parseInt(e.target.value) : null,
                    })
                  }
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Deadline</Label>
                <Input
                  type="date"
                  value={editingGoal.deadline || ""}
                  onChange={(e) =>
                    setEditingGoal({ ...editingGoal, deadline: e.target.value })
                  }
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="uppercase text-xs">
                  Update
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsGoalDialogOpen(false)}
                  className="uppercase text-xs"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Wishlist Dialog */}
      {editingWishlist && (
        <Dialog open={isWishlistDialogOpen} onOpenChange={setIsWishlistDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="uppercase text-sm">Edit Wishlist</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateWishlist} className="space-y-4">
              <div>
                <Label className="uppercase text-xs">Title</Label>
                <Input
                  value={editingWishlist.title}
                  onChange={(e) =>
                    setEditingWishlist({ ...editingWishlist, title: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Cost</Label>
                <Input
                  type="text"
                  value={editingWishlist.value_cost || ""}
                  onChange={(e) =>
                    setEditingWishlist({
                      ...editingWishlist,
                      value_cost: e.target.value || null,
                    })
                  }
                  required
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Remark</Label>
                <Textarea
                  value={editingWishlist.remark || ""}
                  onChange={(e) =>
                    setEditingWishlist({ ...editingWishlist, remark: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div>
                <Label className="uppercase text-xs">Deadline</Label>
                <Input
                  type="date"
                  value={editingWishlist.deadline || ""}
                  onChange={(e) =>
                    setEditingWishlist({ ...editingWishlist, deadline: e.target.value })
                  }
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="uppercase text-xs">
                  Update
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsWishlistDialogOpen(false)}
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
