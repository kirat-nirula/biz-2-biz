import React, { useEffect } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import SharedDashboardLayout from '../../components/dashboard/shared/SharedDashboardLayout';

const DashboardRouter = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    // Check if the user is stuck on /dashboard and redirect them to their specific domain
    if (window.location.pathname === '/dashboard') {
      if (profile?.role === 'seller') {
        navigate('/dashboard/seller', { replace: true });
      } else {
        navigate('/dashboard/buyer', { replace: true });
      }
    }
  }, [loading, profile, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-light">
        <div className="w-10 h-10 border-4 border-brand-mint border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Wraps the nested routes
  return (
    <SharedDashboardLayout>
      <Outlet />
    </SharedDashboardLayout>
  );
};

export default DashboardRouter;
