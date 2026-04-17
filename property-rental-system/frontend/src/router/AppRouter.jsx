import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ProtectedRoute from '../components/common/ProtectedRoute';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import TenantDashboard from '../pages/tenant/TenantDashboard';
import BrowseProperties from '../pages/tenant/BrowseProperties';
import MyProperty from '../pages/tenant/MyProperty';
import RentPayment from '../pages/tenant/RentPayment';
import MaintenanceRequest from '../pages/tenant/MaintenanceRequest';
import LeaseDetails from '../pages/tenant/LeaseDetails';
import TenantMessages from '../pages/tenant/Messages';
import TenantNotifications from '../pages/tenant/Notifications';
import LandlordDashboard from '../pages/landlord/LandlordDashboard';
import Properties from '../pages/landlord/Properties';
import TenantManagement from '../pages/landlord/TenantManagement';
import RentCollection from '../pages/landlord/RentCollection';
import MaintenanceRequests from '../pages/landlord/MaintenanceRequests';
import LandlordMessages from '../pages/landlord/Messages';
import LandlordNotifications from '../pages/landlord/Notifications';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user?.activeRole === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard'} replace />;
}

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/tenant/dashboard" element={<ProtectedRoute role="tenant"><TenantDashboard /></ProtectedRoute>} />
      <Route path="/tenant/browse" element={<ProtectedRoute role="tenant"><BrowseProperties /></ProtectedRoute>} />
      <Route path="/tenant/property" element={<ProtectedRoute role="tenant"><MyProperty /></ProtectedRoute>} />
      <Route path="/tenant/rent" element={<ProtectedRoute role="tenant"><RentPayment /></ProtectedRoute>} />
      <Route path="/tenant/maintenance" element={<ProtectedRoute role="tenant"><MaintenanceRequest /></ProtectedRoute>} />
      <Route path="/tenant/lease" element={<ProtectedRoute role="tenant"><LeaseDetails /></ProtectedRoute>} />
      <Route path="/tenant/messages" element={<ProtectedRoute role="tenant"><TenantMessages /></ProtectedRoute>} />
      <Route path="/tenant/notifications" element={<ProtectedRoute role="tenant"><TenantNotifications /></ProtectedRoute>} />

      <Route path="/landlord/dashboard" element={<ProtectedRoute role="landlord"><LandlordDashboard /></ProtectedRoute>} />
      <Route path="/landlord/properties" element={<ProtectedRoute role="landlord"><Properties /></ProtectedRoute>} />
      <Route path="/landlord/tenants" element={<ProtectedRoute role="landlord"><TenantManagement /></ProtectedRoute>} />
      <Route path="/landlord/rent" element={<ProtectedRoute role="landlord"><RentCollection /></ProtectedRoute>} />
      <Route path="/landlord/maintenance" element={<ProtectedRoute role="landlord"><MaintenanceRequests /></ProtectedRoute>} />
      <Route path="/landlord/messages" element={<ProtectedRoute role="landlord"><LandlordMessages /></ProtectedRoute>} />
      <Route path="/landlord/notifications" element={<ProtectedRoute role="landlord"><LandlordNotifications /></ProtectedRoute>} />
    </Routes>
  );
}

export default AppRouter;
