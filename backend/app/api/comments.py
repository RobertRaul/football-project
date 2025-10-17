from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from app.db.supabase import get_supabase
from app.schemas.comment import CommentCreate, CommentUpdate

router = APIRouter()


@router.get("/fields/{field_id}/comments", response_model=dict)
async def get_field_comments(
    field_id: str,
    supabase: Client = Depends(get_supabase)
):
    """Get all comments for a field"""
    try:
        response = supabase.table("comments").select("*, users(id, email, full_name)").eq("field_id", field_id).order("created_at", desc=True).execute()
        return {"data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("", response_model=dict)
async def create_comment(
    comment: CommentCreate,
    supabase: Client = Depends(get_supabase)
):
    """Create a new comment"""
    try:
        if comment.rating < 1 or comment.rating > 5:
            raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

        response = supabase.table("comments").insert(comment.model_dump()).execute()
        return {"data": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{comment_id}")
async def delete_comment(
    comment_id: str,
    supabase: Client = Depends(get_supabase)
):
    """Delete a comment"""
    try:
        response = supabase.table("comments").delete().eq("id", comment_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Comment not found")
        return {"message": "Comment deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
