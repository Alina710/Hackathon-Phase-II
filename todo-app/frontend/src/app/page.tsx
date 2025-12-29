"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckSquare, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isMounted } = useAuth();

  useEffect(() => {
    if (isMounted && !isLoading) {
      if (isAuthenticated) {
        router.push("/dashboard");
      } else {
        router.push("/signin");
      }
    }
  }, [isAuthenticated, isLoading, isMounted, router]);

  // Show loading state while checking auth
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center bg-background"
      suppressHydrationWarning
    >
      <div className="flex flex-col items-center gap-4">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary">
            <CheckSquare className="w-7 h-7 text-primary-foreground" />
          </div>
          <span className="font-bold text-3xl">TaskFlow</span>
        </div>

        {/* Loading indicator */}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    </main>
  );
}
