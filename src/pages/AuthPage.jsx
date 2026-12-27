import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Scissors, ShieldCheck, UserCheck } from 'lucide-react';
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
      password: regPassword || 'eropasilver2026',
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
    <div className="flex min-h-screen flex-col justify-between bg-[#FAF8F5] p-4 text-[#1C1821] sm:p-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between pb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-[#DFD8CE] bg-white px-4 py-2 text-xs font-semibold text-[#1C1821] transition hover:border-[#4A1259]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#645D6E]">
          <ShieldCheck className="h-4 w-4 text-[#4A1259]" />
          <span>Portal Resmi Eropa Silver</span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-4">
        <div className="grid w-full overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-sm lg:grid-cols-12">
          {/* Left Editorial Showcase Panel */}
          <div className="flex flex-col justify-between gap-6 border-b border-[#E8E2D9] bg-[#F4F0EA] p-7 sm:p-10 lg:col-span-5 lg:border-r lg:border-b-0">
            <div className="flex flex-col gap-5">
              <div className="inline-flex w-fit items-center gap-2.5 rounded-xl border border-[#E4DDD3] bg-white px-3 py-1.5">
                <img
                  src="/images/logo/logo_48x48.png"
                  alt="Logo Eropa Silver"
                  className="h-6 w-6 rounded-md object-contain"
                />
                <span className="font-serif text-sm font-bold tracking-widest text-[#1C1821] uppercase">
                  Eropa Silver
                </span>
              </div>

              <h1 className="font-serif text-3xl font-semibold leading-tight text-[#1C1821] sm:text-4xl">
                {mode === 'register'
                  ? 'Pesan perhiasan perak dan pantau potong rantai.'
                  : 'Masuk ke akun Eropa Silver Anda.'}
              </h1>

              <p className="text-sm leading-relaxed text-[#5B5366]">
                {mode === 'register'
                  ? 'Daftar member untuk memesan perhiasan perak siap pakai, mengajukan potong rantai per gram, dan melihat nota transaksi.'
                  : 'Pantau status potong rantai, unggah bukti transfer, atau buka meja kasir dan laporan penjualan toko.'}
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E4DDD3] bg-white">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAE4DC]">
                <img
                  src="/images/jewelry/klg-01.jpeg"
                  alt="Koleksi Kalung Model Italy Eropa Silver"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A1259]">
                  <Scissors className="h-3.5 w-3.5" />
                  <span>Potong rantai sesuai ukuran</span>
                </span>
                <span className="font-semibold text-[#645D6E]">Rp 30rb–35rb/gr</span>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="flex flex-col justify-center bg-white p-7 text-[#1C1821] sm:p-11 lg:col-span-7">
            <div className="mx-auto flex w-full max-w-md flex-col gap-5">
              <div className="text-center">
                <h2 className="font-serif text-3xl font-semibold text-[#1C1821]">
                  {mode === 'register' ? 'Daftar Akun Member' : 'Masuk Akun'}
                </h2>
                <p className="mt-1 text-xs text-[#645D6E]">
                  {mode === 'register'
                    ? 'Buat akun member untuk memesan perhiasan dan mengajukan potong rantai'
                    : 'Peran Pelanggan, Kasir, dan Pemilik Toko dikenali otomatis dari email'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] p-1">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'login' ? 'bg-white text-[#4A1259] shadow-xs' : 'text-[#645D6E]'
                  }`}
                >
                  Masuk Akun
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'register' ? 'bg-white text-[#4A1259] shadow-xs' : 'text-[#645D6E]'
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
                      className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1821] placeholder-[#8C8398] outline-none focus:border-[#4A1259] focus:bg-white"
                    />
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Nama Belakang"
                      className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1821] placeholder-[#8C8398] outline-none focus:border-[#4A1259] focus:bg-white"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="Alamat Email"
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1821] placeholder-[#8C8398] outline-none focus:border-[#4A1259] focus:bg-white"
                  />
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="Nomor Telepon atau WhatsApp"
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1821] placeholder-[#8C8398] outline-none focus:border-[#4A1259] focus:bg-white"
                  />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Buat Kata Sandi"
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1821] placeholder-[#8C8398] outline-none focus:border-[#4A1259] focus:bg-white"
                  />

                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#645D6E]">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="h-4 w-4 rounded border-[#DFD8CE] accent-[#4A1259]"
                    />
                    <span>Saya menyetujui Syarat dan Ketentuan Eropa Silver</span>
                  </label>

                  <button
                    type="submit"
                    className="mt-1 w-full rounded-xl bg-[#4A1259] py-3 text-sm font-semibold text-white transition hover:bg-[#3A0D47]"
                  >
                    Buat Akun Member
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="loginEmail" className="text-xs font-bold text-[#1C1821]">
                      Alamat Email
                    </label>
                    <input
                      id="loginEmail"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1821] placeholder-[#8C8398] outline-none focus:border-[#4A1259] focus:bg-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="loginPassword" className="text-xs font-bold text-[#1C1821]">
                      Kata Sandi
                    </label>
                    <input
                      id="loginPassword"
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1821] placeholder-[#8C8398] outline-none focus:border-[#4A1259] focus:bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-1 w-full rounded-xl bg-[#4A1259] py-3 text-sm font-semibold text-white transition hover:bg-[#3A0D47]"
                  >
                    Masuk ke Dashboard
                  </button>

                  <div className="rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-[#4A1259]">
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Pilih Cepat Akun Pengujian (Sandi: eropasilver2026)</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => fillDemoAccount('paril@gmail.com')}
                        className="rounded-lg border border-[#DFD8CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C1821] transition hover:border-[#4A1259] hover:text-[#4A1259]"
                      >
                        Pelanggan
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemoAccount('rina.kasir@eropasilver.id')}
                        className="rounded-lg border border-[#DFD8CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C1821] transition hover:border-[#4A1259] hover:text-[#4A1259]"
                      >
                        Kasir
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemoAccount('owner@eropasilver.id')}
                        className="rounded-lg border border-[#DFD8CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C1821] transition hover:border-[#4A1259] hover:text-[#4A1259]"
                      >
                        Owner
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <p className="text-center text-xs text-[#645D6E]">
                {mode === 'register' ? 'Sudah punya akun member? ' : 'Belum punya akun member? '}
                <button
                  type="button"
                  onClick={() => setMode(mode === 'register' ? 'login' : 'register')}
                  className="font-bold text-[#4A1259] hover:underline"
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
