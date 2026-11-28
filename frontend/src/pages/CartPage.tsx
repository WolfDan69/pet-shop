import { Link } from 'react-router'

function CartPage() {
  return (
    <main className="container page">
      <h1>Корзина</h1>

      <section className="info-card">
        <h2>Ваша корзина пока пуста</h2>
        <p>Перейдите в каталог, чтобы выбрать товары для питомца.</p>
        <Link to="/">Перейти в каталог</Link>
      </section>
    </main>
  )
}

export default CartPage