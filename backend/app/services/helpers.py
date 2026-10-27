"""Small shared helpers used across route modules."""


def serialize_doc(doc: dict) -> dict:
    """Convert a MongoDB document into a JSON-friendly dict with a string 'id' field."""
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return doc
