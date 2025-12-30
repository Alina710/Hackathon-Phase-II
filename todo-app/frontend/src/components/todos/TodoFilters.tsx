"use client";

import * as React from "react";
import { X, SortAsc, SortDesc, Filter } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  PRIORITIES,
  CATEGORIES,
  SORT_OPTIONS,
  priorityConfig,
  categoryConfig,
} from "@/lib/constants";
import type { TodoFilters as Filters, Priority, Category } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TodoFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  resultCount?: number;
}

export function TodoFilters({
  filters,
  onFiltersChange,
  resultCount,
}: TodoFiltersProps) {
  const hasActiveFilters =
    filters.priority || filters.category || filters.search;

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({
      status: filters.status,
      sort_by: filters.sort_by,
      order: filters.order,
    });
  };

  return (
    <div className="space-y-4">
      {/* Status Tabs & Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        {/* Status Tabs */}
        <Tabs
          value={filters.status || "all"}
          onValueChange={(v) => updateFilter("status", v as Filters["status"])}
        >
          <TabsList>
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Sort & Filters Row */}
        <div className="flex items-center gap-2">
          {/* Filter Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(hasActiveFilters && "border-primary")}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filter
                {hasActiveFilters && (
                  <span className="ml-1 text-xs bg-primary text-primary-foreground rounded-full px-1.5">
                    !
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Priority</DropdownMenuLabel>
              {PRIORITIES.map((p) => {
                const config = priorityConfig[p];
                const Icon = config.icon;
                return (
                  <DropdownMenuCheckboxItem
                    key={p}
                    checked={filters.priority === p}
                    onCheckedChange={(checked) =>
                      updateFilter("priority", checked ? p : undefined)
                    }
                  >
                    <Icon className={cn("mr-2 h-4 w-4", config.color)} />
                    {config.label}
                  </DropdownMenuCheckboxItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Category</DropdownMenuLabel>
              {CATEGORIES.map((c) => {
                const config = categoryConfig[c];
                const Icon = config.icon;
                return (
                  <DropdownMenuCheckboxItem
                    key={c}
                    checked={filters.category === c}
                    onCheckedChange={(checked) =>
                      updateFilter("category", checked ? c : undefined)
                    }
                  >
                    <Icon className={cn("mr-2 h-4 w-4", config.color)} />
                    {config.label}
                  </DropdownMenuCheckboxItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Sort By */}
          <Select
            value={filters.sort_by || "created_at"}
            onValueChange={(v) =>
              updateFilter("sort_by", v as Filters["sort_by"])
            }
          >
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort Order */}
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={() =>
              updateFilter("order", filters.order === "asc" ? "desc" : "asc")
            }
          >
            {filters.order === "asc" ? (
              <SortAsc className="h-4 w-4" />
            ) : (
              <SortDesc className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted-foreground">Filters:</span>

          {filters.priority && (
            <FilterChip
              label={`Priority: ${priorityConfig[filters.priority].label}`}
              onRemove={() => updateFilter("priority", undefined)}
            />
          )}

          {filters.category && (
            <FilterChip
              label={`Category: ${categoryConfig[filters.category].label}`}
              onRemove={() => updateFilter("category", undefined)}
            />
          )}

          {filters.search && (
            <FilterChip
              label={`Search: "${filters.search}"`}
              onRemove={() => updateFilter("search", undefined)}
            />
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Results count */}
      {resultCount !== undefined && (
        <p className="text-sm text-muted-foreground">
          {resultCount} task{resultCount !== 1 ? "s" : ""} found
        </p>
      )}
    </div>
  );
}

interface FilterChipProps {
  label: string;
  onRemove: () => void;
}

function FilterChip({ label, onRemove }: FilterChipProps) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-secondary text-secondary-foreground text-xs">
      {label}
      <button
        onClick={onRemove}
        className="hover:bg-secondary-foreground/20 rounded-full p-0.5"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
