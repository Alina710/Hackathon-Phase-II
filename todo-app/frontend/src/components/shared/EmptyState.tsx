"use client";

import * as React from "react";
import { ClipboardList, Search, CheckCircle2, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

type EmptyStateVariant = "no-tasks" | "no-results" | "no-completed" | "no-category";

interface EmptyStateProps {
  variant?: EmptyStateVariant;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

const variants: Record<
  EmptyStateVariant,
  {
    icon: React.ComponentType<{ className?: string }>;
    defaultTitle: string;
    defaultDescription: string;
  }
> = {
  "no-tasks": {
    icon: ClipboardList,
    defaultTitle: "No tasks yet",
    defaultDescription: "Get started by creating your first task.",
  },
  "no-results": {
    icon: Search,
    defaultTitle: "No results found",
    defaultDescription: "Try adjusting your search or filters.",
  },
  "no-completed": {
    icon: CheckCircle2,
    defaultTitle: "No completed tasks",
    defaultDescription: "Tasks you complete will appear here.",
  },
  "no-category": {
    icon: FolderOpen,
    defaultTitle: "No tasks in this category",
    defaultDescription: "Try selecting a different category or create a new task.",
  },
};

export function EmptyState({
  variant = "no-tasks",
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  const config = variants[variant];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-4 text-center",
        className
      )}
    >
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-1">
        {title || config.defaultTitle}
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-4">
        {description || config.defaultDescription}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}
