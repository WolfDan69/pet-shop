import { useState } from 'react'
import { Link } from 'react-router'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import { useCart } from '../features/cart/model/context'
import { CartItemControls } from '../features/cart/ui/CartItemControls'
import { cartSubtotal } from '../entities/cart/model/cart'
import { formatMoney } from '../shared/lib/money'
import { Page } from '../shared/ui/Page'
import { AsyncState } from '../shared/ui/AsyncState'
import { EmptyState } from '../shared/ui/EmptyState'

export default function CartPage() {
  const cart = useCart()
  const [confirmClear, setConfirmClear] = useState(false)
  return (
    <Page title="Корзина">
      {cart.loading || cart.error ? <AsyncState loading={cart.loading} error={cart.error} onRetry={cart.retry} />
        : cart.items.length === 0 ? <EmptyState title="Ваша корзина пока пуста"><Button component={Link} to="/" variant="contained">Перейти в каталог</Button></EmptyState>
          : <Stack spacing={3}>
            {cart.items.map((item) => <CartItemControls key={item.product.id} item={item} />)}
            <Typography component="h2" variant="h5" aria-live="polite">Итого: {formatMoney(cartSubtotal(cart.items))}</Typography>
            <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 2 }}>
              <Button component={Link} to="/checkout" variant="contained">Оформить заказ</Button>
              <Button component={Link} to="/">Продолжить покупки</Button>
              <Button color="error" onClick={() => setConfirmClear(true)}>Очистить корзину</Button>
            </Stack>
          </Stack>}
      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)} aria-labelledby="clear-cart-title">
        <DialogTitle id="clear-cart-title">Удалить все товары из корзины?</DialogTitle>
        <DialogActions>
          <Button autoFocus onClick={() => setConfirmClear(false)}>Отмена</Button>
          <Button color="error" onClick={() => { cart.clear(); setConfirmClear(false) }}>Удалить все</Button>
        </DialogActions>
      </Dialog>
    </Page>
  )
}
