import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Skeleton from '@mui/material/Skeleton'

type Props = {
  loading: boolean
  error?: Error | null
  onRetry: () => void
}

export function AsyncState({ loading, error, onRetry }: Props) {
  if (loading) return (
    <Stack role="status" aria-label="Загрузка данных" spacing={2}>
      <span>Загружаем данные…</span>
      <Skeleton variant="rounded" height={160} />
    </Stack>
  )
  if (error) return (
    <Alert severity="error" action={<Button color="inherit" onClick={onRetry}>Повторить</Button>}>
      {error.message}
    </Alert>
  )
  return null
}
