import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

type Props = {
  search: string
  category: string
  categories: string[]
  onSearch: (value: string) => void
  onCategory: (value: string) => void
}

export function CatalogFilters({ search, category, categories, onSearch, onCategory }: Props) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
      <TextField fullWidth label="Поиск товаров" value={search} onChange={(event) => onSearch(event.target.value)} />
      <TextField select label="Категория" value={category} onChange={(event) => onCategory(event.target.value)} sx={{ minWidth: 200 }}>
        <MenuItem value="">Все категории</MenuItem>
        {categories.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
      </TextField>
    </Stack>
  )
}
