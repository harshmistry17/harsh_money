"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import CuteRobotIcon from "@/components/icons/cute-robot";
import AuthGuard from "@/components/auth/auth-guard";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff, Edit, Archive, Trash2 } from "lucide-react";
import ExpenseOverviewCarousel from "@/components/accounts/expense-overview-carousel";

interface Account {
  id: string;
  account_name: string;
  account_color: string;
  initial_amount: number;
  current_amount: number;
  is_archived: boolean;
  account_type: "saving" | "general" | "primary" | "salary" | "offers" | "cash";
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAmounts, setShowAmounts] = useState<Record<string, boolean>>({});
  const [refreshTrigger, setRefreshTrigger] = useState(Date.now());

  // Form state
  const [accountName, setAccountName] = useState("");
  const [accountColor, setAccountColor] = useState("#3b82f6");
  const [initialAmount, setInitialAmount] = useState("");
  const [isArchived, setIsArchived] = useState(false);
  const [accountType, setAccountType] =
    useState<Account["account_type"]>("general");
  const [editingId, setEditingId] = useState<string | null>(null);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchAccounts();
    }
  }, []);

  const fetchAccounts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_account")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setAccounts(data);
    setLoading(false);
  };

  const resetForm = () => {
    setAccountName("");
    setAccountColor("#3b82f6");
    setInitialAmount("");
    setIsArchived(false);
    setAccountType("general");
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const payload = {
      account_name: accountName,
      account_color: accountColor,
      initial_amount: parseFloat(initialAmount),
      current_amount: parseFloat(initialAmount),
      is_archived: isArchived,
      account_type: accountType,
      user_id: user.id,
    };

    if (editingId) {
      await supabase.from("m_account").update(payload).eq("id", editingId).eq("user_id", user.id);
    } else {
      await supabase.from("m_account").insert(payload);
    }

    resetForm();
    fetchAccounts();
    setRefreshTrigger(Date.now()); // Trigger carousel refresh
  };

  const handleEdit = (a: Account) => {
    setAccountName(a.account_name);
    setAccountColor(a.account_color);
    setInitialAmount(a.initial_amount.toString());
    setIsArchived(a.is_archived);
    setAccountType(a.account_type);
    setEditingId(a.id);
  };

  const handleArchive = async (id: string, status: boolean) => {
    if (!user) return;
    await supabase
      .from("m_account")
      .update({ is_archived: !status })
      .eq("id", id)
      .eq("user_id", user.id);
    fetchAccounts();
    setRefreshTrigger(Date.now()); // Trigger carousel refresh
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm("Delete this account?")) return;
    await supabase.from("m_account").delete().eq("id", id).eq("user_id", user.id);
    fetchAccounts();
    setRefreshTrigger(Date.now()); // Trigger carousel refresh
  };

  const toggleShowAmount = (id: string) => {
    setShowAmounts((p) => ({ ...p, [id]: !p[id] }));
  };

  return (
    <AuthGuard>
      <DashboardPageLayout
        header={{
          title: "Accounts",
          description: "Manage your accounts",
          icon: CuteRobotIcon,
        }}
      >
      {/* ===== MAIN GRID ===== */}
      <div className="grid grid-cols-12 gap-6">

        {/* ===== COLUMN 1 (25%) FORM ===== */}
        <div className="col-span-12 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="uppercase text-lg">
                {editingId ? "Edit Account" : "Add Account"}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-4"
              >
                <div>
                  <Label className="uppercase text-xs">Account Name</Label>
                  <Input
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">Account Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={accountColor}
                      onChange={(e) => setAccountColor(e.target.value)}
                      className="w-14 p-1"
                    />
                    <Input
                      value={accountColor}
                      onChange={(e) => setAccountColor(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label className="uppercase text-xs">Initial Amount</Label>
                  <Input
                    type="number"
                    value={initialAmount}
                    onChange={(e) => setInitialAmount(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">Type</Label>
                  <Select
                    value={accountType}
                    onValueChange={(v) =>
                      setAccountType(v as Account["account_type"])
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="saving">Saving</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="primary">Primary</SelectItem>
                      <SelectItem value="salary">Salary</SelectItem>
                      <SelectItem value="offers">Offers</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-3">
                  <Switch
                    checked={isArchived}
                    onCheckedChange={setIsArchived}
                  />
                  <Label className="uppercase text-xs">Archive</Label>
                </div>

                <Button type="submit" className="w-full uppercase">
                  {editingId ? "Update" : "Add"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* ===== COLUMN 2 (25%) CARDS ===== */}
        <div className="col-span-12 lg:col-span-3">
          <div className="flex flex-col gap-4">
            {loading ? (
              <Card>
                <CardContent className="p-6 text-center">
                  Loading...
                </CardContent>
              </Card>
            ) : (
              accounts.map((a) => (
                <Card key={a.id} className="relative overflow-hidden">
                  {/* Color strip */}
                  <div
                    className="absolute left-0 top-0 h-full w-1"
                    style={{ backgroundColor: a.account_color }}
                  />

                  {/* Vertical type */}
                  <div className="absolute right-0 top-0 h-full flex items-center">
                    <span className="rotate-90 text-xs uppercase tracking-widest text-muted-foreground">
                      {a.account_type}
                    </span>
                  </div>

                  <CardHeader className="pl-6 pr-10 pb-2">
                    <div className="flex justify-between">
                      <CardTitle className="uppercase text-sm">
                        {a.account_name}
                      </CardTitle>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(a)}
                        >
                          <Edit className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleArchive(a.id, a.is_archived)}
                        >
                          <Archive className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(a.id)}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pl-6 pr-10">
                    <p className="text-xs uppercase text-muted-foreground">
                      Current Amount
                    </p>

                    {a.account_type === "saving" ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xl">
                          {showAmounts[a.id]
                            ? `₹${a.current_amount.toFixed(2)}`
                            : "••••••"}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => toggleShowAmount(a.id)}
                        >
                          {showAmounts[a.id] ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xl">
                        ₹{a.current_amount.toFixed(2)}
                      </span>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* ===== COLUMN 3 (50%) EXPENSE OVERVIEW ===== */}
        <div className="col-span-12 lg:col-span-6">
          <ExpenseOverviewCarousel refreshTrigger={refreshTrigger} />
        </div>

      </div>
    </DashboardPageLayout>
    </AuthGuard>
  );
}
