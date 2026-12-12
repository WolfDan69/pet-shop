import { Link, useNavigate } from 'react-router'
import Button from '@mui/material/Button'
import { useCart } from '../features/cart/model/context'
import { CheckoutForm } from '../features/checkout/ui/CheckoutForm'
import { saveReceipt } from '../entities/order/lib/receiptStorage'
import { Page } from '../shared/ui/Page'
import { AsyncState } from '../shared/ui/AsyncState'
import { EmptyState } from '../shared/ui/EmptyState'

export default function CheckoutPage() {
  const cart = useCart()
  const navigate = useNavigate()
  return (
    <Page title="Оформление заказа">
      {cart.loading || cart.error ? <AsyncState loading={cart.loading} error={cart.error} onRetry={cart.retry} />
        : cart.items.length === 0 ? <EmptyState title="Корзина пуста"><Button component={Link} to="/">Выбрать товары</Button></EmptyState>
          : <CheckoutForm items={cart.items} onPlaced={(receipt) => {
            const persisted = saveReceipt(receipt)
            cart.clear()
            void navigate('/order-success', { replace: true, state: { receipt, persisted } })
          }} />}
    </Page>
  )
}
