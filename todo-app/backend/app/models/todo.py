"""Todo model per data-model.md."""

from datetime import datetime
from enum import Enum
from uuid import UUID, uuid4
from typing import TYPE_CHECKING, Optional
from sqlmodel import SQLModel, Field, Relationship

if TYPE_CHECKING:
    from app.models.user import User


class Priority(str, Enum):
    """Priority levels for todos."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Category(str, Enum):
    """Predefined categories for todos."""
    WORK = "work"
    PERSONAL = "personal"
    STUDY = "study"
    HEALTH = "health"
    FINANCE = "finance"
    SHOPPING = "shopping"
    MEETINGS = "meetings"
    HOME = "home"
    ERRANDS = "errands"


class RecurrencePattern(str, Enum):
    """Recurrence patterns for recurring todos."""
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class Todo(SQLModel, table=True):
    """Todo item entity owned by a user."""

    __tablename__ = "todo"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    title: str = Field(max_length=255)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool = Field(default=False)
    user_id: UUID = Field(foreign_key="user.id", index=True)

    # Priority and categorization
    priority: str = Field(default="medium", max_length=10)
    category: Optional[str] = Field(default=None, max_length=20, index=True)

    # Due dates and reminders
    due_date: Optional[datetime] = Field(default=None, index=True)
    reminder_at: Optional[datetime] = Field(default=None)

    # Recurring task support
    is_recurring: bool = Field(default=False)
    recurrence_pattern: Optional[str] = Field(default=None, max_length=10)

    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationship to user
    user: Optional["User"] = Relationship(back_populates="todos")
