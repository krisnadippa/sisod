import { ImageResponse } from 'next/og';

export const alt = 'SIM-Guru SD — Sistem Manajemen Administrasi Guru & Portal Orang Tua';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%)',
          padding: '56px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '20px',
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: '36px',
              fontWeight: 800,
            }}
          >
            SG
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '30px', fontWeight: 800, color: '#0F172A' }}>
              SIM-Guru SD
            </span>
            <span style={{ fontSize: '18px', color: '#64748B' }}>
              SDN Harapan Nusantara 01 • Sistem Administrasi Sekolah
            </span>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '920px' }}>
          <div
            style={{
              fontSize: '52px',
              fontWeight: 800,
              color: '#0F172A',
              lineHeight: 1.15,
            }}
          >
            Manajemen Administrasi Guru & Portal Orang Tua Terpadu
          </div>
          <div style={{ fontSize: '24px', color: '#475569', lineHeight: 1.4 }}>
            Jadwal Mengajar, Perangkat Ajar, Jurnal & Absensi, Nilai & Sikap, Keuangan SPP,
            serta Pengumuman Sekolah dalam satu sistem terintegrasi.
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div style={{ display: 'flex', gap: '14px' }}>
          {[
            { label: 'Admin & Kepsek', bg: '#DBEAFE', color: '#1D4ED8' },
            { label: 'Portal Guru', bg: '#D1FAE5', color: '#047857' },
            { label: 'Portal Orang Tua', bg: '#FEF3C7', color: '#B45309' },
            { label: 'Cetak Rapor & Jadwal PDF', bg: '#EDE9FE', color: '#6D28D9' },
          ].map((pill) => (
            <div
              key={pill.label}
              style={{
                padding: '12px 22px',
                borderRadius: '999px',
                background: pill.bg,
                color: pill.color,
                fontSize: '18px',
                fontWeight: 700,
              }}
            >
              {pill.label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
