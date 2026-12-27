import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, RotateCcw, Search, ShoppingBag, Store, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatMonthYearId } from '../utils/dateUtils';

export default function BentoShell({
  roleLabel,
  navGroups,
  activeNav,
  onSelectNav,
  sideCtaLabel,
  onSideCta,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  greetingTitle,
  greetingSubtitle,
  notificationCount = 0,
  onNotificationClick,
  onOpenCart,
  children,
}) {
  const { session, logout, resetDemoData, cartItemsCount } = useStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (session?.fullName || 'ES')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex flex-col gap-6">
        <Link to="/" className="flex items-center gap-3 rounded-xl p-1 transition hover:bg-[#EAE4DC]">
          <img
            src="/images/logo/logo_64x64.png"
            alt="Eropa Silver"
            className="h-10 w-10 rounded-xl border border-[#E4DDD3] bg-white p-1 object-contain"
          />
          <div className="min-w-0">
            <p className="truncate font-serif text-base font-bold tracking-wider text-[#1C1821]">
              EROPA SILVER
            </p>
            <p className="truncate text-xs font-medium text-[#645D6E]">{roleLabel}</p>
          </div>
        </Link>

        <nav className="flex flex-col gap-5" aria-label="Navigasi Dashboard">
          {navGroups.map((grp) => (
            <div key={grp.title} className="flex flex-col gap-1">
              <span className="px-3 text-[10px] font-bold tracking-widest text-[#8C8398] uppercase">
                {grp.title}
              </span>
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectNav(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                      isActive
                        ? 'border border-[#DECDE6] bg-white font-bold text-[#4A1259] shadow-xs'
                        : 'border border-transparent font-medium text-[#5B5366] hover:bg-[#EAE4DC]/70 hover:text-[#1C1821]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {Icon && (
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#4A1259]' : 'text-[#8C8398]'}`} />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? 'bg-[#4A1259] text-white'
                            : 'bg-[#E8E2D9] text-[#4A4354]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-2.5">
        {sideCtaLabel && (
          <button
            type="button"
            onClick={() => {
              onSideCta?.();
              setMobileOpen(false);
            }}
            className="w-full rounded-xl bg-[#4A1259] px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-[#3A0D47]"
          >
            {sideCtaLabel}
          </button>
        )}
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD8CE] bg-white px-3 py-2 text-xs font-semibold text-[#5B5366] transition hover:border-[#4A1259] hover:text-[#1C1821]"
        >
          <Store className="h-3.5 w-3.5" />
          <span>Beranda Etalase</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] p-2 sm:p-4 lg:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1440px] overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-sm">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#E8E2D9] bg-[#F4F0EA] p-4 lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
            <aside className="relative z-10 flex w-72 flex-col border-r border-[#E8E2D9] bg-[#F4F0EA] p-5">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="mb-3 self-end rounded-lg p-1.5 text-[#645D6E] hover:bg-[#EAE4DC] hover:text-[#1C1821]"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-5 bg-[#FAF8F5]/60 p-4 sm:p-6">
          {/* Top Bar */}
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-[220px] flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka navigasi"
                className="rounded-xl border border-[#DFD8CE] bg-white p-2.5 text-[#1C1821] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-[#DFD8CE] bg-white px-4 py-2.5 focus-within:border-[#4A1259]">
                <Search className="h-4 w-4 shrink-0 text-[#8C8398]" />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  placeholder={searchPlaceholder || 'Cari data...'}
                  className="w-full bg-transparent text-sm text-[#1C1821] placeholder-[#948CA0] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onOpenCart && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="flex items-center gap-2 rounded-xl border border-[#DFD8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1821] transition hover:border-[#4A1259]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#4A1259]" />
                  <span>Keranjang</span>
                  <span className="rounded-full bg-[#4A1259] px-2 py-0.5 text-[11px] font-bold text-white">
                    {cartItemsCount}
                  </span>
                </button>
              )}

              <span className="hidden rounded-xl border border-[#E8E2D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#5B5366] sm:inline-flex">
                {formatMonthYearId()}
              </span>

              <button
                type="button"
                onClick={resetDemoData}
                title="Reset data ke kondisi awal"
                className="flex items-center gap-1.5 rounded-xl border border-[#DFD8CE] bg-white px-3 py-2 text-xs font-semibold text-[#645D6E] transition hover:border-[#4A1259] hover:text-[#1C1821]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              {onNotificationClick && (
                <button
                  type="button"
                  onClick={onNotificationClick}
                  title="Antrean aktif"
                  className="relative rounded-xl border border-[#DFD8CE] bg-white p-2.5 text-[#4A1259] transition hover:border-[#4A1259]"
                >
                  <Bell className="h-4 w-4" />
                  {notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4A1259] px-1 text-[10px] font-bold text-white">
                      {notificationCount}
                    </span>
                  )}
                </button>
              )}

              <div className="flex items-center gap-2.5 rounded-xl border border-[#E4DDD3] bg-white py-1.5 pr-3 pl-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4A1259] text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="hidden text-xs font-semibold text-[#1C1821] sm:inline">
                  {session?.fullName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar akun"
                  className="rounded-lg p-1 text-red-600 transition hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </header>

          {/* Greeting */}
          <div className="flex flex-col gap-0.5">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1821] sm:text-4xl">
              {greetingTitle}
            </h1>
            <p className="text-sm text-[#645D6E]">{greetingSubtitle}</p>
          </div>

          {/* Content */}
          <div className="flex flex-col gap-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
