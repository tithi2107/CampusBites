"""Menu browsing (all users) and menu management (staff only)."""
from datetime import date as date_cls

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.database import menu_items
from app.dependencies import require_staff
from app.models.menu import MenuItemCreate, MenuItemUpdate
from app.services.helpers import serialize_doc

router = APIRouter(prefix="/api/menu", tags=["menu"])


def _find_item_or_404(item_id: str) -> dict:
    try:
        item = menu_items.find_one({"_id": ObjectId(item_id)})
    except InvalidId:
        item = None
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Menu item not found")
    return item


@router.get("")
def list_menu_items(date: str | None = Query(default=None, description="YYYY-MM-DD, defaults to today")):
    """Students (and staff) see items for a given day."""
    target_date = date or date_cls.today().isoformat()
    items = menu_items.find({"available_date": target_date}).sort("category", 1)
    return [serialize_doc(item) for item in items]


@router.get("/{item_id}")
def get_menu_item(item_id: str):
    return serialize_doc(_find_item_or_404(item_id))


@router.post("", status_code=status.HTTP_201_CREATED)
def create_menu_item(payload: MenuItemCreate, staff: dict = Depends(require_staff)):
    doc = payload.model_dump()
    result = menu_items.insert_one(doc)
    return serialize_doc(menu_items.find_one({"_id": result.inserted_id}))


@router.put("/{item_id}")
def update_menu_item(item_id: str, payload: MenuItemUpdate, staff: dict = Depends(require_staff)):
    _find_item_or_404(item_id)
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if updates:
        menu_items.update_one({"_id": ObjectId(item_id)}, {"$set": updates})
    return serialize_doc(menu_items.find_one({"_id": ObjectId(item_id)}))


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_menu_item(item_id: str, staff: dict = Depends(require_staff)):
    _find_item_or_404(item_id)
    menu_items.delete_one({"_id": ObjectId(item_id)})
