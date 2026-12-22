'use client';

import React, { useState } from 'react';
import { useApp } from '../lib/AppContext';
import {
  printKwitansiSpp,
  printLaporanKeuangan,
  printSlipGaji,
  TransaksiKeuanganItem,
} from '../lib/pdfTemplates';
import { DateRangeCalendar } from '../components/DateRangeCalendar';
import {
  Badge,
  Button,
  Card,
  FieldLabel,
  PageHeader,
  SelectInput,
  TextInput,
} from '../components/ui';

export function KeuanganView({ subRoute }: { subRoute: string }) {
  const { state, addTagihanSpp, bayarTagihanSpp, addGajiGuru, bayarGajiGuru } = useApp();

  // Form SPP
  const [sppSiswaId, setSppSiswaId] = useState(state.siswa[0]?.id ?? '');
  const [sppBulan, setSppBulan] = useState('Januari 2027');
  const [sppJenis, setSppJenis] = useState<'SPP Bulanan' | 'Uang Kegiatan' | 'Seragam & Buku'>(
    'SPP Bulanan'
  );
  const [sppNominal, setSppNominal] = useState('350000');

  // Form Gaji
  const [gjGuruId, setGjGuruId] = useState(state.guru[0]?.id ?? '');
  const [gjBulan, setGjBulan] = useState('Desember 2026');
  const [gjPokok, setGjPokok] = useState('3500000');
  const [gjTunjangan, setGjTunjangan] = useState('500000');
  const [gjPotongan, setGjPotongan] = useState('0');

  // Filter SPP & Laporan
  const [filterSppKelas, setFilterSppKelas] = useState('Semua');
  const [filterSppStatus, setFilterSppStatus] = useState('Semua');
  const [searchSppSiswa, setSearchSppSiswa] = useState('');

  const [lapStartDate, setLapStartDate] = useState('2026-12-01');
  const [lapEndDate, setLapEndDate] = useState('2026-12-31');
  const [lapTipe, setLapTipe] = useState<'Semua' | 'Pemasukan' | 'Pengeluaran'>('Semua');
  const [lapKelasId, setLapKelasId] = useState('Semua');

  const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

  const tagihanList = state.tagihanSpp ?? [];
  const gajiList = state.gajiGuru ?? [];

  if (subRoute === 'keuangan-gaji') {
    const totalGaji = gajiList.reduce((acc, g) => acc + g.totalDiterima, 0);
    const totalDibayar = gajiList
      .filter((g) => g.status === 'Dibayar')
      .reduce((acc, g) => acc + g.totalDiterima, 0);

  return (
      <div>
        <PageHeader
          title="Gaji & Tunjangan Guru"
          subtitle="Kelola penggajian bulanan guru, tunjangan wali kelas/jabatan, potongan, dan cetak slip gaji PDF."
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <Card className="p-4">
            <div className="text-xs text-slate-500">Total Anggaran Gaji</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{rupiah(totalGaji)}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-slate-500">Sudah Dibayar</div>
            <div className="text-xl font-bold text-emerald-600 mt-1">{rupiah(totalDibayar)}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-slate-500">Menunggu Pencairan</div>
            <div className="text-xl font-bold text-amber-600 mt-1">
              {rupiah(totalGaji - totalDibayar)}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Daftar Penggajian Guru</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                    <th className="pb-3">Nama Guru & Periode</th>
                    <th className="pb-3 text-right">Pokok + Tunj.</th>
                    <th className="pb-3 text-right">Potongan</th>
                    <th className="pb-3 text-right">Total</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {gajiList.map((gj) => {
                    const g = state.guru.find((x) => x.id === gj.guruId);
                    return (
                      <tr key={gj.id}>
                        <td className="py-3">
                          <div className="font-semibold text-slate-800">{g?.nama}</div>
                          <div className="text-xs text-slate-400">{gj.bulan}</div>
                        </td>
                        <td className="py-3 text-right text-xs text-slate-600">
                          {rupiah(gj.gajiPokok + gj.tunjangan)}
                        </td>
                        <td className="py-3 text-right text-xs text-rose-600">
                          -{rupiah(gj.potongan)}
                        </td>
                        <td className="py-3 text-right font-bold text-slate-900">
                          {rupiah(gj.totalDiterima)}
                        </td>
                        <td className="py-3">
                          <Badge variant={gj.status === 'Dibayar' ? 'green' : 'amber'}>
                            {gj.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                          {gj.status === 'Menunggu' && (
                            <Button size="sm" onClick={() => bayarGajiGuru(gj.id)}>
                              Bayar
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => printSlipGaji(state, gj)}
                          >
                            Slip PDF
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
            <h2 className="text-[15px] font-bold text-slate-900 mb-4">Buat Data Gaji Guru</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                addGajiGuru({
                  tahunAjaranId: state.settings.tahunAjaranAktifId,
                  guruId: gjGuruId,
                  bulan: gjBulan,
                  gajiPokok: Number(gjPokok) || 0,
                  tunjangan: Number(gjTunjangan) || 0,
                  potongan: Number(gjPotongan) || 0,
                });
              }}
            >
              <div>
                <FieldLabel>Pilih Guru</FieldLabel>
                <SelectInput value={gjGuruId} onChange={(e) => setGjGuruId(e.target.value)}>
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
                <FieldLabel>Periode Bulan</FieldLabel>
                <TextInput value={gjBulan} onChange={(e) => setGjBulan(e.target.value)} />
              </div>
              <div>
                <FieldLabel>Gaji Pokok (Rp)</FieldLabel>
                <TextInput
                  type="number"
                  value={gjPokok}
                  onChange={(e) => setGjPokok(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Tunjangan (Rp)</FieldLabel>
                  <TextInput
                    type="number"
                    value={gjTunjangan}
                    onChange={(e) => setGjTunjangan(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Potongan (Rp)</FieldLabel>
                  <TextInput
                    type="number"
                    value={gjPotongan}
                    onChange={(e) => setGjPotongan(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Simpan Gaji Guru
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (subRoute === 'keuangan-laporan') {
    const allTransaksi: (TransaksiKeuanganItem & { kelasId?: string })[] = [
      ...tagihanList.map((t) => {
        const s = state.siswa.find((x) => x.id === t.siswaId);
        const k = state.kelas.find((x) => x.id === s?.kelasId);
        return {
          tanggal: t.tanggalBayar ?? '2026-12-22',
          kode: t.kode,
          uraian: `${s?.nama ?? '-'} (Kelas ${k?.nama ?? '-'})`,
          kategori: `${t.jenis} • ${t.bulan}`,
          tipe: 'Pemasukan' as const,
          nominal: t.nominal,
          status: t.status,
          kelasId: s?.kelasId,
        };
      }),
      ...gajiList.map((g) => {
        const guru = state.guru.find((x) => x.id === g.guruId);
        return {
          tanggal: g.tanggalBayar ?? '2026-12-22',
          kode: g.id.toUpperCase(),
          uraian: `${guru?.nama ?? '-'} (${guru?.jabatan ?? '-'})`,
          kategori: `Gaji & Tunjangan • ${g.bulan}`,
          tipe: 'Pengeluaran' as const,
          nominal: g.totalDiterima,
          status: g.status,
        };
      }),
    ].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

    const filteredTransaksi = allTransaksi.filter((tr) => {
      if (lapStartDate && tr.tanggal < lapStartDate) return false;
      if (lapEndDate && tr.tanggal > lapEndDate) return false;
      if (lapTipe !== 'Semua' && tr.tipe !== lapTipe) return false;
      if (lapKelasId !== 'Semua' && tr.tipe === 'Pemasukan' && tr.kelasId !== lapKelasId)
        return false;
      if (lapKelasId !== 'Semua' && tr.tipe === 'Pengeluaran') return false;
      return true;
    });

    const masukLunas = filteredTransaksi
      .filter((t) => t.tipe === 'Pemasukan' && t.status === 'Lunas')
      .reduce((a, b) => a + b.nominal, 0);
    const piutangSpp = filteredTransaksi
      .filter((t) => t.tipe === 'Pemasukan' && t.status === 'Belum Lunas')
      .reduce((a, b) => a + b.nominal, 0);
    const keluarGaji = filteredTransaksi
      .filter((t) => t.tipe === 'Pengeluaran' && t.status === 'Dibayar')
      .reduce((a, b) => a + b.nominal, 0);
    const gajiPending = filteredTransaksi
      .filter((t) => t.tipe === 'Pengeluaran' && t.status === 'Menunggu')
      .reduce((a, b) => a + b.nominal, 0);

  return (
      <div>
        <PageHeader
          title="Laporan Detail Keuangan Sekolah"
          subtitle="Rincian arus kas pemasukan SPP & pengeluaran gaji guru dengan filter kalender."
          right={
            <div className="flex flex-wrap items-center gap-2">
              <DateRangeCalendar
                startDate={lapStartDate}
                endDate={lapEndDate}
                onChange={(s, e) => {
                  setLapStartDate(s);
                  setLapEndDate(e);
                }}
              />
              <Button
                variant="outline"
                onClick={() =>
                  printLaporanKeuangan(state, filteredTransaksi, lapStartDate, lapEndDate)
                }
              >
                Download PDF
              </Button>
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <Card className="p-4">
            <div className="text-xs text-slate-500">Pemasukan Lunas</div>
            <div className="text-xl font-bold text-emerald-600 mt-1">{rupiah(masukLunas)}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">SPP & Tagihan masuk</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-slate-500">Piutang Belum Lunas</div>
            <div className="text-xl font-bold text-amber-600 mt-1">{rupiah(piutangSpp)}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Menunggu pembayaran siswa</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-slate-500">Pengeluaran Gaji Dibayar</div>
            <div className="text-xl font-bold text-rose-600 mt-1">{rupiah(keluarGaji)}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Menunggu cair: {rupiah(gajiPending)}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-slate-500">Arus Kas Bersih</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {rupiah(masukLunas - keluarGaji)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {filteredTransaksi.length} transaksi pada periode
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['Semua', 'Pemasukan', 'Pengeluaran'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setLapTipe(t)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    lapTipe === t
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="w-48">
              <SelectInput
                value={lapKelasId}
                onChange={(e) => setLapKelasId(e.target.value)}
                className="h-9 text-xs"
              >
                <option value="Semua">Semua Kelas (Siswa & Guru)</option>
                {state.kelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    Hanya Kelas {k.nama}
                  </option>
                ))}
              </SelectInput>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Tanggal</th>
                  <th className="pb-3">Kode</th>
                  <th className="pb-3">Uraian & Kategori</th>
                  <th className="pb-3">Tipe</th>
                  <th className="pb-3 text-right">Nominal</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransaksi.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                      Tidak ada transaksi pada rentang tanggal atau filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredTransaksi.map((tr) => (
                    <tr key={`${tr.kode}-${tr.tanggal}`}>
                      <td className="py-3 text-xs text-slate-500 whitespace-nowrap">
                        {tr.tanggal}
                      </td>
                      <td className="py-3 font-mono text-xs text-slate-500">{tr.kode}</td>
                      <td className="py-3">
                        <div className="font-semibold text-slate-800">{tr.uraian}</div>
                        <div className="text-xs text-slate-400">{tr.kategori}</div>
                      </td>
                      <td className="py-3">
                        <Badge variant={tr.tipe === 'Pemasukan' ? 'green' : 'red'}>
                          {tr.tipe}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-bold text-slate-900">
                        {tr.tipe === 'Pengeluaran' ? '-' : '+'}
                        {rupiah(tr.nominal)}
                      </td>
                      <td className="py-3 text-right">
                        <Badge
                          variant={
                            tr.status === 'Lunas' || tr.status === 'Dibayar' ? 'blue' : 'amber'
                          }
                        >
                          {tr.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  // keuangan-spp
  const totalLunas = tagihanList
    .filter((t) => t.status === 'Lunas')
    .reduce((acc, t) => acc + t.nominal, 0);
  const totalBelum = tagihanList
    .filter((t) => t.status === 'Belum Lunas')
    .reduce((acc, t) => acc + t.nominal, 0);

  const filteredTagihan = tagihanList.filter((t) => {
    const s = state.siswa.find((x) => x.id === t.siswaId);
    if (filterSppKelas !== 'Semua' && s?.kelasId !== filterSppKelas) return false;
    if (filterSppStatus !== 'Semua' && t.status !== filterSppStatus) return false;
    if (
      searchSppSiswa.trim() &&
      !`${s?.nama ?? ''} ${t.kode}`.toLowerCase().includes(searchSppSiswa.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        title="Tagihan SPP & Pembayaran Siswa"
        subtitle="Buat tagihan SPP bulanan / kegiatan siswa, tandai lunas, dan cetak kwitansi PDF."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <Card className="p-4">
          <div className="text-xs text-slate-500">Total Tagihan</div>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {rupiah(totalLunas + totalBelum)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Sudah Lunas</div>
          <div className="text-xl font-bold text-emerald-600 mt-1">{rupiah(totalLunas)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Belum Lunas</div>
          <div className="text-xl font-bold text-rose-600 mt-1">{rupiah(totalBelum)}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold text-slate-900">
              Daftar Tagihan Siswa
            </h2>
            <Badge variant="neutral">{filteredTagihan.length} tagihan</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 pb-4 border-b border-slate-100">
            <TextInput
              placeholder="Cari nama siswa / kode..."
              value={searchSppSiswa}
              onChange={(e) => setSearchSppSiswa(e.target.value)}
              className="h-9 text-xs"
            />
            <SelectInput
              value={filterSppKelas}
              onChange={(e) => setFilterSppKelas(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="Semua">Semua Kelas</option>
              {state.kelas.map((k) => (
                <option key={k.id} value={k.id}>
                  Kelas {k.nama}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={filterSppStatus}
              onChange={(e) => setFilterSppStatus(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="Semua">Semua Status</option>
              <option value="Lunas">Lunas</option>
              <option value="Belum Lunas">Belum Lunas</option>
            </SelectInput>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase text-slate-400">
                  <th className="pb-3">Kode</th>
                  <th className="pb-3">Siswa & Kelas</th>
                  <th className="pb-3">Jenis & Bulan</th>
                  <th className="pb-3 text-right">Nominal</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTagihan.map((t) => {
                  const s = state.siswa.find((x) => x.id === t.siswaId);
                  const k = state.kelas.find((x) => x.id === s?.kelasId);
                  return (
                    <tr key={t.id}>
                      <td className="py-3 font-mono text-xs text-slate-500">{t.kode}</td>
                      <td className="py-3">
                        <div className="font-semibold text-slate-800">{s?.nama}</div>
                        <div className="text-xs text-slate-400">Kelas {k?.nama ?? '-'}</div>
                      </td>
                      <td className="py-3 text-xs text-slate-600">
                        {t.jenis} • {t.bulan}
                      </td>
                      <td className="py-3 text-right font-bold text-slate-900">
                        {rupiah(t.nominal)}
                      </td>
                      <td className="py-3">
                        <Badge variant={t.status === 'Lunas' ? 'green' : 'red'}>
                          {t.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                        {t.status === 'Belum Lunas' && (
                          <Button size="sm" onClick={() => bayarTagihanSpp(t.id)}>
                            Bayar
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => printKwitansiSpp(state, t)}
                        >
                          PDF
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
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">Buat Tagihan Baru</h2>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              addTagihanSpp({
                tahunAjaranId: state.settings.tahunAjaranAktifId,
                siswaId: sppSiswaId,
                bulan: sppBulan,
                jenis: sppJenis,
                nominal: Number(sppNominal) || 0,
              });
            }}
          >
            <div>
              <FieldLabel>Siswa</FieldLabel>
              <SelectInput value={sppSiswaId} onChange={(e) => setSppSiswaId(e.target.value)}>
                {state.siswa
                  .filter((s) => s.aktif)
                  .map((s) => {
                    const k = state.kelas.find((x) => x.id === s.kelasId);
                    return (
                      <option key={s.id} value={s.id}>
                        {s.nama} (Kelas {k?.nama})
                      </option>
                    );
                  })}
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Jenis Tagihan</FieldLabel>
              <SelectInput
                value={sppJenis}
                onChange={(e) =>
                  setSppJenis(
                    e.target.value as 'SPP Bulanan' | 'Uang Kegiatan' | 'Seragam & Buku'
                  )
                }
              >
                <option value="SPP Bulanan">SPP Bulanan</option>
                <option value="Uang Kegiatan">Uang Kegiatan</option>
                <option value="Seragam & Buku">Seragam & Buku</option>
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Periode / Bulan</FieldLabel>
              <TextInput value={sppBulan} onChange={(e) => setSppBulan(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Nominal (Rp)</FieldLabel>
              <TextInput
                type="number"
                value={sppNominal}
                onChange={(e) => setSppNominal(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Terbitkan Tagihan
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
