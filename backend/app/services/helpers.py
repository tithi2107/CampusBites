"""Small shared helpers used across route modules."""
import random
import string


def serialize_doc(doc: dict) -> dict:
    """Convert a MongoDB document into a JSON-friendly dict with a string 'id' field."""
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return doc


def generate_token() -> str:
    """A short, human-readable pickup token, e.g. CF-7K2N9A. Uniqueness is enforced by a DB index."""
    chars = string.ascii_uppercase + string.digits
    return "CF-" + "".join(random.choices(chars, k=6))
