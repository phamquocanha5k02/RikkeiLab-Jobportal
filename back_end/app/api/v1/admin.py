
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.permissions import require_admin
from app.db.session import get_db
from app.models.entities import User
from app.schemas.auth import UserResponse

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


@router.get("/dashboard")
def admin_dashboard(current_user: User = Depends(require_admin)):
    return {
        "message": "Chào mừng Admin",
        "admin_id": current_user.id
    }


@router.get("/users", response_model=list[UserResponse])
def get_all_users(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.scalars(select(User).order_by(User.id.desc()).offset(offset).limit(limit)).all()


class UserStatusUpdate(BaseModel):
    is_active: bool


@router.patch("/users/{user_id}", response_model=UserResponse)
def update_user_status(
    user_id: int,
    payload: UserStatusUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(404, "Không tìm thấy tài khoản")
    if user.id == current_user.id and not payload.is_active:
        raise HTTPException(409, "Không thể khóa tài khoản của chính mình")
    user.is_active = payload.is_active
    db.commit()
    db.refresh(user)
    return user
