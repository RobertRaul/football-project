from fastapi import APIRouter, HTTPException, Depends, Query
from supabase import Client
from app.db.supabase import get_supabase
from app.schemas.favorite import FavoriteCreate

router = APIRouter()


@router.get("/users/{user_id}/favorites", response_model=dict)
async def get_user_favorites(
    user_id: str,
    supabase: Client = Depends(get_supabase)
):
    """Get all favorites for a user"""
    try:
        response = supabase.table("favorites").select("*, fields(*)").eq("user_id", user_id).execute()
        return {"data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/check", response_model=dict)
async def check_favorite(
    user_id: str = Query(...),
    field_id: str = Query(...),
    supabase: Client = Depends(get_supabase)
):
    """Check if a field is favorited by a user"""
    try:
        response = supabase.table("favorites").select("*").eq("user_id", user_id).eq("field_id", field_id).execute()
        return {"data": {"is_favorite": len(response.data) > 0}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("", response_model=dict)
async def add_favorite(
    favorite: FavoriteCreate,
    supabase: Client = Depends(get_supabase)
):
    """Add a field to favorites"""
    try:
        # Check if already favorited
        existing = supabase.table("favorites").select("*").eq("user_id", favorite.user_id).eq("field_id", favorite.field_id).execute()

        if existing.data:
            raise HTTPException(status_code=400, detail="Field already in favorites")

        response = supabase.table("favorites").insert(favorite.model_dump()).execute()
        return {"data": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{favorite_id}")
async def remove_favorite(
    favorite_id: str,
    supabase: Client = Depends(get_supabase)
):
    """Remove a field from favorites"""
    try:
        response = supabase.table("favorites").delete().eq("id", favorite_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Favorite not found")
        return {"message": "Favorite removed successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
