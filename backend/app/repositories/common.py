from typing import TypeVar

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.base import Base

Model = TypeVar('Model', bound=Base)


def get(session: Session, model: type[Model], record_id: int) -> Model | None:
    return session.get(model, record_id)


def list_records(session: Session, model: type[Model], offset: int, limit: int) -> list[Model]:
    return list(session.scalars(select(model).order_by(model.id).offset(offset).limit(limit)))
