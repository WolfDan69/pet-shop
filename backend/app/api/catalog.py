from fastapi import APIRouter, Response

from app.api.dependencies import DB, Limit, Offset, RecordId
from app.models import Category, Product
from app.repositories.common import list_records
from app.schemas.catalog import CategoryRead, CategoryWrite, ProductRead, ProductWrite
from app.services.common import delete, require, save

router = APIRouter(tags=['Каталог'])


@router.get('/categories', response_model=list[CategoryRead])
def categories(db: DB, offset: Offset = 0, limit: Limit = 20):
    return list_records(db, Category, offset, limit)


@router.post('/categories', response_model=CategoryRead, status_code=201)
def create_category(data: CategoryWrite, db: DB):
    return save(db, Category(), data)


@router.get('/categories/{record_id}', response_model=CategoryRead)
def category(record_id: RecordId, db: DB):
    return require(db, Category, record_id)


@router.put('/categories/{record_id}', response_model=CategoryRead)
def update_category(record_id: RecordId, data: CategoryWrite, db: DB):
    return save(db, require(db, Category, record_id), data)


@router.delete('/categories/{record_id}', status_code=204)
def delete_category(record_id: RecordId, db: DB):
    delete(db, Category, record_id)
    return Response(status_code=204)


@router.get('/products', response_model=list[ProductRead])
def products(db: DB, offset: Offset = 0, limit: Limit = 20):
    return list_records(db, Product, offset, limit)


@router.post('/products', response_model=ProductRead, status_code=201)
def create_product(data: ProductWrite, db: DB):
    require(db, Category, data.category_id)
    return save(db, Product(), data)


@router.get('/products/{record_id}', response_model=ProductRead)
def product(record_id: RecordId, db: DB):
    return require(db, Product, record_id)


@router.put('/products/{record_id}', response_model=ProductRead)
def update_product(record_id: RecordId, data: ProductWrite, db: DB):
    record = require(db, Product, record_id)
    require(db, Category, data.category_id)
    return save(db, record, data)


@router.delete('/products/{record_id}', status_code=204)
def delete_product(record_id: RecordId, db: DB):
    delete(db, Product, record_id)
    return Response(status_code=204)
