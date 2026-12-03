import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/services/auth'
import { Layout } from '@/components/layout/Layout'
import Home from '@/pages/Home'
import Products from '@/pages/Products'
import Auth from '@/pages/Auth'
import Account from '@/pages/Account'
import ProductDetail from '@/pages/ProductDetail'
import Cart from '@/pages/Cart'
import Checkout from '@/pages/Checkout'
import OrderConfirmation from '@/pages/OrderConfirmation'
import { CartProvider } from '@/services/cart'
import Contact from '@/pages/Contact'
import About from '@/pages/About'
import AdminLayout from '@/pages/admin/AdminLayout'
import Overview from '@/pages/admin/Overview'
import AdminProducts from '@/pages/admin/Products'
import AdminOrders from '@/pages/admin/Orders'
import AdminInventory from '@/pages/admin/Inventory'
import AdminCustomers from '@/pages/admin/Customers'
import AdminOffers from '@/pages/admin/Offers'
import AdminSettings from '@/pages/admin/Settings'
import * as R from '@/pages/admin/resources'
import Placeholder from '@/pages/Placeholder'

const qc = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } })

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <AuthProvider><CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="products" element={<Products />} />
              <Route path="products/:slug" element={<ProductDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="order-confirmation/:number" element={<OrderConfirmation />} />
              <Route path="login" element={<Auth mode="login" />} />
              <Route path="register" element={<Auth mode="register" />} />
              <Route path="forgot-password" element={<Auth mode="forgot" />} />
              <Route path="account/*" element={<Account />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="*" element={<Placeholder title="404" />} />
            </Route>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<Overview />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="inventory" element={<AdminInventory />} />
              <Route path="categories" element={<R.Categories />} />
              <Route path="brands" element={<R.Brands />} />
              <Route path="banners" element={<R.Banners />} />
              <Route path="offers" element={<AdminOffers />} />
              <Route path="coupons" element={<R.Coupons />} />
              <Route path="branches" element={<R.Branches />} />
              <Route path="delivery" element={<R.Delivery />} />
              <Route path="installation" element={<R.Installation />} />
              <Route path="warranty" element={<R.Warranty />} />
              <Route path="payments" element={<R.Payments />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="messages" element={<R.Messages />} />
              <Route path="reviews" element={<R.Reviews />} />
              <Route path="homepage" element={<R.Homepage />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider></AuthProvider>
    </QueryClientProvider>
  )
}
