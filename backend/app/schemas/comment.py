from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CommentBase(BaseModel):
    content: str
    rating: int  # 1-5
    field_id: str
    user_id: str


class CommentCreate(CommentBase):
    pass


class CommentUpdate(BaseModel):
    content: Optional[str] = None
    rating: Optional[int] = None


class CommentInDB(CommentBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
