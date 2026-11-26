from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.permissions import require_admin, require_employer
from app.db.session import get_db
from app.models.entities import ContactMessage, Job, User
from app.services.ownership import get_employer_profile, get_owned_job


router = APIRouter(tags=["Messages"])


class MessageCreate(BaseModel):
    sender_name: str = Field(min_length=2, max_length=200)
    sender_email: EmailStr
    sender_phone: str | None = Field(default=None, max_length=30)
    content: str = Field(min_length=10, max_length=5000)
    job_id: int | None = None


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    job_id: int | None
    sender_name: str
    sender_email: EmailStr
    sender_phone: str | None
    content: str
    created_at: datetime


@router.post("/messages", response_model=MessageOut, status_code=201)
def create_message(payload: MessageCreate, db: Session = Depends(get_db)):
    if payload.job_id is not None:
        job = db.get(Job, payload.job_id)
        if job is None or job.approval_status != "approved" or job.job_status != "open":
            raise HTTPException(404, "Tin tuyển dụng không tồn tại")
    message = ContactMessage(**payload.model_dump())
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


@router.get("/admin/messages", response_model=list[MessageOut])
def list_admin_messages(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    _current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    statement = select(ContactMessage).where(ContactMessage.job_id.is_(None)).order_by(ContactMessage.id.desc()).offset(offset).limit(limit)
    return db.scalars(statement).all()


@router.get("/employer/jobs/{job_id}/messages", response_model=list[MessageOut])
def list_employer_job_messages(
    job_id: int,
    current_user: User = Depends(require_employer),
    db: Session = Depends(get_db),
):
    profile = get_employer_profile(db, current_user.id)
    get_owned_job(db, job_id, profile.id)
    statement = select(ContactMessage).where(ContactMessage.job_id == job_id).order_by(ContactMessage.id.desc())
    return db.scalars(statement).all()
