import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import ToastStack from './components/ToastStack';
import StorefrontPage from './pages/StorefrontPage';
import AuthPage from './pages/AuthPage';
import PelangganDashboard from './pages/PelangganDashboard';
import KasirDashboard from './pages/KasirDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import LaporanHargaPage from './pages/LaporanHargaPage';
import LaporanPenjualanPage from './pages/LaporanPenjualanPage';

function RequireRole({ allowedRoles, children }) {
  const { session } = useStore();
  if (!session || !session.role) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(session.role)) {
    return <Navigate to={session.dashboardPath || '/'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<StorefrontPage />} />
          <Route path="/login" element={<AuthPage defaultMode="login" />} />
          <Route path="/register" element={<AuthPage defaultMode="register" />} />
          <Route
            path="/pelanggan"
            element={
              <RequireRole allowedRoles={['pelanggan']}>
                <PelangganDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/kasir"
            element={
              <RequireRole allowedRoles={['kasir']}>
                <KasirDashboard />
              </RequireRole>
            }
          />
          <Route path="/admin" element={<Navigate to="/kasir" replace />} />
          <Route
            path="/owner"
            element={
              <RequireRole allowedRoles={['owner']}>
                <OwnerDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/laporan-harga"
            element={
              <RequireRole allowedRoles={['owner', 'kasir']}>
                <LaporanHargaPage />
              </RequireRole>
            }
          />
          <Route
            path="/laporan-penjualan"
            element={
              <RequireRole allowedRoles={['owner', 'kasir']}>
                <LaporanPenjualanPage />
              </RequireRole>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastStack />
      </BrowserRouter>
    </StoreProvider>
  );
}
