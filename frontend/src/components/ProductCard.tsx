import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import type { Product } from '../types/product'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router'

type ProductCardProps = {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <Card component="article" variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 1 }}
        >
          {product.category}
        </Typography>

        <Typography
          component="h2"
          variant="h6"
          sx={{ mb: 1, fontWeight: 700 }}
        >
          {product.name}
        </Typography>

        <Typography sx={{ mb: 2 }}>
          {product.description}
        </Typography>

        <Typography sx={{ fontSize: 22, fontWeight: 700 }}>
          {product.price.toLocaleString('ru-RU')} ₽
        </Typography>

        <Button
          component={RouterLink}
          to={`/products/${product.id}`}
          variant="outlined"
          sx={{ mt: 2 }}
        >
          Подробнее
        </Button>
        
      </CardContent>
    </Card>
  )
}

export default ProductCard