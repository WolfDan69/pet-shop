import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import type { Product } from '../model/product'
import { formatMoney } from '../../../shared/lib/money'

export function ProductCard({ product, action }: { product: Product; action?: ReactNode }) {
  return (
    <Card component="article" variant="outlined" className="product-card" sx={{ height: '100%' }}>
      <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Typography color="text.secondary" variant="body2" sx={{ mb: 1 }}>{product.category}</Typography>
        <Typography component="h2" variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{product.name}</Typography>
        <Typography sx={{ mb: 2, flexGrow: 1 }}>{product.description}</Typography>
        <Typography sx={{ fontSize: 22, fontWeight: 700, mb: 2 }}>{formatMoney(product.price)}</Typography>
        <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1 }}>
          {action}
          <Button component={Link} to={`/products/${product.id}`} variant="outlined">Подробнее</Button>
        </Stack>
      </CardContent>
    </Card>
  )
}
