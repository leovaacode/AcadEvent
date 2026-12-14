import { lazy, Suspense } from 'react';

import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { ROLES } from '@/constants/roles';

import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';

import ProtectedRoute from '@/routes/ProtectedRoute';
import PageLoader from '@/components/shared/PageLoader';

// Public pages
const HomePage = lazy(
  () => import('@/pages/public/HomePage'),
);

const AccessDeniedPage = lazy(
  () => import('@/pages/public/AccessDeniedPage'),
);

const CertificateValidationPage = lazy(
  () => import('@/pages/public/CertificateValidationPage'),
);

// Authentication
const LoginPage = lazy(
  () => import('@/pages/auth/LoginPage'),
);

const RegisterPage = lazy(
  () => import('@/pages/auth/RegisterPage'),
);

// Participant
const ParticipantDashboard = lazy(
  () => import('@/pages/participant/ParticipantDashboard'),
);

const RegistrationsPage = lazy(
  () => import('@/pages/participant/RegistrationsPage'),
);

const CertificatesPage = lazy(
  () => import('@/pages/participant/CertificatesPage'),
);

const ProfilePage = lazy(
  () => import('@/pages/participant/ProfilePage'),
);

// Organizer
const OrganizerDashboard = lazy(
  () => import('@/pages/organizer/OrganizerDashboard'),
);

const OrganizerEventsPage = lazy(
  () => import('@/pages/organizer/OrganizerEventsPage'),
);

const CreateEventPage = lazy(
  () => import('@/pages/organizer/CreateEventPage'),
);

const EditEventPage = lazy(
  () => import('@/pages/organizer/EditEventPage'),
);

const EventParticipantsPage = lazy(
  () => import('@/pages/organizer/EventParticipantsPage'),
);

// Administrator
const AdminDashboard = lazy(
  () => import('@/pages/admin/AdminDashboard'),
);

const AdminUsersPage = lazy(
  () => import('@/pages/admin/AdminUsersPage'),
);

const AdminEventsPage = lazy(
  () => import('@/pages/admin/AdminEventsPage'),
);

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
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
          <Route
            path="/login"
            element={<LoginPage />}
          />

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
    </Suspense>
  );
}