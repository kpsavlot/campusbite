from pydantic import BaseModel, ConfigDict
from typing import List
from datetime import datetime


class ReminderOut(BaseModel):
    id: int
    order_id: int
    message: str
    is_read: bool
    created_at: datetime

    model_config=ConfigDict(from_attributes=True)

class ReminderPage(BaseModel):
    items: List[ReminderOut]
    total: int
    page: int
    limit: int
    pages: int
