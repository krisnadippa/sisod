'use client';

import React, { useState } from 'react';
import { Icon } from './Icons';
import { RoleType } from '../lib/types';

export interface NavChild {
  id: string;
  label: string;
  icon: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  children?: NavChild[];
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  {
    id: 'master',
    label: 'Master Data',
    icon: 'database',
    children: [
      { id: 'master-tahun', label: 'Tahun Ajaran', icon: 'calendar' },
      { id: 'master-guru', label: 'Data Guru', icon: 'users' },
      { id: 'master-kelas', label: 'Data Kelas', icon: 'school' },
      { id: 'master-siswa', label: 'Data Siswa', icon: 'list' },
      { id: 'master-mapel', label: 'Mata Pelajaran', icon: 'book' },
    ],
  },
  {
    id: 'kurikulum',
    label: 'Kurikulum & Jadwal',
    icon: 'calendar',
    children: [
      { id: 'kurikulum-jadwal', label: 'Jadwal Mengajar', icon: 'clock' },
      { id: 'kurikulum-kalender', label: 'Kalender Akademik', icon: 'calendar' },
    ],
  },
  {
    id: 'perangkat',
    label: 'Perangkat Ajar',
    icon: 'book',
    children: [
      { id: 'perangkat-create', label: 'Upload Perangkat', icon: 'plus-circle' },
      { id: 'perangkat-list', label: 'Daftar & Review', icon: 'list' },
      { id: 'perangkat-rekap', label: 'Rekap Kelengkapan', icon: 'check-circle' },
    ],
  },
  {
    id: 'kbm',
    label: 'Kegiatan Belajar',
    icon: 'clipboard',
    children: [
      { id: 'kbm-input', label: 'Input Jurnal & Absen', icon: 'plus-circle' },
      { id: 'kbm-riwayat', label: 'Riwayat Jurnal', icon: 'list' },
      { id: 'kbm-presensi', label: 'Rekap Presensi Siswa', icon: 'check-circle' },
    ],
  },
  {
    id: 'penilaian',
    label: 'Penilaian & Rapor',
    icon: 'award',
    children: [
      { id: 'nilai-bobot', label: 'Bobot Penilaian', icon: 'settings' },
      { id: 'nilai-input', label: 'Input Nilai Siswa', icon: 'plus-circle' },
      { id: 'nilai-rapor', label: 'Leger & Rapor', icon: 'list' },
    ],
  },
  {
    id: 'kepegawaian',
    label: 'Kepegawaian Guru',
    icon: 'users',
    children: [
      { id: 'pegawai-presensi', label: 'Presensi Guru', icon: 'clock' },
      { id: 'pegawai-izin', label: 'Izin & Pengganti', icon: 'calendar' },
      { id: 'pegawai-supervisi', label: 'Supervisi Akademik', icon: 'check-circle' },
    ],
  },
  {
    id: 'keuangan',
    label: 'Keuangan Sekolah',
    icon: 'clipboard',
    children: [
      { id: 'keuangan-spp', label: 'Tagihan & SPP Siswa', icon: 'list' },
      { id: 'keuangan-gaji', label: 'Gaji & Tunjangan Guru', icon: 'users' },
      { id: 'keuangan-laporan', label: 'Laporan Keuangan', icon: 'chart' },
    ],
  },
  { id: 'pengumuman', label: 'Pengumuman', icon: 'book' },
  { id: 'laporan', label: 'Laporan', icon: 'chart' },
  { id: 'settings', label: 'Pengaturan', icon: 'settings' },
];

export const GURU_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard Guru', icon: 'dashboard' },
  {
    id: 'kurikulum',
    label: 'Jadwal & Kalender',
    icon: 'calendar',
    children: [
      { id: 'kurikulum-jadwal', label: 'Jadwal Mengajar Saya', icon: 'clock' },
      { id: 'kurikulum-kalender', label: 'Kalender Akademik', icon: 'calendar' },
    ],
  },
  {
    id: 'perangkat',
    label: 'Perangkat Ajar',
    icon: 'book',
    children: [
      { id: 'perangkat-create', label: 'Upload Perangkat', icon: 'plus-circle' },
      { id: 'perangkat-list', label: 'Perangkat Saya', icon: 'list' },
    ],
  },
  {
    id: 'kbm',
    label: 'Kegiatan Belajar',
    icon: 'clipboard',
    children: [
      { id: 'kbm-input', label: 'Input Jurnal & Absen', icon: 'plus-circle' },
      { id: 'kbm-riwayat', label: 'Riwayat Jurnal Saya', icon: 'list' },
      { id: 'kbm-presensi', label: 'Presensi Siswa', icon: 'check-circle' },
    ],
  },
  {
    id: 'penilaian',
    label: 'Penilaian & Rapor',
    icon: 'award',
    children: [
      { id: 'nilai-input', label: 'Input Nilai Siswa', icon: 'plus-circle' },
      { id: 'nilai-rapor', label: 'Rapor & Sikap Siswa', icon: 'list' },
    ],
  },
  {
    id: 'kepegawaian',
    label: 'Kepegawaian Saya',
    icon: 'users',
    children: [
      { id: 'pegawai-presensi', label: 'Presensi Saya', icon: 'clock' },
      { id: 'pegawai-izin', label: 'Pengajuan Izin / Cuti', icon: 'calendar' },
      { id: 'pegawai-supervisi', label: 'Hasil Supervisi', icon: 'check-circle' },
    ],
  },
];

export const ORTU_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Ringkasan Anak', icon: 'dashboard' },
  { id: 'ortu-absensi', label: 'Laporan Absensi', icon: 'clock' },
  { id: 'ortu-nilai', label: 'Laporan Nilai & Rapor', icon: 'award' },
  { id: 'ortu-sikap', label: 'Sikap & Perkembangan', icon: 'users' },
  { id: 'ortu-jadwal', label: 'Jadwal & Kalender', icon: 'calendar' },
];

export function Sidebar({
  role,
  activeRoute,
  onNavigate,
  collapsed,
  mobileOpen,
  onCloseMobile,
  schoolName,
  onResetDemo,
}: {
  role: RoleType;
  activeRoute: string;
  onNavigate: (route: string) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  schoolName: string;
  onResetDemo: () => void;
}) {
  const navItems =
    role === 'Guru'
      ? GURU_NAV_ITEMS
      : role === 'Orang Tua'
      ? ORTU_NAV_ITEMS
      : ADMIN_NAV_ITEMS;
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    perangkat: true,
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isGroupActive = (item: NavItem) =>
    item.id === activeRoute || item.children?.some((c) => c.id === activeRoute);

  const handleSelect = (id: string) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-200/80 flex flex-col transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center gap-3 border-b border-slate-100 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Icon name="school" className="w-5 h-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900 truncate">
                SIM-Guru SD
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {schoolName}
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 px-3 py-3 overflow-y-auto no-scrollbar">
          {!collapsed && (
            <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Menu
            </div>
          )}

          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const hasChildren = !!item.children?.length;
              const groupActive = isGroupActive(item);
              const isOpen = openGroups[item.id] || groupActive;

              if (!hasChildren) {
                const active = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition cursor-pointer ${
                      active
                        ? 'bg-blue-50 text-blue-600 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <Icon
                      name={item.icon}
                      className={`w-[18px] h-[18px] shrink-0 ${
                        active ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              }

              return (
                <div key={item.id}>
                  <button
                    onClick={() => {
                      if (collapsed && item.children?.[0]) {
                        handleSelect(item.children[0].id);
                      } else {
                        toggleGroup(item.id);
                      }
                    }}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13.5px] transition cursor-pointer ${
                      groupActive
                        ? 'bg-blue-50/70 text-blue-600 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        name={item.icon}
                        className={`w-[18px] h-[18px] shrink-0 ${
                          groupActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && (
                      <Icon
                        name={isOpen ? 'chevron-down' : 'chevron-right'}
                        className="w-4 h-4 text-slate-400 shrink-0"
                      />
                    )}
                  </button>

                  {!collapsed && isOpen && (
                    <div className="mt-0.5 ml-5 pl-3 border-l border-slate-200 space-y-0.5">
                      {item.children!.map((child) => {
                        const childActive = activeRoute === child.id;
                        return (
                          <button
                            key={child.id}
                            onClick={() => handleSelect(child.id)}
                            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[13px] transition cursor-pointer ${
                              childActive
                                ? 'bg-blue-50 text-blue-600 font-semibold'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
                            }`}
                          >
                            <Icon
                              name={child.icon}
                              className={`w-3.5 h-3.5 shrink-0 ${
                                childActive ? 'text-blue-600' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{child.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 shrink-0 space-y-1">
          <button
            onClick={onResetDemo}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer"
            title="Reset Data Demo"
          >
            <Icon name="refresh" className="w-4 h-4 text-slate-400 shrink-0" />
            {!collapsed && <span>Reset Data Demo</span>}
          </button>
          <button
            onClick={() => handleSelect('dashboard')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="Sign Out"
          >
            <Icon name="logout" className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
