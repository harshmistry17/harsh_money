"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import GearIcon from "@/components/icons/gear";
import AuthGuard from "@/components/auth/auth-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload } from "lucide-react";

export default function SettingsPage() {
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const supabase = createClient();
  const user = getCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, []);

  const fetchUserData = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_users")
      .select("full_name, contact, profile_picture")
      .eq("id", user.id)
      .single();

    if (data) {
      setFullName(data.full_name || "");
      setContact(data.contact || "");
      setProfilePicture(data.profile_picture || "");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setMessage({ type: "error", text: "Please select an image file" });
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: "error", text: "File size must be less than 5MB" });
        return;
      }
      setSelectedFile(file);
      setMessage(null);
    }
  };

  const handleUploadImage = async () => {
    if (!selectedFile || !user) return;

    setUploadingImage(true);
    setMessage(null);

    try {
      // Prepare form data
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("userId", user.id);

      // Add old file name if exists
      if (profilePicture) {
        const oldFileName = profilePicture.split("/").pop();
        if (oldFileName) {
          formData.append("oldFileName", oldFileName);
        }
      }

      // Upload via API route
      const response = await fetch("/api/upload-profile-picture", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to upload image");
      }

      const { publicUrl } = await response.json();

      setProfilePicture(publicUrl);
      setSelectedFile(null);
      setMessage({ type: "success", text: "Image uploaded successfully!" });
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to upload image" });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!user) return;

      const { error } = await supabase
        .from("m_users")
        .update({
          full_name: fullName,
          contact: contact || null,
          profile_picture: profilePicture || null,
        })
        .eq("id", user.id);

      if (error) throw error;

      // Update local storage
      const updatedUser = {
        ...user,
        full_name: fullName,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to update profile" });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!user) return;

      if (newPassword !== confirmPassword) {
        throw new Error("New passwords do not match");
      }

      if (newPassword.length < 6) {
        throw new Error("Password must be at least 6 characters long");
      }

      // Get current password hash
      const { data: userData } = await supabase
        .from("m_users")
        .select("password_hash")
        .eq("id", user.id)
        .single();

      if (!userData) throw new Error("User not found");

      // Verify current password
      const isValid = await verifyPassword(currentPassword, userData.password_hash);
      if (!isValid) {
        throw new Error("Current password is incorrect");
      }

      // Hash new password
      const newPasswordHash = await hashPassword(newPassword);

      // Update password
      const { error } = await supabase
        .from("m_users")
        .update({ password_hash: newPasswordHash })
        .eq("id", user.id);

      if (error) throw error;

      setMessage({ type: "success", text: "Password changed successfully!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to change password" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;

    const confirmDelete = confirm(
      "Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted."
    );

    if (!confirmDelete) return;

    const confirmAgain = confirm(
      "This is your final warning. Your account and ALL associated data (accounts, transactions, notes, goals, projects) will be PERMANENTLY DELETED. Are you absolutely sure?"
    );

    if (!confirmAgain) return;

    setLoading(true);
    setMessage(null);

    try {
      // Delete profile picture from storage if exists
      if (profilePicture) {
        const fileName = profilePicture.split("/").pop();
        if (fileName) {
          await supabase.storage
            .from("m_profile_pictures")
            .remove([`${user.id}/${fileName}`]);
        }
      }

      // Delete user record (CASCADE will delete all associated data)
      const { error } = await supabase
        .from("m_users")
        .delete()
        .eq("id", user.id);

      if (error) throw error;

      // Clear local storage and redirect to login
      localStorage.removeItem("user");
      router.push("/login");
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to delete account" });
      setLoading(false);
    }
  };

  return (
    <AuthGuard>
      <DashboardPageLayout
        header={{
          title: "Settings",
          description: "Manage your account settings",
          icon: GearIcon,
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profile Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm uppercase">Profile Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <Label className="uppercase text-xs">Full Name</Label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    required
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">Contact Number</Label>
                  <Input
                    type="tel"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+1234567890"
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">Profile Picture</Label>

                  {/* Current Profile Picture Preview */}
                  {profilePicture && (
                    <div className="mb-2 flex items-center gap-3">
                      <div className="relative w-20 h-20 rounded-full overflow-hidden bg-accent">
                        <Image
                          src={profilePicture}
                          alt="Profile"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">Current picture</span>
                    </div>
                  )}

                  {/* File Upload */}
                  <div className="flex gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      onClick={handleUploadImage}
                      disabled={!selectedFile || uploadingImage}
                      variant="secondary"
                      className="uppercase text-xs"
                    >
                      {uploadingImage ? (
                        "Uploading..."
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-1" />
                          Upload
                        </>
                      )}
                    </Button>
                  </div>
                  {selectedFile && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>

                <Button type="submit" className="w-full uppercase text-xs" disabled={loading}>
                  {loading ? "Updating..." : "Update Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm uppercase">Change Password</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <Label className="uppercase text-xs">Current Password</Label>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">New Password</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                  />
                </div>

                <div>
                  <Label className="uppercase text-xs">Confirm New Password</Label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    required
                  />
                </div>

                <Button type="submit" className="w-full uppercase text-xs" disabled={loading}>
                  {loading ? "Changing..." : "Change Password"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Delete Account */}
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-sm uppercase text-destructive">Danger Zone</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Once you delete your account, there is no going back. All your data will be permanently deleted.
              </p>
              <Button
                type="button"
                variant="destructive"
                className="w-full uppercase text-xs"
                onClick={handleDeleteAccount}
                disabled={loading}
              >
                Delete Account
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardPageLayout>
    </AuthGuard>
  );
}
