import React, { useEffect } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import SharedDashboardLayout from '../../components/dashboard/shared/SharedDashboardLayout';

const DashboardRouter = () => {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;

    // Only redirect if user is on the bare /dashboard root
    const isRoot = location.pathname === '/dashboard' || location.pathname === '/dashboard/';
    if (isRoot) {
      const role = profile?.role || 'buyer';
      navigate(`/dashboard/${role}`, { replace: true });
    }
  }, [loading, profile, navigate, location.pathname]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-light">
        <div className="w-10 h-10 border-4 border-brand-mint border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <SharedDashboardLayout>
      <Outlet />
    </SharedDashboardLayout>
  );
};

export default DashboardRouter;
