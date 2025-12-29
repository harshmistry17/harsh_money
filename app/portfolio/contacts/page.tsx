"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import EmailIcon from "@/components/icons/email";
import AuthGuard from "@/components/auth/auth-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import { Mail, Trash2, Send, Eye, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface ContactResponse {
  id: string;
  sender_name: string;
  sender_email: string;
  sender_message: string;
  is_read: boolean;
  reply_message: string | null;
  replied_at: string | null;
  created_at: string;
}

export default function PortfolioContactsPage() {
  const [responses, setResponses] = useState<ContactResponse[]>([]);
  const [selectedResponse, setSelectedResponse] = useState<ContactResponse | null>(null);
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "replied">("all");

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchResponses();
    }
  }, []);

  const fetchResponses = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_portfolio_contacts_responses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setResponses(data);
    }
  };

  const handleMarkAsRead = async (id: string, currentStatus: boolean) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("m_portfolio_contacts_responses")
        .update({ is_read: !currentStatus })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      setMessage({ type: "success", text: !currentStatus ? "Marked as read" : "Marked as unread" });
      fetchResponses();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to update" });
    }
  };

  const handleOpenReplyDialog = (response: ContactResponse) => {
    setSelectedResponse(response);
    setReplyMessage(response.reply_message || "");
    setIsReplyDialogOpen(true);

    // Mark as read when opening
    if (!response.is_read) {
      handleMarkAsRead(response.id, false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedResponse || !user) return;

    setLoading(true);
    setMessage(null);

    try {
      // Send email via Gmail SMTP
      const emailResponse = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: selectedResponse.sender_email,
          subject: `Re: Your message`,
          message: replyMessage,
          senderName: selectedResponse.sender_name,
        }),
      });

      const emailResult = await emailResponse.json();

      if (!emailResponse.ok) {
        throw new Error(emailResult.error || "Failed to send email");
      }

      // Save reply to database
      const { error } = await supabase
        .from("m_portfolio_contacts_responses")
        .update({
          reply_message: replyMessage,
          replied_at: new Date().toISOString(),
          is_read: true,
        })
        .eq("id", selectedResponse.id)
        .eq("user_id", user.id);

      if (error) throw error;

      setMessage({ type: "success", text: "Reply sent and saved successfully!" });
      setIsReplyDialogOpen(false);
      setReplyMessage("");
      setSelectedResponse(null);
      fetchResponses();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to send reply" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm("Are you sure you want to delete this message?")) return;

    try {
      const { error } = await supabase
        .from("m_portfolio_contacts_responses")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      setMessage({ type: "success", text: "Message deleted successfully!" });
      fetchResponses();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to delete message" });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredResponses = responses.filter((response) => {
    if (filter === "unread") return !response.is_read;
    if (filter === "replied") return response.replied_at !== null;
    return true;
  });

  const unreadCount = responses.filter((r) => !r.is_read).length;

  return (
    <AuthGuard requireAdmin={true}>
      <DashboardPageLayout
        header={{
          title: "Contact Responses",
          description: "Manage messages received from your portfolio",
          icon: EmailIcon,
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

        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            size="sm"
            className="uppercase text-xs"
            onClick={() => setFilter("all")}
          >
            All ({responses.length})
          </Button>
          <Button
            variant={filter === "unread" ? "default" : "outline"}
            size="sm"
            className="uppercase text-xs"
            onClick={() => setFilter("unread")}
          >
            Unread ({unreadCount})
          </Button>
          <Button
            variant={filter === "replied" ? "default" : "outline"}
            size="sm"
            className="uppercase text-xs"
            onClick={() => setFilter("replied")}
          >
            Replied ({responses.filter((r) => r.replied_at).length})
          </Button>
        </div>

        {filteredResponses.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              {filter === "all" && "No messages received yet"}
              {filter === "unread" && "No unread messages"}
              {filter === "replied" && "No replied messages"}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredResponses.map((response) => (
              <Card key={response.id} className={`flex flex-col ${!response.is_read ? "border-primary" : ""}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-sm truncate">{response.sender_name}</CardTitle>
                        {!response.is_read && (
                          <Badge variant="default" className="text-xs shrink-0">
                            New
                          </Badge>
                        )}
                        {response.replied_at && (
                          <Badge variant="secondary" className="text-xs shrink-0">
                            Replied
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                        <Mail className="w-3 h-3 shrink-0" />
                        <a
                          href={`mailto:${response.sender_email}`}
                          className="text-blue-500 hover:underline text-xs truncate"
                        >
                          {response.sender_email}
                        </a>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDate(response.created_at)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-3 pt-0">
                  <div className="flex-1">
                    <Label className="uppercase text-xs text-muted-foreground">Message</Label>
                    <p className="mt-1 text-sm whitespace-pre-wrap line-clamp-4">{response.sender_message}</p>
                  </div>

                  {response.reply_message && (
                    <div className="bg-accent/50 p-3 rounded">
                      <Label className="uppercase text-xs text-muted-foreground">Your Reply</Label>
                      <p className="mt-1 text-xs whitespace-pre-wrap line-clamp-2">{response.reply_message}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(response.replied_at!)}
                      </p>
                    </div>
                  )}
                </CardContent>

                {/* Card Footer */}
                <div className="border-t border-border p-3 mt-auto">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1 uppercase text-xs"
                      onClick={() => handleOpenReplyDialog(response)}
                    >
                      <Send className="w-3 h-3 mr-1" />
                      {response.reply_message ? "Edit" : "Reply"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleMarkAsRead(response.id, response.is_read)}
                    >
                      {response.is_read ? (
                        <EyeOff className="w-3 h-3" />
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(response.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Reply Dialog */}
        <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="uppercase">
                {selectedResponse?.reply_message ? "Edit Reply" : "Reply to Message"}
              </DialogTitle>
            </DialogHeader>
            {selectedResponse && (
              <div className="space-y-4">
                <div className="bg-accent p-4 rounded space-y-2">
                  <div>
                    <Label className="uppercase text-xs text-muted-foreground">From</Label>
                    <p className="text-sm">{selectedResponse.sender_name}</p>
                    <p className="text-xs text-muted-foreground">{selectedResponse.sender_email}</p>
                  </div>
                  <div>
                    <Label className="uppercase text-xs text-muted-foreground">Message</Label>
                    <p className="text-sm whitespace-pre-wrap">{selectedResponse.sender_message}</p>
                  </div>
                </div>

                <div>
                  <Label className="uppercase text-xs">Your Reply</Label>
                  <Textarea
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Type your reply here..."
                    rows={6}
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This will send an email to {selectedResponse.sender_email} via Gmail SMTP
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleSendReply}
                    className="flex-1 uppercase text-xs"
                    disabled={!replyMessage.trim() || loading}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {loading ? "Sending..." : "Send Reply"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsReplyDialogOpen(false);
                      setReplyMessage("");
                      setSelectedResponse(null);
                    }}
                    className="uppercase text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </DashboardPageLayout>
    </AuthGuard>
  );
}
