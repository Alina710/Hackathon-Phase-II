"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Separator } from "@/components/ui/separator";
import { categoryConfig, type Category } from "@/lib/constants";
import type { TodoStats } from "@/lib/types";

interface SidebarProps {
  stats?: TodoStats | null;
  onCategoryFilter?: (category: Category | null) => void;
  selectedCategory?: Category | null;
  onAddTodo?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const navItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Tasks",
    href: "/todos",
    icon: CheckSquare,
  },
];

export function Sidebar({
  stats,
  onCategoryFilter,
  selectedCategory,
  onAddTodo,
  collapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-card border-r transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
              <CheckSquare className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">TaskFlow</span>
          </Link>
        )}
        {collapsed && (
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary mx-auto">
            <CheckSquare className="w-5 h-5 text-primary-foreground" />
          </div>
        )}
        {onToggleCollapse && !collapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && onToggleCollapse && (
        <div className="flex justify-center py-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Quick Add Button */}
      {!collapsed && onAddTodo && (
        <div className="px-4 py-4">
          <Button onClick={onAddTodo} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                collapsed && "justify-center"
              )}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{item.title}</span>}
            </Link>
          );
        })}

        {!collapsed && (
          <>
            <Separator className="my-4" />

            {/* Categories */}
            <div className="px-3 py-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Categories
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => onCategoryFilter?.(null)}
                  className={cn(
                    "flex items-center justify-between w-full px-2 py-1.5 rounded-md text-sm transition-colors",
                    selectedCategory === null
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <span>All Categories</span>
                  {stats && (
                    <span className="text-xs">{stats.active}</span>
                  )}
                </button>
                {Object.entries(categoryConfig).map(([key, config]) => {
                  const category = key as Category;
                  const count = stats?.by_category[category] || 0;
                  const Icon = config.icon;

                  return (
                    <button
                      key={category}
                      onClick={() => onCategoryFilter?.(category)}
                      className={cn(
                        "flex items-center justify-between w-full px-2 py-1.5 rounded-md text-sm transition-colors",
                        selectedCategory === category
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={cn("h-4 w-4", config.color)} />
                        <span>{config.label}</span>
                      </div>
                      <span className="text-xs">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </nav>

      {/* Stats Footer */}
      {!collapsed && stats && (
        <div className="p-4 border-t">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{stats.active}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.completed}</p>
              <p className="text-xs text-muted-foreground">Done</p>
            </div>
          </div>
          {stats.overdue > 0 && (
            <div className="mt-3 p-2 rounded-md bg-destructive/10 text-destructive text-center">
              <p className="text-sm font-medium">{stats.overdue} overdue</p>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
