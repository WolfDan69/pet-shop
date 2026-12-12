import { Link } from 'react-router'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { CartItem } from '../../../entities/cart/model/cart'
import { MAX_QUANTITY } from '../../../entities/cart/model/cart'
import { formatMoney, toCents } from '../../../shared/lib/money'
import { useCart } from '../model/context'

export function CartItemControls({ item: { product, quantity } }: { item: CartItem }) {
  const cart = useCart()
  return (
    <Paper component="article" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography component="h2" variant="h6" sx={{ mb: 1 }}>{product.name}</Typography>
      <Button component={Link} to={`/products/${product.id}`} sx={{ mb: 1 }}>О товаре</Button>
      <Typography sx={{ mb: 2 }}>{formatMoney(product.price)} за штуку</Typography>
      <Stack direction="row" useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Button variant="outlined" disabled={quantity <= 1} aria-label={`Уменьшить количество: ${product.name}`} onClick={() => cart.change(product.id, -1)}>−</Button>
        <Typography aria-live="polite">{quantity} шт.</Typography>
        <Button variant="outlined" disabled={quantity >= MAX_QUANTITY} aria-label={`Увеличить количество: ${product.name}`} onClick={() => cart.change(product.id, 1)}>+</Button>
        <Typography sx={{ fontWeight: 700 }}>{formatMoney(toCents(product.price) * quantity / 100)}</Typography>
        <Button color="error" aria-label={`Удалить: ${product.name}`} onClick={() => cart.remove(product.id)}>Удалить</Button>
      </Stack>
    </Paper>
  )
}
