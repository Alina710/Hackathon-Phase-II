"use client";

import * as React from "react";
import { toast } from "sonner";
import { LayoutGrid, List, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import { TodoCard } from "@/components/todos/TodoCard";
import { TodoForm } from "@/components/todos/TodoForm";
import { TodoFilters } from "@/components/todos/TodoFilters";
import { DeleteConfirmDialog } from "@/components/todos/DeleteConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { useDashboard } from "../layout";
import { cn } from "@/lib/utils";
import type { Todo, TodoFilters as Filters, CreateTodoRequest } from "@/lib/types";

type ViewMode = "cards" | "list";

export default function TodosPage() {
  const {
    selectedCategory,
    searchQuery,
    showAddTodoModal,
    setShowAddTodoModal,
    refreshStats,
  } = useDashboard();

  // Local state
  const [todos, setTodos] = React.useState<Todo[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [viewMode, setViewMode] = React.useState<ViewMode>("cards");
  const [filters, setFilters] = React.useState<Filters>({
    status: "all",
    sort_by: "created_at",
    order: "desc",
  });

  // Modal states
  const [editingTodo, setEditingTodo] = React.useState<Todo | null>(null);
  const [deletingTodo, setDeletingTodo] = React.useState<Todo | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Sync category from sidebar
  React.useEffect(() => {
    setFilters((prev) => ({ ...prev, category: selectedCategory || undefined }));
  }, [selectedCategory]);

  // Sync search from navbar
  React.useEffect(() => {
    setFilters((prev) => ({ ...prev, search: searchQuery || undefined }));
  }, [searchQuery]);

  // Fetch todos
  const fetchTodos = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status && filters.status !== "all") {
        params.append("status", filters.status);
      }
      if (filters.priority) params.append("priority", filters.priority);
      if (filters.category) params.append("category", filters.category);
      if (filters.search) params.append("search", filters.search);
      if (filters.sort_by) params.append("sort_by", filters.sort_by);
      if (filters.order) params.append("order", filters.order);

      const response = await fetch(`/api/proxy/todos?${params.toString()}`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch todos");
      }

      const data = await response.json();
      setTodos(data.todos);
    } catch (error) {
      toast.error("Failed to load tasks");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  React.useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  // CRUD operations
  const handleCreate = async (data: CreateTodoRequest) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/proxy/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to create task");
      }

      toast.success("Task created successfully");
      fetchTodos();
      refreshStats();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create task");
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: CreateTodoRequest) => {
    if (!editingTodo) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/proxy/todos/${editingTodo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to update task");
      }

      toast.success("Task updated successfully");
      fetchTodos();
      refreshStats();
      setEditingTodo(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update task");
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      const response = await fetch(`/api/proxy/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ completed: !todo.completed }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      // Optimistic update
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );

      toast.success(todo.completed ? "Task marked as active" : "Task completed!");
      refreshStats();
    } catch (error) {
      toast.error("Failed to update task");
      fetchTodos(); // Revert on error
    }
  };

  const handleDelete = async () => {
    if (!deletingTodo) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/proxy/todos/${deletingTodo.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      toast.success("Task deleted successfully");
      setTodos((prev) => prev.filter((t) => t.id !== deletingTodo.id));
      refreshStats();
      setDeletingTodo(null);
    } catch (error) {
      toast.error("Failed to delete task");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Determine empty state variant
  const getEmptyStateVariant = () => {
    if (filters.search) return "no-results";
    if (filters.category) return "no-category";
    if (filters.status === "completed") return "no-completed";
    return "no-tasks";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground">
            Manage and organize your tasks
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center border rounded-lg p-1">
            <Button
              variant={viewMode === "cards" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode("cards")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          <Button onClick={() => setShowAddTodoModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Filters */}
      <TodoFilters
        filters={filters}
        onFiltersChange={setFilters}
        resultCount={!isLoading ? todos.length : undefined}
      />

      {/* Content */}
      {isLoading ? (
        <TodosSkeleton viewMode={viewMode} />
      ) : todos.length === 0 ? (
        <EmptyState
          variant={getEmptyStateVariant()}
          actionLabel={
            !filters.search && !filters.category ? "Create Task" : undefined
          }
          onAction={
            !filters.search && !filters.category
              ? () => setShowAddTodoModal(true)
              : undefined
          }
        />
      ) : (
        <div
          className={cn(
            viewMode === "cards"
              ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              : "space-y-3"
          )}
        >
          {todos.map((todo) => (
            <TodoCard
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onEdit={setEditingTodo}
              onDelete={setDeletingTodo}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <TodoForm
        open={showAddTodoModal}
        onOpenChange={setShowAddTodoModal}
        onSubmit={handleCreate}
        isLoading={isSubmitting}
      />

      {/* Edit Modal */}
      <TodoForm
        open={!!editingTodo}
        onOpenChange={(open) => !open && setEditingTodo(null)}
        todo={editingTodo}
        onSubmit={handleUpdate}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={!!deletingTodo}
        onOpenChange={(open) => !open && setDeletingTodo(null)}
        title="Delete Task"
        description={
          deletingTodo
            ? `Are you sure you want to delete "${deletingTodo.title}"? This action cannot be undone.`
            : undefined
        }
        onConfirm={handleDelete}
        isLoading={isSubmitting}
      />
    </div>
  );
}

function TodosSkeleton({ viewMode }: { viewMode: ViewMode }) {
  return (
    <div
      className={cn(
        viewMode === "cards"
          ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          : "space-y-3"
      )}
    >
      {[...Array(6)].map((_, i) => (
        <div key={i} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-start gap-3">
            <Skeleton className="h-5 w-5 rounded" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
