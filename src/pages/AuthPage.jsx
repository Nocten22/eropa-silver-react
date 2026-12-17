import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AuthPage({ defaultMode = 'login' }) {
  const { login, registerMember, notify } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState(defaultMode);
  const [loginEmail, setLoginEmail] = useState('paril@gmail.com');
  const [loginPassword, setLoginPassword] = useState('eropasilver2026');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const res = login(loginEmail, loginPassword);
    if (!res.ok) {
      notify('Gagal Masuk', res.message, 'warning');
      return;
    }
    navigate(res.account.dashboardPath || '/pelanggan');
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!agreeTerms) {
      notify('Persetujuan Diperlukan', 'Silakan centang persetujuan syarat dan ketentuan.', 'warning');
      return;
    }
    const res = registerMember({
      firstName,
      lastName,
      email: regEmail,
      phone: regPhone,
      password: regPassword || 'perak925',
    });
    if (res.ok) {
      navigate('/pelanggan');
    }
  };

  const fillDemoAccount = (email) => {
    setMode('login');
    setLoginEmail(email);
    setLoginPassword('eropasilver2026');
  };

  return (
    <div
      className="flex min-h-screen flex-col justify-between p-4 sm:p-8"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, #8E24AA 0%, #4A0E78 55%, #2A0448 100%)',
      }}
    >
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between pb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#F3E5F5]">
          <ShieldCheck className="h-4 w-4 text-[#E1BEE7]" />
          <span>Portal Resmi Eropa Silver</span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-4">
        <div className="grid w-full overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-12">
          {/* Left Silk Artwork Panel */}
          <div className="relative flex min-h-[280px] flex-col justify-center overflow-hidden bg-[#3B0764] p-8 text-white sm:p-10 lg:col-span-5 lg:min-h-[640px]">
            <img
              src="/images/auth-silk.png"
              alt="Tekstur Sutra Ungu Eropa Silver"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(29,4,51,0.55) 0%, rgba(42,5,72,0.48) 50%, rgba(29,4,51,0.75) 100%)',
              }}
            />

            <div className="relative z-10 flex flex-col gap-5">
              <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-[#E1BEE7]/35 bg-white/15 px-3.5 py-1.5 backdrop-blur-md">
                <img
                  src="/images/logo/logo_48x48.png"
                  alt="Logo Eropa Silver"
                  className="h-6 w-6 rounded-md object-contain"
                />
                <span className="text-xs font-extrabold tracking-widest text-white uppercase">
                  Eropa Silver
                </span>
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
                {mode === 'register'
                  ? 'Mulai Perjalanan Perak Elegan Anda'
                  : 'Selamat Datang Kembali di Eropa Silver'}
              </h1>

              <p className="text-sm leading-relaxed text-[#F3E5F5]">
                {mode === 'register'
                  ? 'Temukan koleksi perhiasan perak 925 siap pakai serta layanan potong rantai per gram yang dihitung ulang transparan oleh kasir.'
                  : 'Masuk untuk menjelajahi katalog, memantau status potong rantai, atau mengelola operasional kasir dan laporan toko.'}
              </p>
            </div>
          </div>

          {/* Right White Form Panel */}
          <div className="flex flex-col justify-center bg-white p-7 text-[#181424] sm:p-11 lg:col-span-7">
            <div className="mx-auto flex w-full max-w-md flex-col gap-5">
              <div className="text-center">
                <h2 className="text-2xl font-extrabold text-[#181424]">
                  {mode === 'register' ? 'Daftar Akun Member' : 'Masuk Akun'}
                </h2>
                <p className="mt-1 text-xs text-[#6B657E]">
                  {mode === 'register'
                    ? 'Buat akun member untuk memesan perhiasan dan mengajukan potong rantai'
                    : 'Peran Pelanggan, Kasir, dan Pemilik Toko dikenali otomatis dari email'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F3EFF8] p-1">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'login' ? 'bg-white text-[#6A1B9A] shadow-sm' : 'text-[#6B657E]'
                  }`}
                >
                  Masuk Akun
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'register' ? 'bg-white text-[#6A1B9A] shadow-sm' : 'text-[#6B657E]'
                  }`}
                >
                  Daftar Member
                </button>
              </div>

              {mode === 'register' ? (
                <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Nama Depan"
                      className="rounded-xl border border-[#E5E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#181424] placeholder-[#6B657E] outline-none focus:border-[#8E24AA] focus:bg-white"
                    />
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Nama Belakang"
                      className="rounded-xl border border-[#E5E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#181424] placeholder-[#6B657E] outline-none focus:border-[#8E24AA] focus:bg-white"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="Alamat Email"
                    className="rounded-xl border border-[#E5E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#181424] placeholder-[#6B657E] outline-none focus:border-[#8E24AA] focus:bg-white"
                  />
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="Nomor Telepon atau WhatsApp"
                    className="rounded-xl border border-[#E5E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#181424] placeholder-[#6B657E] outline-none focus:border-[#8E24AA] focus:bg-white"
                  />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Buat Kata Sandi"
                    className="rounded-xl border border-[#E5E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#181424] placeholder-[#6B657E] outline-none focus:border-[#8E24AA] focus:bg-white"
                  />

                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#6B657E]">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 accent-[#6A1B9A]"
                    />
                    <span>Saya menyetujui Syarat dan Ketentuan Eropa Silver</span>
                  </label>

                  <button
                    type="submit"
                    className="purple-love-gradient mt-1 w-full rounded-xl py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110"
                  >
                    Buat Akun Member
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="loginEmail" className="text-xs font-bold text-[#181424]">
                      Alamat Email
                    </label>
                    <input
                      id="loginEmail"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="rounded-xl border border-[#E5E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#181424] placeholder-[#6B657E] outline-none focus:border-[#8E24AA] focus:bg-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="loginPassword" className="text-xs font-bold text-[#181424]">
                      Kata Sandi
                    </label>
                    <input
                      id="loginPassword"
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="rounded-xl border border-[#E5E1EE] bg-[#F7F6FA] px-4 py-3 text-sm text-[#181424] placeholder-[#6B657E] outline-none focus:border-[#8E24AA] focus:bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="purple-love-gradient mt-1 w-full rounded-xl py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110"
                  >
                    Masuk ke Dashboard
                  </button>

                  <div className="rounded-2xl border border-[#E5E1EE] bg-[#F7F6FA] p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-[#6A1B9A]">
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Pilih Cepat Akun Pengujian (Sandi: eropasilver2026)</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => fillDemoAccount('paril@gmail.com')}
                        className="rounded-lg border border-[#E5E1EE] bg-white px-2.5 py-1.5 text-xs font-bold text-[#181424] transition hover:border-[#8E24AA] hover:text-[#6A1B9A]"
                      >
                        Pelanggan
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemoAccount('rina.kasir@eropasilver.id')}
                        className="rounded-lg border border-[#E5E1EE] bg-white px-2.5 py-1.5 text-xs font-bold text-[#181424] transition hover:border-[#8E24AA] hover:text-[#6A1B9A]"
                      >
                        Kasir
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemoAccount('owner@eropasilver.id')}
                        className="rounded-lg border border-[#E5E1EE] bg-white px-2.5 py-1.5 text-xs font-bold text-[#181424] transition hover:border-[#8E24AA] hover:text-[#6A1B9A]"
                      >
                        Owner
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E5E1EE]" />
                <span className="text-[11px] font-bold text-[#948CA6]">ATAU</span>
                <div className="h-px flex-1 bg-[#E5E1EE]" />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    notify('Masuk Cepat', 'Gunakan akun member atau pilihan cepat di atas untuk simulasi.', 'info')
                  }
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#E5E1EE] bg-white py-2.5 text-xs font-semibold text-[#181424] transition hover:bg-[#F7F6FA]"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#6A1B9A]" />
                  <span>Akun Google</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    notify('Masuk Cepat', 'Gunakan akun member atau pilihan cepat di atas untuk simulasi.', 'info')
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#111116] py-2.5 text-xs font-semibold text-white transition hover:bg-[#252233]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#CE93D8]" />
                  <span>Akun Apple</span>
                </button>
              </div>

              <p className="text-center text-xs text-[#6B657E]">
                {mode === 'register' ? 'Sudah punya akun member? ' : 'Belum punya akun member? '}
                <button
                  type="button"
                  onClick={() => setMode(mode === 'register' ? 'login' : 'register')}
                  className="font-bold text-[#6A1B9A] hover:underline"
                >
                  {mode === 'register' ? 'Masuk di sini' : 'Daftar Member'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
