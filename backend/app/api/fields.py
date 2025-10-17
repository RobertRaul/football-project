from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List
from supabase import Client
from app.db.supabase import get_supabase
from app.schemas.field import FieldInDB, FieldCreate, FieldUpdate
from math import radians, sin, cos, sqrt, atan2

router = APIRouter()


@router.get("", response_model=dict)
async def get_fields(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    supabase: Client = Depends(get_supabase)
):
    """Get all fields with pagination"""
    try:
        # Calculate offset
        offset = (page - 1) * page_size

        # Query fields
        response = supabase.table("fields").select("*").range(offset, offset + page_size - 1).execute()

        # Get total count
        count_response = supabase.table("fields").select("*", count="exact").execute()
        total = count_response.count if hasattr(count_response, 'count') else len(count_response.data)

        return {
            "data": response.data,
            "total": total,
            "page": page,
            "page_size": page_size
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{field_id}", response_model=dict)
async def get_field(
    field_id: str,
    supabase: Client = Depends(get_supabase)
):
    """Get a specific field by ID"""
    try:
        response = supabase.table("fields").select("*").eq("id", field_id).execute()

        if not response.data:
            raise HTTPException(status_code=404, detail="Field not found")

        return {"data": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search", response_model=dict)
async def search_fields(
    q: str = Query(..., min_length=1),
    supabase: Client = Depends(get_supabase)
):
    """Search fields by name or address"""
    try:
        response = supabase.table("fields").select("*").or_(
            f"name.ilike.%{q}%,address.ilike.%{q}%,description.ilike.%{q}%"
        ).execute()

        return {"data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/nearby", response_model=dict)
async def get_nearby_fields(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180),
    radius: float = Query(5, ge=0.1, le=50),  # km
    supabase: Client = Depends(get_supabase)
):
    """Get fields within a radius from a location"""
    try:
        # Get all fields (in production, you'd want to optimize this with PostGIS)
        response = supabase.table("fields").select("*").execute()

        # Filter by distance
        nearby_fields = []
        for field in response.data:
            distance = calculate_distance(
                lat, lng,
                field['latitude'], field['longitude']
            )
            if distance <= radius:
                field['distance'] = distance
                nearby_fields.append(field)

        # Sort by distance
        nearby_fields.sort(key=lambda x: x['distance'])

        return {"data": nearby_fields}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("", response_model=dict)
async def create_field(
    field: FieldCreate,
    supabase: Client = Depends(get_supabase)
):
    """Create a new field (admin only in production)"""
    try:
        response = supabase.table("fields").insert(field.model_dump()).execute()
        return {"data": response.data[0]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{field_id}", response_model=dict)
async def update_field(
    field_id: str,
    field: FieldUpdate,
    supabase: Client = Depends(get_supabase)
):
    """Update a field (admin only in production)"""
    try:
        update_data = {k: v for k, v in field.model_dump().items() if v is not None}

        if not update_data:
            raise HTTPException(status_code=400, detail="No data to update")

        response = supabase.table("fields").update(update_data).eq("id", field_id).execute()

        if not response.data:
            raise HTTPException(status_code=404, detail="Field not found")

        return {"data": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{field_id}")
async def delete_field(
    field_id: str,
    supabase: Client = Depends(get_supabase)
):
    """Delete a field (admin only in production)"""
    try:
        response = supabase.table("fields").delete().eq("id", field_id).execute()

        if not response.data:
            raise HTTPException(status_code=404, detail="Field not found")

        return {"message": "Field deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two points using Haversine formula (returns km)"""
    R = 6371  # Earth's radius in kilometers

    lat1_rad = radians(lat1)
    lat2_rad = radians(lat2)
    delta_lat = radians(lat2 - lat1)
    delta_lon = radians(lon2 - lon1)

    a = sin(delta_lat / 2) ** 2 + cos(lat1_rad) * cos(lat2_rad) * sin(delta_lon / 2) ** 2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return R * c
