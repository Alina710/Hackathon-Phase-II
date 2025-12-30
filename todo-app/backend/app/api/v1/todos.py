"""Todo endpoints per contracts/api.md."""

from datetime import datetime
from typing import Optional, Literal
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session

from app.db.session import get_session
from app.api.deps import get_current_user
from app.models.user import User
from app.services.todo import TodoService
from app.schemas.todo import (
    TodoCreate,
    TodoUpdate,
    TodoResponse,
    TodoListResponse,
    TodoDeleteResponse,
    TodoStats,
)

router = APIRouter(prefix="/todos", tags=["todos"])


@router.get("", response_model=TodoListResponse)
def list_todos(
    status: Optional[Literal["all", "active", "completed"]] = Query(None, description="Filter by completion status"),
    priority: Optional[Literal["low", "medium", "high"]] = Query(None, description="Filter by priority"),
    category: Optional[str] = Query(None, description="Filter by category"),
    due_before: Optional[datetime] = Query(None, description="Filter todos due before this date"),
    due_after: Optional[datetime] = Query(None, description="Filter todos due after this date"),
    search: Optional[str] = Query(None, max_length=100, description="Search in title and description"),
    sort_by: Literal["created_at", "due_date", "priority", "title", "updated_at"] = Query(
        "created_at", description="Field to sort by"
    ),
    order: Literal["asc", "desc"] = Query("desc", description="Sort order"),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """List all todos for the current user with optional filtering and sorting."""
    todo_service = TodoService(session)
    todos = todo_service.list_todos(
        user_id=current_user.id,
        status=status,
        priority=priority,
        category=category,
        due_before=due_before,
        due_after=due_after,
        search=search,
        sort_by=sort_by,
        order=order,
    )

    return TodoListResponse(
        todos=[TodoResponse.model_validate(t) for t in todos],
        total=len(todos),
    )


@router.get("/stats", response_model=TodoStats)
def get_stats(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Get statistics for the current user's todos."""
    todo_service = TodoService(session)
    stats = todo_service.get_stats(current_user.id)
    return TodoStats(**stats)


@router.post("", response_model=TodoResponse, status_code=201)
def create_todo(
    todo_data: TodoCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Create a new todo."""
    todo_service = TodoService(session)

    try:
        todo = todo_service.create_todo(
            title=todo_data.title,
            user_id=current_user.id,
            description=todo_data.description,
            priority=todo_data.priority,
            category=todo_data.category,
            due_date=todo_data.due_date,
            reminder_at=todo_data.reminder_at,
            is_recurring=todo_data.is_recurring,
            recurrence_pattern=todo_data.recurrence_pattern,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return TodoResponse.model_validate(todo)


@router.get("/{todo_id}", response_model=TodoResponse)
def get_todo(
    todo_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Get a single todo by ID."""
    todo_service = TodoService(session)
    todo = todo_service.get_todo(todo_id, current_user.id)

    if not todo:
        # Return 404 for both not found and unauthorized (security)
        raise HTTPException(status_code=404, detail="Todo not found")

    return TodoResponse.model_validate(todo)


@router.patch("/{todo_id}", response_model=TodoResponse)
def update_todo(
    todo_id: UUID,
    todo_data: TodoUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Update a todo."""
    todo_service = TodoService(session)

    try:
        todo = todo_service.update_todo(
            todo_id=todo_id,
            user_id=current_user.id,
            title=todo_data.title,
            description=todo_data.description,
            completed=todo_data.completed,
            priority=todo_data.priority,
            category=todo_data.category,
            due_date=todo_data.due_date,
            reminder_at=todo_data.reminder_at,
            is_recurring=todo_data.is_recurring,
            recurrence_pattern=todo_data.recurrence_pattern,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")

    return TodoResponse.model_validate(todo)


@router.delete("/{todo_id}", response_model=TodoDeleteResponse)
def delete_todo(
    todo_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Delete a todo."""
    todo_service = TodoService(session)
    deleted = todo_service.delete_todo(todo_id, current_user.id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Todo not found")

    return TodoDeleteResponse(message="Todo deleted successfully")


@router.post("/bulk/complete", response_model=TodoListResponse)
def bulk_complete_todos(
    todo_ids: list[UUID],
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Mark multiple todos as completed."""
    todo_service = TodoService(session)
    completed_todos = todo_service.bulk_complete(todo_ids, current_user.id)

    return TodoListResponse(
        todos=[TodoResponse.model_validate(t) for t in completed_todos],
        total=len(completed_todos),
    )


@router.post("/bulk/delete", response_model=TodoDeleteResponse)
def bulk_delete_todos(
    todo_ids: list[UUID],
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Delete multiple todos."""
    todo_service = TodoService(session)
    deleted_count = todo_service.bulk_delete(todo_ids, current_user.id)

    return TodoDeleteResponse(message=f"Successfully deleted {deleted_count} todos")
