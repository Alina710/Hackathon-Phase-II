"""Todo schemas per contracts/api.md."""

from datetime import datetime
from uuid import UUID
from typing import Optional, Literal
from pydantic import BaseModel, Field, field_validator

from app.models.todo import Priority, Category, RecurrencePattern


# Type aliases for validation
PriorityType = Literal["low", "medium", "high"]
CategoryType = Literal[
    "work", "personal", "study", "health", "finance",
    "shopping", "meetings", "home", "errands"
]
RecurrenceType = Literal["daily", "weekly", "monthly"]
SortByType = Literal["created_at", "due_date", "priority", "title", "updated_at"]
OrderType = Literal["asc", "desc"]
StatusType = Literal["all", "active", "completed"]


class TodoCreate(BaseModel):
    """Schema for creating a new todo."""
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    priority: PriorityType = "medium"
    category: Optional[CategoryType] = None
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    is_recurring: bool = False
    recurrence_pattern: Optional[RecurrenceType] = None

    @field_validator("recurrence_pattern")
    @classmethod
    def validate_recurrence(cls, v, info):
        """Ensure recurrence_pattern is only set when is_recurring is True."""
        if v is not None and not info.data.get("is_recurring"):
            raise ValueError("recurrence_pattern can only be set when is_recurring is True")
        return v


class TodoUpdate(BaseModel):
    """Schema for updating a todo."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    completed: Optional[bool] = None
    priority: Optional[PriorityType] = None
    category: Optional[CategoryType] = None
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    is_recurring: Optional[bool] = None
    recurrence_pattern: Optional[RecurrenceType] = None


class TodoResponse(BaseModel):
    """Schema for todo in API responses."""
    id: UUID
    title: str
    description: Optional[str] = None
    completed: bool
    priority: str
    category: Optional[str] = None
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    is_recurring: bool
    recurrence_pattern: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TodoListResponse(BaseModel):
    """Schema for list of todos response."""
    todos: list[TodoResponse]
    total: int


class TodoDeleteResponse(BaseModel):
    """Schema for delete response."""
    message: str


class TodoFilters(BaseModel):
    """Schema for todo list filtering parameters."""
    status: Optional[StatusType] = None
    priority: Optional[PriorityType] = None
    category: Optional[CategoryType] = None
    due_before: Optional[datetime] = None
    due_after: Optional[datetime] = None
    search: Optional[str] = Field(None, max_length=100)
    sort_by: SortByType = "created_at"
    order: OrderType = "desc"


class TodoStats(BaseModel):
    """Schema for todo statistics."""
    total: int
    completed: int
    active: int
    overdue: int
    due_today: int
    due_this_week: int
    by_priority: dict[str, int]
    by_category: dict[str, int]
