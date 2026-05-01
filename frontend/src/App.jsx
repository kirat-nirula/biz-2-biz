import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/sections/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import DashboardRouter from './pages/dashboard/DashboardRouter';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Seller imports
import SellerOverview from './pages/dashboard/seller/SellerOverview';
import ProductCatalog from './pages/dashboard/seller/ProductCatalog';
import SellerInquiries from './pages/dashboard/seller/SellerInquiries';
import SellerOrders from './pages/dashboard/seller/SellerOrders';
import SellerCustomers from './pages/dashboard/seller/SellerCustomers';

// Buyer imports
import BuyerOverview from './pages/dashboard/buyer/BuyerOverview';
import WishlistGrid from './pages/dashboard/buyer/WishlistGrid';
import BuyerRFQs from './pages/dashboard/buyer/BuyerRFQs';
import BuyerOrders from './pages/dashboard/buyer/BuyerOrders';
import BuyerSuppliers from './pages/dashboard/buyer/BuyerSuppliers';

// Layout wrapper for non-dashboard pages to keep Navbar and Footer
const PublicLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-brand-mint/30 overflow-x-hidden">
    <Navbar />
    <main className="flex-1 flex flex-col">
      {children}
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <Router>
        <Routes>
          {/* Public Routes with Navbar and Footer */}
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
          <Route path="/signup" element={<PublicLayout><Signup /></PublicLayout>} />
          
          {/* Dashboard Routes (No Navbar/Footer, uses SharedDashboardLayout internally) */}
          <Route 
             path="/dashboard" 
             element={
               <ProtectedRoute>
                 <DashboardRouter />
               </ProtectedRoute>
             } 
          >
            {/* The index routes fallback mapping */}
            <Route index element={<Navigate to="seller" replace />} />
            
            {/* Seller Domain */}
            <Route path="seller" element={<SellerOverview />} />
            <Route path="seller/products" element={<ProductCatalog />} />
            <Route path="seller/inquiries" element={<SellerInquiries />} />
            <Route path="seller/orders" element={<SellerOrders />} />
            <Route path="seller/customers" element={<SellerCustomers />} />

            {/* Buyer Domain */}
            <Route path="buyer" element={<BuyerOverview />} />
            <Route path="buyer/wishlist" element={<WishlistGrid />} />
            <Route path="buyer/rfqs" element={<BuyerRFQs />} />
            <Route path="buyer/orders" element={<BuyerOrders />} />
            <Route path="buyer/suppliers" element={<BuyerSuppliers />} />
          </Route>
        </Routes>
      </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
