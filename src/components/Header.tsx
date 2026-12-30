import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppUser, AppView } from '../types';
import { AquaTraceLogo } from './AquaTraceLogo';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

interface HeaderProps {
  currentView: AppView;
  currentUser: AppUser | null;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export function Header({ currentView, currentUser, onNavigate, onLogout }: HeaderProps) {
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'report', label: t.nav.report },
    { id: 'emergency', label: t.nav.emergency },
    { id: 'track', label: t.nav.track },
    { id: 'about', label: t.nav.about },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryActionLabel =
    currentUser?.role === 'officer'
      ? t.nav.officerPanel
      : currentUser?.role === 'resident'
        ? t.nav.signOut
        : t.nav.signIn;

  const handlePrimaryAction = () => {
    if (currentUser?.role === 'officer') {
      handleSelect('officer');
    } else if (currentUser?.role === 'resident') {
      onLogout();
      setMobileOpen(false);
    } else {
      handleSelect('login');
    }
  };

  return (
    <header
      className={`aq-navbar-bg sticky top-0 z-40 border-b border-cyan-400/20 backdrop-blur-lg ${
        scrolled ? 'aq-navbar-scrolled' : ''
      }`}
    >
      <div
        className="h-[3px] w-full bg-gradient-to-r from-[#0ea5e9] via-[#22d3ee] to-[#14b8a6]"
        aria-hidden="true"
      />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:gap-6 lg:px-10">
        {/* Zone 1: Animated Logo with soft cyan aura + crisp brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="aq-press font-display inline-flex cursor-pointer items-center gap-2.5 text-xl font-bold tracking-tight whitespace-nowrap shrink-0 transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          <span className="aq-logo-glow inline-flex items-center justify-center shrink-0">
            <AquaTraceLogo className="h-9 w-9 shrink-0" />
          </span>
          <span className="bg-gradient-to-r from-white via-sky-100 to-teal-300 bg-clip-text text-transparent">
            AquaTrace
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden items-center gap-4 lg:gap-6 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-active={active ? 'true' : 'false'}
                onClick={() => handleSelect(item.id)}
                className={`aq-nav-link aq-press cursor-pointer py-1 text-[13px] lg:text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 ${
                  active
                    ? 'text-white font-semibold drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]'
                    : 'text-sky-100/78 hover:text-cyan-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language switcher + glowing primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="hidden items-center rounded-lg border border-cyan-400/25 bg-[#041a30]/80 p-0.5 md:inline-flex"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  aria-pressed={active}
                  title={opt.label}
                  className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold leading-none whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-300 ${
                    active
                      ? 'bg-gradient-to-r from-[#0284c7] to-[#0d9488] text-white shadow-[0_0_10px_-2px_rgba(34,211,238,0.5)]'
                      : 'text-sky-100/70 hover:text-cyan-200'
                  }`}
                >
                  {opt.short}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`aq-btn-glow hidden cursor-pointer rounded-lg px-3.5 lg:px-4.5 py-2 text-[13px] lg:text-sm font-semibold text-white whitespace-nowrap shrink-0 md:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
              currentView === 'officer' || currentView === 'login'
                ? 'border border-cyan-300/45 bg-gradient-to-r from-[#0369a1] via-[#0891b2] to-[#0f766e] shadow-[0_0_18px_-4px_rgba(34,211,238,0.5)]'
                : 'border border-cyan-300/30 bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] shadow-[0_6px_18px_-6px_rgba(6,182,212,0.55)]'
            }`}
          >
            {primaryActionLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="aq-press inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-cyan-400/20 text-sky-100 hover:bg-cyan-400/10 md:hidden focus-visible:outline-2 focus-visible:outline-cyan-400"
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            aria-expanded={mobileOpen}
          >
            <span className={`inline-flex transition-transform duration-200 ${mobileOpen ? 'rotate-90' : 'rotate-0'}`}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </span>
          </button>
        </div>
      </div>

      {/* Smooth Animated Mobile Navigation Drawer */}
      <div className="aq-drawer md:hidden" data-open={mobileOpen ? 'true' : 'false'} aria-hidden={!mobileOpen}>
        <div className="aq-drawer-inner">
          <div className="border-t border-cyan-400/20 bg-[#051629]/98 px-6 py-4 backdrop-blur-lg">
            <div
              role="group"
              aria-label="Language switcher"
              className="mb-3 grid grid-cols-3 gap-1.5 rounded-lg border border-cyan-400/20 bg-[#041a30]/90 p-1"
            >
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={() => setLang(opt.code)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-md px-2 py-2 text-center text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-[#0284c7] to-[#0d9488] text-white'
                        : 'text-sky-100/75 hover:bg-cyan-400/10 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const active = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={() => handleSelect(item.id)}
                    className={`aq-press cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                      active
                        ? 'bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/30'
                        : 'text-sky-100/80 hover:bg-cyan-400/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={handlePrimaryAction}
                className="aq-btn-glow mt-2 cursor-pointer rounded-lg bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(6,182,212,0.5)]"
              >
                {primaryActionLabel}
              </button>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
