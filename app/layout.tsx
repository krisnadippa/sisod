import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from './lib/AppContext';

export const metadata: Metadata = {
  title: 'SIM-Guru SD — Manajemen Administrasi Guru & Portal Orang Tua',
  description:
    'Sistem Manajemen Administrasi Guru Sekolah Dasar terintegrasi: Jadwal, Perangkat Ajar, Jurnal & Presensi, Penilaian & Sikap, Keuangan SPP & Gaji, Pengumuman, dan Portal Orang Tua.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
  },
  openGraph: {
    title: 'SIM-Guru SD — Manajemen Administrasi Guru & Portal Orang Tua',
    description:
      'Pantau perangkat ajar, jurnal & absensi harian, nilai & sikap siswa, keuangan SPP, jadwal pelajaran, dan pengumuman sekolah dalam satu sistem terpadu.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'SIM-Guru SD',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SIM-Guru SD — Manajemen Administrasi Guru & Portal Orang Tua',
    description:
      'Sistem Administrasi Guru SD & Portal Orang Tua terpadu: Absensi, Nilai & Sikap, Jadwal, Keuangan SPP, dan Pengumuman Sekolah.',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-[#F8FAFC] text-slate-900 font-sans">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
