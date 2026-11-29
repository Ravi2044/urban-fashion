import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { ShopPage } from './pages/ShopPage'
import { ProductPage } from './pages/ProductPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { OrderResultPage } from './pages/OrderResultPage'
import { AccountPage, CustomerRoute } from './pages/AccountPage'
import { AboutPage, ContactPage, LookbookPage, NotFoundPage } from './pages/InfoPages'
import { AdminShell, DashboardPage, CategoriesPage, ProductsPage, OrdersPage, ProtectedRoute } from './pages/AdminPages'

export function App() {
  return <AuthProvider><CartProvider><BrowserRouter><Routes>
    <Route element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="shop" element={<ShopPage />} />
      <Route path="products/:slug" element={<ProductPage />} />
      <Route path="cart" element={<CartPage />} />
      <Route path="checkout" element={<CustomerRoute><CheckoutPage /></CustomerRoute>} />
      <Route path="account/login" element={<AccountPage />} />
      <Route path="order/:id" element={<OrderResultPage />} />
      <Route path="lookbook" element={<LookbookPage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="admin/login" element={<Navigate to="/account/login?next=%2Fadmin" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
    <Route path="admin" element={<ProtectedRoute><AdminShell /></ProtectedRoute>}>
      <Route index element={<DashboardPage />} />
      <Route path="products" element={<ProductsPage />} />
      <Route path="categories" element={<CategoriesPage />} />
      <Route path="orders" element={<OrdersPage />} />
    </Route>
  </Routes></BrowserRouter></CartProvider></AuthProvider>
}
