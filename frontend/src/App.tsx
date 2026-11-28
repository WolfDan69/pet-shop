import { BrowserRouter, Route, Routes } from 'react-router'
import Header from './components/Header'
import CatalogPage from './pages/CatalogPage'
import CartPage from './pages/CartPage'
import CharitiesPage from './pages/CharitiesPage'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Header />

      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/charities" element={<CharitiesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App