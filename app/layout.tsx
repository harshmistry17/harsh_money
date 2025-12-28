"use client";

import { Roboto_Mono } from "next/font/google";
import "./globals.css";
import { V0Provider } from "@/lib/v0-context";
import localFont from "next/font/local";
import { SidebarProvider } from "@/components/ui/sidebar";
import { MobileHeader } from "@/components/dashboard/mobile-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import mockDataJson from "@/mock.json";
import type { MockData } from "@/types/dashboard";
import { usePathname } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth";

const mockData = mockDataJson as MockData;

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

const rebelGrotesk = localFont({
  src: "../public/fonts/Rebels-Fett.woff2",
  variable: "--font-rebels",
  display: "swap",
});

const isV0 = process.env["VERCEL_URL"]?.includes("vusercontent.net") ?? false;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const user = getCurrentUser();
  const userIsAdmin = isAdmin();

  // Public routes where navbar should not be shown
  const publicRoutes = ['/login', '/signup'];
  const isPublicRoute = publicRoutes.includes(pathname);

  // Show navbar only if:
  // 1. User is logged in
  // 2. User is admin
  // 3. Not on a public route
  const showNavbar = user && userIsAdmin && !isPublicRoute;

  // Show user block only if user is logged in and not on public route
  const showUserBlock = user && !isPublicRoute;

  return (
    <html lang="en" className="dark">
      <head>
        <link
          rel="preload"
          href="/fonts/Rebels-Fett.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body
        className={`${rebelGrotesk.variable} ${robotoMono.variable} antialiased`}
      >
        <V0Provider isV0={isV0}>
          {showNavbar ? (
            <SidebarProvider>
              {/* Mobile Header - only visible on mobile */}
              <MobileHeader mockData={mockData} />

              {/* Desktop Layout */}
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-gap lg:px-sides">
                <div className="hidden lg:block col-span-2 top-0 relative">
                  <DashboardSidebar />
                </div>
                <div className="col-span-1 lg:col-span-10">{children}</div>
              </div>
            </SidebarProvider>
          ) : showUserBlock ? (
            // For regular users - show only user block with coming-soon page
            <div className="w-full">{children}</div>
          ) : (
            // For non-authenticated users (login/signup pages)
            <div className="w-full">{children}</div>
          )}
        </V0Provider>
      </body>
    </html>
  );
}
