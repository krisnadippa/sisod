'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppState,
  BobotNilai,
  CatatanWaliKelas,
  GajiGuru,
  Guru,
  IzinGuru,
  JadwalMengajar,
  JurnalMengajar,
  KalenderAkademik,
  Kelas,
  MataPelajaran,
  NilaiSiswa,
  Pengumuman,
  PerangkatAjar,
  PresensiGuru,
  RoleType,
  SchoolSettings,
  Siswa,
  StatusPerangkat,
  SupervisiGuru,
  TagihanSpp,
  TahunAjaran,
} from './types';
import { INITIAL_STATE } from './seedData';

const STORAGE_KEY = 'sisod_admin_sd_v1';

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface AppContextValue {
  state: AppState;
  role: RoleType;
  setRole: (r: RoleType) => void;
  activeGuruId: string;
  setActiveGuruId: (id: string) => void;
  activeSiswaId: string;
  setActiveSiswaId: (id: string) => void;
  toasts: ToastItem[];
  notify: (message: string, type?: 'success' | 'info' | 'warning') => void;
  resetDemo: () => void;

  // Master Data actions
  setTahunAjaranAktif: (id: string) => void;
  addTahunAjaran: (item: Omit<TahunAjaran, 'id'>) => void;
  addGuru: (item: Omit<Guru, 'id'>) => void;
  toggleGuruAktif: (id: string) => void;
  addKelas: (item: Omit<Kelas, 'id'>) => void;
  addSiswa: (item: Omit<Siswa, 'id'>) => void;
  addMapel: (item: Omit<MataPelajaran, 'id'>) => void;

  // Kurikulum & Jadwal
  addJadwal: (item: Omit<JadwalMengajar, 'id'>) => void;
  deleteJadwal: (id: string) => void;
  addKalender: (item: Omit<KalenderAkademik, 'id'>) => void;

  // Perangkat Ajar
  addPerangkat: (item: Omit<PerangkatAjar, 'id' | 'kode' | 'tanggalUpload' | 'status' | 'catatanReviewer'>) => void;
  reviewPerangkat: (id: string, status: StatusPerangkat, catatan: string) => void;

  // Jurnal & Presensi Siswa
  addJurnal: (item: Omit<JurnalMengajar, 'id'>) => void;

  // Nilai & Rapor
  updateBobotNilai: (bobot: BobotNilai) => void;
  upsertNilai: (item: Omit<NilaiSiswa, 'id' | 'nilaiAkhir'>) => void;
  upsertCatatanWali: (item: Omit<CatatanWaliKelas, 'id'>) => void;

  // Kepegawaian
  addPresensiGuru: (item: Omit<PresensiGuru, 'id'>) => void;
  addIzinGuru: (item: Omit<IzinGuru, 'id' | 'status'>) => void;
  updateIzinGuru: (id: string, status: 'Disetujui' | 'Ditolak', guruPenggantiId?: string) => void;
  addSupervisi: (item: Omit<SupervisiGuru, 'id'>) => void;
  completeSupervisi: (id: string, skorPerencanaan: number, skorPelaksanaan: number, skorEvaluasi: number, catatan: string) => void;

  // Keuangan
  addTagihanSpp: (item: Omit<TagihanSpp, 'id' | 'kode' | 'status' | 'tanggalBayar'>) => void;
  bayarTagihanSpp: (id: string) => void;
  addGajiGuru: (item: Omit<GajiGuru, 'id' | 'totalDiterima' | 'status' | 'tanggalBayar'>) => void;
  bayarGajiGuru: (id: string) => void;

  // Pengumuman
  addPengumuman: (item: Omit<Pengumuman, 'id'>) => void;
  deletePengumuman: (id: string) => void;

  // Settings
  updateSettings: (settings: Partial<SchoolSettings>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [role, setRole] = useState<RoleType>('Administrator');
  const [activeGuruId, setActiveGuruId] = useState<string>('g-1');
  const [activeSiswaId, setActiveSiswaId] = useState<string>('s-8');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setState({
            ...INITIAL_STATE,
            ...parsed,
            settings: { ...INITIAL_STATE.settings, ...(parsed.settings ?? {}) },
          });
        }
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  const notify = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const resetDemo = () => {
    setState(INITIAL_STATE);
    localStorage.removeItem(STORAGE_KEY);
    notify('Data demo berhasil direset ke kondisi awal.', 'info');
  };

  const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;

  const setTahunAjaranAktif = (id: string) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, tahunAjaranAktifId: id },
      tahunAjaran: prev.tahunAjaran.map((t) => ({ ...t, aktif: t.id === id })),
    }));
    notify('Tahun ajaran aktif diperbarui.');
  };

  const addTahunAjaran = (item: Omit<TahunAjaran, 'id'>) => {
    const id = uid('ta');
    setState((prev) => ({
      ...prev,
      tahunAjaran: [...prev.tahunAjaran, { ...item, id }],
    }));
    notify(`Tahun ajaran ${item.nama} (${item.semester}) ditambahkan.`);
  };

  const addGuru = (item: Omit<Guru, 'id'>) => {
    const id = uid('g');
    setState((prev) => ({ ...prev, guru: [...prev.guru, { ...item, id }] }));
    notify(`Data guru ${item.nama} berhasil ditambahkan.`);
  };

  const toggleGuruAktif = (id: string) => {
    setState((prev) => ({
      ...prev,
      guru: prev.guru.map((g) => (g.id === id ? { ...g, aktif: !g.aktif } : g)),
    }));
    notify('Status keaktifan guru diperbarui.', 'info');
  };

  const addKelas = (item: Omit<Kelas, 'id'>) => {
    const id = uid('k');
    setState((prev) => ({ ...prev, kelas: [...prev.kelas, { ...item, id }] }));
    notify(`Kelas ${item.nama} berhasil ditambahkan.`);
  };

  const addSiswa = (item: Omit<Siswa, 'id'>) => {
    const id = uid('s');
    setState((prev) => ({ ...prev, siswa: [...prev.siswa, { ...item, id }] }));
    notify(`Siswa ${item.nama} berhasil didaftarkan.`);
  };

  const addMapel = (item: Omit<MataPelajaran, 'id'>) => {
    const id = uid('m');
    setState((prev) => ({
      ...prev,
      mapel: [...prev.mapel, { ...item, id }],
      bobotNilai: [
        ...prev.bobotNilai,
        { mapelId: id, bobotTugas: 25, bobotUH: 25, bobotPTS: 25, bobotPAS: 25 },
      ],
    }));
    notify(`Mata pelajaran ${item.nama} ditambahkan.`);
  };

  const addJadwal = (item: Omit<JadwalMengajar, 'id'>) => {
    const id = uid('j');
    setState((prev) => ({ ...prev, jadwal: [...prev.jadwal, { ...item, id }] }));
    notify('Jadwal mengajar baru berhasil disimpan.');
  };

  const deleteJadwal = (id: string) => {
    setState((prev) => ({ ...prev, jadwal: prev.jadwal.filter((j) => j.id !== id) }));
    notify('Jadwal mengajar dihapus.', 'info');
  };

  const addKalender = (item: Omit<KalenderAkademik, 'id'>) => {
    const id = uid('ka');
    setState((prev) => ({ ...prev, kalender: [...prev.kalender, { ...item, id }] }));
    notify(`Agenda "${item.judul}" ditambahkan ke kalender.`);
  };

  const addPerangkat = (
    item: Omit<PerangkatAjar, 'id' | 'kode' | 'tanggalUpload' | 'status' | 'catatanReviewer'>
  ) => {
    const id = uid('p');
    const num = String(state.perangkat.length + 1).padStart(3, '0');
    const kode = `PA-2612-${num}`;
    const tanggalUpload = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      perangkat: [
        {
          ...item,
          id,
          kode,
          tanggalUpload,
          status: 'Menunggu Review',
          catatanReviewer: '',
        },
        ...prev.perangkat,
      ],
    }));
    notify(`Perangkat ajar ${kode} berhasil diunggah & menunggu review.`);
  };

  const reviewPerangkat = (id: string, status: StatusPerangkat, catatan: string) => {
    setState((prev) => ({
      ...prev,
      perangkat: prev.perangkat.map((p) =>
        p.id === id ? { ...p, status, catatanReviewer: catatan } : p
      ),
    }));
    notify(`Status perangkat ajar diperbarui menjadi "${status}".`);
  };

  const addJurnal = (item: Omit<JurnalMengajar, 'id'>) => {
    const id = uid('jm');
    setState((prev) => ({
      ...prev,
      jurnal: [{ ...item, id }, ...prev.jurnal],
    }));
    notify('Jurnal mengajar & presensi siswa berhasil disimpan.');
  };

  const updateBobotNilai = (bobot: BobotNilai) => {
    setState((prev) => {
      const exists = prev.bobotNilai.some((b) => b.mapelId === bobot.mapelId);
      const nextBobot = exists
        ? prev.bobotNilai.map((b) => (b.mapelId === bobot.mapelId ? bobot : b))
        : [...prev.bobotNilai, bobot];

      // Recalculate existing nilaiAkhir for this mapel
      const nextNilai = prev.nilai.map((n) => {
        if (n.mapelId !== bobot.mapelId) return n;
        const nilaiAkhir = Math.round(
          (n.tugas * bobot.bobotTugas +
            n.uh * bobot.bobotUH +
            n.pts * bobot.bobotPTS +
            n.pas * bobot.bobotPAS) /
            100
        );
        return { ...n, nilaiAkhir };
      });

      return { ...prev, bobotNilai: nextBobot, nilai: nextNilai };
    });
    notify('Bobot penilaian diperbarui & nilai akhir dihitung ulang.');
  };

  const upsertNilai = (item: Omit<NilaiSiswa, 'id' | 'nilaiAkhir'>) => {
    setState((prev) => {
      const bobot = prev.bobotNilai.find((b) => b.mapelId === item.mapelId) ?? {
        mapelId: item.mapelId,
        bobotTugas: 25,
        bobotUH: 25,
        bobotPTS: 25,
        bobotPAS: 25,
      };
      const nilaiAkhir = Math.round(
        (item.tugas * bobot.bobotTugas +
          item.uh * bobot.bobotUH +
          item.pts * bobot.bobotPTS +
          item.pas * bobot.bobotPAS) /
          100
      );
      const existing = prev.nilai.find(
        (n) =>
          n.tahunAjaranId === item.tahunAjaranId &&
          n.siswaId === item.siswaId &&
          n.mapelId === item.mapelId
      );
      if (existing) {
        return {
          ...prev,
          nilai: prev.nilai.map((n) =>
            n.id === existing.id ? { ...n, ...item, nilaiAkhir } : n
          ),
        };
      }
      return {
        ...prev,
        nilai: [...prev.nilai, { ...item, id: uid('n'), nilaiAkhir }],
      };
    });
    notify('Nilai siswa berhasil disimpan.');
  };

  const upsertCatatanWali = (item: Omit<CatatanWaliKelas, 'id'>) => {
    setState((prev) => {
      const existing = prev.catatanWali.find(
        (c) => c.tahunAjaranId === item.tahunAjaranId && c.siswaId === item.siswaId
      );
      if (existing) {
        return {
          ...prev,
          catatanWali: prev.catatanWali.map((c) =>
            c.id === existing.id ? { ...c, ...item } : c
          ),
        };
      }
      return {
        ...prev,
        catatanWali: [...prev.catatanWali, { ...item, id: uid('cw') }],
      };
    });
    notify('Catatan wali kelas & ekstrakurikuler disimpan.');
  };

  const addPresensiGuru = (item: Omit<PresensiGuru, 'id'>) => {
    const id = uid('pg');
    setState((prev) => ({
      ...prev,
      presensiGuru: [{ ...item, id }, ...prev.presensiGuru],
    }));
    notify('Presensi guru berhasil dicatat.');
  };

  const addIzinGuru = (item: Omit<IzinGuru, 'id' | 'status'>) => {
    const id = uid('iz');
    setState((prev) => ({
      ...prev,
      izinGuru: [{ ...item, id, status: 'Menunggu' }, ...prev.izinGuru],
    }));
    notify('Pengajuan izin/cuti guru berhasil dikirim.');
  };

  const updateIzinGuru = (
    id: string,
    status: 'Disetujui' | 'Ditolak',
    guruPenggantiId?: string
  ) => {
    setState((prev) => ({
      ...prev,
      izinGuru: prev.izinGuru.map((iz) =>
        iz.id === id ? { ...iz, status, guruPenggantiId } : iz
      ),
    }));
    notify(`Pengajuan izin ${status.toLowerCase()}.`);
  };

  const addSupervisi = (item: Omit<SupervisiGuru, 'id'>) => {
    const id = uid('sv');
    setState((prev) => ({
      ...prev,
      supervisi: [{ ...item, id }, ...prev.supervisi],
    }));
    notify('Jadwal supervisi akademik berhasil ditambahkan.');
  };

  const completeSupervisi = (
    id: string,
    skorPerencanaan: number,
    skorPelaksanaan: number,
    skorEvaluasi: number,
    catatan: string
  ) => {
    setState((prev) => ({
      ...prev,
      supervisi: prev.supervisi.map((sv) =>
        sv.id === id
          ? {
              ...sv,
              skorPerencanaan,
              skorPelaksanaan,
              skorEvaluasi,
              catatanTindakLanjut: catatan,
              status: 'Selesai',
            }
          : sv
      ),
    }));
    notify('Hasil penilaian supervisi guru berhasil disimpan.');
  };

  const addTagihanSpp = (
    item: Omit<TagihanSpp, 'id' | 'kode' | 'status' | 'tanggalBayar'>
  ) => {
    const id = uid('spp');
    const kode = `SPP-2612-${String(state.tagihanSpp.length + 1).padStart(3, '0')}`;
    setState((prev) => ({
      ...prev,
      tagihanSpp: [{ ...item, id, kode, status: 'Belum Lunas' }, ...prev.tagihanSpp],
    }));
    notify(`Tagihan ${kode} berhasil dibuat.`);
  };

  const bayarTagihanSpp = (id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      tagihanSpp: prev.tagihanSpp.map((t) =>
        t.id === id ? { ...t, status: 'Lunas', tanggalBayar: today } : t
      ),
    }));
    notify('Pembayaran tagihan SPP berhasil dicatat Lunas.');
  };

  const addGajiGuru = (
    item: Omit<GajiGuru, 'id' | 'totalDiterima' | 'status' | 'tanggalBayar'>
  ) => {
    const id = uid('gj');
    const totalDiterima = Math.max(0, item.gajiPokok + item.tunjangan - item.potongan);
    setState((prev) => ({
      ...prev,
      gajiGuru: [
        { ...item, id, totalDiterima, status: 'Menunggu' },
        ...prev.gajiGuru,
      ],
    }));
    notify('Data penggajian guru berhasil ditambahkan.');
  };

  const bayarGajiGuru = (id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      gajiGuru: prev.gajiGuru.map((g) =>
        g.id === id ? { ...g, status: 'Dibayar', tanggalBayar: today } : g
      ),
    }));
    notify('Gaji guru ditandai sudah dibayar.');
  };

  const addPengumuman = (item: Omit<Pengumuman, 'id'>) => {
    const id = uid('info');
    setState((prev) => ({
      ...prev,
      pengumuman: [{ ...item, id }, ...(prev.pengumuman ?? [])],
    }));
    notify(`Pengumuman "${item.judul}" berhasil dipublikasikan.`);
  };

  const deletePengumuman = (id: string) => {
    setState((prev) => ({
      ...prev,
      pengumuman: (prev.pengumuman ?? []).filter((p) => p.id !== id),
    }));
    notify('Pengumuman dihapus.', 'info');
  };

  const updateSettings = (partial: Partial<SchoolSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
    notify('Pengaturan sekolah berhasil disimpan.');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        role,
        setRole,
        activeGuruId,
        setActiveGuruId,
        activeSiswaId,
        setActiveSiswaId,
        toasts,
        notify,
        resetDemo,
        setTahunAjaranAktif,
        addTahunAjaran,
        addGuru,
        toggleGuruAktif,
        addKelas,
        addSiswa,
        addMapel,
        addJadwal,
        deleteJadwal,
        addKalender,
        addPerangkat,
        reviewPerangkat,
        addJurnal,
        updateBobotNilai,
        upsertNilai,
        upsertCatatanWali,
        addPresensiGuru,
        addIzinGuru,
        updateIzinGuru,
        addSupervisi,
        completeSupervisi,
        addTagihanSpp,
        bayarTagihanSpp,
        addGajiGuru,
        bayarGajiGuru,
        addPengumuman,
        deletePengumuman,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
