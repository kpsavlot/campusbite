from pydantic import BaseModel, EmailStr, Field, ConfigDict
from app.models.enums import UserRole
from typing import Optional

class InsightRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)

    model_config=ConfigDict(str_strip_whitespace=True)

class InsightResponse(BaseModel):
    answer: str
    orders_considered: int