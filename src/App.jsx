import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';
import ProtectedRoute from './components/ProtectedRoute';

const AddOpportunity = lazy(() => import('./pages/AddOpportunity'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AIRecommendations = lazy(() => import('./pages/AIRecommendations'));
const Applications = lazy(() => import('./pages/Applications'));
const Bookmarks = lazy(() => import('./pages/Bookmarks'));
const CalendarPage = lazy(() => import('./pages/Calendar'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Login = lazy(() => import('./pages/Login'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Opportunities = lazy(() => import('./pages/Opportunities'));
const OpportunityDetails = lazy(() => import('./pages/OpportunityDetails'));
const Profile = lazy(() => import('./pages/Profile'));
const Register = lazy(() => import('./pages/Register'));

function NotFound() {
  return <div className="mx-auto max-w-xl py-20 text-center"><p className="eyebrow">404 · Page not found</p><h1 className="mt-3 text-3xl font-extrabold">That page took a different path.</h1><p className="mt-3 text-sm text-slate-500">Let’s get you back to somewhere useful.</p><Link className="btn-primary mt-6" to="/">Go home</Link></div>;
}

export default function App() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading OpporTrack" fullScreen />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route element={<ProtectedRoute roles={['faculty', 'admin']} />}>
              <Route path="/opportunities/new" element={<AddOpportunity />} />
            </Route>
            <Route path="/opportunities/:id" element={<OpportunityDetails />} />
            <Route path="/applications" element={<Applications />} />
            <Route element={<ProtectedRoute roles={['student']} />}>
              <Route path="/bookmarks" element={<Bookmarks />} />
              <Route path="/recommendations" element={<AIRecommendations />} />
            </Route>
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
