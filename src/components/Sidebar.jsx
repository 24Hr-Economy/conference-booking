// src/components/Sidebar.jsx
// ----------------------------------------------------------------------------
// Persistent left navigation. Shows different items when an admin is logged
// in. Mobile: collapses to a top bar.
// ----------------------------------------------------------------------------
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Calendar,
  LayoutDashboard,
  Home,
  Moon,
  Sun,
  Menu,
  X,
  LogIn,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useDarkMode } from '../hooks/useDarkMode';
import { useAuth } from '../hooks/useAuth';
import { signOut } from '../lib/authApi';
import { ROOM_NAME } from '../lib/supabaseClient';

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggle } = useDarkMode();
  const { admin, isAdmin } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-ink-900 text-cream-50 dark:bg-cream-50 dark:text-ink-900'
        : 'text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800'
    }`;

  async function handleLogout() {
    try {
      await signOut();
      toast.success('Signed out');
      navigate('/', { replace: true });
      setMobileOpen(false);
    } catch (err) {
      toast.error(err?.message ?? 'Could not sign out');
    }
  }

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-cream-50/90 dark:bg-ink-900/90 backdrop-blur border-b border-ink-100 dark:border-ink-800">
        <BrandMark />
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${mobileOpen ? 'block' : 'hidden'} md:block
          md:sticky md:top-0 md:h-screen
          w-full md:w-64 shrink-0
          bg-cream-100/60 dark:bg-ink-800/60 backdrop-blur
          border-b md:border-b-0 md:border-r
          border-ink-100 dark:border-ink-800
          z-20`}
      >
        <div className="flex flex-col h-full p-5">
          <div className="hidden md:block mb-8">
            <BrandMark />
          </div>

          <nav className="flex flex-col gap-1">
            <NavLink to="/" end className={linkClass} onClick={() => setMobileOpen(false)}>
              <Home size={17} strokeWidth={1.75} />
              <span>Overview</span>
            </NavLink>
            <NavLink to="/calendar" className={linkClass} onClick={() => setMobileOpen(false)}>
              <Calendar size={17} strokeWidth={1.75} />
              <span>Calendar</span>
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/admin"
                className={linkClass}
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard size={17} strokeWidth={1.75} />
                <span>Admin</span>
              </NavLink>
            )}
          </nav>

          <div className="mt-auto pt-6 space-y-2">
            {isAdmin ? (
              <>
                <div className="px-3.5 py-2 mb-1 bg-cream-100 dark:bg-ink-700/60 rounded-lg flex items-center gap-2.5">
                  <ShieldCheck size={14} className="text-sage-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-ink-400 dark:text-ink-500">
                      Signed in
                    </p>
                    <p className="text-xs text-ink-800 dark:text-cream-100 font-medium truncate">
                      {admin.display_name || admin.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800 transition-colors"
                >
                  <LogOut size={17} />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <NavLink
                to="/login"
                className={linkClass}
                onClick={() => setMobileOpen(false)}
              >
                <LogIn size={17} strokeWidth={1.75} />
                <span>Admin login</span>
              </NavLink>
            )}

            <button
              onClick={toggle}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
              <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
            </button>

            <div className="px-3.5 pt-3 border-t border-ink-100 dark:border-ink-700">
              <p className="text-[11px] uppercase tracking-wider text-ink-400 dark:text-ink-500">
                v2.0
              </p>
              <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
                {ROOM_NAME}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-lg bg-ink-900 dark:bg-cream-50 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 32 32" className="w-5 h-5">
          <path
            d="M9 10h14M9 16h10M9 22h14"
            stroke="#c9a96a"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="22" cy="16" r="2" fill="#c9a96a" />
        </svg>
      </div>
      <div className="min-w-0">
        <h1 className="font-display text-base font-semibold leading-tight text-ink-900 dark:text-cream-50 truncate">
          2nd Floor
        </h1>
        <p className="text-[10px] uppercase tracking-[0.18em] text-ink-400 dark:text-ink-500 mt-0.5">
          Conference Room
        </p>
      </div>
    </div>
  );
}
