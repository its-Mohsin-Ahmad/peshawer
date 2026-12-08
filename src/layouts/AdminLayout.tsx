import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import {
  LayoutDashboard,
  Building,
  Building2,
  Layers,
  FileSpreadsheet,
  Image as ImageIcon,
  Sliders,
  Inbox,
  Calendar,
  Mail,
  BookOpen,
  Star,
  Globe,
  BarChart3,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ChevronRight,
  ExternalLink,
  Users,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { userService } from '../services/userService';

export const AdminLayout: React.FC = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { inquiries, appointments, messages } = useData();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);
  const [adminToast, setAdminToast] = useState<{
    id: number;
    type: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleToast = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        type: 'success' | 'error';
        title: string;
        message: string;
      };
      if (!detail) return;
      setAdminToast({ id: Date.now(), ...detail });
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setAdminToast(null);
      }, 4000);
    };
    window.addEventListener('peshawer_admin_toast', handleToast);
    return () => {
      window.removeEventListener('peshawer_admin_toast', handleToast);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#022C22] flex items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-[#D6A84F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // If not authenticated, render login directly on /dashboard/
  if (!isAuthenticated || !user) {
    return <AdminLoginPage />;
  }

  const unreadInquiries = inquiries.filter((i) => i.status === 'New').length;
  const pendingAppointments = appointments.filter((a) => a.status === 'Pending').length;
  const unreadMessages = messages.filter((m) => !m.read).length;
  const totalUsersCount = userService.getAllUsers().length;

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Properties', path: '/dashboard/properties', icon: Building },
    { label: 'Development Projects', path: '/dashboard/projects', icon: Building2 },
    { label: 'Apartments & Units', path: '/dashboard/apartments', icon: Layers },
    { label: 'Payment Plans', path: '/dashboard/payment-plans', icon: FileSpreadsheet },
    { label: 'Hero Slides & Page Heroes', path: '/dashboard/hero-carousel', icon: Sliders },
    { label: 'Media Library', path: '/dashboard/media', icon: ImageIcon },
    {
      label: 'Inquiries',
      path: '/dashboard/inquiries',
      icon: Inbox,
      badge: unreadInquiries > 0 ? unreadInquiries : undefined,
    },
    {
      label: 'Users & Clients',
      path: '/dashboard/users',
      icon: Users,
      badge: totalUsersCount > 0 ? totalUsersCount : undefined,
    },
    {
      label: 'Site Appointments',
      path: '/dashboard/appointments',
      icon: Calendar,
      badge: pendingAppointments > 0 ? pendingAppointments : undefined,
    },
    {
      label: 'Contact Messages',
      path: '/dashboard/messages',
      icon: Mail,
      badge: unreadMessages > 0 ? unreadMessages : undefined,
    },
    { label: 'Blog Articles', path: '/dashboard/blogs', icon: BookOpen },
    { label: 'Testimonials', path: '/dashboard/testimonials', icon: Star },
    { label: 'Website CMS', path: '/dashboard/content', icon: Globe },
    { label: 'Analytics & Traffic', path: '/dashboard/analytics', icon: BarChart3 },
    { label: 'Platform Settings', path: '/dashboard/settings', icon: Settings },
    { label: 'Security & Audit Logs', path: '/dashboard/security', icon: Shield },
  ];

  const handleLogout = () => {
    logout();
    navigate('/dashboard/login');
  };

  return (
    <div
      className="h-screen h-[100dvh] max-h-screen bg-gray-50 flex overflow-hidden w-full"
      data-lenis-prevent
    >
      {/* Sidebar Desktop Fixed (Internal Scroll Only) */}
      <aside className="hidden lg:flex lg:flex-col w-72 h-screen h-[100dvh] bg-[#022C22] text-white shrink-0 border-r border-[#064E3B] select-none overflow-hidden">
        {/* Brand header */}
        <div className="p-5 border-b border-[#064E3B] flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <img src="/assets/navbar-logo.png" alt="Peshawars.com Admin" className="h-9 w-auto object-contain" />
          </Link>
          <span className="text-[10px] text-[#D6A84F] bg-[#064E3B] px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold border border-[#D6A84F]/30">
            Admin
          </span>
        </div>

        {/* Navigation list */}
        <div
          className="flex-1 overflow-y-auto px-4 py-5 space-y-1 scrollbar-thin scrollbar-thumb-white/10 min-h-0"
          data-lenis-prevent
        >
          <div className="px-3 pb-2 text-[10px] uppercase font-bold tracking-widest text-[#D6A84F]">
            Platform Management
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/dashboard'
                ? location.pathname === '/dashboard'
                : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#064E3B] text-white shadow-sm font-bold border-l-4 border-[#D6A84F]'
                    : 'text-[#ECFDF5]/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#D6A84F]' : 'text-[#ECFDF5]/60'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#D6A84F] text-[#022C22]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Bottom user profile & logout */}
        <div className="p-4 border-t border-[#064E3B] bg-[#022C22]/90 flex items-center justify-between">
          <div className="flex items-center space-x-3 truncate">
            <div className="w-9 h-9 rounded-full bg-[#064E3B] text-[#D6A84F] font-bold text-xs flex items-center justify-center shrink-0">
              AD
            </div>
            <div className="truncate">
              <div className="text-xs font-bold text-white truncate">{user.name}</div>
              <div className="text-[10px] text-[#ECFDF5]/60 truncate">{user.email}</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-white/5 transition-colors"
            title="Log Out Session"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:text-[#064E3B]"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="hidden sm:flex items-center space-x-2 text-xs text-gray-500 font-medium">
              <span>Admin Dashboard</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#064E3B] font-bold capitalize">
                {location.pathname.replace('/dashboard', '').replace('/', '') || 'Overview'}
              </span>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center space-x-4">
            {/* Live website link */}
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-[#064E3B] hover:bg-[#ECFDF5] transition-colors"
            >
              <span>View Public Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#D6A84F]" />
            </Link>

            {/* Notification badge button + dropdown */}
            <div ref={notifDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 text-gray-500 hover:text-[#064E3B] rounded-lg hover:bg-gray-100 transition-colors"
                title="Admin Notifications"
              >
                <Bell className="w-5 h-5" />
                {(unreadInquiries + unreadMessages + pendingAppointments) > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D6A84F] text-[#022C22] text-[10px] font-black flex items-center justify-center ring-2 ring-white">
                    {unreadInquiries + unreadMessages + pendingAppointments}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 bg-[#022C22] text-white flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#FFC83D]">
                      Admin Notifications
                    </span>
                    <span className="text-[11px] text-white/75">
                      {unreadInquiries + unreadMessages + pendingAppointments} pending
                    </span>
                  </div>
                  <div className="divide-y divide-gray-100 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/dashboard/messages');
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#FAF9F5] transition-colors text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <Mail className="w-4 h-4 text-[#064E3B]" />
                        <span className="font-semibold text-[#022C22]">Unread Client Messages</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] font-bold">
                        {unreadMessages}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/dashboard/appointments');
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#FAF9F5] transition-colors text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-[#B88628]" />
                        <span className="font-semibold text-[#022C22]">Pending Appointments</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#F8F6EA] text-[#B88628] font-bold">
                        {pendingAppointments}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/dashboard/inquiries');
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#FAF9F5] transition-colors text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <Inbox className="w-4 h-4 text-[#064E3B]" />
                        <span className="font-semibold text-[#022C22]">New Property Inquiries</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] font-bold">
                        {unreadInquiries}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main
          className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gray-50 min-h-0 h-full"
          data-lenis-prevent
        >
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 bg-[#022C22] text-white shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200">
            <div className="p-5 border-b border-[#064E3B] flex items-center justify-between">
              <img src="/assets/navbar-logo.png" alt="Peshawars.com Admin" className="h-8 w-auto object-contain" />
              <button onClick={() => setSidebarOpen(false)} className="text-gray-300">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1 min-h-0" data-lenis-prevent>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-white/90 hover:bg-white/10"
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4 text-[#D6A84F]" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D6A84F] text-[#022C22]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="p-4 border-t border-[#064E3B]">
              <button
                onClick={handleLogout}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Celebratory Admin Save Success / Error Popup */}
      {adminToast && (
        <div
          key={adminToast.id}
          className="fixed bottom-6 right-6 z-[120] max-w-sm w-[calc(100%-3rem)] animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <div
            className={`relative overflow-hidden rounded-2xl shadow-[0_20px_50px_-10px_rgba(2,44,34,0.45)] border-2 p-4 backdrop-blur-xl ${
              adminToast.type === 'success'
                ? 'bg-[#022C22] border-[#D6A84F] text-white'
                : 'bg-red-950 border-red-400 text-white'
            }`}
          >
            {/* Subtle Gold Glow */}
            <div className="absolute -top-8 -right-8 w-28 h-28 bg-[#D6A84F]/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative flex items-start gap-3.5">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${
                  adminToast.type === 'success'
                    ? 'bg-gradient-to-br from-[#D6A84F] to-[#B88628] text-[#022C22]'
                    : 'bg-red-500 text-white'
                }`}
              >
                {adminToast.type === 'success' ? (
                  <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-heading font-black text-sm tracking-wide text-[#FFC83D]">
                    {adminToast.title}
                  </h4>
                  {adminToast.type === 'success' && (
                    <Sparkles className="w-3.5 h-3.5 text-[#FFC83D] animate-pulse" />
                  )}
                </div>
                <p className="text-xs text-white/85 mt-0.5 leading-relaxed">
                  {adminToast.message}
                </p>
              </div>

              <button
                onClick={() => setAdminToast(null)}
                className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

