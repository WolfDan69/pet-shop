from decimal import Decimal
from typing import Annotated, Any

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

from app.core.limits import POSTGRES_INTEGER_MAX

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)]
Money = Annotated[Decimal, Field(ge=0, max_digits=12, decimal_places=2, allow_inf_nan=False)]
PositiveId = Annotated[int, Field(gt=0, le=POSTGRES_INTEGER_MAX, strict=True)]


def reject_nul(value: Any) -> Any:
    if isinstance(value, str) and '\x00' in value:
        raise ValueError('Текст не должен содержать нулевой символ U+0000.')
    if isinstance(value, list):
        for item in value:
            reject_nul(item)
    return value


class Schema(BaseModel):
    model_config = ConfigDict(from_attributes=True, extra='forbid', str_strip_whitespace=True)

    @field_validator('*', mode='after')
    @classmethod
    def validate_text(cls, value: Any) -> Any:
        return reject_nul(value)


class CategoryWrite(Schema):
    name: Annotated[str, StringConstraints(min_length=1, max_length=100)]


class CategoryRead(CategoryWrite):
    id: int


class ProductWrite(Schema):
    category_id: PositiveId
    name: Name
    description: Description
    price: Money


class ProductRead(ProductWrite):
    id: int


class CharityWrite(Schema):
    name: Name
    description: Description
    activities: Annotated[str, StringConstraints(min_length=1, max_length=500)]
    needs: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)]] = Field(default_factory=list, max_length=50)


class CharityRead(CharityWrite):
    id: int
