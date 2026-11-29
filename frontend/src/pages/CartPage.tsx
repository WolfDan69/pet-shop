import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import type { CartItem } from '../types/cart'

type CartPageProps = {
  items: CartItem[]
  onChangeQuantity: (productId: number, amount: number) => void
  onRemove: (productId: number) => void
}

function CartPage({
  items,
  onChangeQuantity,
  onRemove,
}: CartPageProps) {
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )

  return (
    <main className="container page">
      <Typography
        component="h1"
        variant="h4"
        sx={{ mb: 3, fontWeight: 700 }}
      >
        Корзина
      </Typography>

      {items.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography component="h2" variant="h6" sx={{ mb: 1 }}>
            Ваша корзина пока пуста
          </Typography>

          <Typography sx={{ mb: 2 }}>
            Выберите товары для питомца в каталоге.
          </Typography>

          <Button component={RouterLink} to="/" variant="contained">
            Перейти в каталог
          </Button>
        </Paper>
      ) : (
        <>
          <Box sx={{ display: 'grid', gap: 2 }}>
            {items.map(({ product, quantity }) => (
              <Paper
                key={product.id}
                variant="outlined"
                sx={{ p: { xs: 2, sm: 3 } }}
              >
                <Typography
                  component="h2"
                  variant="h6"
                  sx={{ mb: 1 }}
                >
                  {product.name}
                </Typography>

                <Typography sx={{ mb: 2 }}>
                  {product.price.toLocaleString('ru-RU')} ₽ за штуку
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 2,
                  }}
                >
                  <Button
                    variant="outlined"
                    disabled={quantity === 1}
                    aria-label={`Уменьшить количество: ${product.name}`}
                    onClick={() => onChangeQuantity(product.id, -1)}
                  >
                    −
                  </Button>

                  <Typography>{quantity} шт.</Typography>

                  <Button
                    variant="outlined"
                    aria-label={`Увеличить количество: ${product.name}`}
                    onClick={() => onChangeQuantity(product.id, 1)}
                  >
                    +
                  </Button>

                  <Typography sx={{ fontWeight: 700 }}>
                    {(product.price * quantity).toLocaleString('ru-RU')} ₽
                  </Typography>

                  <Button
                    color="error"
                    onClick={() => onRemove(product.id)}
                  >
                    Удалить
                  </Button>
                </Box>
              </Paper>
            ))}
          </Box>

          <Typography
            component="h2"
            variant="h5"
            sx={{ mt: 3, fontWeight: 700 }}
          >
            Итого: {total.toLocaleString('ru-RU')} ₽
          </Typography>

          <Button
            component={RouterLink}
            to="/checkout"
            variant="contained"
            sx={{ mt: 3, mr: 2 }}
          >
            Оформить заказ
          </Button>

          <Button component={RouterLink} to="/" sx={{ mt: 2 }}>
            Продолжить покупки
          </Button>
        </>
      )}
    </main>
  )
}

export default CartPage