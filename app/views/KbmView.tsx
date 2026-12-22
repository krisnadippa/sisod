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
import { StatusPresensiSiswa } from '../lib/types';

export function KbmView({
  subRoute,
  onNavigate,
}: {
  subRoute: string;
  onNavigate: (route: string) => void;
}) {
  const { state, role, activeGuruId, addJurnal } = useApp();

  const [tanggal, setTanggal] = useState('2026-12-22');

  useEffect(() => {
    const t = window.setTimeout(() => {
      setTanggal(new Date().toLocaleDateString('en-CA'));
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  const [jadwalId, setJadwalId] = useState(state.jadwal[0]?.id ?? '');
  const [materi, setMateri] = useState('');
  const [metode, setMetode] = useState('Ceramah Interaktif & Diskusi');
  const [catatan, setCatatan] = useState('');
  const [presensiMap, setPresensiMap] = useState<Record<string, StatusPresensiSiswa>>({});
  const [filterPresKelas, setFilterPresKelas] = useState('Semua');
  const [searchPresSiswa, setSearchPresSiswa] = useState('');

  const scopedJadwal =
    role === 'Guru'
      ? state.jadwal.filter((j) => j.guruId === activeGuruId)
      : state.jadwal;
  const selectedJadwal =
    scopedJadwal.find((j) => j.id === jadwalId) ?? scopedJadwal[0] ?? state.jadwal[0];
  const kelasSiswa = state.siswa.filter(
    (s) => s.kelasId === selectedJadwal?.kelasId && s.aktif
  );

  const presensi = kelasSiswa.map((s) => ({
    siswaId: s.id,
    status: presensiMap[s.id] ?? ('Hadir' as StatusPresensiSiswa),
  }));

  const setStatusSiswa = (siswaId: string, status: StatusPresensiSiswa) => {
    setPresensiMap((prev) => ({ ...prev, [siswaId]: status }));
  };

  if (subRoute === 'kbm-input') {
    const guru = state.guru.find((g) => g.id === selectedJadwal?.guruId);
    const kelas = state.kelas.find((k) => k.id === selectedJadwal?.kelasId);
    const mapel = state.mapel.find((m) => m.id === selectedJadwal?.mapelId);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedJadwal || !materi.trim()) return;
      addJurnal({
        tahunAjaranId: state.settings.tahunAjaranAktifId,
        tanggal,
        jadwalId: selectedJadwal.id,
        guruId: selectedJadwal.guruId,
        kelasId: selectedJadwal.kelasId,
        mapelId: selectedJadwal.mapelId,
        materi,
        metode,
        catatan,
        presensiSiswa: presensi,
      });
      setMateri('');
      setCatatan('');
      onNavigate('kbm-riwayat');
    };

    return (
      <div>
        <PageHeader
          title="Input Jurnal Mengajar & Presensi Siswa"
          subtitle="Pilih jadwal mengajar — daftar siswa otomatis muncul untuk diisi absensinya dalam satu alur."
        />
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-5">
            <Card className="p-6">
              <h2 className="text-[15px] font-bold text-slate-900 mb-4">
                1. Detail Pembelajaran
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>Tanggal</FieldLabel>
                  <TextInput
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Pilih Jadwal Mengajar</FieldLabel>
                  <SelectInput
                    value={selectedJadwal?.id ?? ''}
                    onChange={(e) => setJadwalId(e.target.value)}
                  >
                    {scopedJadwal.map((j) => {
                      const k = state.kelas.find((x) => x.id === j.kelasId);
                      const m = state.mapel.find((x) => x.id === j.mapelId);
                      const g = state.guru.find((x) => x.id === j.guruId);
                      return (
                        <option key={j.id} value={j.id}>
                          {j.hari} ({j.jamMulai}) • Kelas {k?.nama} • {m?.kode} — {g?.nama}
                        </option>
                      );
                    })}
                  </SelectInput>
                </div>

                <div className="sm:col-span-2">
                  <FieldLabel required>Materi / Topik Pembelajaran</FieldLabel>
                  <TextInput
                    placeholder="cth: Operasi Hitung Pecahan Campuran"
                    value={materi}
                    onChange={(e) => setMateri(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <FieldLabel>Metode Pembelajaran</FieldLabel>
                  <TextInput value={metode} onChange={(e) => setMetode(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Catatan / Kendala Kelas</FieldLabel>
                  <TextareaInput
                    rows={1}
                    placeholder="Opsional..."
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-[15px] font-bold text-slate-900">
                    2. Presensi Siswa Kelas {kelas?.nama}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Otomatis tersambung ke Rekap Presensi & Rapor Siswa
                  </p>
                </div>
                <Badge variant="blue">{kelasSiswa.length} Siswa</Badge>
              </div>

              <div className="divide-y divide-slate-100">
                {kelasSiswa.map((s) => {
                  const st =
                    presensi.find((p) => p.siswaId === s.id)?.status ?? 'Hadir';
                  return (
                    <div
                      key={s.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-sm font-semibold text-slate-800">{s.nama}</div>
                        <div className="text-xs text-slate-400">NISN: {s.nisn}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(['Hadir', 'Sakit', 'Izin', 'Alpa'] as StatusPresensiSiswa[]).map(
                          (opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setStatusSiswa(s.id, opt)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                st === opt
                                  ? opt === 'Hadir'
                                    ? 'bg-emerald-600 text-white'
                                    : opt === 'Sakit'
                                    ? 'bg-amber-500 text-white'
                                    : opt === 'Izin'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-rose-600 text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="p-5">
              <h3 className="text-[15px] font-bold text-slate-900 mb-4">Ringkasan Sesi</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Guru</span>
                  <span className="font-medium text-slate-800">{guru?.nama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kelas</span>
                  <span className="font-medium text-slate-800">Kelas {kelas?.nama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mapel</span>
                  <span className="font-medium text-slate-800">{mapel?.nama}</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between">
                  <span className="text-slate-500">Hadir</span>
                  <Badge variant="green">
                    {presensi.filter((p) => p.status === 'Hadir').length} / {presensi.length}
                  </Badge>
                </div>
              </div>
            </Card>

            <Card className="p-4 space-y-2.5">
              <Button type="submit" className="w-full">
                Simpan Jurnal & Presensi
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => onNavigate('kbm-riwayat')}
              >
                Lihat Riwayat Jurnal
              </Button>
            </Card>
          </div>
        </form>
      </div>
    );
  }

  if (subRoute === 'kbm-presensi') {
    const filteredPresSiswa = state.siswa.filter((s) => {
      if (filterPresKelas !== 'Semua' && s.kelasId !== filterPresKelas) return false;
      if (
        searchPresSiswa.trim() &&
        !s.nama.toLowerCase().includes(searchPresSiswa.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    return (
      <div>
        <PageHeader
          title="Rekap Presensi Siswa"
          subtitle="Teragregasi otomatis dari seluruh jurnal mengajar yang diisi guru."
        />
        <Card className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center mb-4 pb-4 border-b border-slate-100">
            <div className="text-sm font-semibold text-slate-700">
              Menampilkan {filteredPresSiswa.length} siswa
            </div>
            <TextInput
              placeholder="Cari nama siswa..."
              value={searchPresSiswa}
              onChange={(e) => setSearchPresSiswa(e.target.value)}
              className="h-9 text-xs"
            />
            <SelectInput
              value={filterPresKelas}
              onChange={(e) => setFilterPresKelas(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="Semua">Semua Kelas</option>
              {state.kelas.map((k) => (
                <option key={k.id} value={k.id}>
                  Kelas {k.nama}
                </option>
              ))}
            </SelectInput>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Nama Siswa</th>
                  <th className="pb-3">Kelas</th>
                  <th className="pb-3 text-center">Hadir</th>
                  <th className="pb-3 text-center">Sakit</th>
                  <th className="pb-3 text-center">Izin</th>
                  <th className="pb-3 text-center">Alpa</th>
                  <th className="pb-3 text-right">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPresSiswa.map((s) => {
                  const kls = state.kelas.find((k) => k.id === s.kelasId);
                  let h = 0,
                    sk = 0,
                    iz = 0,
                    al = 0;
                  state.jurnal.forEach((j) => {
                    const rec = j.presensiSiswa.find((p) => p.siswaId === s.id);
                    if (!rec) return;
                    if (rec.status === 'Hadir') h++;
                    else if (rec.status === 'Sakit') sk++;
                    else if (rec.status === 'Izin') iz++;
                    else al++;
                  });
                  const tot = h + sk + iz + al;
                  const pct = tot > 0 ? Math.round((h / tot) * 100) : 100;
                  return (
                    <tr key={s.id}>
                      <td className="py-3 font-semibold text-slate-800">{s.nama}</td>
                      <td className="py-3">
                        <Badge variant="blue">Kelas {kls?.nama}</Badge>
                      </td>
                      <td className="py-3 text-center text-emerald-700 font-semibold">{h}</td>
                      <td className="py-3 text-center text-amber-600">{sk}</td>
                      <td className="py-3 text-center text-blue-600">{iz}</td>
                      <td className="py-3 text-center text-rose-600">{al}</td>
                      <td className="py-3 text-right font-bold text-slate-800">{pct}%</td>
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

  return (
    <div>
      <PageHeader
        title="Riwayat Jurnal Mengajar"
        subtitle="Seluruh catatan kegiatan belajar mengajar harian beserta rekap kehadiran siswa."
        right={
          <Button onClick={() => onNavigate('kbm-input')}>Input Jurnal & Absen</Button>
        }
      />
      <Card className="p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                <th className="pb-3">Tanggal</th>
                <th className="pb-3">Guru</th>
                <th className="pb-3">Kelas & Mapel</th>
                <th className="pb-3">Materi & Metode</th>
                <th className="pb-3 text-right">Presensi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(role === 'Guru'
                ? state.jurnal.filter((j) => j.guruId === activeGuruId)
                : state.jurnal
              ).map((j) => {
                const g = state.guru.find((x) => x.id === j.guruId);
                const k = state.kelas.find((x) => x.id === j.kelasId);
                const m = state.mapel.find((x) => x.id === j.mapelId);
                const hadir = j.presensiSiswa.filter((p) => p.status === 'Hadir').length;
                return (
                  <tr key={j.id}>
                    <td className="py-3.5 text-xs text-slate-500 whitespace-nowrap">{j.tanggal}</td>
                    <td className="py-3.5 font-semibold text-slate-800">{g?.nama}</td>
                    <td className="py-3.5 text-xs text-slate-600">
                      Kelas {k?.nama} • {m?.nama}
                    </td>
                    <td className="py-3.5">
                      <div className="font-medium text-slate-800">{j.materi}</div>
                      <div className="text-xs text-slate-400">{j.metode}</div>
                    </td>
                    <td className="py-3.5 text-right">
                      <Badge variant="green">
                        {hadir}/{j.presensiSiswa.length} Hadir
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
