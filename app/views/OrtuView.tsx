'use client';

import React, { useState } from 'react';
import { useApp } from '../lib/AppContext';
import { printJadwalKelasLandscape, printRaporSiswa } from '../lib/pdfTemplates';
import { Icon } from '../components/Icons';
import { HariType, RoleType } from '../lib/types';

type OrtuTab = 'beranda' | 'absensi' | 'nilai-sikap' | 'jadwal' | 'pengumuman';

const ORTU_TABS: { id: OrtuTab; label: string; icon: string }[] = [
  { id: 'beranda', label: 'Beranda', icon: 'dashboard' },
  { id: 'absensi', label: 'Absensi', icon: 'clock' },
  { id: 'nilai-sikap', label: 'Nilai & Sikap', icon: 'award' },
  { id: 'jadwal', label: 'Jadwal', icon: 'calendar' },
  { id: 'pengumuman', label: 'Pengumuman', icon: 'book' },
];

export function OrtuView({ onRoleChange }: { onRoleChange?: () => void }) {
  const { state, role, setRole, activeSiswaId, setActiveSiswaId } = useApp();
  const [activeTab, setActiveTab] = useState<OrtuTab>('beranda');
  const [filterKatPengumuman, setFilterKatPengumuman] = useState<string>('Semua');

  const pengumumanOrtu = (state.pengumuman ?? []).filter(
    (p) => p.target === 'Semua' || p.target === 'Orang Tua'
  );

  const siswa = state.siswa.find((s) => s.id === activeSiswaId) ?? state.siswa[0];
  if (!siswa) return null;

  const taAktif = state.tahunAjaran.find((t) => t.id === state.settings.tahunAjaranAktifId);
  const kelas = state.kelas.find((k) => k.id === siswa.kelasId);
  const wali = state.guru.find((g) => g.id === kelas?.waliKelasId);
  const catatanWali = state.catatanWali.find((c) => c.siswaId === siswa.id);

  // Absensi anak
  const riwayatAbsen = state.jurnal
    .map((j) => {
      const rec = j.presensiSiswa.find((p) => p.siswaId === siswa.id);
      if (!rec) return null;
      const mapel = state.mapel.find((m) => m.id === j.mapelId);
      const guru = state.guru.find((g) => g.id === j.guruId);
      return {
        id: j.id,
        tanggal: j.tanggal,
        mapel: mapel?.nama ?? '-',
        guru: guru?.nama ?? '-',
        materi: j.materi,
        status: rec.status,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const hadir = riwayatAbsen.filter((r) => r.status === 'Hadir').length;
  const sakit = riwayatAbsen.filter((r) => r.status === 'Sakit').length;
  const izin = riwayatAbsen.filter((r) => r.status === 'Izin').length;
  const alpa = riwayatAbsen.filter((r) => r.status === 'Alpa').length;
  const pctHadir =
    riwayatAbsen.length > 0 ? Math.round((hadir / riwayatAbsen.length) * 100) : 100;

  const nilaiAnak = state.nilai.filter((n) => n.siswaId === siswa.id);
  const rataRata =
    nilaiAnak.length > 0
      ? Math.round(nilaiAnak.reduce((acc, n) => acc + n.nilaiAkhir, 0) / nilaiAnak.length)
      : 0;
  const jadwalKelas = state.jadwal.filter((j) => j.kelasId === siswa.kelasId);

  const neoCard =
    'border-2 border-[#18191F] rounded-2xl shadow-[4px_4px_0px_#18191F]';
  const neoBtn =
    'border-2 border-[#18191F] rounded-xl font-bold shadow-[2px_2px_0px_#18191F] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition cursor-pointer';

  return (
    <div className="min-h-screen bg-[#FAF5F0] text-[#18191F] pb-24 md:pb-12">
      {/* Top Bar (Desktop: full nav, Mobile: compact header) */}
      <header className="sticky top-0 z-30 bg-white border-b-2 border-[#18191F]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FFBD12] border-2 border-[#18191F] shadow-[2px_2px_0px_#18191F] flex items-center justify-center shrink-0">
              <Icon name="school" className="w-5 h-5 text-[#18191F]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight truncate">
                Portal Orang Tua
              </div>
              <div className="text-[11px] font-medium text-slate-500 truncate">
                {state.settings.namaSekolah}
              </div>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5">
            {ORTU_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 text-xs rounded-xl font-bold border-2 transition cursor-pointer ${
                    active
                      ? 'bg-[#FFBD12] text-[#18191F] border-[#18191F] shadow-[2px_2px_0px_#18191F]'
                      : 'bg-transparent border-transparent text-slate-600 hover:bg-[#FAF5F0] hover:text-[#18191F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Selectors */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={activeSiswaId}
              onChange={(e) => setActiveSiswaId(e.target.value)}
              className="h-8 px-2.5 rounded-xl border-2 border-[#18191F] bg-[#FFF4CC] text-xs font-bold text-[#18191F] focus:outline-none cursor-pointer max-w-[125px] sm:max-w-[170px]"
            >
              {state.siswa
                .filter((s) => s.aktif)
                .map((s) => {
                  const kls = state.kelas.find((k) => k.id === s.kelasId);
                  return (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({kls?.nama})
                    </option>
                  );
                })}
            </select>

            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value as RoleType);
                onRoleChange?.();
              }}
              className="h-8 px-2 rounded-xl border-2 border-[#18191F] bg-white text-xs font-bold text-[#18191F] focus:outline-none cursor-pointer"
              title="Ganti Simulasi Peran"
            >
              <option value="Administrator">Admin</option>
              <option value="Kepala Sekolah">Kepsek</option>
              <option value="Guru">Guru</option>
              <option value="Orang Tua">Ortu</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content Area (Dedicated Page per Menu) */}
      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* PAGE 1: BERANDA */}
        {activeTab === 'beranda' && (
          <div className="space-y-6">
            {/* Hero Profile Card */}
            <div className={`${neoCard} p-5 sm:p-7 bg-white`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#00C6AE] border-2 border-[#18191F] shadow-[3px_3px_0px_#18191F] flex items-center justify-center text-2xl font-extrabold text-[#18191F] shrink-0">
                    {siswa.nama.charAt(0)}
                  </div>
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFBD12] border-2 border-[#18191F] text-[11px] font-extrabold mb-1.5">
                      TA {taAktif?.nama} • {taAktif?.semester}
                    </span>
                    <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                      {siswa.nama}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
                      Kelas <strong>{kelas?.nama ?? '-'}</strong> • NISN {siswa.nisn} • Wali:{' '}
                      <strong>{wali?.nama ?? '-'}</strong>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => printRaporSiswa(state, siswa)}
                  className={`${neoBtn} bg-[#18191F] text-white px-4 py-2.5 text-xs flex items-center justify-center gap-2 shrink-0`}
                >
                  <Icon name="download" className="w-4 h-4" />
                  Download Rapor (PDF)
                </button>
              </div>
            </div>

            {/* 4 Colorful Neo-Brutalist Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => setActiveTab('absensi')}
                className={`${neoCard} p-4 text-left bg-[#00C6AE] hover:-translate-y-0.5 transition cursor-pointer`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide">Kehadiran</span>
                  <span className="px-2 py-0.5 rounded-full bg-white border-2 border-[#18191F] text-[11px] font-extrabold">
                    {pctHadir}%
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold">{hadir} Hadir</div>
                <div className="text-xs font-semibold mt-1 opacity-90">
                  S:{sakit} • I:{izin} • A:{alpa}
                </div>
              </button>

              <button
                onClick={() => setActiveTab('nilai-sikap')}
                className={`${neoCard} p-4 text-left bg-[#FFBD12] hover:-translate-y-0.5 transition cursor-pointer`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide">Rata-rata</span>
                  <span className="px-2 py-0.5 rounded-full bg-white border-2 border-[#18191F] text-[11px] font-extrabold">
                    {nilaiAnak.length} Mapel
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold">{rataRata || '-'}</div>
                <div className="text-xs font-semibold mt-1 opacity-90">Ketuk lihat nilai & sikap</div>
              </button>

              <button
                onClick={() => setActiveTab('nilai-sikap')}
                className={`${neoCard} p-4 text-left bg-[#F95A2C] text-white hover:-translate-y-0.5 transition cursor-pointer`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide">Sikap</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#18191F] text-white text-[11px] font-extrabold">
                    Sekolah
                  </span>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold mt-1">
                  {catatanWali?.sikapDisiplin ?? 'Baik'}
                </div>
                <div className="text-xs font-semibold mt-1 opacity-95">
                  Sosial: {catatanWali?.sikapSosial ?? 'Baik'}
                </div>
              </button>

              <button
                onClick={() => setActiveTab('pengumuman')}
                className={`${neoCard} p-4 text-left bg-[#1947E5] text-white hover:-translate-y-0.5 transition cursor-pointer`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide">Pengumuman</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFBD12] text-[#18191F] border-2 border-[#18191F] text-[11px] font-extrabold">
                    {pengumumanOrtu.length} Info
                  </span>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold mt-1 truncate">
                  {pengumumanOrtu[0]?.kategori ?? 'Sekolah'}
                </div>
                <div className="text-xs font-semibold mt-1 opacity-90 truncate">
                  {pengumumanOrtu[0]?.judul ?? 'Lihat info terbaru'}
                </div>
              </button>
            </div>

            {/* Highlight Pesan Wali Kelas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className={`${neoCard} p-5 bg-[#FFF4CC]`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-extrabold">Pesan Terbaru Wali Kelas</h2>
                  <button
                    onClick={() => setActiveTab('nilai-sikap')}
                    className={`${neoBtn} bg-white px-3 py-1 text-xs`}
                  >
                    Nilai & Sikap →
                  </button>
                </div>
                <p className="text-sm font-medium leading-relaxed bg-white p-4 rounded-xl border-2 border-[#18191F]">
                  &ldquo;
                  {catatanWali?.catatanSikap ||
                    'Ananda mengikuti pelajaran dengan tertib, sopan kepada guru, dan aktif bersama teman.'}
                  &rdquo;
                </p>
              </div>

              <div className={`${neoCard} p-5 bg-white`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-extrabold">Pengumuman Terbaru</h2>
                  <button
                    onClick={() => setActiveTab('pengumuman')}
                    className={`${neoBtn} bg-[#FFBD12] px-3 py-1 text-xs`}
                  >
                    Semua Info →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {pengumumanOrtu.slice(0, 2).map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl border-2 border-[#18191F] bg-[#FAF5F0]"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-full border border-[#18191F] bg-[#00C6AE] text-[10px] font-extrabold">
                          {p.kategori}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">{p.tanggal}</span>
                      </div>
                      <div className="font-extrabold text-sm">{p.judul}</div>
                    </div>
                  ))}
                  {pengumumanOrtu.length === 0 && (
                    <p className="text-sm font-medium text-slate-500">Belum ada pengumuman.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2: ABSENSI */}
        {activeTab === 'absensi' && (
          <div className="space-y-5">
            <div className={`${neoCard} p-5 bg-[#00C6AE]`}>
              <h1 className="text-xl font-extrabold">Laporan Absensi — {siswa.nama}</h1>
              <p className="text-xs sm:text-sm font-semibold mt-0.5">
                Rekap kehadiran harian di Kelas {kelas?.nama ?? '-'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Hadir', val: hadir, bg: 'bg-[#00C6AE]' },
                { label: 'Sakit', val: sakit, bg: 'bg-[#FFBD12]' },
                { label: 'Izin', val: izin, bg: 'bg-[#FFF4CC]' },
                { label: 'Alpa', val: alpa, bg: 'bg-[#F95A2C] text-white' },
              ].map((item) => (
                <div key={item.label} className={`${neoCard} p-4 ${item.bg}`}>
                  <div className="text-xs font-extrabold uppercase">{item.label}</div>
                  <div className="text-2xl font-extrabold mt-1">{item.val} sesi</div>
                </div>
              ))}
            </div>

            <div className={`${neoCard} p-5 bg-white`}>
              <h2 className="text-base font-extrabold mb-4">Riwayat Kehadiran Harian</h2>
              {riwayatAbsen.length === 0 ? (
                <p className="text-sm font-medium text-slate-500 py-6 text-center">
                  Belum ada catatan absensi untuk siswa ini.
                </p>
              ) : (
                <div className="space-y-3">
                  {riwayatAbsen.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl border-2 border-[#18191F] bg-[#FAF5F0]"
                    >
                      <div>
                        <div className="text-sm font-extrabold">
                          {r.mapel} • <span className="text-slate-600 font-semibold">{r.tanggal}</span>
                        </div>
                        <div className="text-xs font-medium text-slate-600 mt-0.5">
                          {r.materi} ({r.guru})
                        </div>
                      </div>
                      <span
                        className={`self-start sm:self-center px-3 py-1 rounded-full border-2 border-[#18191F] text-xs font-extrabold ${
                          r.status === 'Hadir'
                            ? 'bg-[#00C6AE]'
                            : r.status === 'Sakit'
                            ? 'bg-[#FFBD12]'
                            : r.status === 'Izin'
                            ? 'bg-[#FFF4CC]'
                            : 'bg-[#F95A2C] text-white'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PAGE 3: NILAI & SIKAP (DIGABUNG) */}
        {activeTab === 'nilai-sikap' && (
          <div className="space-y-6">
            <div className={`${neoCard} p-5 bg-[#FFBD12] flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
              <div>
                <h1 className="text-xl font-extrabold">Laporan Nilai & Sikap di Sekolah</h1>
                <p className="text-xs sm:text-sm font-semibold mt-0.5">
                  {siswa.nama} • Kelas {kelas?.nama ?? '-'} • Rata-rata Nilai: {rataRata || '-'}
                </p>
              </div>
              <button
                onClick={() => printRaporSiswa(state, siswa)}
                className={`${neoBtn} bg-white px-4 py-2 text-xs`}
              >
                Download Rapor Lengkap (PDF)
              </button>
            </div>

            {/* Bagian Sikap & Perilaku */}
            <div className="space-y-4">
              <h2 className="text-base font-extrabold uppercase tracking-wide">
                A. Sikap, Perilaku & Ekstrakurikuler
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Kedisiplinan',
                    val: catatanWali?.sikapDisiplin ?? 'Baik',
                    desc: 'Ketepatan hadir, kerapian, dan kepatuhan tata tertib.',
                    bg: 'bg-[#00C6AE]',
                  },
                  {
                    title: 'Sikap Sosial',
                    val: catatanWali?.sikapSosial ?? 'Baik',
                    desc: 'Sopan santun, kerjasama kelompok, dan empati.',
                    bg: 'bg-[#FFF4CC]',
                  },
                  {
                    title: 'Tanggung Jawab',
                    val: catatanWali?.sikapTanggungJawab ?? 'Baik',
                    desc: 'Kemandirian tugas dan menjaga perlengkapan belajar.',
                    bg: 'bg-[#F95A2C] text-white',
                  },
                ].map((item) => (
                  <div key={item.title} className={`${neoCard} p-4 ${item.bg}`}>
                    <div className="text-xs font-extrabold uppercase tracking-wide">
                      {item.title}
                    </div>
                    <div className="text-2xl font-extrabold mt-1.5">{item.val}</div>
                    <p className="text-xs font-semibold mt-1.5 opacity-90">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className={`${neoCard} bg-white p-4`}>
                  <div className="text-xs font-extrabold uppercase text-slate-500 mb-2">
                    Catatan Perilaku Harian ({wali?.nama ?? '-'})
                  </div>
                  <p className="text-sm font-medium leading-relaxed bg-[#FAF5F0] p-3.5 rounded-xl border-2 border-[#18191F]">
                    {catatanWali?.catatanSikap ||
                      'Ananda menunjukkan sikap yang baik dan kooperatif selama mengikuti pelajaran.'}
                  </p>
                </div>

                <div className={`${neoCard} bg-white p-4`}>
                  <div className="text-xs font-extrabold uppercase text-slate-500 mb-2">
                    Ekstrakurikuler & Catatan Wali Kelas
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border-2 border-[#18191F] bg-[#FFF4CC] mb-2.5">
                    <span className="text-sm font-extrabold">
                      {catatanWali?.ekstrakurikuler ?? 'Pramuka'}
                    </span>
                    <span className="px-3 py-0.5 rounded-full border-2 border-[#18191F] bg-[#00C6AE] text-xs font-extrabold">
                      Predikat {catatanWali?.predikatEkskul ?? 'A'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-700">
                    {catatanWali?.catatan || 'Terus semangat belajar dan jaga komunikasi.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Bagian Nilai Akademik */}
            <div className="space-y-4">
              <h2 className="text-base font-extrabold uppercase tracking-wide">
                B. Nilai Akademik per Mata Pelajaran
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.mapel.map((m) => {
                  const n = nilaiAnak.find((x) => x.mapelId === m.id);
                  const tuntas = n ? n.nilaiAkhir >= m.kkm : false;
                  return (
                    <div
                      key={m.id}
                      className={`${neoCard} bg-white p-4 flex flex-col justify-between gap-3`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-base font-extrabold">{m.nama}</div>
                          <div className="text-xs font-semibold text-slate-500">KKM: {m.kkm}</div>
                        </div>
                        {n ? (
                          <div className="text-right">
                            <div className="text-2xl font-extrabold">{n.nilaiAkhir}</div>
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full border-2 border-[#18191F] text-[10px] font-extrabold ${
                                tuntas ? 'bg-[#00C6AE]' : 'bg-[#F95A2C] text-white'
                              }`}
                            >
                              {tuntas ? 'Tuntas' : 'Perlu Bimbingan'}
                            </span>
                          </div>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full border-2 border-[#18191F] bg-slate-100 text-[11px] font-bold">
                            Belum Dinilai
                          </span>
                        )}
                      </div>

                      {n && (
                        <>
                          <div className="grid grid-cols-4 gap-2 text-center text-xs">
                            <div className="p-2 rounded-lg border-2 border-[#18191F] bg-[#FAF5F0]">
                              <div className="text-[10px] font-bold text-slate-500">Tugas</div>
                              <div className="font-extrabold">{n.tugas}</div>
                            </div>
                            <div className="p-2 rounded-lg border-2 border-[#18191F] bg-[#FAF5F0]">
                              <div className="text-[10px] font-bold text-slate-500">UH</div>
                              <div className="font-extrabold">{n.uh}</div>
                            </div>
                            <div className="p-2 rounded-lg border-2 border-[#18191F] bg-[#FAF5F0]">
                              <div className="text-[10px] font-bold text-slate-500">PTS</div>
                              <div className="font-extrabold">{n.pts}</div>
                            </div>
                            <div className="p-2 rounded-lg border-2 border-[#18191F] bg-[#FAF5F0]">
                              <div className="text-[10px] font-bold text-slate-500">PAS</div>
                              <div className="font-extrabold">{n.pas}</div>
                            </div>
                          </div>
                          {n.catatan && (
                            <div className="text-xs font-medium bg-[#FFF4CC] p-2.5 rounded-xl border-2 border-[#18191F]">
                              Catatan Guru: {n.catatan}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* PAGE 4: PENGUMUMAN SEKOLAH */}
        {activeTab === 'pengumuman' && (
          <div className="space-y-5">
            <div className={`${neoCard} p-5 bg-[#F95A2C] text-white`}>
              <h1 className="text-xl font-extrabold">Pengumuman Sekolah</h1>
              <p className="text-xs sm:text-sm font-semibold mt-0.5 opacity-95">
                Informasi resmi dari Admin & Kepala Sekolah {state.settings.namaSekolah}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {['Semua', 'Umum', 'Akademik', 'Keuangan', 'Kegiatan'].map((kat) => (
                <button
                  key={kat}
                  onClick={() => setFilterKatPengumuman(kat)}
                  className={`${neoBtn} px-3.5 py-1.5 text-xs ${
                    filterKatPengumuman === kat ? 'bg-[#FFBD12]' : 'bg-white'
                  }`}
                >
                  {kat}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {pengumumanOrtu
                .filter((p) =>
                  filterKatPengumuman === 'Semua' ? true : p.kategori === filterKatPengumuman
                )
                .map((p) => (
                  <div key={p.id} className={`${neoCard} bg-white p-5 space-y-2.5`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-0.5 rounded-full border-2 border-[#18191F] text-xs font-extrabold ${
                            p.kategori === 'Keuangan'
                              ? 'bg-[#FFBD12]'
                              : p.kategori === 'Akademik'
                              ? 'bg-[#00C6AE]'
                              : p.kategori === 'Kegiatan'
                              ? 'bg-[#1947E5] text-white'
                              : 'bg-[#FFF4CC]'
                          }`}
                        >
                          {p.kategori}
                        </span>
                        <span className="text-xs font-bold text-slate-500">{p.tanggal}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-500">Oleh: {p.penulis}</span>
                    </div>
                    <h2 className="text-lg font-extrabold">{p.judul}</h2>
                    <p className="text-sm font-medium text-slate-700 leading-relaxed bg-[#FAF5F0] p-3.5 rounded-xl border-2 border-[#18191F]">
                      {p.isi}
                    </p>
                  </div>
                ))}
              {pengumumanOrtu.filter((p) =>
                filterKatPengumuman === 'Semua' ? true : p.kategori === filterKatPengumuman
              ).length === 0 && (
                <div className={`${neoCard} bg-white p-8 text-center text-sm font-bold text-slate-500`}>
                  Belum ada pengumuman pada kategori ini.
                </div>
              )}
            </div>
          </div>
        )}

        {/* PAGE 5: JADWAL & KALENDER */}
        {activeTab === 'jadwal' && (
          <div className="space-y-5">
            <div
              className={`${neoCard} p-5 bg-[#1947E5] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
            >
              <div>
                <h1 className="text-xl font-extrabold">Jadwal Kelas {kelas?.nama} & Agenda</h1>
                <p className="text-xs sm:text-sm font-semibold mt-0.5 opacity-90">
                  Blok jadwal Senin–Sabtu (siap cetak landscape untuk ditempel di rumah)
                </p>
              </div>
              <button
                onClick={() => printJadwalKelasLandscape(state, siswa)}
                className={`${neoBtn} bg-[#FFBD12] text-[#18191F] px-4 py-2 text-xs flex items-center gap-2 self-start sm:self-center`}
              >
                <Icon name="download" className="w-4 h-4" />
                Download Jadwal (PDF Landscape)
              </button>
            </div>

            {/* Blok Hari Senin - Sabtu ke Bawah */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as HariType[]).map(
                (hari) => {
                  const items = jadwalKelas
                    .filter((j) => j.hari === hari)
                    .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));
                  return (
                    <div key={hari} className={`${neoCard} bg-white p-4 flex flex-col`}>
                      <div className="px-3 py-2 rounded-xl bg-[#18191F] text-white font-extrabold text-sm tracking-wide uppercase text-center mb-3">
                        {hari}
                      </div>
                      {items.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center py-6 text-xs font-semibold text-slate-400 bg-[#FAF5F0] rounded-xl border-2 border-dashed border-slate-300">
                          Tidak ada jadwal
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {items.map((j) => {
                            const m = state.mapel.find((x) => x.id === j.mapelId);
                            const g = state.guru.find((x) => x.id === j.guruId);
                            return (
                              <div
                                key={j.id}
                                className="p-3 rounded-xl border-2 border-[#18191F] bg-[#FFF4CC]"
                              >
                                <div className="inline-block px-2 py-0.5 rounded-full bg-white border border-[#18191F] text-[10px] font-extrabold text-[#1947E5] mb-1">
                                  {j.jamMulai} - {j.jamSelesai}
                                </div>
                                <div className="text-sm font-extrabold text-[#18191F]">
                                  {m?.nama ?? '-'}
                                </div>
                                <div className="text-xs font-semibold text-slate-600 mt-0.5">
                                  {g?.nama ?? '-'}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>

            {/* Kalender Akademik */}
            <div className={`${neoCard} bg-white p-5`}>
              <h2 className="text-base font-extrabold mb-4">Kalender Akademik Sekolah</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {state.kalender.map((k) => (
                  <div
                    key={k.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border-2 border-[#18191F] bg-[#FAF5F0]"
                  >
                    <div>
                      <div className="text-sm font-extrabold">{k.judul}</div>
                      <div className="text-xs font-semibold text-slate-500">{k.tanggal}</div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border-2 border-[#18191F] text-xs font-extrabold ${
                        k.kategori === 'Libur' ? 'bg-[#F95A2C] text-white' : 'bg-[#00C6AE]'
                      }`}
                    >
                      {k.kategori}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navbar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-[#18191F] px-2 py-1.5">
        <div className="grid grid-cols-5 gap-1">
          {ORTU_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl border-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#FFBD12] text-[#18191F] border-[#18191F] shadow-[2px_2px_0px_#18191F]'
                    : 'bg-transparent border-transparent text-slate-500'
                }`}
              >
                <Icon name={tab.icon} className="w-4 h-4" />
                <span className="text-[10px] font-extrabold mt-0.5">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
