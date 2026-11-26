import { useEffect, useState, type FormEvent, type PropsWithChildren } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { ImagePlus, LogOut, Menu, Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { createSlug, formatInr } from '../lib/utils'
import { ProductImage } from '../components/ProductImage'
import type { Category, Product, StoreOrder } from '../types'

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { configured, loading, user, isOwner } = useAuth()
  if (!configured) return <div className="grid min-h-screen place-items-center bg-paper p-6"><div className="card max-w-lg p-10 text-center"><h1 className="font-display text-4xl">Connect Supabase first.</h1><p className="mt-4 leading-7 text-ink/60">The storefront works as a static demo. Owner tools require a separate Supabase project and an owner profile.</p><Link to="/admin/login" className="button-dark mt-7">View setup</Link></div></div>
  if (loading) return <div className="grid min-h-screen place-items-center bg-paper">Checking owner access…</div>
  if (!user) return <Navigate to="/admin/login" replace />
  if (!isOwner) return <div className="grid min-h-screen place-items-center bg-paper p-6"><div className="card max-w-lg p-10 text-center"><h1 className="font-display text-4xl">Owner access required.</h1><p className="mt-4 leading-7 text-ink/60">This account must be added to <code>owner_profiles</code> before it can manage the shop.</p><Link to="/" className="button-dark mt-7">Return home</Link></div></div>
  return children
}

export function AdminLoginPage() {
  const { configured, signIn, isOwner } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (isOwner) return <Navigate to="/admin" replace />
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setBusy(true)
    const form = new FormData(event.currentTarget)
    try { await signIn(String(form.get('email')), String(form.get('password'))); navigate('/admin') }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Sign in failed.') }
    finally { setBusy(false) }
  }
  return <div className="section-wrap grid min-h-[600px] place-items-center py-20"><div className="card w-full max-w-lg p-8 sm:p-12"><p className="eyebrow">Private owner area</p><h1 className="mt-4 font-display text-4xl">Manage the boutique.</h1><p className="mt-4 leading-7 text-ink/60">Only approved owners can change products, categories or orders.</p>
    {!configured ? <div className="mt-7 border border-amber-300 bg-amber-50 p-5 text-sm leading-7 text-amber-950">Supabase is not connected. Follow the README to add the project URL, anon key, migration and owner profile.</div> :
      <form onSubmit={submit} className="mt-8 grid gap-5"><label className="grid gap-2 text-sm font-semibold">Owner email<input name="email" type="email" className="field" autoComplete="email" required /></label><label className="grid gap-2 text-sm font-semibold">Password<input name="password" type="password" className="field" autoComplete="current-password" required /></label>{error && <p role="alert" className="bg-red-50 p-4 text-sm text-red-700">{error}</p>}<button className="button-wine" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'}</button></form>}
  </div></div>
}

export function AdminShell() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const logout = async () => { await signOut(); navigate('/admin/login') }
  const nav = [['/admin', 'Dashboard'], ['/admin/products', 'Products'], ['/admin/categories', 'Categories'], ['/admin/orders', 'Orders']]
  return <div className="min-h-screen bg-paper"><header className="border-b border-ink/10 bg-white"><div className="section-wrap flex min-h-20 items-center justify-between gap-4"><button type="button" className="lg:hidden" aria-label="Toggle admin navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><Link to="/admin" className="font-display text-2xl">urban<span className="text-wine">.</span>fashion <span className="text-xs font-sans font-bold uppercase tracking-wider text-ink/40">owner</span></Link><div className="hidden items-center gap-4 text-sm lg:flex"><span className="text-ink/55">{profile?.display_name}</span><Link to="/" className="underline">View site</Link><button type="button" onClick={() => void logout()} className="flex items-center gap-2 text-wine"><LogOut size={16} /> Sign out</button></div></div></header>
    <div className="section-wrap grid gap-8 py-8 lg:grid-cols-[220px_1fr]"><nav aria-label="Owner navigation" className={`${open ? 'grid' : 'hidden'} h-fit gap-1 border border-ink/10 bg-white p-4 lg:grid`}>{nav.map(([to, label]) => <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setOpen(false)} className={({ isActive }) => `px-4 py-3 text-sm font-bold uppercase tracking-wider ${isActive ? 'bg-wine text-white' : 'hover:bg-paper'}`}>{label}</NavLink>)}<button type="button" onClick={() => void logout()} className="mt-3 px-4 py-3 text-left text-sm text-wine lg:hidden">Sign out</button></nav><main><Outlet /></main></div>
  </div>
}

export function DashboardPage() {
  const [counts, setCounts] = useState({ products: 0, categories: 0, orders: 0, paid: 0 })
  const [error, setError] = useState('')
  useEffect(() => { if (!supabase) return; const client = supabase; void Promise.all([
    client.from('products').select('*', { count: 'exact', head: true }),
    client.from('categories').select('*', { count: 'exact', head: true }),
    client.from('orders').select('*', { count: 'exact', head: true }),
    client.from('orders').select('*', { count: 'exact', head: true }).eq('payment_status', 'paid'),
  ]).then((results) => { const failure = results.find((item) => item.error); if (failure?.error) throw failure.error; setCounts({ products: results[0].count ?? 0, categories: results[1].count ?? 0, orders: results[2].count ?? 0, paid: results[3].count ?? 0 }) }).catch((cause) => setError(cause instanceof Error ? cause.message : 'Dashboard failed to load.')) }, [])
  return <div><p className="eyebrow">Owner overview</p><h1 className="mt-3 font-display text-5xl">Dashboard.</h1><p className="mt-4 text-ink/60">Manage the sample catalogue and see Razorpay test orders.</p>{error && <p role="alert" className="mt-6 bg-red-50 p-4 text-red-700">{error}</p>}<div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['Products', counts.products], ['Categories', counts.categories], ['Test orders', counts.orders], ['Paid in test mode', counts.paid]].map(([label, count]) => <div className="card p-6" key={label}><p className="text-xs font-bold uppercase tracking-wider text-ink/50">{label}</p><p className="mt-4 font-display text-5xl">{count}</p></div>)}</div><div className="mt-8 grid gap-4 sm:grid-cols-2"><Link className="button-dark" to="/admin/products">Manage products</Link><Link className="button-outline" to="/admin/orders">Review orders</Link></div></div>
}

export function CategoriesPage() {
  const [items, setItems] = useState<Category[]>([])
  const [editing, setEditing] = useState<Category | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const load = async () => { if (!supabase) return; const { data, error: failure } = await supabase.from('categories').select('*').order('sort_order'); if (failure) setError(failure.message); else setItems((data ?? []) as Category[]) }
  useEffect(() => { void load() }, [])
  const save = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!supabase || !editing) return; setBusy(true); setError(''); const form = new FormData(event.currentTarget); const name = String(form.get('name')).trim(); const payload = { name, slug: String(form.get('slug')).trim() || createSlug(name), description: String(form.get('description')), sort_order: Number(form.get('sort_order')) }; const result = editing.id ? await supabase.from('categories').update(payload).eq('id', editing.id) : await supabase.from('categories').insert(payload); if (result.error) setError(result.error.message); else { setEditing(null); await load() } setBusy(false) }
  const remove = async (item: Category) => { if (!supabase || !window.confirm(`Delete ${item.name}? Categories with products cannot be deleted.`)) return; const { error: failure } = await supabase.from('categories').delete().eq('id', item.id); if (failure) setError(failure.message); else await load() }
  return <div><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Catalogue structure</p><h1 className="mt-3 font-display text-5xl">Categories.</h1></div><button className="button-wine" onClick={() => setEditing({ id: '', name: '', slug: '', description: '', sort_order: items.length + 1 })}><Plus size={17} /> Add category</button></div>
    {error && <p role="alert" className="mt-6 bg-red-50 p-4 text-red-700">{error}</p>}
    {editing && <form onSubmit={save} className="card mt-7 grid gap-4 p-6 sm:grid-cols-2"><div className="flex items-center justify-between sm:col-span-2"><h2 className="font-display text-2xl">{editing.id ? 'Edit category' : 'New category'}</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close editor"><X /></button></div><label className="grid gap-2 text-sm font-semibold">Name<input className="field" name="name" defaultValue={editing.name} required /></label><label className="grid gap-2 text-sm font-semibold">Slug<input className="field" name="slug" defaultValue={editing.slug} placeholder="Auto from name" /></label><label className="grid gap-2 text-sm font-semibold sm:col-span-2">Description<input className="field" name="description" defaultValue={editing.description} /></label><label className="grid gap-2 text-sm font-semibold">Sort order<input className="field" name="sort_order" type="number" defaultValue={editing.sort_order} /></label><button className="button-dark self-end" disabled={busy}><Save size={16} /> Save category</button></form>}
    <div className="card mt-7 divide-y divide-ink/10">{items.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div><h2 className="font-display text-xl">{item.name}</h2><p className="text-sm text-ink/50">/{item.slug}</p></div><div className="flex gap-2"><button onClick={() => setEditing(item)} aria-label={`Edit ${item.name}`} className="border border-ink/15 p-3"><Pencil size={17} /></button><button onClick={() => void remove(item)} aria-label={`Delete ${item.name}`} className="border border-red-200 p-3 text-red-700"><Trash2 size={17} /></button></div></div>)}</div>
  </div>
}

const blankProduct: Product = { id: '', category_id: '', name: '', slug: '', short_description: '', description: '', price_inr: 0, compare_at_price_inr: null, primary_image_url: '', image_urls: [], image_position: 'center', sizes: ['S', 'M', 'L'], colors: ['Black'], fabric: '', care: '', featured: false, in_stock: true, is_published: false }

export function ProductsPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const load = async () => { if (!supabase) return; const [products, groups] = await Promise.all([supabase.from('products').select('*, category:categories(*)').order('updated_at', { ascending: false }), supabase.from('categories').select('*').order('sort_order')]); if (products.error || groups.error) setError(products.error?.message || groups.error?.message || 'Could not load products.'); else { setItems((products.data ?? []) as Product[]); setCategories((groups.data ?? []) as Category[]) } }
  useEffect(() => { void load() }, [])
  const upload = async (files: File[]) => { if (!supabase || !user) return []; const urls: string[] = []; for (const file of files) { if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5_000_000) throw new Error('Each image must be JPG, PNG or WebP and under 5 MB.'); const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'; const path = `${user.id}/${crypto.randomUUID()}.${ext}`; const { error: failure } = await supabase.storage.from('fashion-product-images').upload(path, file, { upsert: false }); if (failure) throw failure; urls.push(supabase.storage.from('fashion-product-images').getPublicUrl(path).data.publicUrl) } return urls }
  const save = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!supabase || !editing) return; setBusy(true); setError(''); try { const form = new FormData(event.currentTarget); const files = form.getAll('images').filter((file): file is File => file instanceof File && file.size > 0); const uploaded = await upload(files); const name = String(form.get('name')).trim(); const payload = {
    category_id: String(form.get('category_id')), name, slug: String(form.get('slug')).trim() || createSlug(name), short_description: String(form.get('short_description')).trim(), description: String(form.get('description')).trim(), price_inr: Number(form.get('price_inr')), compare_at_price_inr: form.get('compare_at_price_inr') ? Number(form.get('compare_at_price_inr')) : null,
    primary_image_url: uploaded[0] || editing.primary_image_url, image_urls: [...editing.image_urls, ...uploaded.slice(1)], image_position: uploaded.length ? 'center' : editing.image_position,
    sizes: String(form.get('sizes')).split(',').map((value) => value.trim()).filter(Boolean), colors: String(form.get('colors')).split(',').map((value) => value.trim()).filter(Boolean), fabric: String(form.get('fabric')).trim(), care: String(form.get('care')).trim(), featured: form.get('featured') === 'on', in_stock: form.get('in_stock') === 'on', is_published: form.get('is_published') === 'on',
  }; if (!payload.sizes.length || !payload.colors.length) throw new Error('Add at least one size and colour.'); if (!payload.primary_image_url) throw new Error('Upload a product image.'); const result = editing.id ? await supabase.from('products').update(payload).eq('id', editing.id) : await supabase.from('products').insert(payload); if (result.error) throw result.error; setEditing(null); await load() } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save product.') } finally { setBusy(false) } }
  const remove = async (item: Product) => { if (!supabase || !window.confirm(`Delete ${item.name}? Uploaded image files remain in Storage.`)) return; const { error: failure } = await supabase.from('products').delete().eq('id', item.id); if (failure) setError(failure.message); else await load() }
  return <div><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Catalogue content</p><h1 className="mt-3 font-display text-5xl">Products.</h1></div><button className="button-wine" onClick={() => setEditing({ ...blankProduct })}><Plus size={17} /> Add product</button></div>
    {error && <p role="alert" className="mt-6 bg-red-50 p-4 text-red-700">{error}</p>}
    {editing && <form onSubmit={save} className="card mt-7 grid gap-5 p-6 sm:grid-cols-2"><div className="flex items-center justify-between sm:col-span-2"><h2 className="font-display text-2xl">{editing.id ? 'Edit product' : 'New product'}</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close editor"><X /></button></div>
      <label className="grid gap-2 text-sm font-semibold">Name<input className="field" name="name" defaultValue={editing.name} required /></label><label className="grid gap-2 text-sm font-semibold">Slug<input className="field" name="slug" defaultValue={editing.slug} placeholder="Auto from name" /></label>
      <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Short description<input className="field" name="short_description" defaultValue={editing.short_description} maxLength={180} required /></label>
      <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Full description<textarea className="field min-h-28" name="description" defaultValue={editing.description} required /></label>
      <label className="grid gap-2 text-sm font-semibold">Category<select className="field" name="category_id" defaultValue={editing.category_id} required><option value="">Select category</option>{categories.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label><label className="grid gap-2 text-sm font-semibold">Price (INR)<input className="field" name="price_inr" type="number" min="1" defaultValue={editing.price_inr} required /></label>
      <label className="grid gap-2 text-sm font-semibold">Compare-at price<input className="field" name="compare_at_price_inr" type="number" min="1" defaultValue={editing.compare_at_price_inr ?? ''} /></label><label className="grid gap-2 text-sm font-semibold">Sizes, comma separated<input className="field" name="sizes" defaultValue={editing.sizes.join(', ')} required /></label>
      <label className="grid gap-2 text-sm font-semibold">Colours, comma separated<input className="field" name="colors" defaultValue={editing.colors.join(', ')} required /></label><label className="grid gap-2 text-sm font-semibold">Fabric<input className="field" name="fabric" defaultValue={editing.fabric} /></label><label className="grid gap-2 text-sm font-semibold">Care<input className="field" name="care" defaultValue={editing.care} /></label>
      <label className="grid gap-3 border border-dashed border-ink/25 p-5 sm:col-span-2"><span className="flex items-center gap-2 font-semibold"><ImagePlus size={19} /> Upload product photos</span><span className="text-sm text-ink/55">JPG, PNG or WebP · up to 5 MB each</span><input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple className="text-sm" /></label>
      {editing.primary_image_url && <ProductImage url={editing.primary_image_url} position={editing.image_position} label="Current cover" className="aspect-square w-24" />}
      <div className="flex flex-wrap gap-5 sm:col-span-2">{([['featured', 'Featured', editing.featured], ['in_stock', 'In stock', editing.in_stock], ['is_published', 'Published', editing.is_published]] as const).map(([name, label, checked]) => <label key={name} className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name={name} defaultChecked={checked} className="size-5 accent-wine" />{label}</label>)}</div>
      <button className="button-dark w-fit sm:col-span-2" disabled={busy}><Save size={16} /> {busy ? 'Saving…' : 'Save product'}</button>
    </form>}
    <div className="card mt-7 overflow-x-auto"><table className="w-full min-w-[690px] text-left text-sm"><thead className="bg-ink text-white"><tr><th className="p-4">Product</th><th className="p-4">Category</th><th className="p-4">Price</th><th className="p-4">Status</th><th className="p-4">Actions</th></tr></thead><tbody className="divide-y divide-ink/10">{items.map((item) => <tr key={item.id}><td className="flex items-center gap-3 p-4"><ProductImage url={item.primary_image_url} position={item.image_position} label={item.name} className="size-14 shrink-0" /><span className="font-semibold">{item.name}</span></td><td className="p-4">{item.category?.name}</td><td className="p-4">{formatInr(item.price_inr)}</td><td className="p-4">{item.is_published ? 'Published' : 'Draft'}</td><td className="p-4"><div className="flex gap-3"><button onClick={() => setEditing(item)} aria-label={`Edit ${item.name}`}><Pencil size={17} /></button><button onClick={() => void remove(item)} aria-label={`Delete ${item.name}`} className="text-red-700"><Trash2 size={17} /></button></div></td></tr>)}</tbody></table></div>
  </div>
}

export function OrdersPage() {
  const [items, setItems] = useState<StoreOrder[]>([])
  const [error, setError] = useState('')
  const load = async () => { if (!supabase) return; const { data, error: failure } = await supabase.from('orders').select('id, order_number, customer_name, customer_email, customer_phone, amount_inr, payment_status, fulfillment_status, created_at').order('created_at', { ascending: false }); if (failure) setError(failure.message); else setItems((data ?? []) as StoreOrder[]) }
  useEffect(() => { void load() }, [])
  const update = async (id: string, status: StoreOrder['fulfillment_status']) => { if (!supabase) return; const { error: failure } = await supabase.from('orders').update({ fulfillment_status: status }).eq('id', id); if (failure) setError(failure.message); else await load() }
  return <div><p className="eyebrow">Test commerce</p><h1 className="mt-3 font-display text-5xl">Orders.</h1><p className="mt-4 text-ink/60">Payment status is set by verified server events. Owners can update fulfillment status here.</p>{error && <p role="alert" className="mt-6 bg-red-50 p-4 text-red-700">{error}</p>}
    <div className="card mt-7 overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-ink text-white"><tr><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Amount</th><th className="p-4">Payment</th><th className="p-4">Fulfillment</th></tr></thead><tbody className="divide-y divide-ink/10">{items.map((item) => <tr key={item.id}><td className="p-4 font-semibold">{item.order_number}<span className="mt-1 block text-xs font-normal text-ink/50">{new Date(item.created_at).toLocaleDateString('en-IN')}</span></td><td className="p-4">{item.customer_name}<span className="mt-1 block text-xs text-ink/50">{item.customer_email}</span></td><td className="p-4">{formatInr(item.amount_inr)}</td><td className="p-4"><span className={`px-3 py-1 text-xs font-bold uppercase ${item.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-900'}`}>{item.payment_status}</span></td><td className="p-4"><label className="sr-only" htmlFor={`status-${item.id}`}>Fulfillment status for {item.order_number}</label><select id={`status-${item.id}`} className="field !text-sm" value={item.fulfillment_status} onChange={(event) => void update(item.id, event.target.value as StoreOrder['fulfillment_status'])}>{['new', 'packed', 'shipped', 'completed', 'cancelled'].map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table>{items.length === 0 && <p className="p-8 text-center text-ink/55">No test orders yet.</p>}</div>
  </div>
}
