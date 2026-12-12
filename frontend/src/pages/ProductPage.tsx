import { Link, useParams } from 'react-router'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useProducts } from '../entities/product/api/useProducts'
import { AddToCartButton } from '../features/cart/ui/AddToCartButton'
import { formatMoney } from '../shared/lib/money'
import { Page } from '../shared/ui/Page'
import { AsyncState } from '../shared/ui/AsyncState'
import { EmptyState } from '../shared/ui/EmptyState'

export default function ProductPage() {
  const { id } = useParams()
  const products = useProducts()
  const product = products.data?.find((item) => String(item.id) === id)
  return (
    <Page title={product?.name ?? 'Товар'}>
      {products.isPending || products.isError ? <AsyncState loading={products.isPending} error={products.error} onRetry={() => { void products.refetch() }} />
        : !product ? <EmptyState title="Товар не найден"><Button component={Link} to="/">Вернуться в каталог</Button></EmptyState>
          : <>
            <Button component={Link} to="/" sx={{ mb: 3 }}>← В каталог</Button>
            <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
              <Typography color="text.secondary" sx={{ mb: 2 }}>{product.category}</Typography>
              <Typography sx={{ mb: 3 }}>{product.description}</Typography>
              <Typography sx={{ fontSize: 28, fontWeight: 700, mb: 3 }}>{formatMoney(product.price)}</Typography>
              <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 2 }}>
                <AddToCartButton product={product} />
                <Button component={Link} to="/cart" variant="outlined">Открыть корзину</Button>
              </Stack>
            </Paper>
          </>}
    </Page>
  )
}
