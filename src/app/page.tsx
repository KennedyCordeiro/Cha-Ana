"use client";

import React, { useEffect, useState } from "react";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AuthCard } from "@/components/AuthCard";
import { GuestGiftList } from "@/components/GuestGiftList";
import { AUTH_STORAGE_KEY, type AuthSession } from "@/types/auth";

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthSession;
        if (parsed && (parsed.role === "guest" || parsed.role === "admin")) {
          setSession(parsed);
        }
      }
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } finally {
      setMounted(true);
    }
  }, []);

  const handleLogin = (newSession: AuthSession) => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newSession));
    setSession(newSession);
  };

  const handleLogout = () => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
  };

  // Evita Hydration Mismatch entre SSR e leitura inicial do localStorage
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5B7065] border-t-transparent" />
      </div>
    );
  }

  if (!session) {
    return <AuthCard onLogin={handleLogin} />;
  }

  if (session.role === "admin") {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return <GuestGiftList session={session} onLogout={handleLogout} />;
}
