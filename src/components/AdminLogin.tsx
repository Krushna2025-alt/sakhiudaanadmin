import React, { useState } from 'react';
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Megaphone,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { AdminUser } from '../types/admin';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
}

const DEFAULT_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@sakhiudaan.org';
const DEFAULT_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'sakhi@2026';

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      email.trim().toLowerCase() === DEFAULT_EMAIL.toLowerCase() &&
      password === DEFAULT_PASSWORD
    ) {
      onLoginSuccess({
        email: email.trim(),
        name: 'Sakhi Udaan Admin',
        role: 'Super Admin',
        loggedInAt: new Date().toISOString(),
      });
      return;
    }

    setError('Invalid admin credentials. Use the configured Sakhi Udaan admin email & password.');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle brand ambient glow on white */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-rose-100/80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-purple-100/70 blur-3xl" />

      <main className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xl shadow-slate-200/70 relative z-10">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-purple-800 via-rose-600 to-pink-600 p-8 flex flex-col justify-between gap-8 text-white">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-lg shadow-rose-950/20 shrink-0 flex items-center justify-center">
                <img
                  src="/sakhi-udaan-logo.png"
                  alt="Sakhi Udaan logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold text-white border border-white/25">
                <span>SAKHI UDAAN CONTROL</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Admin Panel &amp; Brand Ads Hub
            </h1>
            <p className="text-xs text-rose-50 leading-relaxed">
              Manage the entire Sakhi Udaan platform, publish paid brand &amp; product
              advertisements for custom durations, and track company sponsorship emails in one
              central command center.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20">
              <Megaphone className="w-4 h-4 text-white shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-white">Paid Brand Advertisements</p>
                <p className="text-[11px] text-rose-50/90">
                  Schedule brand banners on Sakhi Udaan for 7, 15, or 30 days with revenue tracking.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20">
              <Sparkles className="w-4 h-4 text-white shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-white">Company Mail Inbox</p>
                <p className="text-[11px] text-rose-50/90">
                  Read sponsorship emails from companies &amp; convert inquiries directly into live ads.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 bg-white flex flex-col justify-center space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
              Authorized Access Only
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">Sign in as Super Admin</h2>
            <p className="text-xs text-slate-600 mt-1">
              Manage brand campaigns, sponsorship inquiries, pricing plans, and platform controls.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                <span>Admin Email</span>
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@sakhiudaan.org"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                <span>Password</span>
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-sm shadow-md shadow-rose-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter Admin Panel</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <p className="font-bold text-slate-800">Admin Login Credentials:</p>
            <p className="break-words">
              Email: <span className="text-rose-700 font-semibold font-mono">{DEFAULT_EMAIL}</span>{' '}
              &nbsp;|&nbsp; Password:{' '}
              <span className="text-rose-700 font-semibold font-mono">{DEFAULT_PASSWORD}</span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
