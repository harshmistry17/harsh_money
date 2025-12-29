"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const user = getCurrentUser();

    // Public routes
    const publicRoutes = ['/login', '/signup'];
    if (publicRoutes.includes(pathname)) {
      if (user) {
        // Redirect authenticated users away from login/signup
        router.push('/');
      }
      return;
    }

    // Require authentication
    if (!user || !user.is_verified) {
      router.push('/login');
      return;
    }

    // Check admin requirement (if any specific pages need admin-only access)
    if (requireAdmin && !isAdmin()) {
      router.push('/');
    }
  }, [pathname, router, requireAdmin]);

  return <>{children}</>;
}
