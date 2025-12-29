"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";

interface UserData {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "admin";
  profile_picture?: string | null;
}

export function useUser() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      const user = getCurrentUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const { data } = await supabase
        .from("m_users")
        .select("id, email, full_name, role, profile_picture")
        .eq("id", user.id)
        .single();

      if (data) {
        setUserData(data);
      } else {
        // Fallback to localStorage user data
        setUserData(user);
      }

      setLoading(false);
    };

    fetchUserData();
  }, []);

  return { userData, loading };
}
