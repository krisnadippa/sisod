'use client';

import React from 'react';
import { Icon } from './Icons';
import { useApp } from '../lib/AppContext';
import { RoleType } from '../lib/types';

export function Topbar({
  collapsed,
  onToggleSidebar,
  onToggleMobile,
  onRoleChange,
}: {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onToggleMobile: () => void;
  onRoleChange?: () => void;
}) {
  const {
    state,
    role,
    setRole,
    activeGuruId,
    setActiveGuruId,
    activeSiswaId,
    setActiveSiswaId,
  } = useApp();
  const taAktif = state.tahunAjaran.find((t) => t.id === state.settings.tahunAjaranAktifId);
  const activeGuru = state.guru.find((g) => g.id === activeGuruId) ?? state.guru[0];
  const activeSiswa = state.siswa.find((s) => s.id === activeSiswaId) ?? state.siswa[0];

  const displayName =
    role === 'Administrator'
      ? 'Admin Sekolah'
      : role === 'Kepala Sekolah'
      ? state.settings.kepalaSekolah
      : role === 'Guru'
      ? activeGuru?.nama ?? 'Guru'
      : activeSiswa
      ? `${activeSiswa.namaOrtu} (Ortu)`
      : 'Orang Tua';

  const displaySub =
    role === 'Orang Tua' && activeSiswa
      ? `Wali dari ${activeSiswa.nama}`
      : role;

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 lg:px-6 flex items-center justify-between gap-4 transition-all duration-200 ${
        collapsed ? 'lg:left-[76px]' : 'lg:left-[260px]'
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobile}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          aria-label="Menu"
        >
          <Icon name="menu" className="w-5 h-5" />
        </button>
        <button
          onClick={onToggleSidebar}
          className="hidden lg:inline-flex p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle sidebar"
        >
          <Icon name="menu" className="w-5 h-5" />
        </button>

        {taAktif && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-medium text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            TA {taAktif.nama} • Semester {taAktif.semester}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Simulasi Role Switcher agar alur antar peran terlihat jelas */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1">
          <span className="hidden sm:inline text-[11px] font-medium text-slate-400">
            Simulasi Peran:
          </span>
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value as RoleType);
              onRoleChange?.();
            }}
            className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="Administrator">Administrator</option>
            <option value="Kepala Sekolah">Kepala Sekolah</option>
            <option value="Guru">Guru</option>
            <option value="Orang Tua">Orang Tua Siswa</option>
          </select>
          {role === 'Guru' && (
            <select
              value={activeGuruId}
              onChange={(e) => setActiveGuruId(e.target.value)}
              className="text-xs text-blue-600 font-medium bg-transparent border-l border-slate-200 pl-2 focus:outline-none cursor-pointer max-w-[150px]"
            >
              {state.guru
                .filter((g) => g.aktif && g.jabatan !== 'Kepala Sekolah')
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.nama}
                  </option>
                ))}
            </select>
          )}
          {role === 'Orang Tua' && (
            <select
              value={activeSiswaId}
              onChange={(e) => setActiveSiswaId(e.target.value)}
              className="text-xs text-blue-600 font-medium bg-transparent border-l border-slate-200 pl-2 focus:outline-none cursor-pointer max-w-[160px]"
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
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-2.5 pl-2">
          <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 font-bold text-sm flex items-center justify-center border border-blue-100">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-[13px] font-semibold text-slate-800 max-w-[170px] truncate">
              {displayName}
            </div>
            <div className="text-[11px] text-slate-400 truncate max-w-[170px]">{displaySub}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
