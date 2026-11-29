import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useParams } from 'react-router'
import { products } from '../data/products'
import type { Product } from '../types/product'

type ProductPageProps = {
  onAddToCart: (product: Product) => void
}

function ProductPage({ onAddToCart }: ProductPageProps) {
  const { id } = useParams()
  const product = products.find((item) => String(item.id) === id)

  if (!product) {
    return (
      <main className="container page">
        <Typography
          component="h1"
          variant="h4"
          sx={{ mb: 2, fontWeight: 700 }}
        >
          Товар не найден
        </Typography>

        <Typography sx={{ mb: 3 }}>
          Товара с таким идентификатором нет в каталоге.
        </Typography>

        <Button component={RouterLink} to="/" variant="contained">
          Вернуться в каталог
        </Button>
      </main>
    )
  }

  return (
    <main className="container page">
      <Button component={RouterLink} to="/" sx={{ mb: 3 }}>
        ← В каталог
      </Button>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
        <Typography color="text.secondary" sx={{ mb: 1 }}>
          {product.category}
        </Typography>

        <Typography
          component="h1"
          variant="h4"
          sx={{ mb: 2, fontWeight: 700 }}
        >
          {product.name}
        </Typography>

        <Typography sx={{ mb: 3 }}>
          {product.description}
        </Typography>

        <Typography sx={{ fontSize: 28, fontWeight: 700 }}>
          {product.price.toLocaleString('ru-RU')} ₽

          <Button
            variant="contained"
            onClick={() => onAddToCart(product)}
            sx={{ mt: 0, ml: 2 }}
          >
            В корзину
          </Button>

          <Button
            component={RouterLink}
            to="/cart"
            variant="outlined"
            sx={{ mt: 0, ml: 2 }}
          >
            Открыть корзину
          </Button>

        </Typography>
      </Paper>
    </main>
  )
}

export default ProductPage