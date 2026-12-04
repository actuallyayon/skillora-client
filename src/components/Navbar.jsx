import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Zap, 
  Moon, 
  Sun,
  Bell, 
  ChevronDown, 
  Menu, 
  X, 
  User, 
  PlusCircle,
  Sparkles,
  LogOut,
  Settings
} from 'lucide-react';
import { apiRequest, signOut, useAuthSession } from '../auth';
import { useTheme } from '../theme.jsx';
import SkilloraLogo from './SkilloraLogo';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationError, setNotificationError] = useState('');
  const [clearingNotifications, setClearingNotifications] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [signOutError, setSignOutError] = useState('');
  const user = useAuthSession();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    if (!user) { setNotifications([]); setUnreadNotifications(0); return undefined; }
    const loadNotifications = () => apiRequest('/notifications').then((response) => { if (!cancelled) { setNotifications(response.notifications || []); setUnreadNotifications(response.unread || 0); } }).catch(() => {});
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 30000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [user?.id, user?.role]);

  async function clearNotifications(ids) {
    if (!ids.length) return true;
    setClearingNotifications(true);
    setNotificationError('');
    try {
      await apiRequest('/notifications/clear', { method: 'POST', body: JSON.stringify({ ids }) });
      setNotifications((current) => { const remaining = current.filter((item) => !ids.includes(item.id)); setUnreadNotifications(remaining.length); return remaining; });
      return true;
    } catch (error) { setNotificationError(error.message); return false; }
    finally { setClearingNotifications(false); }
  }

  async function openNotification(item) {
    if (await clearNotifications([item.id])) {
      setNotificationsOpen(false);
      if (item.href) navigate(item.href);
    }
  }

  async function handleSignOut(event) {
    event.stopPropagation();
    setSignOutError('');
    try {
      await signOut();
      window.location.replace('/login');
    } catch {
      setSignOutError('Could not sign out. Please try again.');
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 transition-all">
      <div className="max-w-7xl mx-auto px-2 sm:px-5 xl:px-8 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2 xl:gap-5">
        
        {/* Left: Brand Logo */}
        <div className="flex shrink-0 items-center">
          <SkilloraLogo size="sm" className="sm:hidden mobile-skillora-logo" />
          <SkilloraLogo size="md" className="hidden sm:inline-flex" />
        </div>

        {/* Center: Floating Pill Navigation Capsule */}
          <nav aria-label="Explore Skillora" className="hidden xl:flex items-center bg-[#f1f4fb] px-1.5 py-1 rounded-2xl gap-1 shadow-inner border border-slate-200/50">
            <Link 
              to="/explore" 
              className={`text-xs lg:text-sm font-semibold px-4 py-1.5 rounded-xl transition-all ${
                location.pathname === '/explore' || location.pathname === '/features'
                  ? 'bg-white text-[#302ae6] shadow-xs font-bold'
                  : 'text-slate-700 hover:text-[#302ae6]'
              }`}
            >
              Explore Skills
            </Link>
            <Link 
              to="/ai-matches" 
              className={`text-xs lg:text-sm font-semibold px-4 py-1.5 rounded-xl transition-all ${
                location.pathname === '/ai-matches' || location.pathname === '/ai-matcher'
                  ? 'bg-white text-[#302ae6] shadow-xs font-bold'
                  : 'text-slate-700 hover:text-[#302ae6]'
              }`}
            >
              AI Matches
            </Link>
            <Link 
              to="/how-it-works" 
              className={`text-xs lg:text-sm font-semibold px-4 py-1.5 rounded-xl transition-all ${
                location.pathname === '/how-it-works' || location.pathname === '/how'
                  ? 'bg-white text-[#302ae6] shadow-xs font-bold'
                  : 'text-slate-700 hover:text-[#302ae6]'
              }`}
            >
              How it Works
            </Link>
            <Link
              to="/about"
              className={`text-xs lg:text-sm font-semibold px-3 py-1.5 rounded-xl transition-all ${location.pathname === '/about' ? 'bg-white text-[#302ae6] shadow-xs font-bold' : 'text-slate-700 hover:text-[#302ae6]'}`}
            >
              About Us
            </Link>
          </nav>

        {/* Right: Actions, Credits, Auth, Icons */}
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2 xl:gap-3">
          
          {user && user.role !== 'admin' && <Link to="/profile/wallet" className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-full bg-[#fef5ea] border border-[#fae2c8] text-[#c26d18] hover:bg-[#fdecd5] transition shadow-2xs"><Zap className="w-3.5 h-3.5 fill-[#d97706] text-[#d97706]" /><span>Wallet</span></Link>}

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen((open) => !open)}
              title="Notifications"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <Bell className="h-4 w-4 text-slate-600" />
              {unreadNotifications > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>}
            </button>
            {notificationsOpen && <div className="fixed left-3 right-3 top-[60px] z-50 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80"><div className="flex items-center justify-between gap-3"><p className="text-sm font-bold text-slate-900">Notifications</p>{notifications.length > 0 && <button type="button" disabled={clearingNotifications} onClick={() => clearNotifications(notifications.map((item) => item.id))} className="text-xs font-bold text-indigo-600 hover:underline disabled:opacity-50">Clear all</button>}</div>{notificationError && <p role="alert" className="mt-2 text-xs text-rose-600">{notificationError}</p>}{notifications.length === 0 ? <p className="mt-2 text-xs leading-relaxed text-slate-500">No new notifications.</p> : <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto">{notifications.map((item) => <li key={item.id} className="flex items-start gap-1 rounded-xl bg-slate-50 p-2"><button type="button" onClick={() => openNotification(item)} disabled={clearingNotifications} className="min-w-0 flex-1 rounded-lg p-1 text-left hover:bg-indigo-50 disabled:opacity-50"><span className="block text-xs font-bold text-slate-800">{item.title}</span><span className="mt-1 block text-[11px] text-slate-600">{item.body}</span><span className="mt-1 block text-[10px] text-slate-400">{item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</span></button><button type="button" onClick={() => clearNotifications([item.id])} disabled={clearingNotifications} aria-label={`Clear ${item.title}`} title="Clear notification" className="rounded-lg p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-50"><X className="h-3.5 w-3.5" /></button></li>)}</ul>}</div>}
          </div>

          {/* Dark mode toggle */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`flex h-9 w-9 sm:w-auto items-center justify-center gap-2 rounded-xl border px-2 sm:px-2.5 transition ${theme === 'dark' ? 'border-slate-700 bg-slate-800 text-amber-200 hover:bg-slate-700' : 'border-indigo-100 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            <span className="hidden xl:inline text-xs font-bold">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {/* Sign In text link */}
          {(!user || user.role !== 'admin') && <Link
            to={user ? (user.role === 'admin' ? '/admin' : '/profile') : '/login'}
            className="hidden lg:inline-flex h-9 items-center rounded-xl bg-[#4338ca] px-4 text-xs font-bold text-white shadow-sm shadow-indigo-900/20 transition hover:bg-[#3730a3] xl:text-sm"
          >
            {user ? (user.role === 'admin' ? 'Admin Dashboard' : 'My Profile') : 'Sign In'}
          </Link>}

          {/* Post a Skill Button */}
          {user && user.role !== 'admin' && <Link
            to="/post-skill"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={location.pathname === '/post-skill' ? 'page' : undefined}
            className="hidden lg:inline-flex shrink-0 items-center justify-center whitespace-nowrap px-3 py-2 text-xs xl:px-4 xl:text-sm font-bold text-white bg-[#4338ca] hover:bg-[#3730a3] active:scale-[0.98] transition-all rounded-xl shadow-sm shadow-indigo-600/20"
          >
            Post a Skill
          </Link>}

          {/* Profile User Avatar & Dropdown */}
          {user && <div className="relative hidden sm:block">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="p-0.5 rounded-full hover:ring-2 hover:ring-indigo-200 transition flex items-center gap-1"
              aria-label="User menu"
            >
              {user?.image ? <img src={user.image} alt="" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-indigo-100" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-700"><User className="h-4 w-4" /></span>}
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {profileDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                onClick={() => setProfileDropdownOpen(false)}
              >
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">{user?.name || 'Guest'}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email || 'Sign in to access your account'}</p>
                </div>
                {user?.role !== 'admin' && <Link
                  to={user ? (user.role === 'admin' ? '/admin' : '/profile') : "/login"}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#3424d6]"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  {user ? (user.role === 'admin' ? 'Admin Dashboard' : 'My Profile') : 'Sign In'}
                </Link>}
                {user && user.role !== 'admin' && <Link
                  to="/post-skill"
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#3424d6]"
                >
                  <PlusCircle className="w-4 h-4 text-slate-400" />
                  Create Skill Listing
                </Link>}
                {user?.role === 'admin' && <Link to="/admin" className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"><Settings className="w-4 h-4" />Admin Dashboard</Link>}
                {user ? (
                  <button type="button" onClick={handleSignOut} className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">
                    <LogOut className="w-4 h-4 text-rose-500" />
                    Sign Out
                  </button>
                ) : (
                  <Link to="/login" className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Sign In
                  </Link>
                )}
                {signOutError && <p role="alert" className="px-4 py-2 text-xs text-rose-600">{signOutError}</p>}
              </div>
            )}
          </div>}

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden flex h-9 w-9 items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-2">
          <Link
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${
              location.pathname === '/explore' || location.pathname === '/features'
                ? 'bg-indigo-50 text-[#302ae6] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Explore Skills
          </Link>
          <Link
            to="/ai-matches"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${
              location.pathname === '/ai-matches' || location.pathname === '/ai-matcher'
                ? 'bg-indigo-50 text-[#302ae6] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            AI Matches
          </Link>
          <Link
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${
              location.pathname === '/how-it-works' || location.pathname === '/how'
                ? 'bg-indigo-50 text-[#302ae6] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            How it Works
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${location.pathname === '/about' ? 'bg-indigo-50 text-[#302ae6] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
          >
            About Us
          </Link>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <Link
              to={user ? (user.role === 'admin' ? '/admin' : '/profile') : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold text-slate-700"
            >
              {user ? (user.role === 'admin' ? 'Admin Dashboard' : 'My Profile') : 'Sign In'}
            </Link>
            {user && user.role !== 'admin' && <Link
              to="/post-skill"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 text-xs font-bold text-white bg-[#4338ca] rounded-xl"
            >
              Post a Skill
            </Link>}
          </div>
          {user && <button type="button" onClick={handleSignOut} className="block w-full rounded-xl px-3 py-2 text-left text-sm font-bold text-rose-600">Sign Out</button>}
        </div>
      )}
    </header>
  );
}

