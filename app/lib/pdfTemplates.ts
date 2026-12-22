import { AppState, GajiGuru, HariType, Siswa, TagihanSpp } from './types';

function escapeHtml(val: string | number): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openPrintDocument(
  title: string,
  bodyHtml: string,
  orientation: 'portrait' | 'landscape' = 'portrait'
) {
  const pageSize = orientation === 'landscape' ? 'A4 landscape' : 'A4';
  const pageMargin = orientation === 'landscape' ? '12mm 14mm' : '16mm 18mm';
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: ${pageSize}; margin: ${pageMargin}; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Arial, Helvetica, sans-serif;
      color: #0f172a;
      font-size: 11.5px;
      line-height: 1.45;
      margin: 0;
      padding: 0;
    }
    .kop {
      border-bottom: 3px double #0f172a;
      padding-bottom: 10px;
      margin-bottom: 16px;
      text-align: center;
    }
    .kop .instansi { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: #475569; }
    .kop .sekolah { font-size: 18px; font-weight: 800; text-transform: uppercase; margin: 2px 0; }
    .kop .alamat { font-size: 11px; color: #334155; }
    .doc-title {
      text-align: center;
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      margin: 12px 0 14px;
      letter-spacing: 0.4px;
    }
    .meta-grid {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
      font-size: 11.5px;
    }
    .meta-grid td { padding: 3px 6px; vertical-align: top; }
    .meta-grid .label { width: 130px; color: #475569; }
    .meta-grid .sep { width: 12px; }
    .meta-grid .val { font-weight: 600; }
    .section-title {
      font-size: 12px;
      font-weight: 700;
      margin: 14px 0 6px;
      color: #0f172a;
      text-transform: uppercase;
    }
    table.data {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
    }
    table.data th, table.data td {
      border: 1px solid #334155;
      padding: 6px 8px;
      text-align: left;
    }
    table.data th {
      background: #f1f5f9;
      font-weight: 700;
      font-size: 10.5px;
      text-transform: uppercase;
    }
    table.data td.center, table.data th.center { text-align: center; }
    .box {
      border: 1px solid #334155;
      padding: 8px 10px;
      border-radius: 4px;
      background: #fafafa;
      margin-bottom: 12px;
    }
    .ttd-grid {
      width: 100%;
      margin-top: 26px;
      border-collapse: collapse;
      page-break-inside: avoid;
    }
    .ttd-grid td {
      width: 33.33%;
      text-align: center;
      vertical-align: top;
      padding: 0 8px;
    }
    .ttd-space { height: 58px; }
    .ttd-name { font-weight: 700; text-decoration: underline; }
    .badge-ok { color: #047857; font-weight: 700; }
    .badge-warn { color: #b91c1c; font-weight: 700; }
    @media print {
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  ${bodyHtml}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) {
    window.print();
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

function buildKopHtml(state: AppState): string {
  return `
    <div class="kop">
      <div class="instansi">Laporan Resmi Administrasi & Akademik Sekolah Dasar</div>
      <div class="sekolah">${escapeHtml(state.settings.namaSekolah)}</div>
      <div class="alamat">NPSN: ${escapeHtml(state.settings.npsn)} • ${escapeHtml(state.settings.alamat)}</div>
    </div>
  `;
}

export function printRaporSiswa(state: AppState, siswa: Siswa) {
  const ta = state.tahunAjaran.find((t) => t.id === state.settings.tahunAjaranAktifId);
  const kelas = state.kelas.find((k) => k.id === siswa.kelasId);
  const wali = state.guru.find((g) => g.id === kelas?.waliKelasId);
  const catatanWali = state.catatanWali.find((c) => c.siswaId === siswa.id);
  const nilaiSiswa = state.nilai.filter((n) => n.siswaId === siswa.id);

  let hadir = 0,
    sakit = 0,
    izin = 0,
    alpa = 0;
  state.jurnal.forEach((j) => {
    const rec = j.presensiSiswa.find((p) => p.siswaId === siswa.id);
    if (!rec) return;
    if (rec.status === 'Hadir') hadir++;
    else if (rec.status === 'Sakit') sakit++;
    else if (rec.status === 'Izin') izin++;
    else alpa++;
  });

  const rowsNilai = state.mapel
    .map((m, idx) => {
      const n = nilaiSiswa.find((x) => x.mapelId === m.id);
      const tuntas = n ? n.nilaiAkhir >= m.kkm : false;
      return `
        <tr>
          <td class="center">${idx + 1}</td>
          <td>${escapeHtml(m.nama)}</td>
          <td class="center">${m.kkm}</td>
          <td class="center">${n ? n.tugas : '-'}</td>
          <td class="center">${n ? n.uh : '-'}</td>
          <td class="center">${n ? n.pts : '-'}</td>
          <td class="center">${n ? n.pas : '-'}</td>
          <td class="center"><strong>${n ? n.nilaiAkhir : '-'}</strong></td>
          <td>${
            n
              ? `<span class="${tuntas ? 'badge-ok' : 'badge-warn'}">${
                  tuntas ? 'Tuntas' : 'Perlu Bimbingan'
                }</span>${n.catatan ? ` — ${escapeHtml(n.catatan)}` : ''}`
              : 'Belum dinilai'
          }</td>
        </tr>
      `;
    })
    .join('');

  const body = `
    ${buildKopHtml(state)}
    <div class="doc-title">Laporan Hasil Belajar Siswa (Rapor)</div>

    <table class="meta-grid">
      <tr>
        <td class="label">Nama Peserta Didik</td><td class="sep">:</td><td class="val">${escapeHtml(siswa.nama)}</td>
        <td class="label">Kelas</td><td class="sep">:</td><td class="val">Kelas ${escapeHtml(kelas?.nama ?? '-')}</td>
      </tr>
      <tr>
        <td class="label">NISN</td><td class="sep">:</td><td class="val">${escapeHtml(siswa.nisn)}</td>
        <td class="label">Tahun Ajaran</td><td class="sep">:</td><td class="val">${escapeHtml(ta?.nama ?? '-')} (${escapeHtml(ta?.semester ?? '-')})</td>
      </tr>
      <tr>
        <td class="label">Orang Tua / Wali</td><td class="sep">:</td><td class="val">${escapeHtml(siswa.namaOrtu)}</td>
        <td class="label">Wali Kelas</td><td class="sep">:</td><td class="val">${escapeHtml(wali?.nama ?? '-')}</td>
      </tr>
    </table>

    <div class="section-title">A. Capaian Nilai Akademik</div>
    <table class="data">
      <thead>
        <tr>
          <th class="center" style="width:32px">No</th>
          <th>Mata Pelajaran</th>
          <th class="center">KKM</th>
          <th class="center">Tugas</th>
          <th class="center">UH</th>
          <th class="center">PTS</th>
          <th class="center">PAS</th>
          <th class="center">Nilai Akhir</th>
          <th>Status & Catatan</th>
        </tr>
      </thead>
      <tbody>${rowsNilai}</tbody>
    </table>

    <div class="section-title">B. Sikap & Perilaku di Sekolah</div>
    <table class="data">
      <thead>
        <tr>
          <th>Kedisiplinan</th>
          <th>Sikap Sosial & Sopan Santun</th>
          <th>Tanggung Jawab Belajar</th>
          <th>Ekstrakurikuler</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHtml(catatanWali?.sikapDisiplin ?? 'Baik')}</td>
          <td>${escapeHtml(catatanWali?.sikapSosial ?? 'Baik')}</td>
          <td>${escapeHtml(catatanWali?.sikapTanggungJawab ?? 'Baik')}</td>
          <td>${escapeHtml(catatanWali?.ekstrakurikuler ?? 'Pramuka')} (Predikat ${escapeHtml(catatanWali?.predikatEkskul ?? 'A')})</td>
        </tr>
      </tbody>
    </table>

    <div class="box">
      <strong>Catatan Sikap & Wali Kelas:</strong><br/>
      ${escapeHtml(
        catatanWali?.catatanSikap ||
          'Ananda mengikuti kegiatan belajar dengan baik dan tertib.'
      )}
      ${catatanWali?.catatan ? `<br/><em>${escapeHtml(catatanWali.catatan)}</em>` : ''}
    </div>

    <div class="section-title">C. Rekapitulasi Ketidakhadiran</div>
    <table class="data" style="width: 65%">
      <thead>
        <tr>
          <th class="center">Hadir</th>
          <th class="center">Sakit</th>
          <th class="center">Izin</th>
          <th class="center">Tanpa Keterangan (Alpa)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center">${hadir} sesi</td>
          <td class="center">${sakit} hari</td>
          <td class="center">${izin} hari</td>
          <td class="center">${alpa} hari</td>
        </tr>
      </tbody>
    </table>

    <table class="ttd-grid">
      <tr>
        <td>
          Mengetahui,<br/>Orang Tua / Wali
          <div class="ttd-space"></div>
          <div class="ttd-name">${escapeHtml(siswa.namaOrtu)}</div>
        </td>
        <td>
          Mengetahui,<br/>Kepala Sekolah
          <div class="ttd-space"></div>
          <div class="ttd-name">${escapeHtml(state.settings.kepalaSekolah)}</div>
          <div>NIP. ${escapeHtml(state.settings.nipKepala)}</div>
        </td>
        <td>
          Wali Kelas ${escapeHtml(kelas?.nama ?? '-')}
          <div class="ttd-space"></div>
          <div class="ttd-name">${escapeHtml(wali?.nama ?? '-')}</div>
          <div>NIP. ${escapeHtml(wali?.nip ?? '-')}</div>
        </td>
      </tr>
    </table>
  `;

  openPrintDocument(`Rapor_${siswa.nama}`, body);
}

export function printLaporanGuru(state: AppState) {
  const ta = state.tahunAjaran.find((t) => t.id === state.settings.tahunAjaranAktifId);
  const guruList = state.guru.filter((g) => g.aktif && g.jabatan !== 'Kepala Sekolah');

  const rows = guruList
    .map((g, idx) => {
      const jmlJadwal = state.jadwal.filter((j) => j.guruId === g.id).length;
      const perangkatOk = state.perangkat.filter(
        (p) => p.guruId === g.id && p.status === 'Disetujui'
      ).length;
      const jurnalCnt = state.jurnal.filter((j) => j.guruId === g.id).length;
      const nilaiCnt = state.nilai.filter((n) => n.guruId === g.id).length;
      const svDone = state.supervisi.some((s) => s.guruId === g.id && s.status === 'Selesai');
      const lengkap = perangkatOk > 0 && jurnalCnt > 0;
      return `
        <tr>
          <td class="center">${idx + 1}</td>
          <td><strong>${escapeHtml(g.nama)}</strong><br/><span style="font-size:10px;color:#475569">NIP: ${escapeHtml(g.nip)}</span></td>
          <td>${escapeHtml(g.jabatan)}</td>
          <td class="center">${jmlJadwal}</td>
          <td class="center">${perangkatOk}</td>
          <td class="center">${jurnalCnt}</td>
          <td class="center">${nilaiCnt}</td>
          <td class="center">${svDone ? 'Selesai' : 'Belum'}</td>
          <td class="center"><span class="${lengkap ? 'badge-ok' : 'badge-warn'}">${
            lengkap ? 'Lengkap' : 'Perlu Pantau'
          }</span></td>
        </tr>
      `;
    })
    .join('');

  const body = `
    ${buildKopHtml(state)}
    <div class="doc-title">Laporan Rekapitulasi Administrasi Guru</div>
    <p style="text-align:center;margin-top:-8px;margin-bottom:14px;color:#475569">
      Tahun Ajaran ${escapeHtml(ta?.nama ?? '-')} • Semester ${escapeHtml(ta?.semester ?? '-')}
    </p>

    <table class="data">
      <thead>
        <tr>
          <th class="center" style="width:30px">No</th>
          <th>Nama Guru & NIP</th>
          <th>Jabatan</th>
          <th class="center">Jadwal</th>
          <th class="center">Perangkat OK</th>
          <th class="center">Jurnal</th>
          <th class="center">Nilai</th>
          <th class="center">Supervisi</th>
          <th class="center">Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <table class="ttd-grid">
      <tr>
        <td></td>
        <td></td>
        <td>
          Kepala Sekolah
          <div class="ttd-space"></div>
          <div class="ttd-name">${escapeHtml(state.settings.kepalaSekolah)}</div>
          <div>NIP. ${escapeHtml(state.settings.nipKepala)}</div>
        </td>
      </tr>
    </table>
  `;

  openPrintDocument('Laporan_Administrasi_Guru', body);
}

export function printJadwalKelasLandscape(state: AppState, siswa: Siswa) {
  const ta = state.tahunAjaran.find((t) => t.id === state.settings.tahunAjaranAktifId);
  const kelas = state.kelas.find((k) => k.id === siswa.kelasId);
  const wali = state.guru.find((g) => g.id === kelas?.waliKelasId);
  const hariList: HariType[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const dayColumns = hariList
    .map((hari) => {
      const items = state.jadwal
        .filter((j) => j.kelasId === siswa.kelasId && j.hari === hari)
        .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));

      const slotsHtml =
        items.length === 0
          ? `<div style="padding:14px 8px;text-align:center;color:#94a3b8;font-size:10.5px;">Tidak ada jadwal</div>`
          : items
              .map((j) => {
                const m = state.mapel.find((x) => x.id === j.mapelId);
                const g = state.guru.find((x) => x.id === j.guruId);
                return `
                  <div style="border:1px solid #cbd5e1;border-radius:6px;padding:7px 8px;margin-bottom:7px;background:#ffffff;">
                    <div style="font-size:10px;font-weight:700;color:#2563eb;margin-bottom:2px;">${escapeHtml(
                      j.jamMulai
                    )} - ${escapeHtml(j.jamSelesai)}</div>
                    <div style="font-size:11.5px;font-weight:800;color:#0f172a;">${escapeHtml(
                      m?.nama ?? '-'
                    )}</div>
                    <div style="font-size:9.5px;color:#475569;margin-top:2px;">${escapeHtml(
                      g?.nama ?? '-'
                    )}</div>
                  </div>
                `;
              })
              .join('');

      return `
        <td style="width:16.66%;vertical-align:top;padding:8px;background:#f8fafc;border:1.5px solid #0f172a;">
          <div style="background:#0f172a;color:#ffffff;text-align:center;font-weight:800;font-size:12px;padding:6px;border-radius:6px;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.6px;">
            ${hari}
          </div>
          ${slotsHtml}
        </td>
      `;
    })
    .join('');

  const body = `
    <div style="border:2px solid #0f172a;border-radius:12px;padding:14px 16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:12px;">
        <div>
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#475569;">${escapeHtml(
            state.settings.namaSekolah
          )}</div>
          <div style="font-size:18px;font-weight:800;color:#0f172a;margin-top:2px;">JADWAL PELAJARAN KELAS ${escapeHtml(
            kelas?.nama ?? '-'
          )}</div>
        </div>
        <div style="text-align:right;font-size:11px;color:#334155;">
          <div><strong>Siswa:</strong> ${escapeHtml(siswa.nama)}</div>
          <div><strong>Wali Kelas:</strong> ${escapeHtml(wali?.nama ?? '-')}</div>
          <div><strong>TA ${escapeHtml(ta?.nama ?? '-')} • Semester ${escapeHtml(
            ta?.semester ?? '-'
          )}</strong></div>
        </div>
      </div>

      <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
        <tr>${dayColumns}</tr>
      </table>

      <div style="margin-top:10px;display:flex;justify-content:space-between;font-size:10px;color:#64748b;">
        <span>Catatan: Siapkan buku pelajaran sesuai jadwal di atas setiap malam sebelum berangkat sekolah.</span>
        <span>${escapeHtml(state.settings.alamat)}</span>
      </div>
    </div>
  `;

  openPrintDocument(`Jadwal_Pelajaran_${siswa.nama}`, body, 'landscape');
}

export function printKwitansiSpp(state: AppState, tagihan: TagihanSpp) {
  const siswa = state.siswa.find((s) => s.id === tagihan.siswaId);
  const kelas = state.kelas.find((k) => k.id === siswa?.kelasId);
  const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

  const body = `
    ${buildKopHtml(state)}
    <div class="doc-title">Bukti Tagihan / Pembayaran Sekolah</div>
    <table class="meta-grid">
      <tr>
        <td class="label">Nomor Tagihan</td><td class="sep">:</td><td class="val">${escapeHtml(tagihan.kode)}</td>
        <td class="label">Status</td><td class="sep">:</td><td class="val">${escapeHtml(tagihan.status)}</td>
      </tr>
      <tr>
        <td class="label">Nama Siswa</td><td class="sep">:</td><td class="val">${escapeHtml(siswa?.nama ?? '-')}</td>
        <td class="label">Kelas</td><td class="sep">:</td><td class="val">Kelas ${escapeHtml(kelas?.nama ?? '-')}</td>
      </tr>
      <tr>
        <td class="label">Orang Tua / Wali</td><td class="sep">:</td><td class="val">${escapeHtml(siswa?.namaOrtu ?? '-')}</td>
        <td class="label">Tanggal Bayar</td><td class="sep">:</td><td class="val">${escapeHtml(tagihan.tanggalBayar ?? '-')}</td>
      </tr>
    </table>
    <table class="data">
      <thead>
        <tr>
          <th>Jenis Tagihan</th>
          <th>Periode / Bulan</th>
          <th class="center">Nominal</th>
          <th class="center">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHtml(tagihan.jenis)}</td>
          <td>${escapeHtml(tagihan.bulan)}</td>
          <td class="center"><strong>${rupiah(tagihan.nominal)}</strong></td>
          <td class="center"><span class="${tagihan.status === 'Lunas' ? 'badge-ok' : 'badge-warn'}">${escapeHtml(tagihan.status)}</span></td>
        </tr>
      </tbody>
    </table>
    <table class="ttd-grid">
      <tr>
        <td>Orang Tua / Wali<div class="ttd-space"></div><div class="ttd-name">${escapeHtml(siswa?.namaOrtu ?? '-')}</div></td>
        <td></td>
        <td>Bendahara / Admin Sekolah<div class="ttd-space"></div><div class="ttd-name">${escapeHtml(state.settings.namaSekolah)}</div></td>
      </tr>
    </table>
  `;

  openPrintDocument(`Kwitansi_${tagihan.kode}`, body);
}

export function printSlipGaji(state: AppState, gaji: GajiGuru) {
  const guru = state.guru.find((g) => g.id === gaji.guruId);
  const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

  const body = `
    ${buildKopHtml(state)}
    <div class="doc-title">Slip Gaji & Tunjangan Guru</div>
    <table class="meta-grid">
      <tr>
        <td class="label">Nama Guru</td><td class="sep">:</td><td class="val">${escapeHtml(guru?.nama ?? '-')}</td>
        <td class="label">Periode</td><td class="sep">:</td><td class="val">${escapeHtml(gaji.bulan)}</td>
      </tr>
      <tr>
        <td class="label">NIP</td><td class="sep">:</td><td class="val">${escapeHtml(guru?.nip ?? '-')}</td>
        <td class="label">Jabatan</td><td class="sep">:</td><td class="val">${escapeHtml(guru?.jabatan ?? '-')}</td>
      </tr>
    </table>
    <table class="data">
      <thead>
        <tr>
          <th>Komponen</th>
          <th class="center">Nominal</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Gaji Pokok</td><td class="center">${rupiah(gaji.gajiPokok)}</td></tr>
        <tr><td>Tunjangan Jabatan / Wali Kelas</td><td class="center">${rupiah(gaji.tunjangan)}</td></tr>
        <tr><td>Potongan</td><td class="center">- ${rupiah(gaji.potongan)}</td></tr>
        <tr><td><strong>Total Diterima</strong></td><td class="center"><strong>${rupiah(gaji.totalDiterima)}</strong></td></tr>
      </tbody>
    </table>
    <table class="ttd-grid">
      <tr>
        <td>Penerima<div class="ttd-space"></div><div class="ttd-name">${escapeHtml(guru?.nama ?? '-')}</div></td>
        <td></td>
        <td>Kepala Sekolah<div class="ttd-space"></div><div class="ttd-name">${escapeHtml(state.settings.kepalaSekolah)}</div></td>
      </tr>
    </table>
  `;

  openPrintDocument(`Slip_Gaji_${guru?.nama ?? 'Guru'}`, body);
}

export interface TransaksiKeuanganItem {
  tanggal: string;
  kode: string;
  uraian: string;
  kategori: string;
  tipe: 'Pemasukan' | 'Pengeluaran';
  nominal: number;
  status: string;
}

export function printLaporanKeuangan(
  state: AppState,
  items: TransaksiKeuanganItem[],
  startDate: string,
  endDate: string
) {
  const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
  const totalMasuk = items
    .filter((i) => i.tipe === 'Pemasukan' && i.status === 'Lunas')
    .reduce((a, b) => a + b.nominal, 0);
  const totalKeluar = items
    .filter((i) => i.tipe === 'Pengeluaran' && i.status === 'Dibayar')
    .reduce((a, b) => a + b.nominal, 0);

  const rows = items
    .map(
      (it, idx) => `
      <tr>
        <td class="center">${idx + 1}</td>
        <td>${escapeHtml(it.tanggal)}</td>
        <td>${escapeHtml(it.kode)}</td>
        <td>${escapeHtml(it.uraian)}</td>
        <td>${escapeHtml(it.kategori)}</td>
        <td class="center"><span class="${
          it.tipe === 'Pemasukan' ? 'badge-ok' : 'badge-warn'
        }">${escapeHtml(it.tipe)}</span></td>
        <td class="center"><strong>${rupiah(it.nominal)}</strong></td>
        <td class="center">${escapeHtml(it.status)}</td>
      </tr>
    `
    )
    .join('');

  const body = `
    ${buildKopHtml(state)}
    <div class="doc-title">Laporan Detail Keuangan Sekolah</div>
    <p style="text-align:center;margin-top:-8px;margin-bottom:14px;color:#475569">
      Periode: ${startDate && endDate ? `${escapeHtml(startDate)} s/d ${escapeHtml(endDate)}` : 'Semua Tanggal'}
    </p>
    <table class="data">
      <thead>
        <tr>
          <th class="center" style="width:28px">No</th>
          <th>Tanggal</th>
          <th>Kode</th>
          <th>Uraian</th>
          <th>Kategori</th>
          <th class="center">Tipe</th>
          <th class="center">Nominal</th>
          <th class="center">Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <table class="data" style="width:55%">
      <tr><td>Total Pemasukan (Lunas)</td><td class="center"><strong class="badge-ok">${rupiah(totalMasuk)}</strong></td></tr>
      <tr><td>Total Pengeluaran (Dibayar)</td><td class="center"><strong class="badge-warn">${rupiah(totalKeluar)}</strong></td></tr>
      <tr><td><strong>Arus Kas Bersih</strong></td><td class="center"><strong>${rupiah(totalMasuk - totalKeluar)}</strong></td></tr>
    </table>
    <table class="ttd-grid">
      <tr>
        <td></td><td></td>
        <td>Kepala Sekolah<div class="ttd-space"></div><div class="ttd-name">${escapeHtml(state.settings.kepalaSekolah)}</div></td>
      </tr>
    </table>
  `;

  openPrintDocument('Laporan_Keuangan_Sekolah', body);
}
