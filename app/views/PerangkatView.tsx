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
  TextareaInput,
} from '../components/ui';
import { Icon } from '../components/Icons';
import { JenisPerangkat, StatusPerangkat } from '../lib/types';

export function PerangkatView({
  subRoute,
  onNavigate,
}: {
  subRoute: string;
  onNavigate: (route: string) => void;
}) {
  const { state, role, activeGuruId, addPerangkat, reviewPerangkat } = useApp();

  // Form Create Perangkat (mengikuti pola 2-kolom Screenshot 2)
  const [guruId, setGuruId] = useState(role === 'Guru' ? activeGuruId : state.guru[0]?.id ?? '');
  const [kelasId, setKelasId] = useState(state.kelas[0]?.id ?? '');
  const [mapelId, setMapelId] = useState(state.mapel[0]?.id ?? '');
  const [jenis, setJenis] = useState<JenisPerangkat>('Modul Ajar / RPP');
  const [judul, setJudul] = useState('');
  const [linkDokumen, setLinkDokumen] = useState('');

  // List & Review
  const [filterStatus, setFilterStatus] = useState<string>('Semua');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewStatus, setReviewStatus] = useState<StatusPerangkat>('Disetujui');
  const [reviewNote, setReviewNote] = useState('');

  const nextKode = `PA-2612-${String(state.perangkat.length + 1).padStart(3, '0')}`;
  const selectedGuru = state.guru.find((g) => g.id === guruId);
  const selectedKelas = state.kelas.find((k) => k.id === kelasId);
  const selectedMapel = state.mapel.find((m) => m.id === mapelId);

  if (subRoute === 'perangkat-create') {
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!judul.trim()) return;
      addPerangkat({
        tahunAjaranId: state.settings.tahunAjaranAktifId,
        guruId,
        kelasId,
        mapelId,
        jenis,
        judul,
        linkDokumen: linkDokumen || 'https://drive.google.com/dokumen-perangkat',
      });
      setJudul('');
      setLinkDokumen('');
      onNavigate('perangkat-list');
    };

    return (
      <div>
        <PageHeader
          title="Upload Perangkat Ajar"
          subtitle="Unggah Prota, Promes, ATP/Silabus, atau Modul Ajar untuk direview Kepala Sekolah."
        />

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Form Card */}
          <Card className="lg:col-span-2 p-6">
            <h2 className="text-[15px] font-bold text-slate-900 mb-5">
              Informasi Perangkat & Pengampu
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Kode Dokumen</FieldLabel>
                <TextInput value={nextKode} readOnly className="bg-slate-50 text-slate-500" />
              </div>
              <div>
                <FieldLabel required>Guru Pengampu</FieldLabel>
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

              <div>
                <FieldLabel required>Kelas</FieldLabel>
                <SelectInput value={kelasId} onChange={(e) => setKelasId(e.target.value)}>
                  {state.kelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama}
                    </option>
                  ))}
                </SelectInput>
              </div>
              <div>
                <FieldLabel required>Mata Pelajaran</FieldLabel>
                <SelectInput value={mapelId} onChange={(e) => setMapelId(e.target.value)}>
                  {state.mapel.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama}
                    </option>
                  ))}
                </SelectInput>
              </div>

              <div>
                <FieldLabel required>Jenis Perangkat</FieldLabel>
                <SelectInput
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value as JenisPerangkat)}
                >
                  <option value="Prota">Prota</option>
                  <option value="Promes">Promes</option>
                  <option value="ATP / Silabus">ATP / Silabus</option>
                  <option value="Modul Ajar / RPP">Modul Ajar / RPP</option>
                  <option value="Kisi-kisi Soal">Kisi-kisi Soal</option>
                </SelectInput>
              </div>
              <div>
                <FieldLabel>Link File / Google Drive</FieldLabel>
                <TextInput
                  placeholder="https://drive.google.com/..."
                  value={linkDokumen}
                  onChange={(e) => setLinkDokumen(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <FieldLabel required>Judul Perangkat Ajar</FieldLabel>
                <TextInput
                  placeholder="cth: Modul Ajar Bab 3 Bangun Datar Kelas 4A"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  required
                />
              </div>
            </div>
          </Card>

          {/* Right Summary & Action Sidebar (Screenshot 2 style) */}
          <div className="space-y-4">
            <Card className="p-5">
              <h3 className="text-[15px] font-bold text-slate-900 mb-4">Ringkasan Dokumen</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Kode</span>
                  <span className="font-mono font-semibold text-slate-800">{nextKode}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Guru</span>
                  <span className="font-medium text-slate-800 text-right truncate max-w-[170px]">
                    {selectedGuru?.nama}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Target</span>
                  <span className="font-medium text-slate-800">
                    Kelas {selectedKelas?.nama} • {selectedMapel?.kode}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Jenis</span>
                  <span className="font-medium text-slate-800">{jenis}</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="font-semibold text-slate-700">Status Awal</span>
                  <Badge variant="amber">Menunggu Review</Badge>
                </div>
              </div>
            </Card>

            <Card className="p-4 space-y-2.5">
              <Button type="submit" className="w-full">
                <Icon name="save" className="w-4 h-4" />
                Simpan Perangkat Ajar
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => onNavigate('perangkat-list')}
              >
                <Icon name="eye" className="w-4 h-4" />
                Lihat Daftar & Review
              </Button>
            </Card>

            <div className="rounded-2xl bg-blue-50/80 border border-blue-100 p-4 text-xs text-blue-700 leading-relaxed">
              <div className="font-bold mb-1">Informasi Alur</div>
              Setelah disimpan, dokumen otomatis masuk ke daftar review Kepala Sekolah dan
              memperbarui persentase kelengkapan administrasi guru.
            </div>
          </div>
        </form>
      </div>
    );
  }

  if (subRoute === 'perangkat-rekap') {
    const guruList = state.guru.filter((g) => g.aktif && g.jabatan !== 'Kepala Sekolah');
    return (
      <div>
        <PageHeader
          title="Rekap Kelengkapan Perangkat Ajar"
          subtitle="Dihitung otomatis dari jumlah jadwal yang diampu guru vs perangkat ajar yang disetujui."
        />
        <Card className="p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Nama Guru</th>
                  <th className="pb-3 text-center">Mapel Diampu</th>
                  <th className="pb-3 text-center">Total Upload</th>
                  <th className="pb-3 text-center">Disetujui</th>
                  <th className="pb-3 text-center">Revisi / Pending</th>
                  <th className="pb-3 text-right">Progres</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {guruList.map((g) => {
                  const jmlJadwal = state.jadwal.filter((j) => j.guruId === g.id).length;
                  const docs = state.perangkat.filter((p) => p.guruId === g.id);
                  const approved = docs.filter((p) => p.status === 'Disetujui').length;
                  const pending = docs.length - approved;
                  const target = Math.max(jmlJadwal, 1);
                  const pct = Math.min(100, Math.round((approved / target) * 100));
                  return (
                    <tr key={g.id}>
                      <td className="py-3.5 font-semibold text-slate-800">{g.nama}</td>
                      <td className="py-3.5 text-center text-slate-600">{jmlJadwal} jadwal</td>
                      <td className="py-3.5 text-center text-slate-600">{docs.length}</td>
                      <td className="py-3.5 text-center">
                        <Badge variant="green">{approved}</Badge>
                      </td>
                      <td className="py-3.5 text-center">
                        <Badge variant={pending > 0 ? 'amber' : 'neutral'}>{pending}</Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700 w-9 text-right">
                            {pct}%
                          </span>
                        </div>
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

  // perangkat-list
  const scopedPerangkat =
    role === 'Guru'
      ? state.perangkat.filter((p) => p.guruId === activeGuruId)
      : state.perangkat;
  const filtered = scopedPerangkat.filter((p) =>
    filterStatus === 'Semua' ? true : p.status === filterStatus
  );

  return (
    <div>
      <PageHeader
        title="Daftar & Review Perangkat Ajar"
        subtitle="Kelola status persetujuan perangkat ajar guru oleh Kepala Sekolah / Kurikulum."
        right={
          <Button onClick={() => onNavigate('perangkat-create')}>
            <Icon name="plus-circle" className="w-4 h-4" />
            Upload Perangkat
          </Button>
        }
      />

      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {['Semua', 'Menunggu Review', 'Revisi', 'Disetujui'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                filterStatus === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                <th className="pb-3">Kode</th>
                <th className="pb-3">Judul & Jenis</th>
                <th className="pb-3">Guru</th>
                <th className="pb-3">Kelas / Mapel</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const guru = state.guru.find((g) => g.id === p.guruId);
                const kls = state.kelas.find((k) => k.id === p.kelasId);
                const mpl = state.mapel.find((m) => m.id === p.mapelId);
                const variant =
                  p.status === 'Disetujui'
                    ? 'green'
                    : p.status === 'Revisi'
                    ? 'red'
                    : 'amber';
                return (
                  <React.Fragment key={p.id}>
                    <tr>
                      <td className="py-3.5 font-mono text-xs text-slate-500">{p.kode}</td>
                      <td className="py-3.5">
                        <div className="font-semibold text-slate-800">{p.judul}</div>
                        <div className="text-xs text-slate-400">
                          {p.jenis} • {p.tanggalUpload}
                        </div>
                        {p.catatanReviewer && (
                          <div className="text-xs text-slate-500 mt-1 italic">
                            Catatan: &ldquo;{p.catatanReviewer}&rdquo;
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 text-slate-700">{guru?.nama}</td>
                      <td className="py-3.5 text-xs text-slate-600">
                        Kelas {kls?.nama} • {mpl?.nama}
                      </td>
                      <td className="py-3.5">
                        <Badge variant={variant}>{p.status}</Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        {role !== 'Guru' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setReviewingId(reviewingId === p.id ? null : p.id);
                              setReviewStatus(p.status);
                              setReviewNote(p.catatanReviewer);
                            }}
                          >
                            Review
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">Milik Saya</span>
                        )}
                      </td>
                    </tr>
                    {reviewingId === p.id && (
                      <tr>
                        <td colSpan={6} className="bg-slate-50/90 p-4 rounded-xl">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                            <div>
                              <FieldLabel>Keputusan Status</FieldLabel>
                              <SelectInput
                                value={reviewStatus}
                                onChange={(e) =>
                                  setReviewStatus(e.target.value as StatusPerangkat)
                                }
                              >
                                <option value="Disetujui">Disetujui</option>
                                <option value="Revisi">Perlu Revisi</option>
                                <option value="Menunggu Review">Menunggu Review</option>
                              </SelectInput>
                            </div>
                            <div>
                              <FieldLabel>Catatan Reviewer</FieldLabel>
                              <TextareaInput
                                rows={1}
                                placeholder="Catatan untuk guru..."
                                value={reviewNote}
                                onChange={(e) => setReviewNote(e.target.value)}
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => {
                                  reviewPerangkat(p.id, reviewStatus, reviewNote);
                                  setReviewingId(null);
                                }}
                              >
                                Simpan Keputusan
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setReviewingId(null)}
                              >
                                Batal
                              </Button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
