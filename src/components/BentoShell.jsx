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
        <Link to="/" className="flex items-center gap-3 rounded-xl p-1 transition hover:bg-[#1D1B27]">
          <img
            src="/images/logo/logo_64x64.png"
            alt="Eropa Silver"
            className="h-10 w-10 rounded-xl bg-[#252233] p-1 object-contain"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-wide text-[#F8F7FC]">Eropa Silver</p>
            <p className="truncate text-xs font-medium text-[#CE93D8]">{roleLabel}</p>
          </div>
        </Link>

        <nav className="flex flex-col gap-5" aria-label="Navigasi Dashboard">
          {navGroups.map((grp) => (
            <div key={grp.title} className="flex flex-col gap-1.5">
              <span className="px-3 text-[10px] font-bold tracking-widest text-[#726B87] uppercase">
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
                        ? 'border border-[#3A3256] bg-[#242133] font-bold text-white shadow-sm'
                        : 'border border-transparent font-medium text-[#A7A0BA] hover:bg-[#1D1B27] hover:text-[#F8F7FC]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {Icon && (
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#CE93D8]' : 'text-[#726B87]'}`} />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge !== null && (
                      <span className="rounded-full bg-[#6A1B9A]/40 px-2 py-0.5 text-[11px] font-bold text-[#E1BEE7]">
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
            className="lavender-pill-gradient w-full rounded-xl px-4 py-3 text-center text-sm font-bold text-[#181424] shadow-lg transition hover:brightness-105"
          >
            {sideCtaLabel}
          </button>
        )}
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-xs font-semibold text-[#A7A0BA] transition hover:border-[#AB47BC]/60 hover:text-white"
        >
          <Store className="h-3.5 w-3.5" />
          <span>Beranda Etalase</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0F0E14] p-2 sm:p-4 lg:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1440px] overflow-hidden rounded-3xl border border-[#2E2A40] bg-[#16151E] shadow-2xl">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#262336] bg-[#13121A] p-4 lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
            <aside className="relative z-10 flex w-72 flex-col border-r border-[#2E2A40] bg-[#13121A] p-5">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="mb-3 self-end rounded-lg p-1.5 text-[#A7A0BA] hover:bg-[#252233] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-6">
          {/* Top Bar */}
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-[220px] flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka navigasi"
                className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] p-2.5 text-[#F8F7FC] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full border border-[#2E2A40] bg-[#1D1B27] px-4 py-2.5 focus-within:border-[#AB47BC]">
                <Search className="h-4 w-4 shrink-0 text-[#726B87]" />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  placeholder={searchPlaceholder || 'Cari data...'}
                  className="w-full bg-transparent text-sm text-[#F8F7FC] placeholder-[#726B87] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onOpenCart && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="flex items-center gap-2 rounded-full border border-[#2E2A40] bg-[#1D1B27] px-3.5 py-2 text-xs font-semibold text-[#F8F7FC] transition hover:border-[#AB47BC]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#CE93D8]" />
                  <span>Keranjang</span>
                  <span className="rounded-full bg-[#8E24AA] px-2 py-0.5 text-[11px] font-bold text-white">
                    {cartItemsCount}
                  </span>
                </button>
              )}

              <span className="hidden rounded-full border border-[#2E2A40] bg-[#1D1B27] px-3.5 py-2 text-xs font-semibold text-[#D4D7DF] sm:inline-flex">
                {formatMonthYearId()}
              </span>

              <button
                type="button"
                onClick={resetDemoData}
                title="Reset data ke kondisi awal"
                className="flex items-center gap-1.5 rounded-full border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-xs font-semibold text-[#A7A0BA] transition hover:border-[#AB47BC] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              {onNotificationClick && (
                <button
                  type="button"
                  onClick={onNotificationClick}
                  title="Antrean aktif"
                  className="relative rounded-full border border-[#8E24AA]/60 bg-[#1D1B27] p-2.5 text-[#E1BEE7] transition hover:bg-[#252233]"
                >
                  <Bell className="h-4 w-4" />
                  {notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#AB47BC] px-1 text-[10px] font-bold text-white">
                      {notificationCount}
                    </span>
                  )}
                </button>
              )}

              <div className="flex items-center gap-2.5 rounded-full border border-[#AB47BC]/40 bg-[#242133] py-1.5 pr-3 pl-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8E24AA] text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="hidden text-xs font-semibold text-[#F8F7FC] sm:inline">
                  {session?.fullName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar akun"
                  className="rounded-full p-1 text-[#F87171] transition hover:bg-[#1D1B27]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </header>

          {/* Greeting */}
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{greetingTitle}</h1>
            <p className="text-sm font-medium text-[#A7A0BA] sm:text-base">{greetingSubtitle}</p>
          </div>

          {/* Content */}
          <div className="flex flex-col gap-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
