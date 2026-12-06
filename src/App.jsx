import { Suspense, lazy, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import {
  getCurrentUser,
  initializePortalStorage,
  logoutCitizen,
} from './utils/storage';

const AssessmentPage = lazy(() => import('./pages/AssessmentPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DigitalReceiptPage = lazy(() => import('./pages/DigitalReceiptPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const PaymentHistoryPage = lazy(() => import('./pages/PaymentHistoryPage'));
const PendingDuesPage = lazy(() => import('./pages/PendingDuesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const PropertiesPage = lazy(() => import('./pages/PropertiesPage'));
const PropertyDetailsPage = lazy(() => import('./pages/PropertyDetailsPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const TaxPaymentPage = lazy(() => import('./pages/TaxPaymentPage'));

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ user, children }) {
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function RouteFallback() {
  return (
    <div className="ptms-page-loader" role="status" aria-live="polite">
      Loading portal view...
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    initializePortalStorage();
    return getCurrentUser();
  });

  useEffect(() => {
    initializePortalStorage();
  }, []);

  function handleAuthSuccess(user) {
    setCurrentUser(user);
  }

  function handleLogout() {
    logoutCitizen();
    setCurrentUser(null);
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute user={currentUser}>
              <LoginPage onLoginSuccess={handleAuthSuccess} />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute user={currentUser}>
              <RegisterPage onRegisterSuccess={handleAuthSuccess} />
            </PublicOnlyRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute user={currentUser}>
              <AppLayout
                user={currentUser}
                onUpdateUser={handleAuthSuccess}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/properties" element={<PropertiesPage />} />
          <Route
            path="/properties/:propertyId"
            element={<PropertyDetailsPage />}
          />
          <Route path="/assessment" element={<AssessmentPage />} />
          <Route path="/dues" element={<PendingDuesPage />} />
          <Route path="/pay" element={<TaxPaymentPage />} />
          <Route path="/history" element={<PaymentHistoryPage />} />
          <Route path="/receipts" element={<DigitalReceiptPage />} />
          <Route
            path="/receipts/:receiptNumber"
            element={<DigitalReceiptPage />}
          />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route
          path="/"
          element={
            <Navigate to={currentUser ? '/dashboard' : '/login'} replace />
          }
        />

        <Route
          path="*"
          element={
            <Navigate to={currentUser ? '/dashboard' : '/login'} replace />
          }
        />
      </Routes>
    </Suspense>
  );
}
