import { screen, waitFor } from '@testing-library/react'

import { paths } from '@/config/paths.ts'
import { renderApp } from '@/testing/test-utils.tsx'

it('names each plan meter and reads its value as an amount of the limit', async () => {
  renderApp(paths.overview.getHref())

  const hours = await screen.findByRole('meter', { name: 'Hours used' })
  await waitFor(() => expect(hours).toHaveAttribute('aria-valuetext', '113 of 200'))
  expect(screen.getByRole('meter', { name: 'Listeners used' })).toHaveAttribute(
    'aria-valuetext',
    '5 of 6',
  )
})

it('closes the user menu on "Log out"', async () => {
  const { user } = renderApp(paths.overview.getHref())

  await user.click(await screen.findByRole('button', { name: 'User menu' }))
  expect(await screen.findByRole('dialog')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Log out' }))

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})
