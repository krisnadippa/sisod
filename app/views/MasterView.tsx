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

export function MasterView({ subRoute }: { subRoute: string }) {
  const {
    state,
    setTahunAjaranAktif,
    addTahunAjaran,
    addGuru,
    toggleGuruAktif,
    addKelas,
    addSiswa,
    addMapel,
  } = useApp();

  // Form states
  const [taNama, setTaNama] = useState('2026/2027');
  const [taSem, setTaSem] = useState<'Ganjil' | 'Genap'>('Genap');
  const [taMulai, setTaMulai] = useState('2027-01-04');
  const [taSelesai, setTaSelesai] = useState('2027-06-18');

  const [gNip, setGNip] = useState('');
  const [gNama, setGNama] = useState('');
  const [gJabatan, setGJabatan] = useState<'Guru Kelas' | 'Guru Mapel'>('Guru Kelas');
  const [gStatus, setGStatus] = useState<'PNS' | 'PPPK' | 'GTY' | 'Honorer'>('PPPK');
  const [gEmail, setGEmail] = useState('');
  const [gTelp, setGTelp] = useState('');

  const [kNama, setKNama] = useState('');
  const [kTingkat, setKTingkat] = useState('5');
  const [kWali, setKWali] = useState(state.guru[0]?.id ?? '');
  const [kKap, setKKap] = useState('28');

  const [sNisn, setSNisn] = useState('');
  const [sNama, setSNama] = useState('');
  const [sJk, setSJk] = useState<'L' | 'P'>('L');
  const [sKelas, setSKelas] = useState(state.kelas[0]?.id ?? '');
  const [sOrtu, setSOrtu] = useState('');
  const [sTelp, setSTelp] = useState('');
  const [filterSiswaKelas, setFilterSiswaKelas] = useState('Semua');
  const [searchSiswa, setSearchSiswa] = useState('');

  const [mKode, setMKode] = useState('');
  const [mNama, setMNama] = useState('');
  const [mKkm, setMKkm] = useState('75');
  const [mKel, setMKel] = useState<'Wajib' | 'Muatan Lokal' | 'Pengembangan Diri'>('Wajib');

  if (subRoute === 'master-tahun') {
    return (
      <div>
        <PageHeader
          title="Tahun Ajaran & Semester"
          subtitle="Periode aktif menjadi acuan seluruh jadwal, perangkat ajar, jurnal, dan penilaian."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Daftar Tahun Ajaran</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                    <th className="pb-3">Tahun Ajaran</th>
                    <th className="pb-3">Semester</th>
                    <th className="pb-3">Rentang Tanggal</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.tahunAjaran.map((ta) => (
                    <tr key={ta.id}>
                      <td className="py-3 font-semibold text-slate-800">{ta.nama}</td>
                      <td className="py-3 text-slate-600">{ta.semester}</td>
                      <td className="py-3 text-xs text-slate-500">
                        {ta.tanggalMulai} s/d {ta.tanggalSelesai}
                      </td>
                      <td className="py-3">
                        <Badge variant={ta.aktif ? 'green' : 'neutral'}>
                          {ta.aktif ? 'Aktif' : 'Arsip'}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        {!ta.aktif && (
                          <Button size="sm" variant="outline" onClick={() => setTahunAjaranAktif(ta.id)}>
                            Aktifkan
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Tambah Tahun Ajaran</h2>
            <form
              className="space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!taNama.trim()) return;
                addTahunAjaran({
                  nama: taNama,
                  semester: taSem,
                  aktif: false,
                  tanggalMulai: taMulai,
                  tanggalSelesai: taSelesai,
                });
              }}
            >
              <div>
                <FieldLabel required>Tahun Ajaran</FieldLabel>
                <TextInput value={taNama} onChange={(e) => setTaNama(e.target.value)} />
              </div>
              <div>
                <FieldLabel required>Semester</FieldLabel>
                <SelectInput
                  value={taSem}
                  onChange={(e) => setTaSem(e.target.value as 'Ganjil' | 'Genap')}
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </SelectInput>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Mulai</FieldLabel>
                  <TextInput type="date" value={taMulai} onChange={(e) => setTaMulai(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Selesai</FieldLabel>
                  <TextInput type="date" value={taSelesai} onChange={(e) => setTaSelesai(e.target.value)} />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Simpan Tahun Ajaran
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (subRoute === 'master-guru') {
    return (
      <div>
        <PageHeader
          title="Data Guru & Tenaga Pendidik"
          subtitle="Terhubung ke penugasan wali kelas, jadwal mengajar, perangkat ajar, dan presensi."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">
              Daftar Guru ({state.guru.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                    <th className="pb-3">Nama & NIP</th>
                    <th className="pb-3">Jabatan</th>
                    <th className="pb-3">Wali Kelas</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.guru.map((g) => {
                    const wali = state.kelas.find((k) => k.waliKelasId === g.id);
                    return (
                      <tr key={g.id}>
                        <td className="py-3">
                          <div className="font-semibold text-slate-800">{g.nama}</div>
                          <div className="text-xs text-slate-400">NIP: {g.nip}</div>
                        </td>
                        <td className="py-3 text-xs text-slate-600">
                          {g.jabatan} ({g.statusKepegawaian})
                        </td>
                        <td className="py-3 text-xs">
                          {wali ? <Badge variant="blue">Kelas {wali.nama}</Badge> : '-'}
                        </td>
                        <td className="py-3">
                          <Badge variant={g.aktif ? 'green' : 'neutral'}>
                            {g.aktif ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </td>
                        <td className="py-3 text-right">
                          <Button size="sm" variant="outline" onClick={() => toggleGuruAktif(g.id)}>
                            {g.aktif ? 'Nonaktifkan' : 'Aktifkan'}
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
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Tambah Guru Baru</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!gNama.trim()) return;
                addGuru({
                  nip: gNip || '-',
                  nama: gNama,
                  jabatan: gJabatan,
                  statusKepegawaian: gStatus,
                  email: gEmail || '-',
                  telepon: gTelp || '-',
                  aktif: true,
                });
                setGNip('');
                setGNama('');
                setGEmail('');
                setGTelp('');
              }}
            >
              <div>
                <FieldLabel required>Nama Lengkap & Gelar</FieldLabel>
                <TextInput
                  placeholder="cth: Andi Wijaya, S.Pd"
                  value={gNama}
                  onChange={(e) => setGNama(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>NIP / NUPTK</FieldLabel>
                <TextInput
                  placeholder="1990..."
                  value={gNip}
                  onChange={(e) => setGNip(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Jabatan</FieldLabel>
                  <SelectInput
                    value={gJabatan}
                    onChange={(e) => setGJabatan(e.target.value as 'Guru Kelas' | 'Guru Mapel')}
                  >
                    <option value="Guru Kelas">Guru Kelas</option>
                    <option value="Guru Mapel">Guru Mapel</option>
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel>Status</FieldLabel>
                  <SelectInput
                    value={gStatus}
                    onChange={(e) =>
                      setGStatus(e.target.value as 'PNS' | 'PPPK' | 'GTY' | 'Honorer')
                    }
                  >
                    <option value="PNS">PNS</option>
                    <option value="PPPK">PPPK</option>
                    <option value="GTY">GTY</option>
                    <option value="Honorer">Honorer</option>
                  </SelectInput>
                </div>
              </div>
              <div>
                <FieldLabel>Email</FieldLabel>
                <TextInput
                  type="email"
                  placeholder="guru@sekolah.sch.id"
                  value={gEmail}
                  onChange={(e) => setGEmail(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>No. Telepon / WA</FieldLabel>
                <TextInput
                  placeholder="0812..."
                  value={gTelp}
                  onChange={(e) => setGTelp(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                Simpan Data Guru
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (subRoute === 'master-kelas') {
    return (
      <div>
        <PageHeader
          title="Data Kelas (Rombongan Belajar)"
          subtitle="Setiap kelas terhubung dengan Wali Kelas, daftar siswa, jadwal, dan leger nilai."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Daftar Rombel</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                    <th className="pb-3">Kelas</th>
                    <th className="pb-3">Tingkat</th>
                    <th className="pb-3">Wali Kelas</th>
                    <th className="pb-3 text-right">Jumlah Siswa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.kelas.map((k) => {
                    const wali = state.guru.find((g) => g.id === k.waliKelasId);
                    const jmlSiswa = state.siswa.filter((s) => s.kelasId === k.id && s.aktif).length;
                    return (
                      <tr key={k.id}>
                        <td className="py-3 font-bold text-slate-800">Kelas {k.nama}</td>
                        <td className="py-3 text-slate-600">Kelas {k.tingkat} SD</td>
                        <td className="py-3 text-slate-700">{wali?.nama ?? '-'}</td>
                        <td className="py-3 text-right">
                          <Badge variant="blue">
                            {jmlSiswa} / {k.kapasitas}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Tambah Kelas</h2>
            <form
              className="space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!kNama.trim()) return;
                addKelas({
                  nama: kNama,
                  tingkat: Number(kTingkat) || 1,
                  waliKelasId: kWali,
                  kapasitas: Number(kKap) || 28,
                });
                setKNama('');
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel required>Nama Kelas</FieldLabel>
                  <TextInput
                    placeholder="cth: 5A"
                    value={kNama}
                    onChange={(e) => setKNama(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Tingkat</FieldLabel>
                  <SelectInput value={kTingkat} onChange={(e) => setKTingkat(e.target.value)}>
                    {[1, 2, 3, 4, 5, 6].map((t) => (
                      <option key={t} value={t}>
                        Tingkat {t}
                      </option>
                    ))}
                  </SelectInput>
                </div>
              </div>
              <div>
                <FieldLabel>Wali Kelas</FieldLabel>
                <SelectInput value={kWali} onChange={(e) => setKWali(e.target.value)}>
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
                <FieldLabel>Kapasitas Maksimal</FieldLabel>
                <TextInput type="number" value={kKap} onChange={(e) => setKKap(e.target.value)} />
              </div>
              <Button type="submit" className="w-full">
                Simpan Kelas
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (subRoute === 'master-siswa') {
    const filteredSiswa = state.siswa.filter((s) => {
      if (filterSiswaKelas !== 'Semua' && s.kelasId !== filterSiswaKelas) return false;
      if (
        searchSiswa.trim() &&
        !`${s.nama} ${s.nisn}`.toLowerCase().includes(searchSiswa.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    return (
      <div>
        <PageHeader
          title="Data Siswa"
          subtitle="Siswa otomatis muncul di presensi kelas, input nilai, dan rapor sesuai kelasnya."
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-slate-900">Daftar Siswa</h2>
              <Badge variant="neutral">{filteredSiswa.length} siswa</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 pb-4 border-b border-slate-100">
              <TextInput
                placeholder="Cari nama atau NISN siswa..."
                value={searchSiswa}
                onChange={(e) => setSearchSiswa(e.target.value)}
                className="h-9 text-xs"
              />
              <SelectInput
                value={filterSiswaKelas}
                onChange={(e) => setFilterSiswaKelas(e.target.value)}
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
                    <th className="pb-3">NISN</th>
                    <th className="pb-3">Nama Siswa</th>
                    <th className="pb-3">L/P</th>
                    <th className="pb-3">Kelas</th>
                    <th className="pb-3">Orang Tua / WA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSiswa.map((s) => {
                    const kls = state.kelas.find((k) => k.id === s.kelasId);
                    return (
                      <tr key={s.id}>
                        <td className="py-3 text-xs font-mono text-slate-500">{s.nisn}</td>
                        <td className="py-3 font-semibold text-slate-800">{s.nama}</td>
                        <td className="py-3 text-xs text-slate-600">{s.jenisKelamin}</td>
                        <td className="py-3">
                          <Badge variant="blue">Kelas {kls?.nama ?? '-'}</Badge>
                        </td>
                        <td className="py-3 text-xs text-slate-500">
                          {s.namaOrtu} ({s.teleponOrtu})
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Tambah Siswa Baru</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!sNama.trim()) return;
                addSiswa({
                  nisn: sNisn || '-',
                  nama: sNama,
                  jenisKelamin: sJk,
                  kelasId: sKelas,
                  namaOrtu: sOrtu || '-',
                  teleponOrtu: sTelp || '-',
                  aktif: true,
                });
                setSNisn('');
                setSNama('');
                setSOrtu('');
                setSTelp('');
              }}
            >
              <div>
                <FieldLabel required>Nama Lengkap Siswa</FieldLabel>
                <TextInput value={sNama} onChange={(e) => setSNama(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>NISN</FieldLabel>
                  <TextInput value={sNisn} onChange={(e) => setSNisn(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Jenis Kelamin</FieldLabel>
                  <SelectInput
                    value={sJk}
                    onChange={(e) => setSJk(e.target.value as 'L' | 'P')}
                  >
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </SelectInput>
                </div>
              </div>
              <div>
                <FieldLabel>Kelas</FieldLabel>
                <SelectInput value={sKelas} onChange={(e) => setSKelas(e.target.value)}>
                  {state.kelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama}
                    </option>
                  ))}
                </SelectInput>
              </div>
              <div>
                <FieldLabel>Nama Orang Tua / Wali</FieldLabel>
                <TextInput value={sOrtu} onChange={(e) => setSOrtu(e.target.value)} />
              </div>
              <div>
                <FieldLabel>No. WA Orang Tua</FieldLabel>
                <TextInput value={sTelp} onChange={(e) => setSTelp(e.target.value)} />
              </div>
              <Button type="submit" className="w-full">
                Simpan Data Siswa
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
        title="Mata Pelajaran & KKTP/KKM"
        subtitle="Nilai KKM per mapel otomatis menjadi batas ketuntasan pada modul Penilaian & Rapor."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">Daftar Mata Pelajaran</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Kode</th>
                  <th className="pb-3">Nama Mata Pelajaran</th>
                  <th className="pb-3">Kelompok</th>
                  <th className="pb-3 text-right">KKM / KKTP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.mapel.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 font-mono text-xs font-semibold text-blue-600">{m.kode}</td>
                    <td className="py-3 font-semibold text-slate-800">{m.nama}</td>
                    <td className="py-3">
                      <Badge variant="neutral">{m.kelompok}</Badge>
                    </td>
                    <td className="py-3 text-right font-bold text-slate-800">{m.kkm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">Tambah Mata Pelajaran</h2>
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!mKode.trim() || !mNama.trim()) return;
              addMapel({
                kode: mKode.toUpperCase(),
                nama: mNama,
                kkm: Number(mKkm) || 75,
                kelompok: mKel,
              });
              setMKode('');
              setMNama('');
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel required>Kode</FieldLabel>
                <TextInput
                  placeholder="IPA"
                  value={mKode}
                  onChange={(e) => setMKode(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel required>KKM</FieldLabel>
                <TextInput
                  type="number"
                  value={mKkm}
                  onChange={(e) => setMKkm(e.target.value)}
                />
              </div>
            </div>
            <div>
              <FieldLabel required>Nama Mata Pelajaran</FieldLabel>
              <TextInput
                placeholder="Seni Budaya & Prakarya"
                value={mNama}
                onChange={(e) => setMNama(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Kelompok</FieldLabel>
              <SelectInput
                value={mKel}
                onChange={(e) =>
                  setMKel(e.target.value as 'Wajib' | 'Muatan Lokal' | 'Pengembangan Diri')
                }
              >
                <option value="Wajib">Wajib</option>
                <option value="Muatan Lokal">Muatan Lokal</option>
                <option value="Pengembangan Diri">Pengembangan Diri</option>
              </SelectInput>
            </div>
            <Button type="submit" className="w-full">
              Simpan Mata Pelajaran
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
