"use client";

import * as React from "react";
import {
  MoreHorizontal,
  Edit2,
  Trash2,
  Calendar,
  Repeat,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge } from "./PriorityBadge";
import { CategoryBadge } from "./CategoryBadge";
import { cn } from "@/lib/utils";
import { formatDate, isOverdue, getRelativeTime } from "@/lib/utils";
import type { Todo, Priority, Category } from "@/lib/types";

interface TodoCardProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  selected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
}

export function TodoCard({
  todo,
  onToggle,
  onEdit,
  onDelete,
  selected = false,
  onSelect,
}: TodoCardProps) {
  const [expanded, setExpanded] = React.useState(false);
  const hasDescription = todo.description && todo.description.length > 0;
  const overdue = todo.due_date && !todo.completed && isOverdue(todo.due_date);

  return (
    <Card
      className={cn(
        "transition-all hover:shadow-md",
        todo.completed && "opacity-60",
        overdue && "border-destructive/50",
        selected && "ring-2 ring-primary"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <div className="pt-0.5">
            <Checkbox
              checked={todo.completed}
              onCheckedChange={() => onToggle(todo.id)}
              className="h-5 w-5"
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Title Row */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3
                  className={cn(
                    "font-medium text-sm leading-tight",
                    todo.completed && "line-through text-muted-foreground"
                  )}
                >
                  {todo.title}
                </h3>

                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <PriorityBadge priority={todo.priority as Priority} />
                  {todo.category && (
                    <CategoryBadge category={todo.category as Category} />
                  )}
                  {todo.is_recurring && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Repeat className="h-3 w-3" />
                      {todo.recurrence_pattern}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(todo)}>
                    <Edit2 className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(todo)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Due Date */}
            {todo.due_date && (
              <div
                className={cn(
                  "flex items-center gap-1 mt-2 text-xs",
                  overdue ? "text-destructive" : "text-muted-foreground"
                )}
              >
                <Calendar className="h-3 w-3" />
                <span>
                  {overdue ? "Overdue: " : "Due: "}
                  {getRelativeTime(todo.due_date)}
                </span>
              </div>
            )}

            {/* Description (expandable) */}
            {hasDescription && (
              <div className="mt-3">
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {expanded ? (
                    <>
                      <ChevronUp className="h-3 w-3" />
                      Hide details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3" />
                      Show details
                    </>
                  )}
                </button>
                {expanded && (
                  <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">
                    {todo.description}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Selection checkbox for bulk actions */}
          {onSelect && (
            <Checkbox
              checked={selected}
              onCheckedChange={(checked) => onSelect(todo.id, !!checked)}
              className="h-4 w-4"
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
