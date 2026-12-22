'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '../lib/AppContext';
import { Badge, Button, Card, TextInput } from '../components/ui';
import { Icon } from '../components/Icons';

export function DashboardView({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { state, role, activeGuruId, updateSettings } = useApp();
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(state.settings.targetKelengkapanBulanan));
  const [today, setToday] = useState('2026-12-22');
  const [todayLabel, setTodayLabel] = useState('Selasa, 22 Desember 2026');

  useEffect(() => {
    const t = window.setTimeout(() => {
      const now = new Date();
      setToday(now.toLocaleDateString('en-CA'));
      setTodayLabel(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      );
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  if (role === 'Guru') {
    const guru = state.guru.find((g) => g.id === activeGuruId) ?? state.guru[0];
    const jadwalSaya = state.jadwal.filter((j) => j.guruId === activeGuruId);
    const perangkatSaya = state.perangkat.filter((p) => p.guruId === activeGuruId);
    const perangkatOk = perangkatSaya.filter((p) => p.status === 'Disetujui').length;
    const perangkatRevisi = perangkatSaya.filter((p) => p.status === 'Revisi').length;
    const jurnalSaya = state.jurnal.filter((j) => j.guruId === activeGuruId);
    const waliKelas = state.kelas.find((k) => k.waliKelasId === activeGuruId);
    const siswaBinaan = waliKelas
      ? state.siswa.filter((s) => s.kelasId === waliKelas.id).length
      : 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-slate-900">
              Dashboard Guru
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Selamat bertugas, <strong className="text-slate-700">{guru?.nama}</strong>
              {waliKelas ? ` • Wali Kelas ${waliKelas.nama}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => onNavigate('kbm-input')}>
              <Icon name="plus-circle" className="w-4 h-4" />
              Input Jurnal & Absen
            </Button>
            <Button size="sm" variant="outline" onClick={() => onNavigate('perangkat-create')}>
              Upload Perangkat
            </Button>
          </div>
        </div>

        {/* 4 KPI Cards Guru */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => onNavigate('kurikulum-jadwal')}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-blue-300 transition cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Icon name="clock" className="w-[18px] h-[18px]" />
            </div>
            <div className="text-xs text-slate-500 font-medium">Jadwal Mengajar Saya</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{jadwalSaya.length} Sesi</div>
            <div className="text-[11px] text-slate-400 mt-1">Minggu berjalan</div>
          </button>

          <button
            onClick={() => onNavigate('perangkat-list')}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-blue-300 transition cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <Icon name="check-circle" className="w-[18px] h-[18px]" />
            </div>
            <div className="text-xs text-slate-500 font-medium">Perangkat Disetujui</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {perangkatOk}/{perangkatSaya.length}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {perangkatRevisi > 0 ? `${perangkatRevisi} perlu revisi` : 'Semua aman'}
            </div>
          </button>

          <button
            onClick={() => onNavigate('kbm-riwayat')}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-blue-300 transition cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Icon name="clipboard" className="w-[18px] h-[18px]" />
            </div>
            <div className="text-xs text-slate-500 font-medium">Jurnal Mengajar Saya</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{jurnalSaya.length}</div>
            <div className="text-[11px] text-slate-400 mt-1">Total sesi tercatat</div>
          </button>

          <button
            onClick={() => onNavigate('nilai-rapor')}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-blue-300 transition cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
              <Icon name="users" className="w-[18px] h-[18px]" />
            </div>
            <div className="text-xs text-slate-500 font-medium">
              {waliKelas ? `Wali Kelas ${waliKelas.nama}` : 'Guru Mapel'}
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {waliKelas ? `${siswaBinaan} Siswa` : 'Aktif'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {waliKelas ? 'Kelola nilai & sikap siswa' : 'Input nilai mapel'}
            </div>
          </button>
        </div>

        {/* Jadwal Saya & Perangkat Saya */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-bold text-slate-900">Jadwal Mengajar Saya</h2>
              <button
                onClick={() => onNavigate('kurikulum-jadwal')}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Lihat semua
              </button>
            </div>
            {jadwalSaya.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">Belum ada jadwal mengajar.</p>
            ) : (
              <div className="space-y-2.5">
                {jadwalSaya.map((j) => {
                  const k = state.kelas.find((x) => x.id === j.kelasId);
                  const m = state.mapel.find((x) => x.id === j.mapelId);
                  return (
                    <div
                      key={j.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          {m?.nama} • Kelas {k?.nama}
                        </div>
                        <div className="text-xs text-slate-400">
                          {j.hari}, {j.jamMulai} - {j.jamSelesai}
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => onNavigate('kbm-input')}>
                        Isi Jurnal
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-bold text-slate-900">Status Perangkat Ajar Saya</h2>
              <button
                onClick={() => onNavigate('perangkat-list')}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Lihat semua
              </button>
            </div>
            {perangkatSaya.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">Belum ada perangkat ajar diunggah.</p>
            ) : (
              <div className="space-y-2.5">
                {perangkatSaya.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">{p.judul}</div>
                      <div className="text-[11px] text-slate-400">{p.jenis}</div>
                    </div>
                    <Badge
                      variant={
                        p.status === 'Disetujui'
                          ? 'green'
                          : p.status === 'Revisi'
                          ? 'red'
                          : 'amber'
                      }
                    >
                      {p.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  const guruAktif = state.guru.filter((g) => g.aktif).length;
  const siswaAktif = state.siswa.filter((s) => s.aktif).length;
  const presensiHadir = state.presensiGuru.filter(
    (p) => p.tanggal === today && (p.status === 'Hadir' || p.status === 'Terlambat')
  ).length;
  const perangkatDisetujui = state.perangkat.filter((p) => p.status === 'Disetujui').length;
  const perangkatPending = state.perangkat.filter((p) => p.status !== 'Disetujui').length;
  const jurnalHariIni = state.jurnal.filter((j) => j.tanggal === today).length;

  const totalPerangkat = Math.max(state.perangkat.length, 1);
  const pctKelengkapan = Math.round((perangkatDisetujui / totalPerangkat) * 100);
  const targetPct = state.settings.targetKelengkapanBulanan;

  // Semi-circle gauge calculation
  const radius = 56;
  const circumference = Math.PI * radius;
  const progress = Math.min(100, Math.max(0, pctKelengkapan));
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const chartData = [
    { month: 'Jul', jurnal: 18, perangkat: 12 },
    { month: 'Agu', jurnal: 34, perangkat: 20 },
    { month: 'Sep', jurnal: 32, perangkat: 22 },
    { month: 'Okt', jurnal: 26, perangkat: 18 },
    { month: 'Nov', jurnal: 45, perangkat: 28 },
    { month: 'Des', jurnal: 20 + state.jurnal.length, perangkat: 10 + perangkatDisetujui },
  ];
  const maxVal = Math.max(...chartData.map((d) => Math.max(d.jurnal, d.perangkat)), 10);

  const kpis = [
    {
      label: 'Total Guru Aktif',
      value: guruAktif,
      sub: `${state.kelas.length} rombel aktif`,
      trend: '100%',
      trendUp: true,
      iconBg: 'bg-blue-50 text-blue-600',
      icon: 'users',
      route: 'master-guru',
    },
    {
      label: 'Total Siswa Aktif',
      value: siswaAktif,
      sub: 'Tahun ajaran berjalan',
      trend: '+4%',
      trendUp: true,
      iconBg: 'bg-emerald-50 text-emerald-600',
      icon: 'school',
      route: 'master-siswa',
    },
    {
      label: 'Guru Hadir Hari Ini',
      value: presensiHadir,
      sub: `dari ${guruAktif} guru`,
      trend: `${Math.round((presensiHadir / Math.max(guruAktif, 1)) * 100)}%`,
      trendUp: true,
      iconBg: 'bg-violet-50 text-violet-600',
      icon: 'clock',
      route: 'pegawai-presensi',
    },
    {
      label: 'Perangkat Disetujui',
      value: perangkatDisetujui,
      sub: `dari ${state.perangkat.length} dokumen`,
      trend: `${pctKelengkapan}%`,
      trendUp: true,
      iconBg: 'bg-emerald-50 text-emerald-600',
      icon: 'check-circle',
      route: 'perangkat-list',
    },
    {
      label: 'Jurnal Hari Ini',
      value: jurnalHariIni,
      sub: '22 Des 2026',
      trend: `${state.jurnal.length} total`,
      trendUp: true,
      iconBg: 'bg-amber-50 text-amber-600',
      icon: 'clipboard',
      route: 'kbm-riwayat',
    },
    {
      label: 'Perlu Review / Revisi',
      value: perangkatPending,
      sub: 'Perangkat ajar',
      trend: perangkatPending > 0 ? 'Pending' : 'Aman',
      trendUp: perangkatPending === 0,
      iconBg: 'bg-rose-50 text-rose-600',
      icon: 'book',
      route: 'perangkat-list',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Selamat datang kembali, <span className="font-medium text-slate-700">{role}</span> •{' '}
            {state.settings.namaSekolah}
          </p>
        </div>
        <div className="text-xs sm:text-sm text-slate-500 font-medium">
          {todayLabel}
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k) => (
          <button
            key={k.label}
            onClick={() => onNavigate(k.route)}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-md transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${k.iconBg}`}>
                <Icon name={k.icon} className="w-[18px] h-[18px]" />
              </div>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  k.trendUp
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {k.trend}
              </span>
            </div>
            <div className="text-xs text-slate-500 font-medium">{k.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{k.value}</div>
            <div className="text-[11px] text-slate-400 mt-1">{k.sub}</div>
          </button>
        ))}
      </div>

      {/* Chart + Target Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                Jurnal Mengajar vs Perangkat Disetujui
              </h2>
              <p className="text-xs text-slate-400">
                Rekap aktivitas administrasi guru semester berjalan
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                Jurnal Mengajar
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                Perangkat Disetujui
              </span>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-3 sm:gap-6 px-2 pt-4 border-b border-slate-100">
            {chartData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1.5 h-40">
                  <div
                    className="w-3.5 sm:w-5 bg-blue-600 rounded-t-md transition-all"
                    style={{ height: `${Math.max(8, (d.jurnal / maxVal) * 100)}%` }}
                    title={`Jurnal: ${d.jurnal}`}
                  />
                  <div
                    className="w-3.5 sm:w-5 bg-emerald-400 rounded-t-md transition-all"
                    style={{ height: `${Math.max(8, (d.perangkat / maxVal) * 100)}%` }}
                    title={`Perangkat: ${d.perangkat}`}
                  />
                </div>
                <span className="text-xs text-slate-400 pb-2">{d.month}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">Target Kelengkapan</h2>
              <p className="text-xs text-slate-400">Bulan Desember 2026</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setTargetInput(String(state.settings.targetKelengkapanBulanan));
                setEditingTarget(!editingTarget);
              }}
            >
              Set Target
            </Button>
          </div>

          {editingTarget && (
            <div className="mt-3 flex items-center gap-2">
              <TextInput
                type="number"
                min={10}
                max={100}
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="h-8 text-xs"
              />
              <Button
                size="sm"
                onClick={() => {
                  const val = Math.min(100, Math.max(10, Number(targetInput) || 90));
                  updateSettings({ targetKelengkapanBulanan: val });
                  setEditingTarget(false);
                }}
              >
                Simpan
              </Button>
            </div>
          )}

          <div className="flex flex-col items-center my-4">
            <svg width="160" height="92" viewBox="0 0 160 92">
              <path
                d="M 24 80 A 56 56 0 0 1 136 80"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 24 80 A 56 56 0 0 1 136 80"
                fill="none"
                stroke="#2563EB"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
              <text
                x="80"
                y="74"
                textAnchor="middle"
                className="fill-slate-900 font-bold text-2xl"
              >
                {pctKelengkapan}%
              </text>
            </svg>
            <p className="text-xs text-slate-500 text-center mt-1">
              {perangkatDisetujui} dari {state.perangkat.length} perangkat ajar disetujui
              (target {targetPct}%)
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
            <div>
              <div className="text-[11px] text-slate-400">Target</div>
              <div className="text-sm font-bold text-slate-800">{targetPct}%</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Disetujui</div>
              <div className="text-sm font-bold text-emerald-600">{perangkatDisetujui}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Menunggu</div>
              <div className="text-sm font-bold text-blue-600">{perangkatPending}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-bold text-slate-900">Jurnal Mengajar Terbaru</h2>
            <button
              onClick={() => onNavigate('kbm-riwayat')}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Lihat semua
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Tanggal</th>
                  <th className="pb-3">Guru</th>
                  <th className="pb-3">Kelas / Mapel</th>
                  <th className="pb-3">Materi</th>
                  <th className="pb-3 text-right">Hadir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.jurnal.slice(0, 5).map((j) => {
                  const guru = state.guru.find((g) => g.id === j.guruId);
                  const kelas = state.kelas.find((k) => k.id === j.kelasId);
                  const mapel = state.mapel.find((m) => m.id === j.mapelId);
                  const hadir = j.presensiSiswa.filter((p) => p.status === 'Hadir').length;
                  return (
                    <tr key={j.id} className="hover:bg-slate-50/70">
                      <td className="py-3 text-xs text-slate-500 whitespace-nowrap">{j.tanggal}</td>
                      <td className="py-3 font-medium text-slate-800">{guru?.nama ?? '-'}</td>
                      <td className="py-3 text-xs text-slate-600">
                        Kelas {kelas?.nama} • {mapel?.kode}
                      </td>
                      <td className="py-3 text-slate-600 max-w-[200px] truncate">{j.materi}</td>
                      <td className="py-3 text-right">
                        <Badge variant="green">
                          {hadir}/{j.presensiSiswa.length}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-bold text-slate-900">Perangkat Ajar Terbaru</h2>
            <button
              onClick={() => onNavigate('perangkat-list')}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Lihat semua
            </button>
          </div>
          <div className="space-y-3">
            {state.perangkat.slice(0, 4).map((p) => {
              const guru = state.guru.find((g) => g.id === p.guruId);
              const badgeVariant =
                p.status === 'Disetujui'
                  ? 'green'
                  : p.status === 'Revisi'
                  ? 'red'
                  : 'amber';
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 truncate">{p.judul}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {guru?.nama} • {p.jenis}
                    </div>
                  </div>
                  <Badge variant={badgeVariant}>{p.status}</Badge>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
