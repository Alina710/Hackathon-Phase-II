"use client";

import * as React from "react";
import { CalendarIcon, Repeat } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PRIORITIES,
  CATEGORIES,
  RECURRENCE_PATTERNS,
  priorityConfig,
  categoryConfig,
  recurrenceConfig,
} from "@/lib/constants";
import type { Todo, CreateTodoRequest, Priority, Category, RecurrencePattern } from "@/lib/types";

interface TodoFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  todo?: Todo | null;
  onSubmit: (data: CreateTodoRequest) => Promise<void>;
  isLoading?: boolean;
}

export function TodoForm({
  open,
  onOpenChange,
  todo,
  onSubmit,
  isLoading = false,
}: TodoFormProps) {
  const isEditing = !!todo;

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [priority, setPriority] = React.useState<Priority>("medium");
  const [category, setCategory] = React.useState<Category | "">("");
  const [dueDate, setDueDate] = React.useState("");
  const [isRecurring, setIsRecurring] = React.useState(false);
  const [recurrencePattern, setRecurrencePattern] = React.useState<RecurrencePattern | "">("");
  const [error, setError] = React.useState<string | null>(null);

  // Reset form when dialog opens/closes or todo changes
  React.useEffect(() => {
    if (open) {
      if (todo) {
        setTitle(todo.title);
        setDescription(todo.description || "");
        setPriority(todo.priority);
        setCategory(todo.category || "");
        setDueDate(todo.due_date ? format(new Date(todo.due_date), "yyyy-MM-dd'T'HH:mm") : "");
        setIsRecurring(todo.is_recurring);
        setRecurrencePattern(todo.recurrence_pattern || "");
      } else {
        setTitle("");
        setDescription("");
        setPriority("medium");
        setCategory("");
        setDueDate("");
        setIsRecurring(false);
        setRecurrencePattern("");
      }
      setError(null);
    }
  }, [open, todo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (isRecurring && !recurrencePattern) {
      setError("Please select a recurrence pattern");
      return;
    }

    try {
      const data: CreateTodoRequest = {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        category: category || undefined,
        due_date: dueDate ? new Date(dueDate).toISOString() : undefined,
        is_recurring: isRecurring,
        recurrence_pattern: isRecurring ? recurrencePattern as RecurrencePattern : undefined,
      };

      await onSubmit(data);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Edit Task" : "Create New Task"}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Update the task details below."
                : "Fill in the details for your new task."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Title */}
            <Input
              label="Title"
              placeholder="Enter task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={error && !title.trim() ? error : undefined}
              autoFocus
            />

            {/* Description */}
            <Textarea
              label="Description"
              placeholder="Add more details... (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />

            {/* Priority & Category Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => {
                      const config = priorityConfig[p];
                      const Icon = config.icon;
                      return (
                        <SelectItem key={p} value={p}>
                          <div className="flex items-center gap-2">
                            <Icon className={`h-4 w-4 ${config.color}`} />
                            {config.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => {
                      const config = categoryConfig[c];
                      const Icon = config.icon;
                      return (
                        <SelectItem key={c} value={c}>
                          <div className="flex items-center gap-2">
                            <Icon className={`h-4 w-4 ${config.color}`} />
                            {config.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label htmlFor="due-date" className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                Due Date
              </Label>
              <Input
                id="due-date"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {/* Recurring Toggle */}
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <Repeat className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="recurring" className="font-medium">
                    Recurring Task
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically create new task when completed
                  </p>
                </div>
              </div>
              <Switch
                id="recurring"
                checked={isRecurring}
                onCheckedChange={setIsRecurring}
              />
            </div>

            {/* Recurrence Pattern */}
            {isRecurring && (
              <div className="space-y-2">
                <Label>Repeat Every</Label>
                <Select
                  value={recurrencePattern}
                  onValueChange={(v) => setRecurrencePattern(v as RecurrencePattern)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    {RECURRENCE_PATTERNS.map((pattern) => (
                      <SelectItem key={pattern} value={pattern}>
                        {recurrenceConfig[pattern].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEditing ? "Save Changes" : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
