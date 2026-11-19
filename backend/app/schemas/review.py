from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime

class ReviewCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = Field(default=None, max_length=1000)

    model_config=ConfigDict(str_strip_whitespace=True)

class ReviewOut(BaseModel):
    id: int
    order_id: int
    rating: int
    comment: Optional[str]
    created_at: datetime

    model_config=ConfigDict(from_attributes=True)
