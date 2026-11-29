// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AccountPage } from './AccountPage'

const account = vi.hoisted(() => ({ user: null as { id: string } | null, isOwner: false }))
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ configured: true, loading: false, user: account.user, isOwner: account.isOwner }),
}))

afterEach(() => { cleanup(); account.user = null; account.isOwner = false })

function renderSignIn() {
  render(<MemoryRouter initialEntries={['/account/login?next=%2Fcheckout']}><Routes>
    <Route path="/account/login" element={<AccountPage />} />
    <Route path="/checkout" element={<p>Customer checkout</p>} />
    <Route path="/admin" element={<p>Owner dashboard</p>} />
  </Routes></MemoryRouter>)
}

describe('shared sign-in destination', () => {
  it('opens the owner dashboard for an approved owner', () => {
    account.user = { id: 'owner' }
    account.isOwner = true
    renderSignIn()
    expect(screen.getByText('Owner dashboard')).toBeTruthy()
  })

  it('returns a customer to checkout', () => {
    account.user = { id: 'customer' }
    renderSignIn()
    expect(screen.getByText('Customer checkout')).toBeTruthy()
  })
})
