'use client';

import React from 'react';
import { useApp } from '../lib/AppContext';
import { printLaporanGuru } from '../lib/pdfTemplates';
import { Badge, Button, Card, PageHeader } from '../components/ui';
import { Icon } from '../components/Icons';

export function LaporanView() {
  const { state, notify } = useApp();

  const guruList = state.guru.filter((g) => g.aktif && g.jabatan !== 'Kepala Sekolah');

  const handleExportCsv = () => {
    const header = ['Nama Guru', 'NIP', 'Jadwal', 'Perangkat Disetujui', 'Jurnal Terisi', 'Hadir'];
    const rows = guruList.map((g) => {
      const jmlJadwal = state.jadwal.filter((j) => j.guruId === g.id).length;
      const perangkatOk = state.perangkat.filter(
        (p) => p.guruId === g.id && p.status === 'Disetujui'
      ).length;
      const jurnalCnt = state.jurnal.filter((j) => j.guruId === g.id).length;
      const hadirCnt = state.presensiGuru.filter(
        (p) => p.guruId === g.id && (p.status === 'Hadir' || p.status === 'Terlambat')
      ).length;
      return [g.nama, g.nip, jmlJadwal, perangkatOk, jurnalCnt, hadirCnt].join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-administrasi-guru.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Laporan CSV berhasil diunduh.');
  };

  return (
    <div>
      <PageHeader
        title="Laporan Terpadu Administrasi Guru"
        subtitle="Ringkasan ketercapaian seluruh modul per guru: Jadwal, Perangkat Ajar, Jurnal, Nilai, dan Presensi."
        right={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => printLaporanGuru(state)}>
              Download / Cetak PDF
            </Button>
            <Button onClick={handleExportCsv}>
              <Icon name="download" className="w-4 h-4" />
              Export CSV
            </Button>
          </div>
        }
      />

      <Card className="p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                <th className="pb-3">Guru</th>
                <th className="pb-3 text-center">Beban Jadwal</th>
                <th className="pb-3 text-center">Perangkat Disetujui</th>
                <th className="pb-3 text-center">Jurnal Mengajar</th>
                <th className="pb-3 text-center">Nilai Diinput</th>
                <th className="pb-3 text-center">Supervisi</th>
                <th className="pb-3 text-right">Status Umum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {guruList.map((g) => {
                const jmlJadwal = state.jadwal.filter((j) => j.guruId === g.id).length;
                const perangkatOk = state.perangkat.filter(
                  (p) => p.guruId === g.id && p.status === 'Disetujui'
                ).length;
                const jurnalCnt = state.jurnal.filter((j) => j.guruId === g.id).length;
                const nilaiCnt = state.nilai.filter((n) => n.guruId === g.id).length;
                const svDone = state.supervisi.some(
                  (s) => s.guruId === g.id && s.status === 'Selesai'
                );
                const baik = perangkatOk > 0 && jurnalCnt > 0;
                return (
                  <tr key={g.id}>
                    <td className="py-3.5">
                      <div className="font-semibold text-slate-800">{g.nama}</div>
                      <div className="text-xs text-slate-400">{g.jabatan}</div>
                    </td>
                    <td className="py-3.5 text-center">{jmlJadwal}</td>
                    <td className="py-3.5 text-center">{perangkatOk}</td>
                    <td className="py-3.5 text-center">{jurnalCnt}</td>
                    <td className="py-3.5 text-center">{nilaiCnt}</td>
                    <td className="py-3.5 text-center">
                      <Badge variant={svDone ? 'green' : 'neutral'}>
                        {svDone ? 'Selesai' : 'Belum'}
                      </Badge>
                    </td>
                    <td className="py-3.5 text-right">
                      <Badge variant={baik ? 'green' : 'amber'}>
                        {baik ? 'Lengkap' : 'Perlu Pantau'}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
