import type { ReactNode } from 'react'
import { Route, Routes } from 'react-router'
import ProtectedRoute from '@/app/components/auth/ProtectedRoute'
import AppLayout from '@/app/components/layout/AppLayout'
import CartPage from '@/app/pages/CartPage'
import CheckoutPage from '@/app/pages/CheckoutPage'
import HomePage from '@/app/pages/HomePage'
import LoginPage from '@/app/pages/LoginPage'
import NotFoundPage from '@/app/pages/NotFoundPage'
import OrderSuccessPage from '@/app/pages/OrderSuccessPage'
import OrdersPage from '@/app/pages/OrdersPage'
import ProductPage from '@/app/pages/ProductPage'
import ProfilePage from '@/app/pages/ProfilePage'
import ShopPage from '@/app/pages/ShopPage'
import SignupPage from '@/app/pages/SignupPage'

const guard = (page: ReactNode) => <ProtectedRoute>{page}</ProtectedRoute>

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="product/:productId" element={<ProductPage />} />
        <Route path="cart" element={guard(<CartPage />)} />
        <Route path="checkout" element={guard(<CheckoutPage />)} />
        <Route path="order-confirmation" element={guard(<OrderSuccessPage />)} />
        <Route path="orders" element={guard(<OrdersPage />)} />
        <Route path="profile" element={guard(<ProfilePage />)} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
