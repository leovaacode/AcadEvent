import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { ROLES } from '@/constants/roles';

import AuthLayout from '@/layouts/AuthLayout';
import ProtectedRoute from '@/routes/ProtectedRoute';

import HomePage from '@/pages/public/HomePage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';

import DashboardPlaceholder from '@/pages/public/DashboardPlaceholder';
import AccessDeniedPage from '@/pages/public/AccessDeniedPage';

import DashboardLayout from '@/layouts/DashboardLayout';

import ParticipantDashboard from '@/pages/participant/ParticipantDashboard';
import RegistrationsPage from '@/pages/participant/RegistrationsPage';
import CertificatesPage from '@/pages/participant/CertificatesPage';
import ProfilePage from '@/pages/participant/ProfilePage';

import CertificateValidationPage from '@/pages/public/CertificateValidationPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
      </Route>

      <Route
        path="/validar-certificado"
        element={<CertificateValidationPage />}
      />

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.PARTICIPANT]} />
        }
      >
        <Route
          path="/participante"
          element={<DashboardLayout />}
        >
          <Route index element={<ParticipantDashboard />} />

          <Route
            path="inscricoes"
            element={<RegistrationsPage />}
          />

          <Route
            path="certificados"
            element={<CertificatesPage />}
          />

          <Route
            path="perfil"
            element={<ProfilePage />}
          />
        </Route>
      </Route>

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.ORGANIZER]} />
        }
      >
        <Route
          path="/organizador"
          element={<DashboardPlaceholder />}
        />
      </Route>

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]} />
        }
      >
        <Route
          path="/admin"
          element={<DashboardPlaceholder />}
        />
      </Route>

      <Route
        path="/acesso-negado"
        element={<AccessDeniedPage />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}