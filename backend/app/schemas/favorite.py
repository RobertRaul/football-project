from pydantic import BaseModel
from datetime import datetime


class FavoriteCreate(BaseModel):
    user_id: str
    field_id: str


class FavoriteInDB(BaseModel):
    id: str
    user_id: str
    field_id: str
    created_at: datetime

    class Config:
        from_attributes = True
