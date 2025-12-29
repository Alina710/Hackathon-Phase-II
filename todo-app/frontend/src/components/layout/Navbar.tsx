"use client";

import * as React from "react";
import { Menu, Search, Plus, Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ThemeToggle } from "./ThemeToggle";
import { UserNav } from "./UserNav";
import type { User } from "@/lib/types";

interface NavbarProps {
  user: User | null;
  onSignOut: () => void;
  onMenuToggle?: () => void;
  onSearch?: (query: string) => void;
  onAddTodo?: () => void;
  searchQuery?: string;
}

export function Navbar({
  user,
  onSignOut,
  onMenuToggle,
  onSearch,
  onAddTodo,
  searchQuery = "",
}: NavbarProps) {
  const [localSearch, setLocalSearch] = React.useState(searchQuery);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalSearch(value);
    onSearch?.(value);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setLocalSearch("");
      onSearch?.("");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-4 px-4 md:px-6">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onMenuToggle}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>

        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tasks..."
              value={localSearch}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              className="pl-9 h-9 w-full"
            />
          </div>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* Quick add button - visible on larger screens */}
          {onAddTodo && (
            <Button
              onClick={onAddTodo}
              size="sm"
              className="hidden sm:inline-flex"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Task
            </Button>
          )}

          {/* Notifications - placeholder */}
          <Button variant="ghost" size="icon" className="h-9 w-9" disabled>
            <Bell className="h-4 w-4" />
            <span className="sr-only">Notifications</span>
          </Button>

          {/* Theme toggle */}
          <ThemeToggle />

          {/* User menu */}
          <UserNav user={user} onSignOut={onSignOut} />
        </div>
      </div>
    </header>
  );
}
