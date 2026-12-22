export type RoleType = 'Administrator' | 'Kepala Sekolah' | 'Guru' | 'Orang Tua';

export interface SchoolSettings {
  namaSekolah: string;
  npsn: string;
  alamat: string;
  kepalaSekolah: string;
  nipKepala: string;
  kkmDefault: number;
  targetKelengkapanBulanan: number;
  tahunAjaranAktifId: string;
}

export interface TahunAjaran {
  id: string;
  nama: string; // e.g. "2026/2027"
  semester: 'Ganjil' | 'Genap';
  aktif: boolean;
  tanggalMulai: string;
  tanggalSelesai: string;
}

export interface Guru {
  id: string;
  nip: string;
  nama: string;
  jabatan: 'Guru Kelas' | 'Guru Mapel' | 'Kepala Sekolah' | 'Staff Kurikulum';
  statusKepegawaian: 'PNS' | 'PPPK' | 'GTY' | 'Honorer';
  email: string;
  telepon: string;
  aktif: boolean;
}

export interface Kelas {
  id: string;
  nama: string; // e.g. "1A", "2A", "3A", "4A", "5A", "6A"
  tingkat: number; // 1..6
  waliKelasId: string; // -> Guru.id
  kapasitas: number;
}

export interface Siswa {
  id: string;
  nisn: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  kelasId: string; // -> Kelas.id
  namaOrtu: string;
  teleponOrtu: string;
  aktif: boolean;
}

export interface MataPelajaran {
  id: string;
  kode: string;
  nama: string;
  kkm: number;
  kelompok: 'Wajib' | 'Muatan Lokal' | 'Pengembangan Diri';
}

export type HariType = 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';

export interface JadwalMengajar {
  id: string;
  tahunAjaranId: string;
  hari: HariType;
  jamMulai: string;
  jamSelesai: string;
  kelasId: string; // -> Kelas.id
  mapelId: string; // -> MataPelajaran.id
  guruId: string; // -> Guru.id
}

export type JenisPerangkat = 'Prota' | 'Promes' | 'ATP / Silabus' | 'Modul Ajar / RPP' | 'Kisi-kisi Soal';
export type StatusPerangkat = 'Menunggu Review' | 'Revisi' | 'Disetujui';

export interface PerangkatAjar {
  id: string;
  kode: string;
  tahunAjaranId: string;
  guruId: string;
  kelasId: string;
  mapelId: string;
  jenis: JenisPerangkat;
  judul: string;
  linkDokumen: string;
  tanggalUpload: string;
  status: StatusPerangkat;
  catatanReviewer: string;
}

export type StatusPresensiSiswa = 'Hadir' | 'Sakit' | 'Izin' | 'Alpa';

export interface DetailPresensiSiswa {
  siswaId: string;
  status: StatusPresensiSiswa;
}

export interface JurnalMengajar {
  id: string;
  tahunAjaranId: string;
  tanggal: string;
  jadwalId: string; // -> JadwalMengajar.id
  guruId: string;
  kelasId: string;
  mapelId: string;
  materi: string;
  metode: string;
  catatan: string;
  presensiSiswa: DetailPresensiSiswa[];
}

export interface BobotNilai {
  mapelId: string;
  bobotTugas: number;
  bobotUH: number;
  bobotPTS: number;
  bobotPAS: number;
}

export interface NilaiSiswa {
  id: string;
  tahunAjaranId: string;
  siswaId: string;
  kelasId: string;
  mapelId: string;
  guruId: string;
  tugas: number;
  uh: number;
  pts: number;
  pas: number;
  nilaiAkhir: number;
  catatan: string;
}

export interface CatatanWaliKelas {
  id: string;
  tahunAjaranId: string;
  siswaId: string;
  catatan: string;
  ekstrakurikuler: string;
  predikatEkskul: 'A' | 'B' | 'C';
  sikapDisiplin: 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan';
  sikapSosial: 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan';
  sikapTanggungJawab: 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan';
  catatanSikap: string;
}

export type StatusPresensiGuru = 'Hadir' | 'Terlambat' | 'Izin' | 'Sakit' | 'Alpa';

export interface PresensiGuru {
  id: string;
  tanggal: string;
  guruId: string;
  jamMasuk: string;
  jamPulang: string;
  status: StatusPresensiGuru;
  keterangan: string;
}

export interface IzinGuru {
  id: string;
  guruId: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  jenis: 'Izin' | 'Sakit' | 'Cuti' | 'Dinas Luar';
  alasan: string;
  status: 'Menunggu' | 'Disetujui' | 'Ditolak';
  guruPenggantiId?: string;
}

export interface SupervisiGuru {
  id: string;
  tahunAjaranId: string;
  tanggal: string;
  guruId: string;
  kelasId: string;
  mapelId: string;
  skorPerencanaan: number; // 1-100
  skorPelaksanaan: number; // 1-100
  skorEvaluasi: number; // 1-100
  catatanTindakLanjut: string;
  status: 'Terjadwal' | 'Selesai';
}

export interface KalenderAkademik {
  id: string;
  tahunAjaranId: string;
  tanggal: string;
  judul: string;
  kategori: 'Hari Efektif' | 'Ujian' | 'Libur' | 'Rapat';
}

export interface TagihanSpp {
  id: string;
  kode: string;
  tahunAjaranId: string;
  siswaId: string;
  bulan: string; // e.g. "Desember 2026"
  jenis: 'SPP Bulanan' | 'Uang Kegiatan' | 'Seragam & Buku';
  nominal: number;
  status: 'Lunas' | 'Belum Lunas';
  tanggalBayar?: string;
}

export interface GajiGuru {
  id: string;
  tahunAjaranId: string;
  guruId: string;
  bulan: string;
  gajiPokok: number;
  tunjangan: number;
  potongan: number;
  totalDiterima: number;
  status: 'Dibayar' | 'Menunggu';
  tanggalBayar?: string;
}

export interface Pengumuman {
  id: string;
  judul: string;
  isi: string;
  kategori: 'Umum' | 'Akademik' | 'Keuangan' | 'Kegiatan';
  target: 'Semua' | 'Orang Tua' | 'Guru';
  tanggal: string;
  penulis: string;
}

export interface AppState {
  settings: SchoolSettings;
  tahunAjaran: TahunAjaran[];
  guru: Guru[];
  kelas: Kelas[];
  siswa: Siswa[];
  mapel: MataPelajaran[];
  jadwal: JadwalMengajar[];
  perangkat: PerangkatAjar[];
  jurnal: JurnalMengajar[];
  bobotNilai: BobotNilai[];
  nilai: NilaiSiswa[];
  catatanWali: CatatanWaliKelas[];
  presensiGuru: PresensiGuru[];
  izinGuru: IzinGuru[];
  supervisi: SupervisiGuru[];
  kalender: KalenderAkademik[];
  tagihanSpp: TagihanSpp[];
  gajiGuru: GajiGuru[];
  pengumuman: Pengumuman[];
}
