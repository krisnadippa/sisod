'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '../lib/AppContext';
import {
  Badge,
  Button,
  Card,
  FieldLabel,
  PageHeader,
  SelectInput,
  TextInput,
  TextareaInput,
} from '../components/ui';
import { StatusPresensiGuru } from '../lib/types';

export function KepegawaianView({ subRoute }: { subRoute: string }) {
  const {
    state,
    addPresensiGuru,
    addIzinGuru,
    updateIzinGuru,
    addSupervisi,
    completeSupervisi,
  } = useApp();

  // Presensi Guru
  const [pgTanggal, setPgTanggal] = useState('2026-12-22');

  useEffect(() => {
    const t = window.setTimeout(() => {
      setPgTanggal(new Date().toLocaleDateString('en-CA'));
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  const [pgGuruId, setPgGuruId] = useState(state.guru[0]?.id ?? '');
  const [pgMasuk, setPgMasuk] = useState('07:00');
  const [pgPulang, setPgPulang] = useState('14:00');
  const [pgStatus, setPgStatus] = useState<StatusPresensiGuru>('Hadir');
  const [pgKet, setPgKet] = useState('');

  // Izin & Pengganti
  const [izGuruId, setIzGuruId] = useState(state.guru[0]?.id ?? '');
  const [izMulai, setIzMulai] = useState('2026-12-23');
  const [izSelesai, setIzSelesai] = useState('2026-12-23');
  const [izJenis, setIzJenis] = useState<'Izin' | 'Sakit' | 'Cuti' | 'Dinas Luar'>('Izin');
  const [izAlasan, setIzAlasan] = useState('');
  const [penggantiMap, setPenggantiMap] = useState<Record<string, string>>({});

  // Supervisi
  const [svTanggal, setSvTanggal] = useState('2026-12-28');
  const [svGuruId, setSvGuruId] = useState(state.guru[0]?.id ?? '');
  const [svKelasId, setSvKelasId] = useState(state.kelas[0]?.id ?? '');
  const [svMapelId, setSvMapelId] = useState(state.mapel[0]?.id ?? '');
  const [svCat, setSvCat] = useState('');
  const [scoringId, setScoringId] = useState<string | null>(null);
  const [skPer, setSkPer] = useState('85');
  const [skPel, setSkPel] = useState('88');
  const [skEv, setSkEv] = useState('86');
  const [skNote, setSkNote] = useState('');

  if (subRoute === 'pegawai-presensi') {
    return (
      <div>
        <PageHeader
          title="Presensi Harian Guru"
          subtitle="Rekap kehadiran guru yang otomatis muncul di Dashboard Kepala Sekolah & Laporan."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Log Presensi Guru</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                    <th className="pb-3">Tanggal</th>
                    <th className="pb-3">Nama Guru</th>
                    <th className="pb-3">Masuk - Pulang</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.presensiGuru.map((p) => {
                    const g = state.guru.find((x) => x.id === p.guruId);
                    const variant =
                      p.status === 'Hadir'
                        ? 'green'
                        : p.status === 'Terlambat'
                        ? 'amber'
                        : p.status === 'Izin' || p.status === 'Sakit'
                        ? 'blue'
                        : 'red';
                    return (
                      <tr key={p.id}>
                        <td className="py-3 text-xs text-slate-500">{p.tanggal}</td>
                        <td className="py-3 font-semibold text-slate-800">{g?.nama}</td>
                        <td className="py-3 text-xs font-mono text-slate-600">
                          {p.jamMasuk} - {p.jamPulang}
                        </td>
                        <td className="py-3">
                          <Badge variant={variant}>{p.status}</Badge>
                        </td>
                        <td className="py-3 text-xs text-slate-500">{p.keterangan || '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Catat Presensi Guru</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                addPresensiGuru({
                  tanggal: pgTanggal,
                  guruId: pgGuruId,
                  jamMasuk: pgStatus === 'Hadir' || pgStatus === 'Terlambat' ? pgMasuk : '-',
                  jamPulang: pgStatus === 'Hadir' || pgStatus === 'Terlambat' ? pgPulang : '-',
                  status: pgStatus,
                  keterangan: pgKet,
                });
                setPgKet('');
              }}
            >
              <div>
                <FieldLabel>Tanggal</FieldLabel>
                <TextInput
                  type="date"
                  value={pgTanggal}
                  onChange={(e) => setPgTanggal(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Guru</FieldLabel>
                <SelectInput value={pgGuruId} onChange={(e) => setPgGuruId(e.target.value)}>
                  {state.guru
                    .filter((g) => g.aktif)
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nama}
                      </option>
                    ))}
                </SelectInput>
              </div>
              <div>
                <FieldLabel>Status</FieldLabel>
                <SelectInput
                  value={pgStatus}
                  onChange={(e) => setPgStatus(e.target.value as StatusPresensiGuru)}
                >
                  <option value="Hadir">Hadir</option>
                  <option value="Terlambat">Terlambat</option>
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Alpa">Alpa</option>
                </SelectInput>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Jam Masuk</FieldLabel>
                  <TextInput
                    type="time"
                    value={pgMasuk}
                    onChange={(e) => setPgMasuk(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Jam Pulang</FieldLabel>
                  <TextInput
                    type="time"
                    value={pgPulang}
                    onChange={(e) => setPgPulang(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Keterangan</FieldLabel>
                <TextInput
                  placeholder="Opsional..."
                  value={pgKet}
                  onChange={(e) => setPgKet(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                Simpan Presensi
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (subRoute === 'pegawai-izin') {
    return (
      <div>
        <PageHeader
          title="Izin, Cuti & Guru Pengganti"
          subtitle="Saat izin disetujui, Kepala Sekolah/Admin langsung menunjuk guru pengganti agar kelas tidak kosong."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Daftar Pengajuan Izin</h2>
            <div className="space-y-3">
              {state.izinGuru.map((iz) => {
                const g = state.guru.find((x) => x.id === iz.guruId);
                const peng = state.guru.find((x) => x.id === iz.guruPenggantiId);
                const variant =
                  iz.status === 'Disetujui'
                    ? 'green'
                    : iz.status === 'Ditolak'
                    ? 'red'
                    : 'amber';
                return (
                  <div
                    key={iz.id}
                    className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-slate-900">
                          {g?.nama} • <span className="text-blue-600">{iz.jenis}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {iz.tanggalMulai} s/d {iz.tanggalSelesai} — &ldquo;{iz.alasan}&rdquo;
                        </div>
                      </div>
                      <Badge variant={variant}>{iz.status}</Badge>
                    </div>

                    {iz.status === 'Disetujui' && (
                      <div className="text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg inline-block">
                        Guru Pengganti: <strong>{peng?.nama ?? 'Belum ditentukan'}</strong>
                      </div>
                    )}

                    {iz.status === 'Menunggu' && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                        <SelectInput
                          className="h-8 text-xs max-w-[220px]"
                          value={penggantiMap[iz.id] ?? state.guru[0]?.id ?? ''}
                          onChange={(e) =>
                            setPenggantiMap((prev) => ({ ...prev, [iz.id]: e.target.value }))
                          }
                        >
                          {state.guru
                            .filter((x) => x.aktif && x.id !== iz.guruId && x.jabatan !== 'Kepala Sekolah')
                            .map((x) => (
                              <option key={x.id} value={x.id}>
                                Pengganti: {x.nama}
                              </option>
                            ))}
                        </SelectInput>
                        <Button
                          size="sm"
                          onClick={() =>
                            updateIzinGuru(
                              iz.id,
                              'Disetujui',
                              penggantiMap[iz.id] ?? state.guru[0]?.id
                            )
                          }
                        >
                          Setujui & Tugaskan
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateIzinGuru(iz.id, 'Ditolak')}
                        >
                          Tolak
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Ajukan Izin / Cuti</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!izAlasan.trim()) return;
                addIzinGuru({
                  guruId: izGuruId,
                  tanggalMulai: izMulai,
                  tanggalSelesai: izSelesai,
                  jenis: izJenis,
                  alasan: izAlasan,
                });
                setIzAlasan('');
              }}
            >
              <div>
                <FieldLabel>Nama Guru</FieldLabel>
                <SelectInput value={izGuruId} onChange={(e) => setIzGuruId(e.target.value)}>
                  {state.guru
                    .filter((g) => g.aktif && g.jabatan !== 'Kepala Sekolah')
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nama}
                      </option>
                    ))}
                </SelectInput>
              </div>
              <div>
                <FieldLabel>Jenis</FieldLabel>
                <SelectInput
                  value={izJenis}
                  onChange={(e) =>
                    setIzJenis(e.target.value as 'Izin' | 'Sakit' | 'Cuti' | 'Dinas Luar')
                  }
                >
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Cuti">Cuti</option>
                  <option value="Dinas Luar">Dinas Luar</option>
                </SelectInput>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Mulai</FieldLabel>
                  <TextInput
                    type="date"
                    value={izMulai}
                    onChange={(e) => setIzMulai(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Selesai</FieldLabel>
                  <TextInput
                    type="date"
                    value={izSelesai}
                    onChange={(e) => setIzSelesai(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <FieldLabel required>Alasan</FieldLabel>
                <TextareaInput
                  rows={2}
                  value={izAlasan}
                  onChange={(e) => setIzAlasan(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Kirim Pengajuan
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  // pegawai-supervisi
  return (
    <div>
      <PageHeader
        title="Supervisi Akademik Guru"
        subtitle="Penjadwalan observasi kelas dan penilaian kinerja guru oleh Kepala Sekolah."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">Riwayat & Jadwal Supervisi</h2>
          <div className="space-y-3">
            {state.supervisi.map((sv) => {
              const g = state.guru.find((x) => x.id === sv.guruId);
              const k = state.kelas.find((x) => x.id === sv.kelasId);
              const m = state.mapel.find((x) => x.id === sv.mapelId);
              const avg =
                sv.status === 'Selesai'
                  ? Math.round((sv.skorPerencanaan + sv.skorPelaksanaan + sv.skorEvaluasi) / 3)
                  : null;
              return (
                <div
                  key={sv.id}
                  className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm text-slate-900">{g?.nama}</div>
                      <div className="text-xs text-slate-500">
                        {sv.tanggal} • Kelas {k?.nama} • {m?.nama}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {avg !== null && <Badge variant="blue">Rata-rata: {avg}</Badge>}
                      <Badge variant={sv.status === 'Selesai' ? 'green' : 'amber'}>
                        {sv.status}
                      </Badge>
                    </div>
                  </div>
                  {sv.catatanTindakLanjut && (
                    <p className="text-xs text-slate-600">{sv.catatanTindakLanjut}</p>
                  )}
                  {sv.status === 'Terjadwal' && (
                    <div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setScoringId(scoringId === sv.id ? null : sv.id);
                          setSkNote(sv.catatanTindakLanjut);
                        }}
                      >
                        Input Nilai Supervisi
                      </Button>
                    </div>
                  )}
                  {scoringId === sv.id && (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200">
                      <div>
                        <FieldLabel>Perencanaan</FieldLabel>
                        <TextInput
                          type="number"
                          value={skPer}
                          onChange={(e) => setSkPer(e.target.value)}
                        />
                      </div>
                      <div>
                        <FieldLabel>Pelaksanaan</FieldLabel>
                        <TextInput
                          type="number"
                          value={skPel}
                          onChange={(e) => setSkPel(e.target.value)}
                        />
                      </div>
                      <div>
                        <FieldLabel>Evaluasi</FieldLabel>
                        <TextInput
                          type="number"
                          value={skEv}
                          onChange={(e) => setSkEv(e.target.value)}
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            completeSupervisi(
                              sv.id,
                              Number(skPer),
                              Number(skPel),
                              Number(skEv),
                              skNote || 'Supervisi selesai dilaksanakan.'
                            );
                            setScoringId(null);
                          }}
                        >
                          Simpan
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">Jadwalkan Supervisi</h2>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              addSupervisi({
                tahunAjaranId: state.settings.tahunAjaranAktifId,
                tanggal: svTanggal,
                guruId: svGuruId,
                kelasId: svKelasId,
                mapelId: svMapelId,
                skorPerencanaan: 0,
                skorPelaksanaan: 0,
                skorEvaluasi: 0,
                catatanTindakLanjut: svCat,
                status: 'Terjadwal',
              });
              setSvCat('');
            }}
          >
            <div>
              <FieldLabel>Tanggal Observasi</FieldLabel>
              <TextInput
                type="date"
                value={svTanggal}
                onChange={(e) => setSvTanggal(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Guru</FieldLabel>
              <SelectInput value={svGuruId} onChange={(e) => setSvGuruId(e.target.value)}>
                {state.guru
                  .filter((g) => g.aktif && g.jabatan !== 'Kepala Sekolah')
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama}
                    </option>
                  ))}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Kelas</FieldLabel>
              <SelectInput value={svKelasId} onChange={(e) => setSvKelasId(e.target.value)}>
                {state.kelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    Kelas {k.nama}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Mata Pelajaran</FieldLabel>
              <SelectInput value={svMapelId} onChange={(e) => setSvMapelId(e.target.value)}>
                {state.mapel.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Catatan Persiapan</FieldLabel>
              <TextInput
                placeholder="Fokus observasi..."
                value={svCat}
                onChange={(e) => setSvCat(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Simpan Jadwal Supervisi
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
