"use client";

import * as React from "react";
import { useState, useEffect } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import AtomIcon from "@/components/icons/atom";
import BracketsIcon from "@/components/icons/brackets";
import ProcessorIcon from "@/components/icons/proccesor";
import CuteRobotIcon from "@/components/icons/cute-robot";
import EmailIcon from "@/components/icons/email";
import GearIcon from "@/components/icons/gear";
import { Banknote } from "lucide-react";
import DotsVerticalIcon from "@/components/icons/dots-vertical";
import { Bullet } from "@/components/ui/bullet";
import LockIcon from "@/components/icons/lock";
import Image from "next/image";
import { useIsV0 } from "@/lib/v0-context";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/lib/hooks/useUser";
import { logout, isAdmin } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";

// This is sample data for the sidebar
const data = {
  navMain: [
    {
      title: "Tools",
      items: [
        {
          title: "Overview",
          url: "/",
          icon: BracketsIcon,
          isActive: true,
        },
        {
          title: "Transactions",
          url: "/transactions",
          icon: AtomIcon,
          isActive: false,
        },
        {
          title: "Fixed Transaction",
          url: "/fixed-transactions",
          icon: ProcessorIcon,
          isActive: false,
        },
        {
          title: "Accounts",
          url: "/accounts",
          icon: CuteRobotIcon,
          isActive: false,
        },
        {
          title: "Projects",
          url: "/projects",
          icon: EmailIcon,
          isActive: false,
        },
        {
          title: "Goals",
          url: "/goals",
          icon: GearIcon,
          isActive: false,
        },
        {
          title: "Notes",
          url: "/notes",
          icon: LockIcon,
          isActive: false,
        },
      ],
    },
  ],
  portfolio: {
    title: "Portfolio",
    items: [
      {
        title: "Profile",
        url: "/portfolio/profile",
        icon: CuteRobotIcon,
        isActive: false,
      },
      {
        title: "Projects",
        url: "/portfolio/projects",
        icon: ProcessorIcon,
        isActive: false,
      },
      {
        title: "Contacts",
        url: "/portfolio/contacts",
        icon: EmailIcon,
        isActive: false,
      },
    ],
  },
  desktop: {
    title: "Desktop (Online)",
    status: "online",
  },
  user: {
    name: "Harsh Mistry",
    email: "harsh@example.com",
    avatar: "/avatars/user_krimson.png",
  },
};

function ClockWidget() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour12: true,
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    const dayOfWeek = date.toLocaleDateString("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
    });
    const restOfDate = date.toLocaleDateString("en-US", {
      timeZone: "Asia/Kolkata",
      month: "short",
      day: "numeric",
    });
    return { dayOfWeek, restOfDate };
  };

  const dateInfo = formatDate(currentTime);

  return (
    <Card className="w-full">
      <CardContent className="bg-accent/30 flex flex-col gap-2 text-xs font-medium uppercase">
        <div className="flex justify-between items-center opacity-50">
          <span>{dateInfo.dayOfWeek}</span>
          <span>{dateInfo.restOfDate}</span>
        </div>
        <div className="text-center">
          <div className="text-2xl font-display" suppressHydrationWarning>
            {formatTime(currentTime)}
          </div>
        </div>
        <div className="flex justify-center">
          <Badge variant="secondary" className="bg-accent text-[10px]">
            Gujarat, India
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardSidebar({
  className,
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const isV0 = useIsV0();
  const { userData } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const userIsAdmin = isAdmin();

  // Check if a nav item is active based on current pathname
  const isNavActive = (url: string) => {
    if (url === "/") {
      return pathname === "/";
    }
    return pathname === url || pathname.startsWith(url + "/");
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <Sidebar {...props} className={cn("py-sides flex flex-col", className)}>
      <SidebarHeader className="rounded-t-lg flex gap-3 flex-row rounded-b-none shrink-0">
        <div className="flex overflow-clip size-12 shrink-0 items-center justify-center rounded bg-sidebar-primary-foreground/10 transition-colors group-hover:bg-sidebar-primary text-sidebar-primary-foreground">
          <Banknote className="size-10 group-hover:scale-[1.7] origin-top-left transition-transform" />
        </div>
        <div className="grid flex-1 text-left text-sm leading-tight">
          <span className="text-2xl font-display">M.O.N.E.Y.</span>
          <span className="text-xs uppercase">Personal Management App</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Clock Widget */}
        <div className="px-2 pt-2">
          <ClockWidget />
        </div>

        {data.navMain.map((group, i) => (
          <SidebarGroup
            className={cn(i === 0 && "rounded-t-none")}
            key={group.title}
          >
            <SidebarGroupLabel>
              <Bullet className="mr-2" />
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                    <SidebarMenuItem
                      key={item.title}
                      className={cn(isV0 && "pointer-events-none")}
                    >
                      <SidebarMenuButton asChild isActive={isNavActive(item.url)}>
                        <a href={item.url}>
                          <item.icon className="size-5" />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {/* Admin Only Sections */}
        {userIsAdmin && (
          <>
            {/* Admin Section */}
            <SidebarGroup>
              <SidebarGroupLabel>
                <Bullet className="mr-2" />
                Admin
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem className={cn(isV0 && "pointer-events-none")}>
                    <SidebarMenuButton asChild isActive={isNavActive("/users")}>
                      <a href="/users">
                        <CuteRobotIcon className="size-5" />
                        <span>Users</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {/* Portfolio Section */}
            <SidebarGroup>
              <SidebarGroupLabel>
                <Bullet className="mr-2" />
                {data.portfolio.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {data.portfolio.items.map((item) => (
                    <SidebarMenuItem
                      key={item.title}
                      className={cn(isV0 && "pointer-events-none")}
                    >
                      <SidebarMenuButton asChild isActive={isNavActive(item.url)}>
                        <a href={item.url}>
                          <item.icon className="size-5" />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="p-0 shrink-0 border-t border-border">
        <SidebarGroup>
          <SidebarGroupLabel>
            <Bullet className="mr-2" />
            User
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <Popover>
                  <PopoverTrigger className="flex gap-0.5 w-full group cursor-pointer">
                    <div className="shrink-0 flex size-14 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground overflow-clip">
                      <Image
                        src={userData?.profile_picture || data.user.avatar}
                        alt={userData?.full_name || data.user.name}
                        width={120}
                        height={120}
                      />
                    </div>
                    <div className="group/item pl-3 pr-1.5 pt-2 pb-1.5 flex-1 flex bg-sidebar-accent hover:bg-sidebar-accent-active/75 items-center rounded group-data-[state=open]:bg-sidebar-accent-active group-data-[state=open]:hover:bg-sidebar-accent-active group-data-[state=open]:text-sidebar-accent-foreground">
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate text-xl font-display">
                          {userData?.full_name || data.user.name}
                        </span>
                        <span className="truncate text-xs uppercase opacity-50 group-hover/item:opacity-100">
                          {userData?.email || data.user.email}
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
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
