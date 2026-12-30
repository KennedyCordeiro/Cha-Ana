"use client";

import React from "react";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function PageLoader({
  message = "Carregando...",
  fullScreen = false,
  className,
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 text-center",
        fullScreen ? "min-h-screen bg-background px-4" : "py-16 px-4",
        className
      )}
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-border border-t-primary border-r-terracotta"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface shadow-xs ring-1 ring-border"
        >
          <Home className="h-5 w-5 text-primary" />
        </motion.div>
      </div>

      {message && (
        <p className="text-sm font-medium text-muted">{message}</p>
      )}
    </div>
  );
}
