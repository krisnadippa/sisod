'use client';

import React, { useState } from 'react';
import { useApp } from '../lib/AppContext';
import { printRaporSiswa } from '../lib/pdfTemplates';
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

export function PenilaianView({ subRoute }: { subRoute: string }) {
  const { state, role, activeGuruId, updateBobotNilai, upsertNilai, upsertCatatanWali } = useApp();

  // Bobot
  const [bMapelId, setBMapelId] = useState(state.mapel[0]?.id ?? '');
  const currentBobot = state.bobotNilai.find((b) => b.mapelId === bMapelId) ?? {
    mapelId: bMapelId,
    bobotTugas: 25,
    bobotUH: 25,
    bobotPTS: 25,
    bobotPAS: 25,
  };
  const [bTugas, setBTugas] = useState(String(currentBobot.bobotTugas));
  const [bUH, setBUH] = useState(String(currentBobot.bobotUH));
  const [bPTS, setBPTS] = useState(String(currentBobot.bobotPTS));
  const [bPAS, setBPAS] = useState(String(currentBobot.bobotPAS));

  // Input Nilai
  const [nKelasId, setNKelasId] = useState(state.kelas[3]?.id ?? state.kelas[0]?.id ?? '');
  const [nMapelId, setNMapelId] = useState(state.mapel[0]?.id ?? '');
  const [editingSiswaId, setEditingSiswaId] = useState<string | null>(null);
  const [valTugas, setValTugas] = useState('80');
  const [valUH, setValUH] = useState('80');
  const [valPTS, setValPTS] = useState('80');
  const [valPAS, setValPAS] = useState('80');
  const [valCat, setValCat] = useState('');

  // Rapor
  const [rKelasId, setRKelasId] = useState(state.kelas[3]?.id ?? state.kelas[0]?.id ?? '');
  const rSiswaList = state.siswa.filter((s) => s.kelasId === rKelasId);
  const [rSiswaId, setRSiswaId] = useState(rSiswaList[0]?.id ?? state.siswa[0]?.id ?? '');
  const activeRSiswa = rSiswaList.find((s) => s.id === rSiswaId) ?? rSiswaList[0];

  const [cwCatatan, setCwCatatan] = useState('');
  const [cwEkskul, setCwEkskul] = useState('Pramuka');
  const [cwPredikat, setCwPredikat] = useState<'A' | 'B' | 'C'>('A');
  const [cwDisiplin, setCwDisiplin] = useState<'Sangat Baik' | 'Baik' | 'Perlu Bimbingan'>('Sangat Baik');
  const [cwSosial, setCwSosial] = useState<'Sangat Baik' | 'Baik' | 'Perlu Bimbingan'>('Sangat Baik');
  const [cwTanggungJawab, setCwTanggungJawab] = useState<'Sangat Baik' | 'Baik' | 'Perlu Bimbingan'>('Baik');
  const [cwCatatanSikap, setCwCatatanSikap] = useState('');

  if (subRoute === 'nilai-bobot') {
    const total = Number(bTugas) + Number(bUH) + Number(bPTS) + Number(bPAS);
    return (
      <div>
        <PageHeader
          title="Komponen & Bobot Penilaian"
          subtitle="Perubahan bobot otomatis menghitung ulang Nilai Akhir pada Leger & Rapor."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Bobot per Mata Pelajaran</h2>
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Mata Pelajaran</th>
                  <th className="pb-3 text-center">Tugas</th>
                  <th className="pb-3 text-center">UH</th>
                  <th className="pb-3 text-center">PTS</th>
                  <th className="pb-3 text-center">PAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.bobotNilai.map((b) => {
                  const m = state.mapel.find((x) => x.id === b.mapelId);
                  return (
                    <tr key={b.mapelId}>
                      <td className="py-3 font-semibold text-slate-800">{m?.nama}</td>
                      <td className="py-3 text-center">{b.bobotTugas}%</td>
                      <td className="py-3 text-center">{b.bobotUH}%</td>
                      <td className="py-3 text-center">{b.bobotPTS}%</td>
                      <td className="py-3 text-center">{b.bobotPAS}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Ubah Bobot Mapel</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (total !== 100) return;
                updateBobotNilai({
                  mapelId: bMapelId,
                  bobotTugas: Number(bTugas),
                  bobotUH: Number(bUH),
                  bobotPTS: Number(bPTS),
                  bobotPAS: Number(bPAS),
                });
              }}
            >
              <div>
                <FieldLabel>Mata Pelajaran</FieldLabel>
                <SelectInput
                  value={bMapelId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setBMapelId(id);
                    const found = state.bobotNilai.find((x) => x.mapelId === id);
                    if (found) {
                      setBTugas(String(found.bobotTugas));
                      setBUH(String(found.bobotUH));
                      setBPTS(String(found.bobotPTS));
                      setBPAS(String(found.bobotPAS));
                    }
                  }}
                >
                  {state.mapel.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama}
                    </option>
                  ))}
                </SelectInput>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Tugas (%)</FieldLabel>
                  <TextInput type="number" value={bTugas} onChange={(e) => setBTugas(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>UH (%)</FieldLabel>
                  <TextInput type="number" value={bUH} onChange={(e) => setBUH(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>PTS (%)</FieldLabel>
                  <TextInput type="number" value={bPTS} onChange={(e) => setBPTS(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>PAS (%)</FieldLabel>
                  <TextInput type="number" value={bPAS} onChange={(e) => setBPAS(e.target.value)} />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500">Total Bobot:</span>
                <Badge variant={total === 100 ? 'green' : 'red'}>{total}%</Badge>
              </div>
              <Button type="submit" className="w-full" disabled={total !== 100}>
                Simpan Bobot
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (subRoute === 'nilai-input') {
    const siswaKelas = state.siswa.filter((s) => s.kelasId === nKelasId);
    const mapelObj = state.mapel.find((m) => m.id === nMapelId);
    const kkm = mapelObj?.kkm ?? state.settings.kkmDefault;

    return (
      <div>
        <PageHeader
          title="Input Nilai Siswa"
          subtitle="Nilai Akhir dihitung otomatis dari bobot mapel dan dibandingkan dengan KKM."
        />

        <Card className="p-5 mb-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <FieldLabel>Pilih Kelas</FieldLabel>
              <SelectInput value={nKelasId} onChange={(e) => setNKelasId(e.target.value)}>
                {state.kelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    Kelas {k.nama}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Pilih Mata Pelajaran</FieldLabel>
              <SelectInput value={nMapelId} onChange={(e) => setNMapelId(e.target.value)}>
                {state.mapel.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama} (KKM {m.kkm})
                  </option>
                ))}
              </SelectInput>
            </div>
            <div className="text-xs text-slate-500 pb-2">
              Batas Ketuntasan (KKM): <strong className="text-slate-800">{kkm}</strong>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Nama Siswa</th>
                  <th className="pb-3 text-center">Tugas</th>
                  <th className="pb-3 text-center">UH</th>
                  <th className="pb-3 text-center">PTS</th>
                  <th className="pb-3 text-center">PAS</th>
                  <th className="pb-3 text-center">Nilai Akhir</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {siswaKelas.map((s) => {
                  const rec = state.nilai.find(
                    (n) => n.siswaId === s.id && n.mapelId === nMapelId
                  );
                  const tuntas = rec ? rec.nilaiAkhir >= kkm : false;
                  return (
                    <React.Fragment key={s.id}>
                      <tr>
                        <td className="py-3.5 font-semibold text-slate-800">{s.nama}</td>
                        <td className="py-3.5 text-center">{rec?.tugas ?? '-'}</td>
                        <td className="py-3.5 text-center">{rec?.uh ?? '-'}</td>
                        <td className="py-3.5 text-center">{rec?.pts ?? '-'}</td>
                        <td className="py-3.5 text-center">{rec?.pas ?? '-'}</td>
                        <td className="py-3.5 text-center font-bold text-slate-900">
                          {rec?.nilaiAkhir ?? '-'}
                        </td>
                        <td className="py-3.5">
                          {rec ? (
                            <Badge variant={tuntas ? 'green' : 'red'}>
                              {tuntas ? 'Tuntas' : 'Remedial'}
                            </Badge>
                          ) : (
                            <Badge variant="neutral">Belum Diisi</Badge>
                          )}
                        </td>
                        <td className="py-3.5 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingSiswaId(editingSiswaId === s.id ? null : s.id);
                              setValTugas(String(rec?.tugas ?? 80));
                              setValUH(String(rec?.uh ?? 80));
                              setValPTS(String(rec?.pts ?? 80));
                              setValPAS(String(rec?.pas ?? 80));
                              setValCat(rec?.catatan ?? '');
                            }}
                          >
                            {rec ? 'Edit Nilai' : 'Input Nilai'}
                          </Button>
                        </td>
                      </tr>
                      {editingSiswaId === s.id && (
                        <tr>
                          <td colSpan={8} className="bg-slate-50 p-4 rounded-xl">
                            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end">
                              <div>
                                <FieldLabel>Tugas</FieldLabel>
                                <TextInput
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={valTugas}
                                  onChange={(e) => setValTugas(e.target.value)}
                                />
                              </div>
                              <div>
                                <FieldLabel>UH</FieldLabel>
                                <TextInput
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={valUH}
                                  onChange={(e) => setValUH(e.target.value)}
                                />
                              </div>
                              <div>
                                <FieldLabel>PTS</FieldLabel>
                                <TextInput
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={valPTS}
                                  onChange={(e) => setValPTS(e.target.value)}
                                />
                              </div>
                              <div>
                                <FieldLabel>PAS</FieldLabel>
                                <TextInput
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={valPAS}
                                  onChange={(e) => setValPAS(e.target.value)}
                                />
                              </div>
                              <div>
                                <FieldLabel>Catatan</FieldLabel>
                                <TextInput
                                  value={valCat}
                                  onChange={(e) => setValCat(e.target.value)}
                                />
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    upsertNilai({
                                      tahunAjaranId: state.settings.tahunAjaranAktifId,
                                      siswaId: s.id,
                                      kelasId: nKelasId,
                                      mapelId: nMapelId,
                                      guruId: role === 'Guru' ? activeGuruId : (state.guru[0]?.id ?? 'g-1'),
                                      tugas: Number(valTugas) || 0,
                                      uh: Number(valUH) || 0,
                                      pts: Number(valPTS) || 0,
                                      pas: Number(valPAS) || 0,
                                      catatan: valCat,
                                    });
                                    setEditingSiswaId(null);
                                  }}
                                >
                                  Simpan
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

  // nilai-rapor
  const klsObj = state.kelas.find((k) => k.id === rKelasId);
  const waliObj = state.guru.find((g) => g.id === klsObj?.waliKelasId);
  const nilaiSiswaList = activeRSiswa
    ? state.nilai.filter((n) => n.siswaId === activeRSiswa.id)
    : [];
  const catatanWali = activeRSiswa
    ? state.catatanWali.find((c) => c.siswaId === activeRSiswa.id)
    : undefined;

  let sakit = 0,
    izin = 0,
    alpa = 0;
  if (activeRSiswa) {
    state.jurnal.forEach((j) => {
      const rec = j.presensiSiswa.find((p) => p.siswaId === activeRSiswa.id);
      if (rec?.status === 'Sakit') sakit++;
      if (rec?.status === 'Izin') izin++;
      if (rec?.status === 'Alpa') alpa++;
    });
  }

  return (
    <div>
      <PageHeader
        title="Leger & Rapor Siswa"
        subtitle="Menggabungkan nilai seluruh mapel, rekap absensi kelas, dan catatan wali kelas secara otomatis."
        right={
          <Button
            variant="outline"
            onClick={() => activeRSiswa && printRaporSiswa(state, activeRSiswa)}
            disabled={!activeRSiswa}
          >
            Download / Cetak Rapor (PDF)
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <FieldLabel>Pilih Kelas</FieldLabel>
              <SelectInput
                value={rKelasId}
                onChange={(e) => {
                  setRKelasId(e.target.value);
                  const first = state.siswa.find((s) => s.kelasId === e.target.value);
                  if (first) setRSiswaId(first.id);
                }}
              >
                {state.kelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    Kelas {k.nama}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Pilih Siswa</FieldLabel>
              <SelectInput
                value={activeRSiswa?.id ?? ''}
                onChange={(e) => setRSiswaId(e.target.value)}
              >
                {rSiswaList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama} ({s.nisn})
                  </option>
                ))}
              </SelectInput>
            </div>
          </div>

          {activeRSiswa && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">Nama Siswa</span>
                  <div className="font-bold text-slate-800 mt-0.5">{activeRSiswa.nama}</div>
                </div>
                <div>
                  <span className="text-slate-400">NISN</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{activeRSiswa.nisn}</div>
                </div>
                <div>
                  <span className="text-slate-400">Kelas</span>
                  <div className="font-semibold text-slate-800 mt-0.5">Kelas {klsObj?.nama}</div>
                </div>
                <div>
                  <span className="text-slate-400">Wali Kelas</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{waliObj?.nama}</div>
                </div>
              </div>

              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                    <th className="pb-3">Mata Pelajaran</th>
                    <th className="pb-3 text-center">KKM</th>
                    <th className="pb-3 text-center">Nilai Akhir</th>
                    <th className="pb-3">Capaian / Catatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.mapel.map((m) => {
                    const n = nilaiSiswaList.find((x) => x.mapelId === m.id);
                    return (
                      <tr key={m.id}>
                        <td className="py-3 font-medium text-slate-800">{m.nama}</td>
                        <td className="py-3 text-center text-slate-500">{m.kkm}</td>
                        <td className="py-3 text-center font-bold text-slate-900">
                          {n ? n.nilaiAkhir : '-'}
                        </td>
                        <td className="py-3 text-xs text-slate-600">
                          {n ? n.catatan || 'Tuntas sesuai capaian' : 'Belum dinilai'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100 text-center">
                  <div className="text-xs text-amber-700">Sakit</div>
                  <div className="text-lg font-bold text-amber-900">{sakit} hari</div>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-center">
                  <div className="text-xs text-blue-700">Izin</div>
                  <div className="text-lg font-bold text-blue-900">{izin} hari</div>
                </div>
                <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100 text-center">
                  <div className="text-xs text-rose-700">Alpa</div>
                  <div className="text-lg font-bold text-rose-900">{alpa} hari</div>
                </div>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="text-[15px] font-bold text-slate-900 mb-4">Catatan Wali Kelas</h3>
          {catatanWali && (
            <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
              <div className="font-semibold text-slate-800 mb-1">
                Ekskul: {catatanWali.ekstrakurikuler} (Predikat {catatanWali.predikatEkskul})
              </div>
              &ldquo;{catatanWali.catatan}&rdquo;
            </div>
          )}
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!activeRSiswa || !cwCatatan.trim()) return;
              upsertCatatanWali({
                tahunAjaranId: state.settings.tahunAjaranAktifId,
                siswaId: activeRSiswa.id,
                catatan: cwCatatan,
                ekstrakurikuler: cwEkskul,
                predikatEkskul: cwPredikat,
                sikapDisiplin: cwDisiplin,
                sikapSosial: cwSosial,
                sikapTanggungJawab: cwTanggungJawab,
                catatanSikap: cwCatatanSikap || cwCatatan,
              });
              setCwCatatan('');
              setCwCatatanSikap('');
            }}
          >
            <div>
              <FieldLabel>Ekstrakurikuler</FieldLabel>
              <TextInput value={cwEkskul} onChange={(e) => setCwEkskul(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Predikat Ekskul</FieldLabel>
              <SelectInput
                value={cwPredikat}
                onChange={(e) => setCwPredikat(e.target.value as 'A' | 'B' | 'C')}
              >
                <option value="A">A (Sangat Baik)</option>
                <option value="B">B (Baik)</option>
                <option value="C">C (Cukup)</option>
              </SelectInput>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <FieldLabel>Disiplin</FieldLabel>
                <SelectInput
                  value={cwDisiplin}
                  onChange={(e) =>
                    setCwDisiplin(e.target.value as 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan')
                  }
                >
                  <option value="Sangat Baik">Sangat Baik</option>
                  <option value="Baik">Baik</option>
                  <option value="Perlu Bimbingan">Perlu Bimbingan</option>
                </SelectInput>
              </div>
              <div>
                <FieldLabel>Sosial</FieldLabel>
                <SelectInput
                  value={cwSosial}
                  onChange={(e) =>
                    setCwSosial(e.target.value as 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan')
                  }
                >
                  <option value="Sangat Baik">Sangat Baik</option>
                  <option value="Baik">Baik</option>
                  <option value="Perlu Bimbingan">Perlu Bimbingan</option>
                </SelectInput>
              </div>
              <div>
                <FieldLabel>T. Jawab</FieldLabel>
                <SelectInput
                  value={cwTanggungJawab}
                  onChange={(e) =>
                    setCwTanggungJawab(
                      e.target.value as 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan'
                    )
                  }
                >
                  <option value="Sangat Baik">Sangat Baik</option>
                  <option value="Baik">Baik</option>
                  <option value="Perlu Bimbingan">Perlu Bimbingan</option>
                </SelectInput>
              </div>
            </div>
            <div>
              <FieldLabel>Catatan Sikap di Sekolah</FieldLabel>
              <TextInput
                placeholder="Perilaku & sikap keseharian di sekolah..."
                value={cwCatatanSikap}
                onChange={(e) => setCwCatatanSikap(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel required>Catatan Perkembangan Siswa</FieldLabel>
              <TextareaInput
                rows={3}
                placeholder="Tulis catatan wali kelas untuk rapor..."
                value={cwCatatan}
                onChange={(e) => setCwCatatan(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Simpan Catatan Rapor
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
