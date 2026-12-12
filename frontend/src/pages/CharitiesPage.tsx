import { Link } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useCharities } from '../entities/charity/api/useCharities'
import { Page } from '../shared/ui/Page'
import { AsyncState } from '../shared/ui/AsyncState'
import { EmptyState } from '../shared/ui/EmptyState'

export default function CharitiesPage() {
  const charities = useCharities()
  return (
    <Page title="Помощь животным">
      <Stack spacing={3}>
        <Typography>Познакомьтесь с организациями, которым можно помочь при оформлении заказа. Вы сами выбираете получателя и сумму.</Typography>
        <Alert severity="info">Это учебный проект. Организации и их потребности вымышленные. Реальные пожертвования не принимаются.</Alert>
        {charities.isPending || charities.isError ? <AsyncState loading={charities.isPending} error={charities.error} onRetry={() => { void charities.refetch() }} />
          : !charities.data?.length ? <EmptyState title="Организаций пока нет">Покупки доступны без пожертвования.</EmptyState>
            : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3 }}>
              {charities.data.map((charity) => <Card key={charity.id} component="article" variant="outlined"><CardContent>
                <Typography component="h2" variant="h6" sx={{ mb: 2, fontWeight: 700 }}>{charity.name}</Typography>
                <Typography sx={{ mb: 2 }}>{charity.description}</Typography>
                <Typography sx={{ mb: 2 }}><strong>Направление помощи: </strong>{charity.activities}</Typography>
                <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>Что сейчас нужно</Typography>
                <Box component="ul" sx={{ pl: 3 }}>{charity.needs.map((need, index) => <Typography component="li" key={`${index}-${need}`}>{need}</Typography>)}</Box>
              </CardContent></Card>)}
            </Box>}
        <Box component="section">
          <Typography component="h2" variant="h5" sx={{ mb: 2 }}>Как добавить пожертвование</Typography>
          <Typography sx={{ mb: 2 }}>Добавьте товары в корзину, перейдите к оформлению, укажите сумму и организацию. Для покупки без пожертвования оставьте 0 ₽.</Typography>
          <Button component={Link} to="/" variant="contained">Перейти к покупкам</Button>
        </Box>
      </Stack>
    </Page>
  )
}
