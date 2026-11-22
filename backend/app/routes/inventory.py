"""Staff-only inventory management (ingredient stock, not menu item stock)."""
from datetime import date, datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, status

from app.database import inventory_items, stock_transactions
from app.dependencies import require_staff
from app.models.inventory import InventoryItemCreate, InventoryItemUpdate, StockAddRequest
from app.patterns.factory import NotificationChannelFactory
from app.patterns.observer import NotificationObserver, StockSubject
from app.services.helpers import serialize_doc

router = APIRouter(prefix="/api/inventory", tags=["inventory"])

# Wired once at module load: the inventory manager's stock watcher, with an
# in-app NotificationObserver attached so staff see low-stock alerts without
# any route needing to know how that alert gets delivered or stored.
_stock_subject = StockSubject()
_stock_subject.attach(NotificationObserver(NotificationChannelFactory.create_channel("in_app")))


def _find_item_or_404(item_id: str) -> dict:
    try:
        item = inventory_items.find_one({"_id": ObjectId(item_id)})
    except InvalidId:
        item = None
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Inventory item not found")
    return item


def _serialize_with_low_stock_flag(item: dict) -> dict:
    doc = serialize_doc(item)
    doc["is_low_stock"] = doc["quantity"] <= doc["minimum_stock_level"]
    return doc


@router.get("")
def list_inventory(staff: dict = Depends(require_staff)):
    items = inventory_items.find().sort("name", 1)
    return [_serialize_with_low_stock_flag(item) for item in items]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_inventory_item(payload: InventoryItemCreate, staff: dict = Depends(require_staff)):
    doc = payload.model_dump()
    doc["last_updated"] = date.today().isoformat()
    result = inventory_items.insert_one(doc)
    item = inventory_items.find_one({"_id": result.inserted_id})
    _stock_subject.notify_if_low(item)
    return _serialize_with_low_stock_flag(item)


@router.put("/{item_id}")
def update_inventory_item(item_id: str, payload: InventoryItemUpdate, staff: dict = Depends(require_staff)):
    _find_item_or_404(item_id)
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if updates:
        updates["last_updated"] = date.today().isoformat()
        inventory_items.update_one({"_id": ObjectId(item_id)}, {"$set": updates})
    item = inventory_items.find_one({"_id": ObjectId(item_id)})
    _stock_subject.notify_if_low(item)
    return _serialize_with_low_stock_flag(item)


@router.post("/{item_id}/add-stock")
def add_stock(item_id: str, payload: StockAddRequest, staff: dict = Depends(require_staff)):
    """Records a stock addition (e.g. a new delivery) and bumps the current quantity."""
    _find_item_or_404(item_id)
    inventory_items.update_one(
        {"_id": ObjectId(item_id)},
        {"$inc": {"quantity": payload.quantity_added}, "$set": {"last_updated": date.today().isoformat()}},
    )
    stock_transactions.insert_one({
        "inventory_item_id": ObjectId(item_id),
        "quantity_added": payload.quantity_added,
        "recorded_by": staff["name"],
        "created_at": datetime.now(timezone.utc),
    })
    item = inventory_items.find_one({"_id": ObjectId(item_id)})
    _stock_subject.notify_if_low(item)
    return _serialize_with_low_stock_flag(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_inventory_item(item_id: str, staff: dict = Depends(require_staff)):
    _find_item_or_404(item_id)
    inventory_items.delete_one({"_id": ObjectId(item_id)})
