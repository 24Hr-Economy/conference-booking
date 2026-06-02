// src/App.jsx
// ----------------------------------------------------------------------------
// Top-level app: routing + persistent sidebar layout for the main app.
// /login and /checkin render without the sidebar (they're standalone pages).
// /admin is wrapped in <ProtectedRoute> so only logged-in admins can see it.
// ----------------------------------------------------------------------------
import { Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import SetupScreen from './components/SetupScreen.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CheckInPage from './pages/CheckInPage.jsx';
import { isSupabaseConfigured } from './lib/supabaseClient';

// Routes that should render without the sidebar (focused screens).
const STANDALONE_ROUTES = ['/login', '/checkin'];

export default function App() {
  const location = useLocation();
  if (!isSupabaseConfigured) return <SetupScreen />;

  const isStandalone = STANDALONE_ROUTES.some((p) =>
    location.pathname.startsWith(p)
  );

  if (isStandalone) {
    return (
      <Routes>
        <Route path="/login"   element={<LoginPage />} />
        <Route path="/checkin" element={<CheckInPage />} />
      </Routes>
    );
  }

  return (
    <div className="grain min-h-screen flex flex-col md:flex-row">
      <Sidebar />
      <main className="flex-1 min-w-0 relative z-[2]">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
    </div>
  );
}
