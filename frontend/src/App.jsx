import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/sections/Footer';
import Home from './pages/Home';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardRouter from './pages/dashboard/DashboardRouter';

const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const DemoPortal = lazy(() => import('./pages/DemoPortal'));

// Seller pages
const SellerOverview = lazy(() => import('./pages/dashboard/seller/SellerOverview'));
const ProductCatalog = lazy(() => import('./pages/dashboard/seller/ProductCatalog'));
const SellerInquiries = lazy(() => import('./pages/dashboard/seller/SellerInquiries'));
const SellerOrders = lazy(() => import('./pages/dashboard/seller/SellerOrders'));
const SellerCustomers = lazy(() => import('./pages/dashboard/seller/SellerCustomers'));
const SellerMessages = lazy(() => import('./pages/dashboard/seller/SellerMessages'));

// Buyer pages
const BuyerOverview = lazy(() => import('./pages/dashboard/buyer/BuyerOverview'));
const WishlistGrid = lazy(() => import('./pages/dashboard/buyer/WishlistGrid'));
const BuyerRFQs = lazy(() => import('./pages/dashboard/buyer/BuyerRFQs'));
const BuyerOrders = lazy(() => import('./pages/dashboard/buyer/BuyerOrders'));
const BuyerSuppliers = lazy(() => import('./pages/dashboard/buyer/BuyerSuppliers'));
const BuyerMessages = lazy(() => import('./pages/dashboard/buyer/BuyerMessages'));
const Settings = lazy(() => import('./pages/dashboard/shared/Settings'));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="w-9 h-9 border-4 border-brand-mint border-t-transparent rounded-full animate-spin" />
  </div>
);

const PublicLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-brand-light font-sans selection:bg-brand-mint/25 overflow-x-clip">
    <Navbar />
    <main className="flex-1 w-full">{children}</main>
    <Footer />
  </div>
);

const DashboardIndexRedirect = () => {
  const { profile } = useAuth();
  const role = profile?.role === 'seller' ? 'seller' : 'buyer';
  return <Navigate to={role} replace />;
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public & Separated Demo Sandbox */}
              <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
              <Route path="/demo" element={<PublicLayout><DemoPortal /></PublicLayout>} />
              <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
              <Route path="/signup" element={<PublicLayout><Signup /></PublicLayout>} />

              {/* Protected Production Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardRouter />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardIndexRedirect />} />

                {/* Seller routes */}
                <Route
                  path="seller"
                  element={<ProtectedRoute allowedRoles={['seller', 'admin']}><SellerOverview /></ProtectedRoute>}
                />
                <Route
                  path="seller/products"
                  element={<ProtectedRoute allowedRoles={['seller', 'admin']}><ProductCatalog /></ProtectedRoute>}
                />
                <Route
                  path="seller/inquiries"
                  element={<ProtectedRoute allowedRoles={['seller', 'admin']}><SellerInquiries /></ProtectedRoute>}
                />
                <Route
                  path="seller/orders"
                  element={<ProtectedRoute allowedRoles={['seller', 'admin']}><SellerOrders /></ProtectedRoute>}
                />
                <Route
                  path="seller/customers"
                  element={<ProtectedRoute allowedRoles={['seller', 'admin']}><SellerCustomers /></ProtectedRoute>}
                />
                <Route
                  path="seller/messages"
                  element={<ProtectedRoute allowedRoles={['seller', 'admin']}><SellerMessages /></ProtectedRoute>}
                />

                {/* Buyer routes */}
                <Route
                  path="buyer"
                  element={<ProtectedRoute allowedRoles={['buyer', 'admin']}><BuyerOverview /></ProtectedRoute>}
                />
                <Route
                  path="buyer/wishlist"
                  element={<ProtectedRoute allowedRoles={['buyer', 'admin']}><WishlistGrid /></ProtectedRoute>}
                />
                <Route
                  path="buyer/rfqs"
                  element={<ProtectedRoute allowedRoles={['buyer', 'admin']}><BuyerRFQs /></ProtectedRoute>}
                />
                <Route
                  path="buyer/orders"
                  element={<ProtectedRoute allowedRoles={['buyer', 'admin']}><BuyerOrders /></ProtectedRoute>}
                />
                <Route
                  path="buyer/suppliers"
                  element={<ProtectedRoute allowedRoles={['buyer', 'admin']}><BuyerSuppliers /></ProtectedRoute>}
                />
                <Route
                  path="buyer/messages"
                  element={<ProtectedRoute allowedRoles={['buyer', 'admin']}><BuyerMessages /></ProtectedRoute>}
                />

                {/* Shared routes */}
                <Route path="settings" element={<Settings />} />
                <Route path="profile" element={<Settings />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
