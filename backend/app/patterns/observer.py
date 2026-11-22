"""Observer pattern: lets the inventory manager react when a stock level goes low.

The subject is the inventory item being watched for stock changes. Observers
are notified when the quantity falls to or below its minimum_stock_level, so
the alerting logic stays decoupled from whatever route changed the stock.
"""
from abc import ABC, abstractmethod

from app.patterns.factory import NotificationChannel


class StockObserver(ABC):
    """Abstract observer that reacts to a low-stock event."""

    @abstractmethod
    def update(self, item: dict) -> None:
        raise NotImplementedError


class NotificationObserver(StockObserver):
    """Concrete observer: formats the alert and hands it to a delivery channel."""

    def __init__(self, channel: NotificationChannel):
        self._channel = channel

    def update(self, item: dict) -> None:
        message = (
            f"Low stock: {item['name']} is at {item['quantity']} {item['unit']} "
            f"(minimum {item['minimum_stock_level']} {item['unit']})"
        )
        self._channel.send(message, item)


class StockSubject:
    """Subject: holds the attached observers and notifies them on a low-stock event."""

    def __init__(self):
        self._observers: list[StockObserver] = []

    def attach(self, observer: StockObserver) -> None:
        self._observers.append(observer)

    def notify_if_low(self, item: dict) -> None:
        if item["quantity"] <= item["minimum_stock_level"]:
            for observer in self._observers:
                observer.update(item)
