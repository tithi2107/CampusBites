"""Food wastage tracking (staff only). Some records are auto-logged by the
no-show handling in order_service.py; staff can also add manual records."""
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.database import wastage_records
from app.dependencies import require_staff
from app.models.wastage import WastageRecordCreate
from app.services.helpers import serialize_doc

router = APIRouter(prefix="/api/wastage", tags=["wastage"])


@router.get("")
def list_wastage(date: str | None = Query(default=None), staff: dict = Depends(require_staff)):
    query = {"date": date} if date else {}
    records = list(wastage_records.find(query).sort("date", -1))

    result = []
    total_wasted = 0.0
    for record in records:
        doc = serialize_doc(record)
        if isinstance(doc.get("created_at"), datetime):
            doc["created_at"] = doc["created_at"].isoformat()
        total_wasted += doc["wasted_quantity"]
        result.append(doc)

    return {"records": result, "total_wasted_quantity": round(total_wasted, 2)}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_wastage_record(payload: WastageRecordCreate, staff: dict = Depends(require_staff)):
    doc = payload.model_dump()
    doc["created_at"] = datetime.now(timezone.utc)
    result = wastage_records.insert_one(doc)
    return serialize_doc(wastage_records.find_one({"_id": result.inserted_id}))


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_wastage_record(record_id: str, staff: dict = Depends(require_staff)):
    try:
        object_id = ObjectId(record_id)
    except InvalidId:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Wastage record not found")
    result = wastage_records.delete_one({"_id": object_id})
    if result.deleted_count == 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Wastage record not found")
