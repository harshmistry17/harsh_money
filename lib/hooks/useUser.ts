"use client";

import { useEffect, useState } from "react";

interface UserData {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "admin";
}

// Hardcoded user data - no authentication required
const HARDCODED_USER: UserData = {
  id: "harsh-mistry-001",
  email: "hpmistry99@gmail.com",
  full_name: "Harsh Mistry",
  role: "admin",
};

export function useUser() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simply return the hardcoded user
    setUserData(HARDCODED_USER);
    setLoading(false);
  }, []);

  return { userData, loading };
}
