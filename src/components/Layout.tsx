import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/shop', label: 'Shop all' }, { to: '/shop?category=women', label: 'Women' },
  { to: '/shop?category=men', label: 'Men' }, { to: '/shop?category=kids', label: 'Kids' },
  { to: '/lookbook', label: 'Lookbook' },
]

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count } = useCart()
  const { user, signOut } = useAuth()
  return <div className="min-h-screen bg-paper text-ink">
    <a className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3" href="#main">Skip to content</a>
    <div className="bg-wine px-4 py-2 text-center text-xs font-semibold tracking-[.11em] text-white">DEMO BOUTIQUE · TEST CHECKOUT ONLY · NO REAL PAYMENTS</div>
    <header className="relative z-20 border-b border-ink/10 bg-paper">
      <div className="section-wrap flex h-[78px] items-center justify-between gap-4">
        <button type="button" className="lg:hidden" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <Link to="/" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl" onClick={() => setMenuOpen(false)}>urban<span className="text-wine">.</span>fashion</Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">{links.map((link) => <NavLink key={link.label} to={link.to} className="nav-link">{link.label}</NavLink>)}</nav>
        <div className="flex items-center gap-5">
          {user ? <button type="button" className="hidden text-sm font-bold uppercase tracking-widest sm:block" onClick={() => void signOut()}>Sign out</button> : <Link to="/account/login?next=%2Fcheckout" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest" aria-label="Customer sign in"><UserRound size={21} /><span className="hidden sm:inline">Sign in</span></Link>}
          <Link to="/cart" className="relative flex items-center gap-2 text-sm font-bold uppercase tracking-widest" aria-label={`Cart with ${count} items`}><ShoppingBag size={23} /><span className="hidden sm:inline">Bag</span>{count > 0 && <span className="absolute -right-3 -top-3 grid size-5 place-items-center rounded-full bg-wine text-[10px] text-white">{count}</span>}</Link>
        </div>
      </div>
      {menuOpen && <nav className="section-wrap grid gap-1 border-t border-ink/10 bg-paper py-4 lg:hidden" aria-label="Mobile navigation">{links.map((link) => <Link key={link.label} to={link.to} className="py-3 text-sm font-bold uppercase tracking-widest" onClick={() => setMenuOpen(false)}>{link.label}</Link>)}{user && <button type="button" className="py-3 text-left text-sm font-bold uppercase tracking-widest sm:hidden" onClick={() => { setMenuOpen(false); void signOut() }}>Sign out</button>}</nav>}
    </header>
    <main id="main"><Outlet /></main>
    <footer className="mt-24 bg-ink text-white"><div className="section-wrap grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
      <div><Link to="/" className="font-display text-3xl">urban<span className="text-blush">.</span>fashion</Link><p className="mt-5 max-w-sm text-sm leading-7 text-white/60">A sample fashion boutique made to demonstrate a complete shopping journey. All products, prices and branding are illustrative.</p></div>
      <div><h2 className="mb-4 text-xs font-bold uppercase tracking-[.18em] text-blush">Explore</h2><div className="grid gap-3 text-sm"><Link to="/shop">Shop all</Link><Link to="/lookbook">Lookbook</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link></div></div>
      <div><h2 className="mb-4 text-xs font-bold uppercase tracking-[.18em] text-blush">Demo notes</h2><p className="text-sm leading-7 text-white/60">No real address, email or phone is published. Test checkout uses simulated payments only.</p><Link to="/admin/login" className="mt-4 inline-block text-sm underline underline-offset-4">Owner sign in</Link></div>
    </div><div className="section-wrap border-t border-white/10 py-5 text-xs text-white/45">© 2026 Urban Fashion demo · Sample brand</div></footer>
  </div>
}
