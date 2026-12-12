import { Link } from 'react-router'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Page } from '../shared/ui/Page'

export default function NotFoundPage() {
  return <Page title="Страница не найдена">
    <Typography sx={{ mb: 2 }}>Возможно, в адресе опечатка или такой страницы ещё нет.</Typography>
    <Button component={Link} to="/">Вернуться в каталог</Button>
  </Page>
}
