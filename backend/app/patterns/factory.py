"""Simple Factory pattern: builds the delivery channel for inventory alerts.

Used by the Observer pattern (see observer.py) to decide HOW a low-stock
notification gets delivered, without the inventory manager routes needing to
know about the concrete channel classes.
"""
from abc import ABC, abstractmethod
from datetime import datetime, timezone

from app.database import notifications


class NotificationChannel(ABC):
    """Abstract delivery channel for a low-stock alert."""

    @abstractmethod
    def send(self, message: str, item: dict) -> None:
        raise NotImplementedError


class InAppNotificationChannel(NotificationChannel):
    """Default channel: stores the alert so staff see it on their dashboard."""

    def send(self, message: str, item: dict) -> None:
        notifications.insert_one({
            "type": "low_stock",
            "message": message,
            "inventory_item_id": item["_id"],
            "is_read": False,
            "created_at": datetime.now(timezone.utc),
        })


class LogNotificationChannel(NotificationChannel):
    """Fallback channel for tests/local scripts: writes to stdout, no DB writes."""

    def send(self, message: str, item: dict) -> None:
        print(f"[low-stock] {message}")


class NotificationChannelFactory:
    """Decides which NotificationChannel implementation to hand back."""

    @staticmethod
    def create_channel(channel_type: str = "in_app") -> NotificationChannel:
        if channel_type == "in_app":
            return InAppNotificationChannel()
        if channel_type == "log":
            return LogNotificationChannel()
        raise ValueError(f"Unknown notification channel: {channel_type}")
