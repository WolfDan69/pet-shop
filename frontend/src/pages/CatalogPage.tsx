import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'

function CatalogPage() {
  return (
    <main className="container page">
      <Typography
        component="h1"
        variant="h4"
        sx={{ mb: 2, fontWeight: 700 }}
      >
        Каталог товаров
      </Typography>

      <Typography sx={{ mb: 3 }}>
        Товары для ваших питомцев. Ассортимент и цены демонстрационные.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
          },
          gap: 3,
        }}
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Box>

      <Paper variant="outlined" sx={{ mt: 4, p: 3 }}>
        <Typography
          component="h2"
          variant="h6"
          sx={{ mb: 1, fontWeight: 700 }}
        >
          Покупки с заботой
        </Typography>

        <Typography>
          При оформлении заказа вы сможете добавить пожертвование
          и выбрать благотворительную организацию.
        </Typography>
      </Paper>
    </main>
  )
}

export default CatalogPage