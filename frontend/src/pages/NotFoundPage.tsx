import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <main className="container page">
      <h1>Страница не найдена</h1>
      <p>Возможно, в адресе опечатка или такой страницы ещё нет.</p>
      <Link to="/">Вернуться в каталог</Link>
    </main>
  )
}

export default NotFoundPage