from fastapi import APIRouter, Response

from app.api.dependencies import DB, Limit, Offset, RecordId
from app.models import Charity
from app.repositories.common import list_records
from app.schemas.catalog import CharityRead, CharityWrite
from app.services.common import delete, require, save

router = APIRouter(prefix='/charities', tags=['Организации'])


@router.get('', response_model=list[CharityRead])
def charities(db: DB, offset: Offset = 0, limit: Limit = 20):
    return list_records(db, Charity, offset, limit)


@router.post('', response_model=CharityRead, status_code=201)
def create_charity(data: CharityWrite, db: DB):
    return save(db, Charity(), data)


@router.get('/{record_id}', response_model=CharityRead)
def charity(record_id: RecordId, db: DB):
    return require(db, Charity, record_id)


@router.put('/{record_id}', response_model=CharityRead)
def update_charity(record_id: RecordId, data: CharityWrite, db: DB):
    return save(db, require(db, Charity, record_id), data)


@router.delete('/{record_id}', status_code=204)
def delete_charity(record_id: RecordId, db: DB):
    delete(db, Charity, record_id)
    return Response(status_code=204)
