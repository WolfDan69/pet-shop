from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import EmailStr, Field, model_validator

from app.schemas.catalog import Money, PositiveId, Schema


class OrderItemWrite(Schema):
    product_id: PositiveId
    quantity: Annotated[int, Field(strict=True, ge=1, le=10000)]


class DonationWrite(Schema):
    charity_id: PositiveId
    amount: Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2, allow_inf_nan=False)]


class OrderWrite(Schema):
    customer_name: str = Field(min_length=1, max_length=120)
    email: EmailStr = Field(max_length=254)
    address: str = Field(min_length=1, max_length=500)
    items: list[OrderItemWrite] = Field(min_length=1, max_length=100)
    donation: DonationWrite | None = None

    @model_validator(mode='after')
    def unique_products(self):
        ids = [item.product_id for item in self.items]
        if len(ids) != len(set(ids)):
            raise ValueError('Один товар должен встречаться только один раз; измените quantity.')
        return self


class OrderItemRead(Schema):
    id: int
    product_id: int
    product_name: str
    unit_price: Money
    quantity: int


class DonationRead(Schema):
    id: int
    charity_id: int
    amount: Money


class OrderRead(Schema):
    id: int
    customer_name: str
    email: str
    address: str
    created_at: datetime
    items: list[OrderItemRead]
    donation: DonationRead | None
    subtotal: Decimal
    total: Decimal
