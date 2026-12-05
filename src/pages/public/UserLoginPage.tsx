import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Home, ShieldCheck, Zap, Headphones, ArrowRight } from 'lucide-react';
import { useUserAuth } from '../../contexts/UserAuthContext';
import { useAuth } from '../../contexts/AuthContext';

export const UserLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login } = useUserAuth();
  const { login: adminLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const from = (location.state as any)?.from?.pathname || '/user/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);

    const cleanEmail = email.toLowerCase().trim();
    if (cleanEmail === 'info@peshawars.com') {
      const adminRes = await adminLogin(email, password);
      if (adminRes.success) {
        setLoading(false);
        navigate('/dashboard');
        return;
      }
    }

    const res = await login(email, password, rememberMe);
    setLoading(false);

    if (res.success) {
      navigate('/user/dashboard');
    } else {
      setErrorMsg(res.error || 'Failed to sign in. Please verify your credentials.');
    }
  };

  return (
    <div className="h-screen max-h-screen w-full flex bg-[#022C22] text-[#102A24] relative overflow-hidden">
      {/* Decorative background aura */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#D6A84F]/10 rounded-full blur-3xl pointer-events-none" />

      {/* LEFT COLUMN: ARCHITECTURAL VILLA SHOWCASE (Desktop) */}
      <div className="hidden lg:flex lg:w-7/12 relative flex-col justify-between p-10 xl:p-12 h-full overflow-hidden select-none">
        {/* Background image of the luxury modern villa with mountain & warm lighting */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/hero/home-clean.png"
            alt="Peshawer Luxury Villas"
            className="w-full h-full object-cover object-center scale-105"
          />
          {/* Subtle cinematic gradient vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
          <div className="absolute inset-0 bg-[#022C22]/30 mix-blend-multiply" />
        </div>

        {/* Top-left: PESHAWER Logo */}
        <div className="relative z-10">
          <Link to="/" className="inline-block group">
            <img
              src="/assets/navbar-logo.png"
              alt="PESHAWARS REAL ESTATE"
              className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_4px_12px_rgba(214,168,79,0.4)]"
            />
          </Link>
        </div>

        {/* Bottom-left: Welcome Back headline & Feature Badges */}
        <div className="relative z-10 max-w-xl space-y-6">
          <div>
            <h1 className="font-heading text-4xl xl:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
              Welcome <span className="text-[#D6A84F]">Back</span>
            </h1>
            <p className="text-white/85 text-sm xl:text-base mt-2 font-normal leading-relaxed drop-shadow">
              Sign in to access your dashboard and manage your real estate platform.
            </p>
          </div>

          {/* 3 Quality Feature Badges */}
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/20">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#D6A84F]" />
              </div>
              <span className="text-xs font-semibold text-white/90">Secure Access</span>
            </div>

            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-[#D6A84F]" />
              </div>
              <span className="text-xs font-semibold text-white/90">Fast & Reliable</span>
            </div>

            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4 text-[#D6A84F]" />
              </div>
              <span className="text-xs font-semibold text-white/90">24/7 Support</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: ELEGANT CREAM LOGIN CARD */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative z-10 bg-gradient-to-br from-[#064E3B] via-[#022C22] to-[#0A1A15] h-full overflow-y-auto">
        <div className="w-full max-w-md bg-[#FAF9F5] rounded-[32px] p-6 sm:p-8 shadow-2xl border border-[#D6A84F]/30 relative my-auto">
          {/* PESHAWER Logo Header */}
          <div className="text-center mb-5">
            <Link to="/" className="inline-block mb-2">
              <img
                src="/assets/navbar-logo.png"
                alt="PESHAWARS REAL ESTATE"
                className="h-9 sm:h-10 w-auto mx-auto object-contain drop-shadow"
              />
            </Link>

            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#022C22] tracking-tight">
              Login
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5 font-medium">
              Welcome back! Please sign in to continue.
            </p>
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div className="mb-4 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center space-x-2 animate-in fade-in">
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Email Address */}
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl border border-gray-200 text-xs sm:text-sm text-[#102A24] placeholder-gray-400 focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-10 pr-10 py-2.5 bg-white rounded-xl border border-gray-200 text-xs sm:text-sm text-[#102A24] placeholder-gray-400 focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-[#064E3B] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center space-x-2 cursor-pointer text-[#64748B]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 text-[#064E3B] rounded border-gray-300 focus:ring-[#064E3B]"
                />
                <span className="font-medium text-[11px] sm:text-xs">Remember Me</span>
              </label>

              <Link
                to="/forgot-password"
                className="font-semibold text-[11px] sm:text-xs text-[#047857] hover:text-[#064E3B] hover:underline transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white font-heading font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg hover:scale-[1.01] disabled:opacity-70 disabled:pointer-events-none mt-1"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Links Footer */}
          <div className="mt-4 pt-3 border-t border-gray-200/80 flex flex-col items-center space-y-1.5 text-xs">
            <Link
              to="/"
              className="inline-flex items-center space-x-1.5 font-bold text-[#064E3B] hover:text-[#047857] transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </Link>

            <p className="text-gray-500">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-bold text-[#064E3B] hover:text-[#D6A84F] transition-colors"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

