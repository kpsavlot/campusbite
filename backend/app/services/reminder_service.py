from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import datetime, timedelta, timezone

from app.core.config import settings
from app.models.order import Order
from app.models.enums import OrderStatus
from app.models.reminder_log import ReminderLog
from app.db.database import SessionLocal

import logging, asyncio

def generate_reminders(db: Session):
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(minutes=settings.REMINDER_AFTER_MINUTES)

    stalled_orders = (
        db.query(Order)
        .filter(
            Order.status.in_([OrderStatus.PLACED, OrderStatus.ACCEPTED]),
            Order.updated_at < cutoff
        )
        .all()
    )

    created = 0
    for order in stalled_orders:
        stall_threshold = order.updated_at + timedelta(minutes=settings.REMINDER_AFTER_MINUTES)

        already_reminded = (
            db.query(ReminderLog.id)
            .filter(
                ReminderLog.order_id == order.id,
                ReminderLog.created_at >= stall_threshold
            )
            .first()
        )

        if already_reminded is not None:
            continue

        minutes = int((now - order.updated_at.replace(tzinfo=timezone.utc)).total_seconds() // 60)
        db.add(
            ReminderLog(
                order_id=order.id,
                restaurant_id=order.restaurant_id,
                message=f"Order #{order.id} has been {order.status.value} for {minutes} minutes without an update."
            )
        )
        created += 1

    if created:
        db.commit()
    return created


logger = logging.getLogger("campusbite")

def run_reminder_cycle() -> int:
    db = SessionLocal()
    try:
        if settings.DATABASE_URL.startswith("sqlite"):
            db.execute(text("PRAGMA foreign_key=ON"))
        return generate_reminders(db)
    finally:
        db.close()

async def reminder_loop():
    while True:
        try:
            created = await asyncio.to_thread(run_reminder_cycle)
            if created:
                logger.info("Created %s reminder(s)", created)
        except Exception:
            logger.exception("Reminder cycle failed")

        await asyncio.sleep(settings.REMINDER_CHECK_INTERVAL_SECONDS)
        