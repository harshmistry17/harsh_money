"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import CuteRobotIcon from "@/components/icons/cute-robot";
import AuthGuard from "@/components/auth/auth-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import { CheckCircle, XCircle, Eye, EyeOff } from "lucide-react";

interface User {
  id: string;
  email: string;
  full_name: string;
  contact: string | null;
  role: "user" | "admin";
  is_verified: boolean;
  verification_date: string | null;
  status: number;
  created_at: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const supabase = createClient();
  const currentUser = getCurrentUser();

  useEffect(() => {
    if (currentUser) {
      fetchUsers();
    }
  }, []);

  const fetchUsers = async () => {
    if (!currentUser) return;

    const { data } = await supabase
      .from("m_users")
      .select("id, email, full_name, contact, role, is_verified, verification_date, status, created_at")
      .eq("status", 1)
      .order("created_at", { ascending: false });

    if (data) {
      setUsers(data);
    }
    setLoading(false);
  };

  const toggleRevealId = (userId: string) => {
    setRevealedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const maskUserId = (id: string) => {
    if (id.length <= 8) return "••••••••";
    return id.substring(0, 4) + "••••••••" + id.substring(id.length - 4);
  };

  const handleVerifyUser = async (userId: string) => {
    if (!currentUser) return;

    try {
      const { error } = await supabase
        .from("m_users")
        .update({
          is_verified: true,
          verification_date: new Date().toISOString()
        })
        .eq("id", userId);

      if (error) throw error;

      setMessage({ type: "success", text: "User verified successfully!" });
      fetchUsers();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to verify user" });
    }
  };

  const handleUnverifyUser = async (userId: string) => {
    if (!currentUser) return;

    if (!confirm("Are you sure you want to unverify this user?")) return;

    try {
      const { error } = await supabase
        .from("m_users")
        .update({
          is_verified: false,
          verification_date: null
        })
        .eq("id", userId);

      if (error) throw error;

      setMessage({ type: "success", text: "User unverified successfully!" });
      fetchUsers();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to unverify user" });
    }
  };

  if (loading) {
    return (
      <AuthGuard requireAdmin={true}>
        <DashboardPageLayout
          header={{
            title: "Users",
            description: "Manage user accounts and verification",
            icon: CuteRobotIcon,
          }}
        >
          <div className="flex items-center justify-center min-h-[400px]">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </DashboardPageLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard requireAdmin={true}>
      <DashboardPageLayout
        header={{
          title: "Users",
          description: "Manage user accounts and verification",
          icon: CuteRobotIcon,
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

        <div className="grid grid-cols-1 gap-4">
          {users.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                No users found.
              </CardContent>
            </Card>
          ) : (
            users.map((user) => (
              <Card key={user.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl font-display flex items-center gap-2">
                        {user.full_name}
                        {user.role === "admin" && (
                          <Badge variant="secondary" className="text-xs">
                            Admin
                          </Badge>
                        )}
                        {user.is_verified ? (
                          <Badge variant="default" className="text-xs bg-green-500">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-xs">
                            <XCircle className="w-3 h-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                      </CardTitle>
                    </div>
                    <div className="flex gap-2">
                      {!user.is_verified ? (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleVerifyUser(user.id)}
                          className="uppercase text-xs"
                        >
                          Verify
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUnverifyUser(user.id)}
                          className="uppercase text-xs"
                        >
                          Unverify
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
                    <div>
                      <span className="text-xs uppercase text-muted-foreground">User ID</span>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-xs">
                          {revealedIds.has(user.id) ? user.id : maskUserId(user.id)}
                        </p>
                        <button
                          onClick={() => toggleRevealId(user.id)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {revealedIds.has(user.id) ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div>
                      <span className="text-xs uppercase text-muted-foreground">Email</span>
                      <p className="font-medium">{user.email}</p>
                    </div>
                    <div>
                      <span className="text-xs uppercase text-muted-foreground">Contact</span>
                      <p className="font-medium">{user.contact || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-xs uppercase text-muted-foreground">Joined</span>
                      <p className="font-medium">
                        {new Date(user.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {user.is_verified && user.verification_date && (
                      <div>
                        <span className="text-xs uppercase text-muted-foreground">Verified On</span>
                        <p className="font-medium text-green-500">
                          {new Date(user.verification_date).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </DashboardPageLayout>
    </AuthGuard>
  );
}
