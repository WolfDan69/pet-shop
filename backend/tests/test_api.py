from decimal import Decimal

import pytest
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Donation, Order, OrderItem, Product

PREFIX = '/api/v1'


def post(client, path, data):
    response = client.post(PREFIX + path, json=data)
    assert response.status_code == 201, response.text
    return response.json()


def fixtures(client):
    category = post(client, '/categories', {'name': 'Корма'})
    product = post(client, '/products', {
        'name': 'Корм', 'description': 'Описание', 'price': '890.00', 'category_id': category['id'],
    })
    charity = post(client, '/charities', {
        'name': 'Учебный приют', 'description': 'Вымышленная организация',
        'activities': 'Помощь животным', 'needs': ['Корм'],
    })
    return category, product, charity


def order_data(product, charity=None):
    return {
        'customer_name': 'Тестовый покупатель', 'email': 'buyer@example.com', 'address': 'Учебная улица, 1',
        'items': [{'product_id': product['id'], 'quantity': 2}],
        'donation': {'charity_id': charity['id'], 'amount': '100.50'} if charity else None,
    }


def test_catalog_and_charity_crud(api):
    client, engine = api
    category, product, charity = fixtures(client)
    for path, record, change in [
        ('categories', category, {'name': 'Питание'}),
        ('products', product, {**{k: v for k, v in product.items() if k != 'id'}, 'price': '950.25'}),
        ('charities', charity, {**{k: v for k, v in charity.items() if k != 'id'}, 'needs': ['Лекарства']}),
    ]:
        endpoint = f'{PREFIX}/{path}/{record["id"]}'
        assert client.get(endpoint).status_code == 200
        assert len(client.get(f'{PREFIX}/{path}').json()) == 1
        response = client.put(endpoint, json=change)
        assert response.status_code == 200, response.text
        for key, value in change.items():
            assert response.json()[key] == value

    assert client.delete(f'{PREFIX}/categories/{category["id"]}').status_code == 409
    assert client.delete(f'{PREFIX}/products/{product["id"]}').status_code == 204
    assert client.delete(f'{PREFIX}/charities/{charity["id"]}').status_code == 204
    assert client.delete(f'{PREFIX}/categories/{category["id"]}').status_code == 204
    assert client.get(f'{PREFIX}/products/{product["id"]}').status_code == 404
    with Session(engine) as session:
        assert session.scalar(select(func.count()).select_from(Product)) == 0


def test_order_crud_snapshots_and_cascades(api):
    client, engine = api
    _, product, charity = fixtures(client)
    data = order_data(product, charity)
    order = post(client, '/orders', data)
    endpoint = f'{PREFIX}/orders/{order["id"]}'
    assert Decimal(order['subtotal']) == Decimal('1780.00')
    assert Decimal(order['total']) == Decimal('1880.50')
    assert client.get(endpoint).json() == order
    assert len(client.get(f'{PREFIX}/orders').json()) == 1

    # A new DB session sees the committed rows, not just an API in-memory object.
    with Session(engine) as session:
        saved = session.get(Order, order['id'])
        assert saved.email == 'buyer@example.com'
        assert saved.items[0].quantity == 2
        assert saved.donation.charity_id == charity['id']

    product_data = {k: v for k, v in product.items() if k != 'id'}
    product_data.update(price='999.00', name='Новое название')
    assert client.put(f'{PREFIX}/products/{product["id"]}', json=product_data).status_code == 200
    assert client.get(endpoint).json()['items'][0]['product_name'] == 'Корм'
    assert Decimal(client.get(endpoint).json()['total']) == Decimal('1880.50')

    assert client.delete(f'{PREFIX}/products/{product["id"]}').status_code == 409
    assert client.delete(f'{PREFIX}/charities/{charity["id"]}').status_code == 409

    data['items'][0]['quantity'] = 3
    data['donation']['amount'] = '200.00'
    updated = client.put(endpoint, json=data)
    assert updated.status_code == 200, updated.text
    assert Decimal(updated.json()['total']) == Decimal('2870.00')
    assert updated.json()['donation']['id'] == order['donation']['id']

    data['donation'] = None
    assert client.put(endpoint, json=data).json()['donation'] is None
    with Session(engine) as session:
        assert session.scalar(select(func.count()).select_from(Donation)) == 0
        assert session.scalar(select(func.count()).select_from(OrderItem)) == 1

    data['donation'] = {'charity_id': charity['id'], 'amount': '1.00'}
    assert client.put(endpoint, json=data).status_code == 200
    assert client.delete(endpoint).status_code == 204
    assert client.get(endpoint).status_code == 404
    with Session(engine) as session:
        for model in (Order, OrderItem, Donation):
            assert session.scalar(select(func.count()).select_from(model)) == 0
    assert client.delete(f'{PREFIX}/products/{product["id"]}').status_code == 204
    assert client.delete(f'{PREFIX}/charities/{charity["id"]}').status_code == 204


def test_missing_references_are_atomic(api):
    client, engine = api
    _, product, charity = fixtures(client)
    data = order_data(product, charity)
    data['donation']['charity_id'] = 99999
    assert client.post(f'{PREFIX}/orders', json=data).status_code == 404
    with Session(engine) as session:
        assert session.scalar(select(func.count()).select_from(Order)) == 0
    data = order_data(product)
    order = post(client, '/orders', data)
    data['customer_name'] = 'Не должно сохраниться'
    data['items'].append({'product_id': 99999, 'quantity': 1})
    assert client.put(f'{PREFIX}/orders/{order["id"]}', json=data).status_code == 404
    assert client.get(f'{PREFIX}/orders/{order["id"]}').json() == order


@pytest.mark.parametrize('path, data', [
    ('/categories', {'name': '   '}),
    ('/products', {'name': 'A', 'description': 'B', 'price': '-1', 'category_id': 1}),
    ('/products', {'name': 'A', 'description': 'B', 'price': '1.001', 'category_id': 1}),
    ('/products', {'name': 'A', 'description': 'B', 'price': 'NaN', 'category_id': 1}),
    ('/charities', {'name': 'A', 'description': 'B', 'activities': 'C', 'needs': [' ']}),
    ('/orders', {'customer_name': 'A', 'email': 'invalid', 'address': 'B', 'items': []}),
])
def test_validation(api, path, data):
    client, _ = api
    response = client.post(PREFIX + path, json=data)
    assert response.status_code == 422
    assert response.json()['detail'] == 'Некорректные данные запроса.'
    assert response.json()['errors'][0]['field']


def test_duplicates_pagination_and_order_validation(api):
    client, _ = api
    _, product, charity = fixtures(client)
    assert client.post(f'{PREFIX}/categories', json={'name': 'Корма'}).status_code == 409
    assert client.get(f'{PREFIX}/categories').status_code == 200
    assert client.get(f'{PREFIX}/products?limit=101').status_code == 422
    assert client.get(f'{PREFIX}/products?offset=-1').status_code == 422
    assert client.get(f'{PREFIX}/products?offset=1&limit=1').json() == []
    for path in ('categories', 'products', 'charities', 'orders'):
        assert client.get(f'{PREFIX}/{path}/99999').status_code == 404
        assert client.delete(f'{PREFIX}/{path}/99999').status_code == 404
    for quantity in (0, -1, 1.5, True):
        data = order_data(product)
        data['items'][0]['quantity'] = quantity
        assert client.post(f'{PREFIX}/orders', json=data).status_code == 422
    data = order_data(product)
    data['items'] *= 2
    assert client.post(f'{PREFIX}/orders', json=data).status_code == 422
    data = order_data(product, charity)
    data['donation']['amount'] = '0'
    assert client.post(f'{PREFIX}/orders', json=data).status_code == 422
    data = order_data(product)
    data['total'] = '1'
    assert client.post(f'{PREFIX}/orders', json=data).status_code == 422
    assert post(client, '/orders', order_data(product))['donation'] is None


def test_database_constraints(api):
    client, engine = api
    category, _, _ = fixtures(client)
    with Session(engine) as session:
        session.add(Product(name='X', description='Y', price=Decimal('-1'), category_id=category['id']))
        with pytest.raises(IntegrityError):
            session.commit()
        session.rollback()
        session.add(Product(name='X', description='Y', price=Decimal('1'), category_id=99999))
        with pytest.raises(IntegrityError):
            session.commit()


def test_postgres_cascade_without_orm(api):
    client, engine = api
    _, product, charity = fixtures(client)
    order = post(client, '/orders', order_data(product, charity))
    with engine.begin() as connection:
        connection.execute(delete(Order).where(Order.id == order['id']))
    with Session(engine) as session:
        assert session.scalar(select(func.count()).select_from(OrderItem)) == 0
        assert session.scalar(select(func.count()).select_from(Donation)) == 0


def test_missing_category_does_not_change_product(api):
    client, _ = api
    _, product, _ = fixtures(client)
    data = {k: v for k, v in product.items() if k != 'id'}
    data.update(category_id=99999, price='1.00')
    assert client.post(f'{PREFIX}/products', json=data).status_code == 404
    assert client.put(f'{PREFIX}/products/{product["id"]}', json=data).status_code == 404
    assert client.get(f'{PREFIX}/products/{product["id"]}').json() == product


def test_health_and_openapi(api):
    client, _ = api
    assert client.get('/health').json() == {'status': 'ok', 'database': 'ok'}
    assert client.get('/openapi.json').status_code == 200
