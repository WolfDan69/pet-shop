from copy import deepcopy

import pytest

from test_api import PREFIX, fixtures, order_data, post


@pytest.mark.parametrize('resource, field', [
    ('categories', 'name'),
    ('products', 'name'),
    ('products', 'description'),
    ('charities', 'name'),
    ('charities', 'description'),
    ('charities', 'activities'),
    ('charities', 'needs'),
    ('orders', 'customer_name'),
    ('orders', 'address'),
    ('orders', 'email'),
])
def test_nul_text_rejected_without_changing_records(api, resource, field):
    client, _ = api
    category, product, charity = fixtures(client)
    order = post(client, '/orders', order_data(product, charity))
    records = {'categories': category, 'products': product, 'charities': charity, 'orders': order}
    record = records[resource]
    data = (
        order_data(product, charity) if resource == 'orders'
        else {key: value for key, value in record.items() if key != 'id'}
    )
    data[field] = ['Good', 'Bad\x00value'] if field == 'needs' else 'Bad\x00value'
    before = client.get(f'{PREFIX}/{resource}').json()

    for method, url in [
        (client.post, f'{PREFIX}/{resource}'),
        (client.put, f'{PREFIX}/{resource}/{record["id"]}'),
    ]:
        response = method(url, json=data)
        assert response.status_code == 422, response.text
        assert any(field in error['field'] for error in response.json()['errors'])
        assert client.get(f'{PREFIX}/{resource}').json() == before


@pytest.mark.parametrize('resource', ['categories', 'products', 'charities', 'orders'])
def test_id_and_offset_boundaries(api, resource):
    client, _ = api
    category, product, charity = fixtures(client)
    data = {
        'categories': {'name': 'Other'},
        'products': {key: value for key, value in product.items() if key != 'id'},
        'charities': {key: value for key, value in charity.items() if key != 'id'},
        'orders': order_data(product, charity),
    }[resource]
    for value in (0, -1, 2**31, 10**100):
        url = f'{PREFIX}/{resource}/{value}'
        assert client.get(url).status_code == 422
        assert client.delete(url).status_code == 422
        assert client.put(url, json=data).status_code == 422
    assert client.get(f'{PREFIX}/{resource}/{2**31 - 1}').status_code == 404
    for value in (-1, 2**31, 10**100):
        assert client.get(f'{PREFIX}/{resource}?offset={value}').status_code == 422
    assert client.get(f'{PREFIX}/{resource}?offset={2**31 - 1}').json() == []


@pytest.mark.parametrize('value', [2**31, 10**100, 0, -1, True])
def test_foreign_key_bounds_in_request_bodies(api, value):
    client, _ = api
    _, product, charity = fixtures(client)
    product_data = {key: val for key, val in product.items() if key != 'id'}
    product_data['category_id'] = value
    assert client.post(f'{PREFIX}/products', json=product_data).status_code == 422
    assert client.put(f'{PREFIX}/products/{product["id"]}', json=product_data).status_code == 422

    original = order_data(product, charity)
    order = post(client, '/orders', original)
    for reference in ('product', 'charity'):
        data = deepcopy(original)
        if reference == 'product':
            data['items'][0]['product_id'] = value
        else:
            data['donation']['charity_id'] = value
        assert client.post(f'{PREFIX}/orders', json=data).status_code == 422
        assert client.put(f'{PREFIX}/orders/{order["id"]}', json=data).status_code == 422
    assert client.get(f'{PREFIX}/orders/{order["id"]}').json() == order
