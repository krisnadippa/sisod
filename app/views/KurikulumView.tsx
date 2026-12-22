'use client';

import React, { useState } from 'react';
import { useApp } from '../lib/AppContext';
import {
  Badge,
  Button,
  Card,
  FieldLabel,
  PageHeader,
  SelectInput,
  TextInput,
} from '../components/ui';
import { HariType } from '../lib/types';

export function KurikulumView({ subRoute }: { subRoute: string }) {
  const { state, role, activeGuruId, addJadwal, deleteJadwal, addKalender } = useApp();

  const [hari, setHari] = useState<HariType>('Senin');
  const [jamMulai, setJamMulai] = useState('07:30');
  const [jamSelesai, setJamSelesai] = useState('09:00');
  const [kelasId, setKelasId] = useState(state.kelas[0]?.id ?? '');
  const [mapelId, setMapelId] = useState(state.mapel[0]?.id ?? '');
  const [guruId, setGuruId] = useState(state.guru[0]?.id ?? '');

  const [kalTanggal, setKalTanggal] = useState('2026-12-28');
  const [kalJudul, setKalJudul] = useState('');
  const [kalKategori, setKalKategori] = useState<'Hari Efektif' | 'Ujian' | 'Libur' | 'Rapat'>('Rapat');

  if (subRoute === 'kurikulum-kalender') {
    return (
      <div>
        <PageHeader
          title="Kalender Akademik"
          subtitle="Agenda resmi sekolah, jadwal ujian, rapat guru, dan hari libur."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Agenda Tahun Ajaran Aktif</h2>
            <div className="space-y-3">
              {state.kalender.map((k) => {
                const variant =
                  k.kategori === 'Ujian'
                    ? 'amber'
                    : k.kategori === 'Libur'
                    ? 'red'
                    : k.kategori === 'Rapat'
                    ? 'blue'
                    : 'green';
                return (
                  <div
                    key={k.id}
                    className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-slate-100 bg-slate-50/70"
                  >
                    <div>
                      <div className="font-semibold text-sm text-slate-800">{k.judul}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{k.tanggal}</div>
                    </div>
                    <Badge variant={variant}>{k.kategori}</Badge>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Tambah Agenda</h2>
            <form
              className="space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!kalJudul.trim()) return;
                addKalender({
                  tahunAjaranId: state.settings.tahunAjaranAktifId,
                  tanggal: kalTanggal,
                  judul: kalJudul,
                  kategori: kalKategori,
                });
                setKalJudul('');
              }}
            >
              <div>
                <FieldLabel required>Tanggal</FieldLabel>
                <TextInput
                  type="date"
                  value={kalTanggal}
                  onChange={(e) => setKalTanggal(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel required>Judul Agenda</FieldLabel>
                <TextInput
                  placeholder="cth: Rapat Persiapan Semester Genap"
                  value={kalJudul}
                  onChange={(e) => setKalJudul(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Kategori</FieldLabel>
                <SelectInput
                  value={kalKategori}
                  onChange={(e) =>
                    setKalKategori(
                      e.target.value as 'Hari Efektif' | 'Ujian' | 'Libur' | 'Rapat'
                    )
                  }
                >
                  <option value="Hari Efektif">Hari Efektif</option>
                  <option value="Ujian">Ujian</option>
                  <option value="Rapat">Rapat</option>
                  <option value="Libur">Libur</option>
                </SelectInput>
              </div>
              <Button type="submit" className="w-full">
                Simpan Agenda
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Jadwal Mengajar Guru"
        subtitle="Menghubungkan Guru, Kelas, dan Mata Pelajaran — otomatis dipakai di Jurnal Harian & Rekap Perangkat."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">
            Daftar Jadwal ({state.jadwal.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Hari & Jam</th>
                  <th className="pb-3">Kelas</th>
                  <th className="pb-3">Mata Pelajaran</th>
                  <th className="pb-3">Guru Pengampu</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(role === 'Guru'
                  ? state.jadwal.filter((j) => j.guruId === activeGuruId)
                  : state.jadwal
                ).map((j) => {
                  const kls = state.kelas.find((k) => k.id === j.kelasId);
                  const mpl = state.mapel.find((m) => m.id === j.mapelId);
                  const gru = state.guru.find((g) => g.id === j.guruId);
                  return (
                    <tr key={j.id}>
                      <td className="py-3">
                        <div className="font-semibold text-slate-800">{j.hari}</div>
                        <div className="text-xs text-slate-400">
                          {j.jamMulai} - {j.jamSelesai}
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge variant="blue">Kelas {kls?.nama}</Badge>
                      </td>
                      <td className="py-3 text-slate-700 font-medium">{mpl?.nama}</td>
                      <td className="py-3 text-xs text-slate-600">{gru?.nama}</td>
                      <td className="py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => deleteJadwal(j.id)}>
                          Hapus
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">Tambah Jadwal Mengajar</h2>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              addJadwal({
                tahunAjaranId: state.settings.tahunAjaranAktifId,
                hari,
                jamMulai,
                jamSelesai,
                kelasId,
                mapelId,
                guruId,
              });
            }}
          >
            <div>
              <FieldLabel>Hari</FieldLabel>
              <SelectInput value={hari} onChange={(e) => setHari(e.target.value as HariType)}>
                {(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as HariType[]).map(
                  (h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  )
                )}
              </SelectInput>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Jam Mulai</FieldLabel>
                <TextInput
                  type="time"
                  value={jamMulai}
                  onChange={(e) => setJamMulai(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Jam Selesai</FieldLabel>
                <TextInput
                  type="time"
                  value={jamSelesai}
                  onChange={(e) => setJamSelesai(e.target.value)}
                />
              </div>
            </div>
            <div>
              <FieldLabel>Kelas</FieldLabel>
              <SelectInput value={kelasId} onChange={(e) => setKelasId(e.target.value)}>
                {state.kelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    Kelas {k.nama}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Mata Pelajaran</FieldLabel>
              <SelectInput value={mapelId} onChange={(e) => setMapelId(e.target.value)}>
                {state.mapel.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Guru Pengampu</FieldLabel>
              <SelectInput value={guruId} onChange={(e) => setGuruId(e.target.value)}>
                {state.guru
                  .filter((g) => g.aktif && g.jabatan !== 'Kepala Sekolah')
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama}
                    </option>
                  ))}
              </SelectInput>
            </div>
            <Button type="submit" className="w-full">
              Simpan Jadwal
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
