import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Eye, EyeOff, Home, ArrowRight, MapPin } from 'lucide-react';
import { useUserAuth } from '../../contexts/UserAuthContext';

export const UserSignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, signup } = useUserAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Peshawar');
  const [address, setAddress] = useState('University Town, Peshawar');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate('/user/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Please enter your phone number.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please agree to the Terms and Conditions & Privacy Policy.');
      return;
    }

    setLoading(true);
    const res = await signup(fullName, email, phone, password, city, address);
    setLoading(false);

    if (res.success) {
      navigate('/user/dashboard');
    } else {
      setErrorMsg(res.error || 'Failed to create account. Please check your information.');
    }
  };

  return (
    <div className="h-screen max-h-screen w-full flex bg-[#022C22] text-[#102A24] relative overflow-hidden">
      {/* Decorative aura */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#D6A84F]/10 rounded-full blur-3xl pointer-events-none" />

      {/* LEFT COLUMN: ARCHITECTURAL VILLA AT SUNSET (Desktop) */}
      <div className="hidden lg:flex lg:w-7/12 relative flex-col justify-between p-10 xl:p-12 h-full overflow-hidden select-none">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/hero/home-clean.png"
            alt="Peshawer Luxury Estates"
            className="w-full h-full object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
          <div className="absolute inset-0 bg-[#022C22]/35 mix-blend-multiply" />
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

        {/* Bottom-left: Heading */}
        <div className="relative z-10 max-w-xl space-y-4">
          <h1 className="font-heading text-4xl xl:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
            Begin Your <span className="text-[#D6A84F]">Journey</span>
          </h1>
          <p className="text-white/85 text-sm xl:text-base font-normal leading-relaxed drop-shadow">
            Create your account to unlock private off-market listings, schedule on-site engineering walkthroughs, and manage your property portfolio.
          </p>
        </div>
      </div>

      {/* RIGHT COLUMN: ELEGANT CREAM SIGNUP CARD */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative z-10 bg-gradient-to-br from-[#064E3B] via-[#022C22] to-[#0A1A15] h-full overflow-y-auto">
        <div className="w-full max-w-md bg-[#FAF9F5] rounded-[32px] p-5 sm:p-7 shadow-2xl border border-[#D6A84F]/30 relative my-auto">
          {/* Logo Header */}
          <div className="text-center mb-3">
            <Link to="/" className="inline-block mb-1">
              <img
                src="/assets/navbar-logo.png"
                alt="PESHAWARS REAL ESTATE"
                className="h-8 sm:h-9 w-auto mx-auto object-contain drop-shadow"
              />
            </Link>

            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#022C22] tracking-tight">
              Create Account
            </h2>
            <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 font-medium">
              Join us and explore the best properties in Peshawar
            </p>
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div className="mb-3 p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium animate-in fade-in">
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5">
            {/* Full Name */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <User className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs sm:text-sm text-[#102A24] placeholder-gray-400 focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all"
                required
              />
            </div>

            {/* Email Address */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs sm:text-sm text-[#102A24] placeholder-gray-400 focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all"
                required
              />
            </div>

            {/* Phone Number */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number"
                className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs sm:text-sm text-[#102A24] placeholder-gray-400 focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-9 pr-9 py-2 bg-white rounded-xl border border-gray-200 text-xs sm:text-sm text-[#102A24] placeholder-gray-400 focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#064E3B]"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                className="w-full pl-9 pr-9 py-2 bg-white rounded-xl border border-gray-200 text-xs sm:text-sm text-[#102A24] placeholder-gray-400 focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#064E3B]"
              >
                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Terms and Conditions */}
            <label className="flex items-start space-x-2 cursor-pointer text-[11px] text-[#64748B] pt-0.5 leading-snug">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-3.5 h-3.5 text-[#064E3B] rounded border-gray-300 focus:ring-[#064E3B] mt-0.5"
                required
              />
              <span>
                I agree to the{' '}
                <Link to="/terms-and-conditions" className="font-semibold text-[#047857] hover:underline">
                  Terms
                </Link>{' '}
                &{' '}
                <Link to="/privacy-policy" className="font-semibold text-[#047857] hover:underline">
                  Privacy Policy
                </Link>
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white font-heading font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg hover:scale-[1.01] disabled:opacity-70 disabled:pointer-events-none mt-1"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          {/* Links Footer */}
          <div className="mt-3.5 pt-2.5 border-t border-gray-200/80 flex flex-col items-center space-y-1 text-xs">
            <p className="text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#064E3B] hover:text-[#D6A84F] transition-colors">
                Sign In
              </Link>
            </p>

            <Link
              to="/"
              className="inline-flex items-center space-x-1.5 font-bold text-gray-500 hover:text-[#064E3B] transition-colors pt-0.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

