from sqlalchemy.orm import Session

from app.models import Charity, Donation, Order, OrderItem, Product
from app.schemas.orders import OrderWrite
from app.services.common import commit, require


def save_order(session: Session, data: OrderWrite, order_id: int | None = None) -> Order:
    order = require(session, Order, order_id) if order_id is not None else Order()

    # Resolve every reference before changing the existing order.
    products = {item.product_id: require(session, Product, item.product_id) for item in data.items}
    if data.donation:
        require(session, Charity, data.donation.charity_id)

    old_items = {item.product_id: item for item in order.items}
    order.customer_name = data.customer_name
    order.email = str(data.email)
    order.address = data.address
    order.items = [
        OrderItem(
            product_id=item.product_id,
            product_name=(old_items[item.product_id].product_name if item.product_id in old_items else products[item.product_id].name),
            unit_price=(old_items[item.product_id].unit_price if item.product_id in old_items else products[item.product_id].price),
            quantity=item.quantity,
        )
        for item in data.items
    ]
    if data.donation:
        if order.donation is None:
            order.donation = Donation()
        order.donation.charity_id = data.donation.charity_id
        order.donation.amount = data.donation.amount
    else:
        order.donation = None

    session.add(order)
    commit(session)
    session.refresh(order)
    return order
