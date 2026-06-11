import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import UserLayout from '../layouts/UserLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/protectedRoute/ProtectedRoute';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

const HomePage = lazy(() => import('../pages/user/HomePage'));
const LoginPage = lazy(() => import('../pages/user/LoginPage'));
const ProfilePage = lazy(() => import('../pages/user/ProfilePage'));
const CartPage = lazy(() => import('../pages/user/CartPage'));
const WishlistPage = lazy(() => import('../pages/user/WishlistPage'));
const SearchPage = lazy(() => import('../pages/user/SearchPage'));
const CategoryPage = lazy(() => import('../pages/user/CategoryPage'));
const ProductDetailPage = lazy(() => import('../pages/user/ProductDetailPage'));
const CheckoutPage = lazy(() => import('../pages/user/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('../pages/user/OrderSuccessPage'));
const AIDesignPage = lazy(() => import('../pages/user/AIDesignPage'));
const RentalServicePage = lazy(() => import('../pages/user/RentalServicePage'));
const LaundryServicePage = lazy(() => import('../pages/user/LaundryServicePage'));
const SubscriptionPage = lazy(() => import('../pages/user/SubscriptionPage'));
const ForgotPasswordPage = lazy(() => import('../pages/user/ForgotPasswordPage'));

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('../pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('../pages/admin/AdminCategories'));
const AdminOrders = lazy(() => import('../pages/admin/AdminOrders'));
const AdminUsers = lazy(() => import('../pages/admin/AdminUsers'));
const AdminRentals = lazy(() => import('../pages/admin/AdminRentals'));
const AdminLaundry = lazy(() => import('../pages/admin/AdminLaundry'));
const AdminRentalProducts = lazy(() => import('../pages/admin/AdminRentalProducts'));
const AdminPayments = lazy(() => import('../pages/admin/AdminPayments'));
const SuperAdminDashboard = lazy(() => import('../pages/super-admin/SuperAdminDashboard'));
const SuperAdminAdmins = lazy(() => import('../pages/super-admin/SuperAdminAdmins'));
const SuperAdminUsers = lazy(() => import('../pages/super-admin/SuperAdminUsers'));

const PageLoader = () => (
  <div className="container mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-6">
    {[...Array(4)].map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<UserLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/category/:categoryName" element={<CategoryPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/ai-design" element={<ProtectedRoute><AIDesignPage /></ProtectedRoute>} />
        <Route path="/rental-service" element={<RentalServicePage />} />
        <Route path="/laundry-service" element={<LaundryServicePage />} />
        <Route path="/subscriptions" element={<ProtectedRoute><SubscriptionPage /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/order-success" element={<ProtectedRoute><OrderSuccessPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute roles={['admin', 'superAdmin']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="rentals" element={<AdminRentals />} />
        <Route path="rental-products" element={<AdminRentalProducts />} />
        <Route path="laundry" element={<AdminLaundry />} />
        <Route path="payments" element={<AdminPayments />} />
      </Route>

      <Route path="/super-admin" element={<ProtectedRoute roles={['superAdmin']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<SuperAdminDashboard />} />
        <Route path="admins" element={<SuperAdminAdmins />} />
        <Route path="users" element={<SuperAdminUsers />} />
      </Route>
    </Routes>
  </Suspense>
);

export default AppRoutes;
