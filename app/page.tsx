'use client';

import React, { useState } from 'react';
import { useApp } from './lib/AppContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './views/DashboardView';
import { MasterView } from './views/MasterView';
import { KurikulumView } from './views/KurikulumView';
import { PerangkatView } from './views/PerangkatView';
import { KbmView } from './views/KbmView';
import { PenilaianView } from './views/PenilaianView';
import { KepegawaianView } from './views/KepegawaianView';
import { KeuanganView } from './views/KeuanganView';
import { LaporanView } from './views/LaporanView';
import { PengumumanView } from './views/PengumumanView';
import { SettingsView } from './views/SettingsView';
import { OrtuView } from './views/OrtuView';

export default function Home() {
  const { state, role, toasts, resetDemo } = useApp();
  const [activeRoute, setActiveRoute] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderView = () => {
    if (activeRoute === 'dashboard') {
      return <DashboardView onNavigate={setActiveRoute} />;
    }
    if (activeRoute.startsWith('master-')) {
      return <MasterView subRoute={activeRoute} />;
    }
    if (activeRoute.startsWith('kurikulum-')) {
      return <KurikulumView subRoute={activeRoute} />;
    }
    if (activeRoute.startsWith('perangkat-')) {
      return <PerangkatView subRoute={activeRoute} onNavigate={setActiveRoute} />;
    }
    if (activeRoute.startsWith('kbm-')) {
      return <KbmView subRoute={activeRoute} onNavigate={setActiveRoute} />;
    }
    if (activeRoute.startsWith('nilai-')) {
      return <PenilaianView subRoute={activeRoute} />;
    }
    if (activeRoute.startsWith('pegawai-')) {
      return <KepegawaianView subRoute={activeRoute} />;
    }
    if (activeRoute.startsWith('keuangan-')) {
      return <KeuanganView subRoute={activeRoute} />;
    }
    if (activeRoute === 'pengumuman') {
      return <PengumumanView />;
    }
    if (activeRoute === 'laporan') {
      return <LaporanView />;
    }
    if (activeRoute === 'settings') {
      return <SettingsView />;
    }
    return <DashboardView onNavigate={setActiveRoute} />;
  };

  if (role === 'Orang Tua') {
    return (
      <>
        <OrtuView onRoleChange={() => setActiveRoute('dashboard')} />
        {toasts.length > 0 && (
          <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm">
            {toasts.map((t) => (
              <div
                key={t.id}
                className="px-4 py-3 rounded-xl shadow-lg text-xs font-semibold border bg-slate-800 text-white border-slate-700"
              >
                {t.message}
              </div>
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar
        role={role}
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        schoolName={state.settings.namaSekolah}
        onResetDemo={resetDemo}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[260px]'
        }`}
      >
        <Topbar
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((c) => !c)}
          onToggleMobile={() => setMobileOpen((m) => !m)}
          onRoleChange={() => setActiveRoute('dashboard')}
        />

        <main className="flex-1 pt-20 sm:pt-22 px-4 sm:px-6 lg:px-7 pb-8 max-w-[1440px] w-full mx-auto">
          {renderView()}
        </main>
      </div>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 rounded-xl shadow-lg text-xs font-semibold border ${
                t.type === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : t.type === 'warning'
                  ? 'bg-amber-500 text-white border-amber-400'
                  : 'bg-slate-800 text-white border-slate-700'
              }`}
            >
              {t.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
