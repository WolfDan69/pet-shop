from fastapi import APIRouter, Response

from app.api.dependencies import DB, Limit, Offset, RecordId
from app.models import Order
from app.repositories.common import list_records
from app.schemas.orders import OrderRead, OrderWrite
from app.services.common import delete, require
from app.services.orders import save_order

router = APIRouter(prefix='/orders', tags=['Заказы'])


@router.get('', response_model=list[OrderRead])
def orders(db: DB, offset: Offset = 0, limit: Limit = 20):
    return list_records(db, Order, offset, limit)


@router.post('', response_model=OrderRead, status_code=201)
def create_order(data: OrderWrite, db: DB):
    return save_order(db, data)


@router.get('/{record_id}', response_model=OrderRead)
def order(record_id: RecordId, db: DB):
    return require(db, Order, record_id)


@router.put('/{record_id}', response_model=OrderRead)
def update_order(record_id: RecordId, data: OrderWrite, db: DB):
    return save_order(db, data, record_id)


@router.delete('/{record_id}', status_code=204)
def delete_order(record_id: RecordId, db: DB):
    delete(db, Order, record_id)
    return Response(status_code=204)
