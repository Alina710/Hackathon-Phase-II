"""Todo repository for data access per data-model.md."""

from typing import Optional
from uuid import UUID
from datetime import datetime, timedelta
from sqlmodel import Session, select, or_, func, col

from app.models.todo import Todo


class TodoRepository:
    """Repository for Todo entity data access."""

    def __init__(self, session: Session):
        self.session = session

    def create(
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
        """Create a new todo for a user."""
        todo = Todo(
            title=title,
            user_id=user_id,
            description=description,
            completed=False,
            priority=priority,
            category=category,
            due_date=due_date,
            reminder_at=reminder_at,
            is_recurring=is_recurring,
            recurrence_pattern=recurrence_pattern,
        )
        self.session.add(todo)
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def list_by_user(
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
        """Get all todos for a user with optional filtering and sorting."""
        statement = select(Todo).where(Todo.user_id == user_id)

        # Filter by status
        if status == "active":
            statement = statement.where(Todo.completed == False)
        elif status == "completed":
            statement = statement.where(Todo.completed == True)

        # Filter by priority
        if priority:
            statement = statement.where(Todo.priority == priority)

        # Filter by category
        if category:
            statement = statement.where(Todo.category == category)

        # Filter by due date range
        if due_before:
            statement = statement.where(Todo.due_date <= due_before)
        if due_after:
            statement = statement.where(Todo.due_date >= due_after)

        # Search by title or description
        if search:
            search_term = f"%{search}%"
            statement = statement.where(
                or_(
                    Todo.title.ilike(search_term),
                    Todo.description.ilike(search_term)
                )
            )

        # Sorting
        sort_column = getattr(Todo, sort_by, Todo.created_at)
        if order == "asc":
            statement = statement.order_by(sort_column.asc())
        else:
            statement = statement.order_by(sort_column.desc())

        return list(self.session.exec(statement).all())

    def get_by_id(self, todo_id: UUID, user_id: UUID) -> Optional[Todo]:
        """Get a todo by ID, filtered by user_id for authorization."""
        statement = select(Todo).where(
            Todo.id == todo_id,
            Todo.user_id == user_id
        )
        return self.session.exec(statement).first()

    def update(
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
        """Update a todo, filtered by user_id for authorization."""
        todo = self.get_by_id(todo_id, user_id)
        if not todo:
            return None

        if title is not None:
            todo.title = title
        if description is not None:
            todo.description = description
        if completed is not None:
            todo.completed = completed
        if priority is not None:
            todo.priority = priority
        if category is not None:
            todo.category = category
        if due_date is not None:
            todo.due_date = due_date
        if reminder_at is not None:
            todo.reminder_at = reminder_at
        if is_recurring is not None:
            todo.is_recurring = is_recurring
        if recurrence_pattern is not None:
            todo.recurrence_pattern = recurrence_pattern

        todo.updated_at = datetime.utcnow()

        self.session.add(todo)
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def delete(self, todo_id: UUID, user_id: UUID) -> bool:
        """Delete a todo, filtered by user_id for authorization."""
        todo = self.get_by_id(todo_id, user_id)
        if not todo:
            return False

        self.session.delete(todo)
        self.session.commit()
        return True

    def get_stats(self, user_id: UUID) -> dict:
        """Get statistics for a user's todos."""
        now = datetime.utcnow()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        today_end = today_start + timedelta(days=1)
        week_end = today_start + timedelta(days=7)

        # Get all todos for user
        todos = self.list_by_user(user_id)

        stats = {
            "total": len(todos),
            "completed": sum(1 for t in todos if t.completed),
            "active": sum(1 for t in todos if not t.completed),
            "overdue": sum(
                1 for t in todos
                if not t.completed and t.due_date and t.due_date < now
            ),
            "due_today": sum(
                1 for t in todos
                if not t.completed and t.due_date and today_start <= t.due_date < today_end
            ),
            "due_this_week": sum(
                1 for t in todos
                if not t.completed and t.due_date and today_start <= t.due_date < week_end
            ),
            "by_priority": {},
            "by_category": {},
        }

        # Count by priority
        for priority in ["low", "medium", "high"]:
            stats["by_priority"][priority] = sum(
                1 for t in todos if t.priority == priority and not t.completed
            )

        # Count by category
        for todo in todos:
            if todo.category and not todo.completed:
                stats["by_category"][todo.category] = \
                    stats["by_category"].get(todo.category, 0) + 1

        return stats
