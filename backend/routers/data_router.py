"""
routers/data_router.py — /api/data/load and /api/data/sync
All endpoints require a valid JWT.
"""
import time
from fastapi import APIRouter, Depends, HTTPException, status
from database import get_db
from auth import get_current_user
from models import AppData

router = APIRouter(prefix="/api/data", tags=["data"])


@router.get("/load")
async def load_data(current_user: dict = Depends(get_current_user)):
    """
    Return the full app state for the authenticated user.
    If no data exists yet, returns {status: 'empty'}.
    """
    db = get_db()
    user_id = current_user["sub"]
    doc = await db.app_data.find_one({"user_id": user_id})

    if not doc:
        return {"status": "empty"}

    # Remove MongoDB internal fields before returning
    doc.pop("_id", None)
    doc.pop("user_id", None)
    doc["status"] = "ok"
    return doc


@router.post("/sync")
async def sync_data(
    payload: AppData,
    current_user: dict = Depends(get_current_user),
):
    """
    Upsert the full application state for the authenticated user.
    """
    db = get_db()
    user_id = current_user["sub"]

    # Convert payload to dict, exclude None values for clean storage
    data = payload.model_dump(exclude_none=True)
    data["user_id"] = user_id

    await db.app_data.replace_one(
        {"user_id": user_id},
        data,
        upsert=True,
    )
    return {"status": "success", "timestamp": int(time.time())}
