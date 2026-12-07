from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import Category, Charity, Product
from app.services.common import commit


def seed() -> None:
    with SessionLocal() as db:
        for category_name, name, description, price in [
            ('Корма', 'Сухой корм для кошек, 1 кг', 'Корм для взрослых кошек.', '890.00'),
            ('Игрушки', 'Мяч для собак', 'Резиновый мяч для активных игр.', '350.00'),
            ('Аксессуары', 'Лежанка для питомца', 'Мягкая лежанка со съёмным чехлом.', '2490.00'),
        ]:
            category = db.scalar(select(Category).where(Category.name == category_name))
            if category is None:
                category = Category(name=category_name)
                db.add(category)
                db.flush()
            if db.scalar(select(Product.id).where(Product.name == name)) is None:
                db.add(Product(category_id=category.id, name=name, description=description, price=price))

        for name, description, activities, needs in [
            ('Тёплый дом — демонстрационный приют', 'Вымышленный приют для кошек и собак.', 'Содержание животных и поиск хозяев.', ['Корм', 'Лежанки']),
            ('Добрые лапы — демонстрационный фонд', 'Вымышленный фонд помощи животным.', 'Ветеринарная помощь и реабилитация.', ['Лекарства', 'Лечебное питание']),
        ]:
            if db.scalar(select(Charity.id).where(Charity.name == name)) is None:
                db.add(Charity(name=name, description=description, activities=activities, needs=needs))
        commit(db)
    print('Демонстрационные товары и организации готовы.')


if __name__ == '__main__':
    seed()
