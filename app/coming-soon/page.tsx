"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getCurrentUser, logout } from "@/lib/auth";
import Image from "next/image";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import DotsVerticalIcon from "@/components/icons/dots-vertical";
import LockIcon from "@/components/icons/lock";
import MonkeyIcon from "@/components/icons/monkey";
import GearIcon from "@/components/icons/gear";
import { createClient } from "@/lib/supabase/client";

export default function ComingSoonPage() {
  const router = useRouter();
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (user.role === 'admin') {
      router.push('/');
    }

    fetchProfilePicture();
  }, [router]);

  const fetchProfilePicture = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_users")
      .select("profile_picture")
      .eq("id", user.id)
      .single();

    if (data?.profile_picture) {
      setProfilePicture(data.profile_picture);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* User Block - Top Right */}
      <div className="w-full flex justify-end p-4">
        <Popover>
          <PopoverTrigger className="flex gap-0.5 group cursor-pointer">
            <div className="shrink-0 flex size-12 items-center justify-center rounded-lg bg-primary overflow-clip">
              <Image
                src={profilePicture || "/avatars/user_krimson.png"}
                alt={user?.full_name || "User"}
                width={120}
                height={120}
              />
            </div>
            <div className="pl-3 pr-1.5 pt-2 pb-1.5 flex bg-accent hover:bg-accent/75 items-center rounded group-data-[state=open]:bg-accent">
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate text-xl font-display">
                  {user?.full_name}
                </span>
                <span className="truncate text-xs uppercase opacity-50">
                  {user?.email}
                </span>
              </div>
              <DotsVerticalIcon className="ml-auto size-4" />
            </div>
          </PopoverTrigger>
          <PopoverContent
            className="w-56 p-0"
            side="bottom"
            align="end"
            sideOffset={4}
          >
            <div className="flex flex-col">
              <button
                onClick={() => router.push('/settings')}
                className="flex items-center px-4 py-2 text-sm hover:bg-accent"
              >
                <GearIcon className="mr-2 h-4 w-4" />
                Settings
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 text-sm hover:bg-accent text-red-500"
              >
                <LockIcon className="mr-2 h-4 w-4" />
                Logout
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Coming Soon Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="pt-12 pb-12">
            <div className="text-center space-y-6">
              <h1 className="text-6xl font-display uppercase text-muted-foreground">
                Coming Soon
              </h1>

              <p className="text-xl text-muted-foreground">
                Welcome, {user?.full_name}!
              </p>

              <p className="text-lg text-muted-foreground max-w-md mx-auto">
                The dashboard is currently under development. Check back soon for exciting updates!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
