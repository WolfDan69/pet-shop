import { useState } from 'react'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import type { Product } from '../../../entities/product/model/product'
import { MAX_QUANTITY } from '../../../entities/cart/model/cart'
import { useCart } from '../model/context'

export function AddToCartButton({ product }: { product: Product }) {
  const cart = useCart()
  const [added, setAdded] = useState(false)
  const quantity = cart.items.find((item) => item.product.id === product.id)?.quantity ?? 0
  return (
    <>
      <Button variant="contained" disabled={quantity >= MAX_QUANTITY} onClick={() => {
        cart.add(product)
        setAdded(true)
      }}>
        {quantity >= MAX_QUANTITY ? 'Достигнут лимит' : 'В корзину'}
      </Button>
      <Snackbar open={added} autoHideDuration={2500} onClose={() => setAdded(false)}>
        <Alert severity="success" onClose={() => setAdded(false)}>Товар добавлен в корзину</Alert>
      </Snackbar>
    </>
  )
}
