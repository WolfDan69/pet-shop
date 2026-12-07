from fastapi import HTTPException
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.repositories.common import Model, get


def require(session: Session, model: type[Model], record_id: int) -> Model:
    record = get(session, model, record_id)
    if record is None:
        raise HTTPException(404, detail=f'{model.__name__}: запись {record_id} не найдена.')
    return record


def commit(session: Session) -> None:
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(
            409,
            detail='Операция нарушает связи или уникальность данных. Проверьте связанные записи и названия.',
        ) from None


def save(session: Session, record: Model, data: BaseModel) -> Model:
    for field, value in data.model_dump().items():
        setattr(record, field, value)
    session.add(record)
    commit(session)
    session.refresh(record)
    return record


def delete(session: Session, model: type[Model], record_id: int) -> None:
    session.delete(require(session, model, record_id))
    commit(session)
