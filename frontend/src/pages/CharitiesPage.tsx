import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { charities } from '../data/charities'

function CharitiesPage() {
  return (
    <main className="container page">
      <Stack spacing={3}>
        <Typography
          component="h1"
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Помощь животным
        </Typography>

        <Typography>
          Познакомьтесь с организациями, которым можно помочь
          при оформлении заказа. Пожертвование добровольное:
          вы сами выбираете получателя и сумму.
        </Typography>

        <Alert severity="info">
          Это учебный проект. Организации, их описания и потребности
          вымышленные. Реальные пожертвования не принимаются.
        </Alert>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, 1fr)',
            },
            gap: 3,
          }}
        >
          {charities.map((charity) => (
            <Card
              key={charity.id}
              component="article"
              variant="outlined"
            >
              <CardContent>
                <Typography
                  component="h2"
                  variant="h6"
                  sx={{ mb: 2, fontWeight: 700 }}
                >
                  {charity.name}
                </Typography>

                <Typography sx={{ mb: 2 }}>
                  {charity.description}
                </Typography>

                <Typography sx={{ mb: 2 }}>
                  <strong>Направление помощи: </strong>
                  {charity.activities}
                </Typography>

                <Typography
                  component="h3"
                  variant="subtitle1"
                  sx={{ fontWeight: 700 }}
                >
                  Что сейчас нужно
                </Typography>

                <Box component="ul" sx={{ pl: 3, mb: 0 }}>
                  {charity.needs.map((need) => (
                    <Typography
                      component="li"
                      key={need}
                      sx={{ mb: 1 }}
                    >
                      {need}
                    </Typography>
                  ))}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Box component="section">
          <Typography
            component="h2"
            variant="h5"
            sx={{ mb: 2, fontWeight: 700 }}
          >
            Как добавить пожертвование
          </Typography>

          <Box component="ol" sx={{ pl: 3 }}>
            <Typography component="li" sx={{ mb: 1 }}>
              Добавьте товары в корзину.
            </Typography>
            <Typography component="li" sx={{ mb: 1 }}>
              Перейдите к оформлению заказа.
            </Typography>
            <Typography component="li" sx={{ mb: 1 }}>
              Укажите сумму пожертвования и выберите организацию.
            </Typography>
            <Typography component="li">
              Проверьте итоговую сумму перед оформлением.
            </Typography>
          </Box>

          <Typography sx={{ mb: 2 }}>
            Чтобы оформить заказ без пожертвования, оставьте сумму 0 ₽.
          </Typography>

          <Button component={RouterLink} to="/" variant="contained">
            Перейти к покупкам
          </Button>
        </Box>
      </Stack>
    </main>
  )
}

export default CharitiesPage