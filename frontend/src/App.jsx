import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import MenuPage from './pages/student/MenuPage';
import CartPage from './pages/student/CartPage';
import CheckoutPage from './pages/student/CheckoutPage';
import OrderConfirmationPage from './pages/student/OrderConfirmationPage';
import MyOrdersPage from './pages/student/MyOrdersPage';
import OrderDetailsPage from './pages/student/OrderDetailsPage';
import OrderHistoryPage from './pages/student/OrderHistoryPage';
import StudentDashboard from './pages/student/StudentDashboard';
import ProfilePage from './pages/student/ProfilePage';
import FeedbackPage from './pages/student/FeedbackPage';

import MenuManagementPage from './pages/staff/MenuManagementPage';
import PickupSlotManagementPage from './pages/staff/PickupSlotManagementPage';
import KitchenQueuePage from './pages/staff/KitchenQueuePage';
import OrderManagementPage from './pages/staff/OrderManagementPage';
import TokenVerificationPage from './pages/staff/TokenVerificationPage';
import InventoryManagementPage from './pages/staff/InventoryManagementPage';
import SalesRecordsPage from './pages/staff/SalesRecordsPage';
import FoodWastagePage from './pages/staff/FoodWastagePage';
import StudentFeedbackPage from './pages/staff/StudentFeedbackPage';
import NoShowManagementPage from './pages/staff/NoShowManagementPage';
import StaffDashboard from './pages/staff/StaffDashboard';

function HomeRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <LandingPage />;
  return <Navigate to={user.role === 'staff' ? '/staff' : '/student'} replace />;
}

function StudentLayout({ title, children }) {
  return (
    <ProtectedRoute role="student">
      <Layout role="student" title={title}>{children}</Layout>
    </ProtectedRoute>
  );
}

function StaffLayout({ title, children }) {
  return (
    <ProtectedRoute role="staff">
      <Layout role="staff" title={title}>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/student" element={<StudentLayout title="Dashboard"><StudentDashboard /></StudentLayout>} />
            <Route path="/student/menu" element={<StudentLayout title="Menu"><MenuPage /></StudentLayout>} />
            <Route path="/student/cart" element={<StudentLayout title="Cart"><CartPage /></StudentLayout>} />
            <Route path="/student/checkout" element={<StudentLayout title="Checkout"><CheckoutPage /></StudentLayout>} />
            <Route path="/student/order-confirmation/:orderId" element={<StudentLayout title="Order Confirmed"><OrderConfirmationPage /></StudentLayout>} />
            <Route path="/student/orders" element={<StudentLayout title="My Orders"><MyOrdersPage /></StudentLayout>} />
            <Route path="/student/orders/:orderId" element={<StudentLayout title="Order Details"><OrderDetailsPage /></StudentLayout>} />
            <Route path="/student/history" element={<StudentLayout title="Order History"><OrderHistoryPage /></StudentLayout>} />
            <Route path="/student/feedback" element={<StudentLayout title="Feedback"><FeedbackPage /></StudentLayout>} />
            <Route path="/student/profile" element={<StudentLayout title="Profile"><ProfilePage /></StudentLayout>} />

            <Route path="/staff" element={<StaffLayout title="Dashboard"><StaffDashboard /></StaffLayout>} />
            <Route path="/staff/dashboard" element={<Navigate to="/staff" replace />} />
            <Route path="/staff/login" element={<Navigate to="/login" replace />} />
            <Route path="/staff/menu" element={<StaffLayout title="Menu Management"><MenuManagementPage /></StaffLayout>} />
            <Route path="/staff/orders" element={<StaffLayout title="Order Management"><OrderManagementPage /></StaffLayout>} />
            <Route path="/staff/kitchen" element={<StaffLayout title="Kitchen Queue"><KitchenQueuePage /></StaffLayout>} />
            <Route path="/staff/verify-token" element={<StaffLayout title="Token Verification"><TokenVerificationPage /></StaffLayout>} />
            <Route path="/staff/pickup-slots" element={<StaffLayout title="Pickup Slot Management"><PickupSlotManagementPage /></StaffLayout>} />
            <Route path="/staff/inventory" element={<StaffLayout title="Inventory Management"><InventoryManagementPage /></StaffLayout>} />
            <Route path="/staff/sales" element={<StaffLayout title="Sales Records"><SalesRecordsPage /></StaffLayout>} />
            <Route path="/staff/wastage" element={<StaffLayout title="Food Wastage"><FoodWastagePage /></StaffLayout>} />
            <Route path="/staff/feedback" element={<StaffLayout title="Student Feedback"><StudentFeedbackPage /></StaffLayout>} />
            <Route path="/staff/no-shows" element={<StaffLayout title="No-Show Management"><NoShowManagementPage /></StaffLayout>} />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
