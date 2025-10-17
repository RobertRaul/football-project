from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum


class FieldType(str, Enum):
    futbol_5 = "futbol_5"
    futbol_7 = "futbol_7"
    futbol_11 = "futbol_11"


class SurfaceType(str, Enum):
    cesped_natural = "cesped_natural"
    cesped_sintetico = "cesped_sintetico"
    tierra = "tierra"


class FieldBase(BaseModel):
    name: str
    description: Optional[str] = None
    address: str
    latitude: float
    longitude: float
    phone: str
    email: Optional[EmailStr] = None
    whatsapp: Optional[str] = None
    image_url: Optional[str] = None
    images: Optional[List[str]] = None
    price_per_hour: Optional[float] = None
    opening_hours: Optional[str] = None
    amenities: Optional[List[str]] = None
    field_type: Optional[FieldType] = None
    surface_type: Optional[SurfaceType] = None


class FieldCreate(FieldBase):
    pass


class FieldUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    whatsapp: Optional[str] = None
    image_url: Optional[str] = None
    images: Optional[List[str]] = None
    price_per_hour: Optional[float] = None
    opening_hours: Optional[str] = None
    amenities: Optional[List[str]] = None
    field_type: Optional[FieldType] = None
    surface_type: Optional[SurfaceType] = None


class FieldInDB(FieldBase):
    id: str
    rating: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
