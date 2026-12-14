import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { ROLES } from '@/constants/roles';

// Layouts
import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';

// Route protection
import ProtectedRoute from '@/routes/ProtectedRoute';

// Public pages
import HomePage from '@/pages/public/HomePage';
import AccessDeniedPage from '@/pages/public/AccessDeniedPage';
import CertificateValidationPage from '@/pages/public/CertificateValidationPage';

// Authentication
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';

// Participant
import ParticipantDashboard from '@/pages/participant/ParticipantDashboard';
import RegistrationsPage from '@/pages/participant/RegistrationsPage';
import CertificatesPage from '@/pages/participant/CertificatesPage';
import ProfilePage from '@/pages/participant/ProfilePage';

// Organizer
import OrganizerDashboard from '@/pages/organizer/OrganizerDashboard';
import OrganizerEventsPage from '@/pages/organizer/OrganizerEventsPage';
import CreateEventPage from '@/pages/organizer/CreateEventPage';
import EditEventPage from '@/pages/organizer/EditEventPage';
import EventParticipantsPage from '@/pages/organizer/EventParticipantsPage';

// Administrator
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminEventsPage from '@/pages/admin/AdminEventsPage';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />

      <Route
        path="/validar-certificado"
        element={<CertificateValidationPage />}
      />

      <Route
        path="/acesso-negado"
        element={<AccessDeniedPage />}
      />

      {/* Authentication routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/cadastro"
          element={<RegisterPage />}
        />
      </Route>

      {/* Participant routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[ROLES.PARTICIPANT]}
          />
        }
      >
        <Route
          path="/participante"
          element={<DashboardLayout />}
        >
          <Route
            index
            element={<ParticipantDashboard />}
          />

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

      {/* Organizer routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[ROLES.ORGANIZER]}
          />
        }
      >
        <Route
          path="/organizador"
          element={<DashboardLayout />}
        >
          <Route
            index
            element={<OrganizerDashboard />}
          />

          <Route
            path="eventos"
            element={<OrganizerEventsPage />}
          />

          <Route
            path="eventos/novo"
            element={<CreateEventPage />}
          />

          <Route
            path="eventos/:eventId/editar"
            element={<EditEventPage />}
          />

          <Route
            path="eventos/:eventId/participantes"
            element={<EventParticipantsPage />}
          />

          <Route
            path="perfil"
            element={<ProfilePage />}
          />
        </Route>
      </Route>

      {/* Administrator routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[ROLES.ADMIN]}
          />
        }
      >
        <Route
          path="/admin"
          element={<DashboardLayout />}
        >
          <Route
            index
            element={<AdminDashboard />}
          />

          <Route
            path="usuarios"
            element={<AdminUsersPage />}
          />

          <Route
            path="eventos"
            element={<AdminEventsPage />}
          />

          <Route
            path="eventos/novo"
            element={<CreateEventPage />}
          />

          <Route
            path="eventos/:eventId/editar"
            element={<EditEventPage />}
          />

          <Route
            path="eventos/:eventId/participantes"
            element={<EventParticipantsPage />}
          />

          <Route
            path="perfil"
            element={<ProfilePage />}
          />
        </Route>
      </Route>

      {/* Fallback route */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}