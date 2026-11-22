from pydantic import BaseModel
from typing import Optional, List, Dict

class TopItem(BaseModel):
    menu_item_id: int
    name: str
    quantity_sold: int


class OwnerStats(BaseModel):
    total_orders: int
    orders_by_status: Dict[str, int]
    revenue: float
    refunded_amount: float
    pending_returns: int
    review_count: int
    average_rating: Optional[float] = None
    top_items: List[TopItem]

