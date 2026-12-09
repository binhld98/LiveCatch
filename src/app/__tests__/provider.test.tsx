import { useMutation } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { toast } from 'sonner'

import { AppProvider } from '@/app/provider.tsx'

type FailingButtonProps = {
  onError?: () => void
}

function FailingButton({ onError }: FailingButtonProps) {
  const mutation = useMutation({
    mutationFn: () => Promise.reject(new Error('Request failed')),
    onError,
  })
  return <button onClick={() => mutation.mutate()}>Save</button>
}

it('toasts a generic error when a failing mutation has no onError', async () => {
  const user = userEvent.setup()
  render(
    <AppProvider>
      <FailingButton />
    </AppProvider>,
  )

  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByText('Something went wrong. Try again.')).toBeInTheDocument()
})

it('leaves the toast to a mutation that has its own onError', async () => {
  const user = userEvent.setup()
  render(
    <AppProvider>
      <FailingButton onError={() => toast("Couldn't save. Try again.")} />
    </AppProvider>,
  )

  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByText("Couldn't save. Try again.")).toBeInTheDocument()
  expect(screen.queryByText('Something went wrong. Try again.')).not.toBeInTheDocument()
})
