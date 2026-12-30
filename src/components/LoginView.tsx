import { FormEvent, useState } from 'react';
import { AlertCircle, Check, Eye, EyeOff, Loader2, Lock, Mail, Phone, User } from 'lucide-react';
import { AppUser, Village } from '../types';
import { IMAGE_ASSETS } from '../data/seedData';
import { AquaTraceLogo } from './AquaTraceLogo';
import { ResilientImage } from './ResilientImage';
import { useLanguage } from '../i18n/LanguageContext';

interface LoginViewProps {
  villages: Village[];
  onLogin: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; user?: AppUser; error?: string }> | { ok: boolean; user?: AppUser; error?: string };
  onRegister: (input: {
    fullName: string;
    email: string;
    phone: string;
    villageName: string;
    password: string;
  }) => Promise<{ ok: boolean; user?: AppUser; error?: string }> | { ok: boolean; user?: AppUser; error?: string };
}

export function LoginView({ villages, onLogin, onRegister }: LoginViewProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regVillage, setRegVillage] = useState(villages[0]?.name ?? 'Puttalam Town');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await onLogin(email.trim(), password);
      if (!res.ok) setError(res.error || 'Invalid email or password.');
      else setError('');
    } catch {
      setError('Unable to reach server. Please check that MySQL and the API server are running.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (regName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await onRegister({
        fullName: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        villageName: regVillage,
        password: regPassword,
      });
      if (!res.ok) setError(res.error || 'Could not create account.');
      else setError('');
    } catch {
      setError('Unable to reach server. Please check that MySQL and the API server are running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="aq-bg-sky-wash flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
      <div className="aq-fade-up grid w-full max-w-4xl overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-2xl shadow-[#06253c]/15 lg:grid-cols-12">
        {/* Left Visual Split Panel (DARK Ocean Photo + Brand Mission) */}
        <div className="relative hidden overflow-hidden bg-[#041426] p-9 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <ResilientImage
            src={IMAGE_ASSETS.waterRipples}
            alt="Deep ocean water ripples"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#041426]/92 via-[#073152]/85 to-[#085c63]/78"
          />
          <div className="relative">
            <div className="flex items-center gap-2.5">
              <span className="aq-logo-glow inline-flex items-center justify-center">
                <AquaTraceLogo className="h-10 w-10" />
              </span>
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                AquaTrace
              </span>
            </div>
            <h2 className="font-display mt-8 text-2xl font-bold leading-snug text-white">
              {t.login.leftTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sky-100/85">
              {t.login.leftDesc}
            </p>
          </div>

          <ul className="relative space-y-3 text-xs text-sky-100/90">
            {t.login.leftBullets.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-300">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Clean Light Form Panel */}
        <div className="p-7 sm:p-9 lg:col-span-7">
          <div className="text-center lg:text-left">
            <div className="mb-3 flex justify-center lg:hidden">
              <AquaTraceLogo className="h-11 w-11" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#06253c]">
              {mode === 'login' ? t.login.signInTitle : t.login.registerTitle}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {mode === 'login'
                ? t.login.signInSubtitle
                : t.login.registerSubtitle}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-sky-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-[#0284c7] to-[#0d9488] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#06253c]'
              }`}
            >
              {t.login.tabSignIn}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-gradient-to-r from-[#0284c7] to-[#0d9488] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#06253c]'
              }`}
            >
              {t.login.tabRegister}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="aq-alert-in mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-[#06253c]">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@aquatrace.lk"
                    className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-[#06253c]">
                  Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="aq-input-light h-11 w-full rounded-lg pl-10 pr-11 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-sky-50 hover:text-[#06253c]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="aq-btn-glow inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#06253c] via-[#0284c7] to-[#0d9488] py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-80"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-[#06253c]">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. M. D. Dilshan Perera"
                    className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-[#06253c]">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="dilshan@email.com"
                    className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-phone" className="block text-sm font-medium text-[#06253c]">
                    Phone <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="077 000 0000"
                      className="aq-input-light h-11 w-full rounded-lg pl-9 pr-3 text-sm"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-village" className="block text-sm font-medium text-[#06253c]">
                    Village <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="reg-village"
                    value={regVillage}
                    onChange={(e) => setRegVillage(e.target.value)}
                    className="aq-input-light mt-1.5 h-11 w-full rounded-lg px-2.5 text-sm"
                  >
                    {villages.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="reg-pw" className="block text-sm font-medium text-[#06253c]">
                  Password (min 6 chars) <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    id="reg-pw"
                    type={showRegPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    minLength={6}
                    className="aq-input-light h-11 w-full rounded-lg pl-10 pr-11 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-sky-50 hover:text-[#06253c]"
                    aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                  >
                    {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="aq-btn-glow inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-80"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Creating Account...
                  </>
                ) : (
                  'Create Resident Account'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
