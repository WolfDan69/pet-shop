import { Link, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { loadReceipt } from '../entities/order/lib/receiptStorage'
import type { OrderReceipt } from '../entities/order/model/order'
import { formatMoney } from '../shared/lib/money'
import { Page } from '../shared/ui/Page'
import { EmptyState } from '../shared/ui/EmptyState'

export default function OrderSuccessPage() {
  const location = useLocation()
  const state = location.state as { receipt?: OrderReceipt; persisted?: boolean } | null
  const order = state?.receipt ?? loadReceipt()
  return (
    <Page title={order ? 'Учебный заказ оформлен' : 'Подтверждение заказа'}>
      {!order ? <EmptyState title="Нет данных о заказе"><Button component={Link} to="/">Вернуться в каталог</Button></EmptyState>
        : <Stack spacing={3}>
          <Alert severity="success">Сценарий оформления завершён. Реальная оплата и перечисление пожертвования не выполнялись.</Alert>
          {state?.persisted === false && <Alert severity="warning">Браузер не разрешает сохранить подтверждение. После обновления страницы оно может быть недоступно.</Alert>}
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography sx={{ overflowWrap: 'anywhere' }}>Номер: {order.id}</Typography>
              {order.items.map(({ product, quantity }) => <Typography key={product.id}>{product.name} — {quantity} шт.</Typography>)}
              <Typography>Товары: {formatMoney(order.subtotal)}</Typography>
              <Typography>Пожертвование: {formatMoney(order.donation)}</Typography>
              {order.charityName && <Typography>Организация: {order.charityName}</Typography>}
              <Typography variant="h6">Итого: {formatMoney(order.total)}</Typography>
            </Stack>
          </Paper>
          <Button component={Link} to="/" variant="contained">Вернуться в каталог</Button>
        </Stack>}
    </Page>
  )
}
