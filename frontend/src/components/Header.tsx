import { NavLink } from 'react-router'

function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <p className="site-name">Pet Shop</p>
        <p className="site-description">
          Товары для питомцев и помощь животным
        </p>

        <nav className="site-nav" aria-label="Основная навигация">
          <NavLink to="/" end>
            Каталог
          </NavLink>
          <NavLink to="/cart">Корзина</NavLink>
          <NavLink to="/charities">Помощь животным</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header