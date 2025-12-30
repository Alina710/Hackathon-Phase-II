"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import type { TodoStats, Category } from "@/lib/types";

interface DashboardContextValue {
  stats: TodoStats | null;
  setStats: (stats: TodoStats | null) => void;
  selectedCategory: Category | null;
  setSelectedCategory: (category: Category | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showAddTodoModal: boolean;
  setShowAddTodoModal: (show: boolean) => void;
  refreshStats: () => void;
}

export const DashboardContext = React.createContext<DashboardContextValue>({
  stats: null,
  setStats: () => {},
  selectedCategory: null,
  setSelectedCategory: () => {},
  searchQuery: "",
  setSearchQuery: () => {},
  showAddTodoModal: false,
  setShowAddTodoModal: () => {},
  refreshStats: () => {},
});

export function useDashboard() {
  const context = React.useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isLoading, signout, isMounted } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Dashboard state
  const [stats, setStats] = React.useState<TodoStats | null>(null);
  const [selectedCategory, setSelectedCategory] = React.useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [showAddTodoModal, setShowAddTodoModal] = React.useState(false);
  const [statsRefreshTrigger, setStatsRefreshTrigger] = React.useState(0);

  const refreshStats = React.useCallback(() => {
    setStatsRefreshTrigger((prev) => prev + 1);
  }, []);

  // Fetch stats
  React.useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        const response = await fetch("/api/proxy/todos/stats", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      }
    };

    fetchStats();
  }, [user, statsRefreshTrigger]);

  // Redirect if not authenticated
  React.useEffect(() => {
    if (isMounted && !isLoading && !user) {
      router.push("/signin");
    }
  }, [isMounted, isLoading, user, router]);

  const handleSignOut = async () => {
    await signout();
    router.push("/signin");
  };

  const handleCategoryFilter = (category: Category | null) => {
    setSelectedCategory(category);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleAddTodo = () => {
    setShowAddTodoModal(true);
  };

  // Show loading state - suppressHydrationWarning because isMounted differs server/client
  if (!isMounted || isLoading) {
    return (
      <div className="flex h-screen bg-background" suppressHydrationWarning>
        <div className="w-64 border-r p-4 space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-10 w-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </div>
        <div className="flex-1">
          <div className="h-16 border-b p-4">
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="p-6 space-y-4">
            <Skeleton className="h-8 w-48" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return null;
  }

  return (
    <DashboardContext.Provider
      value={{
        stats,
        setStats,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        showAddTodoModal,
        setShowAddTodoModal,
        refreshStats,
      }}
    >
      <div className="flex h-screen overflow-hidden bg-background">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex">
          <Sidebar
            stats={stats}
            onCategoryFilter={handleCategoryFilter}
            selectedCategory={selectedCategory}
            onAddTodo={handleAddTodo}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="absolute left-0 top-0 h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar
                stats={stats}
                onCategoryFilter={(cat) => {
                  handleCategoryFilter(cat);
                  setMobileMenuOpen(false);
                }}
                selectedCategory={selectedCategory}
                onAddTodo={() => {
                  handleAddTodo();
                  setMobileMenuOpen(false);
                }}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar
            user={user}
            onSignOut={handleSignOut}
            onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
            onSearch={handleSearch}
            onAddTodo={handleAddTodo}
            searchQuery={searchQuery}
          />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </DashboardContext.Provider>
  );
}
