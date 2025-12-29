"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import CuteRobotIcon from "@/components/icons/cute-robot";
import AuthGuard from "@/components/auth/auth-guard";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import Image from "next/image";
import { Upload, Plus, X, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PortfolioGames from "@/components/portfolio/portfolio-games";

interface SocialLink {
  title: string;
  url: string;
}

interface Experience {
  company: string;
  start_month: number;
  start_year: number;
  end_month: number | null;
  end_year: number | null;
  is_current_position: boolean;
  role: string;
  description: string;
}

interface PortfolioProfile {
  id: string;
  user_id: string;
  name: string;
  role: string | null;
  bio: string | null;
  profile_picture: string | null;
  contact: string | null;
  email: string;
  location: string | null;
  social_links: SocialLink[];
  experience: Experience[];
  skill_tags: string | null;
  resume_link: string | null;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function PortfolioProfilePage() {
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skillTags, setSkillTags] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [resumeLink, setResumeLink] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Social Link Dialog
  const [isSocialDialogOpen, setIsSocialDialogOpen] = useState(false);
  const [socialTitle, setSocialTitle] = useState("");
  const [socialUrl, setSocialUrl] = useState("");

  // Experience Dialog
  const [isExpDialogOpen, setIsExpDialogOpen] = useState(false);
  const [expCompany, setExpCompany] = useState("");
  const [expStartMonth, setExpStartMonth] = useState(1);
  const [expStartYear, setExpStartYear] = useState(new Date().getFullYear());
  const [expEndMonth, setExpEndMonth] = useState<number | null>(null);
  const [expEndYear, setExpEndYear] = useState<number | null>(null);
  const [expRole, setExpRole] = useState("");
  const [expDescription, setExpDescription] = useState("");
  const [expIsCurrentPosition, setExpIsCurrentPosition] = useState(false);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchProfileData();
    }
  }, []);

  const fetchProfileData = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_portfolio_profile")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (data) {
      setProfile(data);
      setName(data.name || "");
      setRole(data.role || "");
      setBio(data.bio || "");
      setProfilePicture(data.profile_picture || "");
      setContact(data.contact || "");
      setEmail(data.email || "");
      setLocation(data.location || "");
      setSocialLinks(data.social_links || []);
      setExperience(data.experience || []);
      setSkillTags(data.skill_tags ? data.skill_tags.split(",").filter(Boolean) : []);
      setResumeLink(data.resume_link || "");
    } else {
      // Initialize with user email
      const { data: userData } = await supabase
        .from("m_users")
        .select("email, full_name")
        .eq("id", user.id)
        .single();

      if (userData) {
        setEmail(userData.email);
        setName(userData.full_name || "");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setMessage({ type: "error", text: "Please select an image file" });
        return;
      }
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
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("userId", user.id);

      if (profilePicture) {
        const oldFileName = profilePicture.split("/").pop();
        if (oldFileName) {
          formData.append("oldFileName", oldFileName);
        }
      }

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

  const handleSkillInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (value.endsWith(",")) {
      const newTag = value.slice(0, -1).trim();
      if (newTag && !skillTags.includes(newTag)) {
        setSkillTags([...skillTags, newTag]);
      }
      setSkillInput("");
    } else {
      setSkillInput(value);
    }
  };

  const removeSkillTag = (tagToRemove: string) => {
    setSkillTags(skillTags.filter(tag => tag !== tagToRemove));
  };

  const handleAddSocialLink = () => {
    if (socialTitle && socialUrl) {
      setSocialLinks([...socialLinks, { title: socialTitle, url: socialUrl }]);
      setSocialTitle("");
      setSocialUrl("");
      setIsSocialDialogOpen(false);
    }
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index));
  };

  const handleAddExperience = () => {
    // Validate: if not current position, end date is required
    if (!expIsCurrentPosition && (!expEndMonth || !expEndYear)) {
      return; // Don't add if end date is missing and not current position
    }

    if (expCompany && expRole) {
      const newExp: Experience = {
        company: expCompany,
        start_month: expStartMonth,
        start_year: expStartYear,
        end_month: expIsCurrentPosition ? null : expEndMonth,
        end_year: expIsCurrentPosition ? null : expEndYear,
        is_current_position: expIsCurrentPosition,
        role: expRole,
        description: expDescription,
      };
      setExperience([...experience, newExp]);
      resetExpForm();
      setIsExpDialogOpen(false);
    }
  };

  const removeExperience = (index: number) => {
    setExperience(experience.filter((_, i) => i !== index));
  };

  const resetExpForm = () => {
    setExpCompany("");
    setExpStartMonth(1);
    setExpStartYear(new Date().getFullYear());
    setExpEndMonth(null);
    setExpEndYear(null);
    setExpRole("");
    setExpDescription("");
    setExpIsCurrentPosition(false);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!user) return;

      const profileData = {
        user_id: user.id,
        name,
        role: role || null,
        bio: bio || null,
        profile_picture: profilePicture || null,
        contact: contact || null,
        email,
        location: location || null,
        social_links: socialLinks,
        experience,
        skill_tags: skillTags.join(","),
        resume_link: resumeLink || null,
      };

      if (profile) {
        const { error } = await supabase
          .from("m_portfolio_profile")
          .update(profileData)
          .eq("id", profile.id)
          .eq("user_id", user.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("m_portfolio_profile")
          .insert(profileData);

        if (error) throw error;
      }

      setMessage({ type: "success", text: "Profile updated successfully!" });
      fetchProfileData();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to update profile" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard requireAdmin={true}>
      <DashboardPageLayout
        header={{
          title: "Portfolio Profile",
          description: "Manage your public portfolio profile",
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

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Portfolio (75%) */}
          <div className="lg:col-span-3">
            <form onSubmit={handleUpdateProfile}>
              <Card>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Profile Picture, Skills, Experience */}
                    <div className="space-y-6">
                      {/* Profile Picture */}
                      <div className="space-y-4">
                        <h3 className="text-sm uppercase font-medium">Profile Picture</h3>
                        {profilePicture && (
                          <div className="relative w-32 h-32 rounded-full overflow-hidden bg-accent mx-auto">
                            <Image
                              src={profilePicture}
                              alt="Profile"
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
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
                            {uploadingImage ? "..." : <Upload className="w-4 h-4" />}
                          </Button>
                        </div>
                        {selectedFile && (
                          <p className="text-xs text-muted-foreground">
                            {selectedFile.name}
                          </p>
                        )}
                      </div>

                      <div className="border-t border-border pt-6" />

                      {/* Skills */}
                      <div className="space-y-4">
                        <h3 className="text-sm uppercase font-medium">Skills</h3>
                        <Input
                          value={skillInput}
                          onChange={handleSkillInput}
                          placeholder="Type skill and press comma..."
                        />
                        <div className="flex flex-wrap gap-2">
                          {skillTags.map((tag, index) => (
                            <div
                              key={index}
                              className="bg-accent px-3 py-1 rounded-full text-xs flex items-center gap-2"
                            >
                              {tag}
                              <button
                                type="button"
                                onClick={() => removeSkillTag(tag)}
                                className="hover:text-red-500"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-border pt-6" />

                      {/* Experience */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm uppercase font-medium">Experience</h3>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="uppercase text-xs"
                            onClick={() => setIsExpDialogOpen(true)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="space-y-3">
                          {experience.map((exp, index) => (
                            <div
                              key={index}
                              className="p-3 bg-accent rounded space-y-2"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm">{exp.role}</h4>
                                  <p className="text-xs text-muted-foreground">{exp.company}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {MONTHS[exp.start_month - 1]} {exp.start_year} - {
                                      exp.end_month && exp.end_year
                                        ? `${MONTHS[exp.end_month - 1]} ${exp.end_year}`
                                        : "Present"
                                    }
                                  </p>
                                  {exp.description && (
                                    <p className="text-xs mt-2">{exp.description}</p>
                                  )}
                                </div>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => removeExperience(index)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                          {experience.length === 0 && (
                            <p className="text-xs text-muted-foreground text-center py-4">
                              No experience added yet
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Basic Info, Social Links, Resume */}
                    <div className="space-y-6">
                      {/* Basic Information */}
                      <div className="space-y-4">
                        <h3 className="text-sm uppercase font-medium">Basic Information</h3>
                        <div className="space-y-3">
                          <div>
                            <Label className="uppercase text-xs">Name</Label>
                            <Input
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Your name"
                              required
                            />
                          </div>

                          <div>
                            <Label className="uppercase text-xs">Role</Label>
                            <Input
                              value={role}
                              onChange={(e) => setRole(e.target.value)}
                              placeholder="e.g., Game Developer"
                            />
                          </div>

                          <div>
                            <Label className="uppercase text-xs">Email</Label>
                            <Input
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="your@email.com"
                              required
                            />
                          </div>

                          <div>
                            <Label className="uppercase text-xs">Contact</Label>
                            <Input
                              type="tel"
                              value={contact}
                              onChange={(e) => setContact(e.target.value)}
                              placeholder="+1234567890"
                            />
                          </div>

                          <div>
                            <Label className="uppercase text-xs">Location</Label>
                            <Input
                              value={location}
                              onChange={(e) => setLocation(e.target.value)}
                              placeholder="City, Country"
                            />
                          </div>

                          <div>
                            <Label className="uppercase text-xs">Bio</Label>
                            <Textarea
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              placeholder="Tell us about yourself..."
                              rows={4}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-border pt-6" />

                      {/* Social Links */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm uppercase font-medium">Social Links</h3>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="uppercase text-xs"
                            onClick={() => setIsSocialDialogOpen(true)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="space-y-2">
                          {socialLinks.map((link, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-2 bg-accent rounded"
                            >
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{link.title}</p>
                                <a
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-blue-500 hover:underline truncate block"
                                >
                                  {link.url}
                                </a>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                onClick={() => removeSocialLink(index)}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                          {socialLinks.length === 0 && (
                            <p className="text-xs text-muted-foreground text-center py-4">
                              No social links added yet
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-border pt-6" />

                      {/* Resume Link */}
                      <div className="space-y-4">
                        <h3 className="text-sm uppercase font-medium">Resume</h3>
                        <Input
                          type="url"
                          value={resumeLink}
                          onChange={(e) => setResumeLink(e.target.value)}
                          placeholder="https://example.com/resume.pdf"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-border">
                    <Button type="submit" className="w-full uppercase text-xs" disabled={loading}>
                      {loading ? "Updating..." : "Update Profile"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </div>

          {/* Right: Games (25%) */}
          <div className="lg:col-span-1">
            <PortfolioGames />
          </div>
        </div>

        {/* Social Link Dialog */}
        <Dialog open={isSocialDialogOpen} onOpenChange={setIsSocialDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="uppercase">Add Social Link</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="uppercase text-xs">Title</Label>
                <Input
                  value={socialTitle}
                  onChange={(e) => setSocialTitle(e.target.value)}
                  placeholder="e.g., GitHub, LinkedIn, Twitter"
                />
              </div>
              <div>
                <Label className="uppercase text-xs">URL</Label>
                <Input
                  type="url"
                  value={socialUrl}
                  onChange={(e) => setSocialUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleAddSocialLink}
                  className="flex-1 uppercase text-xs"
                  disabled={!socialTitle || !socialUrl}
                >
                  Add Link
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsSocialDialogOpen(false);
                    setSocialTitle("");
                    setSocialUrl("");
                  }}
                  className="uppercase text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Experience Dialog */}
        <Dialog open={isExpDialogOpen} onOpenChange={setIsExpDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="uppercase">Add Experience</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="uppercase text-xs">Company Name</Label>
                  <Input
                    value={expCompany}
                    onChange={(e) => setExpCompany(e.target.value)}
                    placeholder="Company name"
                  />
                </div>
                <div>
                  <Label className="uppercase text-xs">Role</Label>
                  <Input
                    value={expRole}
                    onChange={(e) => setExpRole(e.target.value)}
                    placeholder="Your role"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label className="uppercase text-xs">Start Month</Label>
                  <select
                    value={expStartMonth}
                    onChange={(e) => setExpStartMonth(Number(e.target.value))}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {MONTHS.map((month, index) => (
                      <option key={index} value={index + 1}>{month}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="uppercase text-xs">Start Year</Label>
                  <Input
                    type="number"
                    value={expStartYear}
                    onChange={(e) => setExpStartYear(Number(e.target.value))}
                    min={1900}
                    max={2100}
                  />
                </div>
                <div>
                  <Label className="uppercase text-xs">End Month</Label>
                  <select
                    value={expEndMonth || ""}
                    onChange={(e) => setExpEndMonth(e.target.value ? Number(e.target.value) : null)}
                    disabled={expIsCurrentPosition}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm disabled:opacity-50"
                  >
                    <option value="">-</option>
                    {MONTHS.map((month, index) => (
                      <option key={index} value={index + 1}>{month}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="uppercase text-xs">End Year</Label>
                  <Input
                    type="number"
                    value={expEndYear || ""}
                    onChange={(e) => setExpEndYear(e.target.value ? Number(e.target.value) : null)}
                    disabled={expIsCurrentPosition}
                    min={1900}
                    max={2100}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="current-position"
                  checked={expIsCurrentPosition}
                  onChange={(e) => setExpIsCurrentPosition(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="current-position" className="uppercase text-xs cursor-pointer">
                  I currently work here
                </Label>
              </div>

              <div>
                <Label className="uppercase text-xs">Description</Label>
                <Textarea
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  placeholder="Describe your role and responsibilities..."
                  rows={4}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleAddExperience}
                  className="flex-1 uppercase text-xs"
                  disabled={!expCompany || !expRole || (!expIsCurrentPosition && (!expEndMonth || !expEndYear))}
                >
                  Add Experience
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsExpDialogOpen(false);
                    resetExpForm();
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
