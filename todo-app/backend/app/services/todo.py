"""Todo service for business logic."""

from typing import Optional
from uuid import UUID
from datetime import datetime, timedelta
from sqlmodel import Session

from app.models.todo import Todo, Priority, Category, RecurrencePattern
from app.repositories.todo import TodoRepository


class TodoService:
    """Service for todo operations."""

    def __init__(self, session: Session):
        self.session = session
        self.todo_repo = TodoRepository(session)

    def list_todos(
        self,
        user_id: UUID,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        due_before: Optional[datetime] = None,
        due_after: Optional[datetime] = None,
        search: Optional[str] = None,
        sort_by: str = "created_at",
        order: str = "desc",
    ) -> list[Todo]:
        """Get all todos for the current user with optional filters."""
        return self.todo_repo.list_by_user(
            user_id=user_id,
            status=status,
            priority=priority,
            category=category,
            due_before=due_before,
            due_after=due_after,
            search=search,
            sort_by=sort_by,
            order=order,
        )

    def create_todo(
        self,
        title: str,
        user_id: UUID,
        description: Optional[str] = None,
        priority: str = "medium",
        category: Optional[str] = None,
        due_date: Optional[datetime] = None,
        reminder_at: Optional[datetime] = None,
        is_recurring: bool = False,
        recurrence_pattern: Optional[str] = None,
    ) -> Todo:
        """
        Create a new todo for the user.

        Raises:
            ValueError: If validation fails
        """
        # Validate title
        if not title or len(title.strip()) == 0:
            raise ValueError("Title is required")
        if len(title) > 255:
            raise ValueError("Title must be 255 characters or less")

        # Validate description
        if description and len(description) > 1000:
            raise ValueError("Description must be 1000 characters or less")

        # Validate priority
        valid_priorities = [p.value for p in Priority]
        if priority not in valid_priorities:
            raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")

        # Validate category
        if category:
            valid_categories = [c.value for c in Category]
            if category not in valid_categories:
                raise ValueError(f"Category must be one of: {', '.join(valid_categories)}")

        # Validate recurrence
        if recurrence_pattern:
            valid_patterns = [r.value for r in RecurrencePattern]
            if recurrence_pattern not in valid_patterns:
                raise ValueError(f"Recurrence pattern must be one of: {', '.join(valid_patterns)}")
            if not is_recurring:
                raise ValueError("Recurrence pattern can only be set when is_recurring is True")

        if is_recurring and not recurrence_pattern:
            raise ValueError("Recurrence pattern is required when is_recurring is True")

        return self.todo_repo.create(
            title=title.strip(),
            user_id=user_id,
            description=description.strip() if description else None,
            priority=priority,
            category=category,
            due_date=due_date,
            reminder_at=reminder_at,
            is_recurring=is_recurring,
            recurrence_pattern=recurrence_pattern,
        )

    def get_todo(self, todo_id: UUID, user_id: UUID) -> Optional[Todo]:
        """Get a todo by ID. Returns None if not found or not owned by user."""
        return self.todo_repo.get_by_id(todo_id, user_id)

    def update_todo(
        self,
        todo_id: UUID,
        user_id: UUID,
        title: Optional[str] = None,
        description: Optional[str] = None,
        completed: Optional[bool] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        due_date: Optional[datetime] = None,
        reminder_at: Optional[datetime] = None,
        is_recurring: Optional[bool] = None,
        recurrence_pattern: Optional[str] = None,
    ) -> Optional[Todo]:
        """
        Update a todo.

        Returns None if not found or not owned by user (security: don't leak existence).

        Raises:
            ValueError: If validation fails
        """
        # Validate title if provided
        if title is not None:
            if len(title.strip()) == 0:
                raise ValueError("Title cannot be empty")
            if len(title) > 255:
                raise ValueError("Title must be 255 characters or less")
            title = title.strip()

        # Validate description if provided
        if description is not None and len(description) > 1000:
            raise ValueError("Description must be 1000 characters or less")

        # Validate priority if provided
        if priority is not None:
            valid_priorities = [p.value for p in Priority]
            if priority not in valid_priorities:
                raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")

        # Validate category if provided
        if category is not None:
            valid_categories = [c.value for c in Category]
            if category not in valid_categories:
                raise ValueError(f"Category must be one of: {', '.join(valid_categories)}")

        # Validate recurrence pattern if provided
        if recurrence_pattern is not None:
            valid_patterns = [r.value for r in RecurrencePattern]
            if recurrence_pattern not in valid_patterns:
                raise ValueError(f"Recurrence pattern must be one of: {', '.join(valid_patterns)}")

        # Get the existing todo to check for recurring task completion
        existing_todo = self.todo_repo.get_by_id(todo_id, user_id)
        if not existing_todo:
            return None

        # Handle recurring task completion - create next occurrence
        if (completed is True and
            existing_todo.is_recurring and
            existing_todo.recurrence_pattern and
            existing_todo.due_date):
            self._create_next_occurrence(existing_todo, user_id)

        return self.todo_repo.update(
            todo_id=todo_id,
            user_id=user_id,
            title=title,
            description=description.strip() if description else description,
            completed=completed,
            priority=priority,
            category=category,
            due_date=due_date,
            reminder_at=reminder_at,
            is_recurring=is_recurring,
            recurrence_pattern=recurrence_pattern,
        )

    def _create_next_occurrence(self, todo: Todo, user_id: UUID) -> Todo:
        """Create the next occurrence of a recurring todo."""
        # Calculate new due date based on recurrence pattern
        if todo.recurrence_pattern == RecurrencePattern.DAILY.value:
            new_due_date = todo.due_date + timedelta(days=1)
        elif todo.recurrence_pattern == RecurrencePattern.WEEKLY.value:
            new_due_date = todo.due_date + timedelta(weeks=1)
        elif todo.recurrence_pattern == RecurrencePattern.MONTHLY.value:
            # Add approximately one month (30 days)
            new_due_date = todo.due_date + timedelta(days=30)
        else:
            return None

        # Calculate new reminder if original had one
        new_reminder = None
        if todo.reminder_at and todo.due_date:
            reminder_delta = todo.due_date - todo.reminder_at
            new_reminder = new_due_date - reminder_delta

        return self.todo_repo.create(
            title=todo.title,
            user_id=user_id,
            description=todo.description,
            priority=todo.priority,
            category=todo.category,
            due_date=new_due_date,
            reminder_at=new_reminder,
            is_recurring=True,
            recurrence_pattern=todo.recurrence_pattern,
        )

    def delete_todo(self, todo_id: UUID, user_id: UUID) -> bool:
        """Delete a todo. Returns False if not found or not owned by user."""
        return self.todo_repo.delete(todo_id, user_id)

    def get_stats(self, user_id: UUID) -> dict:
        """Get statistics for a user's todos."""
        return self.todo_repo.get_stats(user_id)

    def bulk_complete(self, todo_ids: list[UUID], user_id: UUID) -> list[Todo]:
        """Mark multiple todos as completed."""
        completed_todos = []
        for todo_id in todo_ids:
            todo = self.update_todo(todo_id, user_id, completed=True)
            if todo:
                completed_todos.append(todo)
        return completed_todos

    def bulk_delete(self, todo_ids: list[UUID], user_id: UUID) -> int:
        """Delete multiple todos. Returns count of deleted todos."""
        deleted_count = 0
        for todo_id in todo_ids:
            if self.delete_todo(todo_id, user_id):
                deleted_count += 1
        return deleted_count
