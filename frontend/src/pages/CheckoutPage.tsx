import { useState } from 'react'
import type { FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { charities } from '../data/charities'
import type { CartItem } from '../types/cart'

type CheckoutPageProps = {
  items: CartItem[]
  onClearCart: () => void
}

type DemoOrder = {
  id: string
  customerName: string
  items: CartItem[]
  subtotal: number
  donation: number
  charityName: string | null
}

function CheckoutPage({ items, onClearCart }: CheckoutPageProps) {
  const [donationInput, setDonationInput] = useState('0')
  const [charityId, setCharityId] = useState('')
  const [error, setError] = useState('')
  const [order, setOrder] = useState<DemoOrder | null>(null)

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )

  const donation = Number(donationInput)

  const validDonation =
    Number.isSafeInteger(donation) && donation >= 0

  const total = subtotal + (validDonation ? donation : 0)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const formData = new FormData(event.currentTarget)
    const customerName = String(formData.get('customerName') ?? '').trim()
    const address = String(formData.get('address') ?? '').trim()

    if (!customerName || !address) {
      setError('Укажите имя и адрес доставки.')
      return
    }

    if (!validDonation) {
      setError('Введите пожертвование целым числом рублей от 0.')
      return
    }

    const charity = charities.find((item) => item.id === charityId)

    if (donation > 0 && !charity) {
      setError('Выберите организацию для пожертвования.')
      return
    }

    if (items.length === 0) {
      setError('Корзина пуста.')
      return
    }

    setOrder({
      id: crypto.randomUUID(),
      customerName,
      items: [...items],
      subtotal,
      donation,
      charityName: donation > 0 && charity ? charity.name : null,
    })

    onClearCart()
  }

  if (order) {
    return (
      <main className="container page">
        <Stack spacing={3}>
          <Typography component="h1" variant="h4">
            Учебный заказ оформлен
          </Typography>

          <Alert severity="success">
            {order.customerName}, сценарий оформления завершён.
            Реальная оплата и перечисление пожертвования не выполнялись.
          </Alert>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography>Номер: {order.id}</Typography>

              {order.items.map(({ product, quantity }) => (
                <Typography key={product.id}>
                  {product.name} — {quantity} шт.
                </Typography>
              ))}

              <Typography>
                Товары: {order.subtotal.toLocaleString('ru-RU')} ₽
              </Typography>

              <Typography>
                Пожертвование: {order.donation.toLocaleString('ru-RU')} ₽
              </Typography>

              {order.charityName && (
                <Typography>
                  Организация: {order.charityName}
                </Typography>
              )}

              <Typography variant="h6">
                Итого:{' '}
                {(order.subtotal + order.donation).toLocaleString('ru-RU')} ₽
              </Typography>
            </Stack>
          </Paper>

          <Button component={RouterLink} to="/" variant="contained">
            Вернуться в каталог
          </Button>
        </Stack>
      </main>
    )
  }

  if (items.length === 0) {
    return (
      <main className="container page">
        <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
          Корзина пуста
        </Typography>

        <Button component={RouterLink} to="/" variant="contained">
          Выбрать товары
        </Button>
      </main>
    )
  }

  return (
    <main className="container page">
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        Оформление заказа
      </Typography>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack component="form" spacing={3} onSubmit={handleSubmit}>
          <Alert severity="info">
            Учебное оформление без реальной оплаты.
            Используются вымышленные контактные данные.
          </Alert>

          <Typography component="h2" variant="h6">
            Контактные данные
          </Typography>

          <TextField
            label="Имя получателя"
            name="customerName"
            autoComplete="name"
            required
          />

          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />

          <TextField
            label="Адрес доставки"
            name="address"
            autoComplete="street-address"
            required
          />

          <Typography component="h2" variant="h6">
            Помощь животным
          </Typography>

          <TextField
            label="Пожертвование, ₽"
            type="number"
            value={donationInput}
            onChange={(event) => setDonationInput(event.target.value)}
            slotProps={{ htmlInput: { min: 0, step: 1 } }}
            helperText="Необязательно. Оставьте 0, чтобы оформить без пожертвования."
          />

          <TextField
            select
            label="Благотворительная организация"
            value={charityId}
            onChange={(event) => setCharityId(event.target.value)}
            disabled={!validDonation || donation === 0}
            required={validDonation && donation > 0}
          >
            <MenuItem value="">Выберите организацию</MenuItem>

            {charities.map((charity) => (
              <MenuItem key={charity.id} value={charity.id}>
                {charity.name}
              </MenuItem>
            ))}
          </TextField>

          <Typography>
            Товары: {subtotal.toLocaleString('ru-RU')} ₽
          </Typography>

          <Typography>
            Пожертвование:{' '}
            {(validDonation ? donation : 0).toLocaleString('ru-RU')} ₽
          </Typography>

          <Typography variant="h6">
            Итого: {total.toLocaleString('ru-RU')} ₽
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}

          <Button type="submit" variant="contained">
            Оформить заказ
          </Button>
        </Stack>
      </Paper>
    </main>
  )
}

export default CheckoutPage