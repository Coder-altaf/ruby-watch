"use client";

import { useEffect, useState, type ReactNode } from "react";

import { motion } from "framer-motion";
import { Crown, RefreshCw } from "lucide-react";

import { initializeDatabase } from "@/data/initialize";

import StoreProvider from "./StoreProvider";

// ==========================================
// TYPES
// ==========================================

interface AppProviderProps {
  children: ReactNode;
}

type AppStatus = "loading" | "ready" | "error";

// ==========================================
// APP PROVIDER
// ==========================================

export default function AppProvider({
  children,
}: AppProviderProps) {
  const [status, setStatus] =
    useState<AppStatus>("loading");

  const [error, setError] = useState("");

  // ========================================
  // INITIALIZE DATABASE
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const initializeApp = async () => {
      try {
        // Initialize database asynchronously.

        await Promise.resolve().then(() => {
          if (isMounted) {
            return initializeDatabase();
          }
        });

        if (!isMounted) return;

        setStatus("ready");
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to initialize Ruby Watch.",
        );

        setStatus("error");
      }
    };

    void initializeApp();

    // Prevent state updates after unmount.

    return () => {
      isMounted = false;
    };
  }, []);

  // ========================================
  // ERROR SCREEN
  // ========================================

  if (status === "error") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F5F1EC] px-5">
        <div className="w-full max-w-md rounded-2xl border border-[#DED9D3] bg-white p-8 text-center shadow-sm">
          <Crown
            size={42}
            className="mx-auto mb-5 text-[#D4A64E]"
          />

          <h1 className="font-serif text-3xl text-[#800020]">
            Something went wrong
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            {error}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mx-auto mt-6 flex items-center justify-center gap-2 rounded-md bg-[#800020] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#590016]"
          >
            <RefreshCw size={16} />

            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // PREMIUM LOADING SCREEN
  // ========================================

  if (status === "loading") {
    return (
      <div
        role="status"
        aria-label="Loading Ruby Watch"
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#0D0D0D]"
      >
        {/* Decorative circles */}

        <div className="pointer-events-none absolute h-[320px] w-[320px] rounded-full border border-[#D4A64E]/10" />

        <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full border border-[#D4A64E]/5" />

        {/* Brand content */}

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative flex flex-col items-center"
        >
          <Crown
            size={48}
            strokeWidth={1.3}
            className="mb-5 text-[#D4A64E]"
          />

          <h1 className="font-logo text-3xl tracking-[0.22em] text-[#D4A64E] sm:text-4xl">
            RUBY WATCH
          </h1>

          <p className="mt-3 text-[10px] tracking-[0.4em] text-white/50">
            TIME MEETS STYLE
          </p>

          {/* Gold loading spinner */}

          <div className="relative mt-10 h-10 w-10">
            <div className="absolute inset-0 rounded-full border border-[#D4A64E]/20" />

            <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#D4A64E] motion-reduce:animate-none" />
          </div>

          <p className="mt-5 text-[10px] uppercase tracking-[0.25em] text-white/40">
            Preparing your experience
          </p>
        </motion.div>
      </div>
    );
  }

  // ========================================
  // APPLICATION WITH REDUX STORE
  // ========================================

  return <StoreProvider>{children}</StoreProvider>;
}