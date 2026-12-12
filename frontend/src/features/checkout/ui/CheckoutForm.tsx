import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import type { CartItem } from '../../../entities/cart/model/cart'
import { useCharities } from '../../../entities/charity/api/useCharities'
import type { OrderReceipt } from '../../../entities/order/model/order'
import { createReceipt } from '../../../entities/order/lib/createReceipt'
import { calculateOrderTotals } from '../../../entities/order/model/totals'
import { formatMoney, parseMoney } from '../../../shared/lib/money'
import { AsyncState } from '../../../shared/ui/AsyncState'
import { validateCheckout } from '../model/validation'
import type { CheckoutErrors, CheckoutValues } from '../model/validation'
import { submitDemoOrder } from '../api/submitDemoOrder'

type Props = { items: CartItem[]; onPlaced: (receipt: OrderReceipt) => void }

export function CheckoutForm({ items, onPlaced }: Props) {
  const charities = useCharities()
  const [values, setValues] = useState<CheckoutValues>({ customerName: '', email: '', address: '', donation: '0', charityId: '' })
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inFlight = useRef<AbortController | null>(null)
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => () => { inFlight.current?.abort() }, [])
  const donation = parseMoney(values.donation)
  const wantsDonation = donation !== null && donation > 0
  const { subtotal, total } = calculateOrderTotals(items, donation ?? 0)

  function change(field: keyof CheckoutValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => field === 'donation'
      ? { ...current, donation: undefined, charityId: undefined }
      : { ...current, [field]: undefined })
    setSubmitError('')
  }

  function blur(field: keyof CheckoutValues) {
    const next = validateCheckout(values, charities.data ?? [])
    setErrors((current) => ({ ...current, [field]: next[field] }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return
    const next = validateCheckout(values, charities.data ?? [])
    setErrors(next)
    if (Object.keys(next).length > 0) {
      const firstField = Object.keys(next)[0]
      form.current?.querySelector<HTMLElement>(`#${firstField}`)?.focus()
      return
    }
    if (items.length === 0) return
    const controller = new AbortController()
    inFlight.current = controller
    setSubmitting(true)
    setSubmitError('')
    try {
      await submitDemoOrder(controller.signal)
      if (controller.signal.aborted) return
      const charityName = wantsDonation ? charities.data?.find((item) => item.id === values.charityId)?.name ?? null : null
      onPlaced(createReceipt(items, donation ?? 0, charityName))
    } catch (error) {
      if (!controller.signal.aborted) setSubmitError(error instanceof Error ? error.message : 'Не удалось оформить заказ. Попробуйте ещё раз.')
    } finally {
      if (!controller.signal.aborted) setSubmitting(false)
      inFlight.current = null
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack component="form" ref={form} noValidate spacing={3} onSubmit={(event) => { void submit(event) }} aria-busy={submitting}>
        <Alert severity="info">Учебное оформление без реальной оплаты. Используйте вымышленные контактные данные.</Alert>
        <Typography component="h2" variant="h6">Контактные данные</Typography>
        {([
          ['customerName', 'Имя получателя', 'name'],
          ['email', 'Email', 'email'],
          ['address', 'Адрес доставки', 'street-address'],
        ] as const).map(([field, label, autoComplete]) => (
          <TextField key={field} id={field} name={field} label={label} autoComplete={autoComplete}
            type={field === 'email' ? 'email' : 'text'} required disabled={submitting}
            value={values[field]} onChange={(event) => change(field, event.target.value)} onBlur={() => blur(field)}
            error={Boolean(errors[field])} helperText={errors[field]} />
        ))}
        <Typography component="h2" variant="h6">Помощь животным</Typography>
        <TextField id="donation" name="donation" label="Пожертвование, ₽" value={values.donation} disabled={submitting}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
          onChange={(event) => change('donation', event.target.value)} onBlur={() => blur('donation')}
          error={Boolean(errors.donation)} helperText={errors.donation ?? 'Необязательно. Оставьте 0 или пустое поле, чтобы оформить без пожертвования.'} />
        <Collapse in={wantsDonation} timeout={200} unmountOnExit>
          <Stack spacing={2}>
            <AsyncState loading={charities.isPending} error={charities.isError ? charities.error : null} onRetry={() => { void charities.refetch() }} />
            {!charities.isPending && !charities.isError && charities.data?.length === 0 && (
              <Alert severity="info">Сейчас нет организаций для пожертвования. Можно оформить заказ без него, указав 0 ₽.</Alert>
            )}
            <TextField fullWidth select id="charityId" name="charityId" label="Благотворительная организация" required
              disabled={submitting || charities.isPending || charities.isError || charities.data?.length === 0}
              value={values.charityId} onChange={(event) => change('charityId', event.target.value)} onBlur={() => blur('charityId')}
              error={Boolean(errors.charityId)} helperText={errors.charityId}>
              <MenuItem value="">Выберите организацию</MenuItem>
              {(charities.data ?? []).map((charity) => <MenuItem key={charity.id} value={charity.id}>{charity.name}</MenuItem>)}
            </TextField>
          </Stack>
        </Collapse>
        <Typography>Товары: {formatMoney(subtotal)}</Typography>
        <Typography>Пожертвование: {formatMoney(donation ?? 0)}</Typography>
        <Typography variant="h6" aria-live="polite">Итого: {formatMoney(total)}</Typography>
        {Object.keys(errors).some((field) => errors[field as keyof CheckoutValues]) && <Alert severity="error">Проверьте выделенные поля формы.</Alert>}
        {submitError && <Alert severity="error">{submitError}</Alert>}
        <Button type="submit" variant="contained" disabled={submitting || (wantsDonation && (charities.isPending || charities.isError || !charities.data?.length))}>
          {submitting ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />Оформляем…</> : 'Оформить учебный заказ'}
        </Button>
      </Stack>
    </Paper>
  )
}
