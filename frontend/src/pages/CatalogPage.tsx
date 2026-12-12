import { useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useProducts } from '../entities/product/api/useProducts'
import { ProductCard } from '../entities/product/ui/ProductCard'
import { CatalogFilters } from '../features/catalog-filter/ui/CatalogFilters'
import { AddToCartButton } from '../features/cart/ui/AddToCartButton'
import { Page } from '../shared/ui/Page'
import { AsyncState } from '../shared/ui/AsyncState'
import { EmptyState } from '../shared/ui/EmptyState'

export default function CatalogPage() {
  const products = useProducts()
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const category = params.get('category') ?? ''
  const data = products.data ?? []
  const categories = [...new Set(data.map((product) => product.category))]
  const visible = data.filter((product) => (!category || product.category === category)
    && `${product.name} ${product.description}`.toLocaleLowerCase('ru').includes(search.trim().toLocaleLowerCase('ru')))
  function filter(key: string, value: string) {
    setParams((current) => { const next = new URLSearchParams(current); if (value) next.set(key, value); else next.delete(key); return next }, { replace: true })
  }
  return (
    <Page title="Каталог товаров">
      <Typography sx={{ mb: 3 }}>Товары для ваших питомцев. Ассортимент и цены демонстрационные.</Typography>
      {products.isPending || products.isError ? (
        <AsyncState loading={products.isPending} error={products.error} onRetry={() => { void products.refetch() }} />
      ) : <>
        <CatalogFilters search={search} category={category} categories={category && !categories.includes(category) ? [...categories, category] : categories}
          onSearch={(value) => filter('search', value)} onCategory={(value) => filter('category', value)} />
        <Typography role="status" sx={{ mb: 2 }}>Найдено товаров: {visible.length}</Typography>
        {visible.length === 0 ? (
          <EmptyState title={data.length === 0 ? 'Товаров пока нет' : 'По вашему запросу ничего не найдено'}>
            {(search || category) && <Button onClick={() => setParams({})}>Сбросить фильтры</Button>}
          </EmptyState>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3 }}>
            {visible.map((product) => <ProductCard key={product.id} product={product} action={<AddToCartButton product={product} />} />)}
          </Box>
        )}
      </>}
      <Paper variant="outlined" sx={{ mt: 4, p: 3 }}>
        <Typography component="h2" variant="h6" sx={{ mb: 1, fontWeight: 700 }}>Покупки с заботой</Typography>
        <Typography>При оформлении заказа вы сможете добавить пожертвование и выбрать благотворительную организацию.</Typography>
      </Paper>
    </Page>
  )
}
