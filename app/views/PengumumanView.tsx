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
import { Pengumuman } from '../lib/types';

export function PengumumanView() {
  const { state, role, addPengumuman, deletePengumuman } = useApp();
  const list = state.pengumuman ?? [];

  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState<Pengumuman['kategori']>('Umum');
  const [target, setTarget] = useState<Pengumuman['target']>('Orang Tua');
  const [tanggal, setTanggal] = useState('2026-12-23');
  const [isi, setIsi] = useState('');

  return (
    <div>
      <PageHeader
        title="Pengumuman Sekolah"
        subtitle="Pengumuman yang dipublikasikan untuk Orang Tua / Semua akan langsung muncul di Portal Orang Tua."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <Card className="lg:col-span-2 p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">
            Daftar Pengumuman ({list.length})
          </h2>
          {list.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              Belum ada pengumuman yang dipublikasikan.
            </p>
          ) : (
            <div className="space-y-3">
              {list.map((p) => {
                const katVariant =
                  p.kategori === 'Keuangan'
                    ? 'amber'
                    : p.kategori === 'Akademik'
                    ? 'blue'
                    : p.kategori === 'Kegiatan'
                    ? 'purple'
                    : 'green';
                return (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-slate-900">{p.judul}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {p.tanggal} • Oleh {p.penulis}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant={katVariant}>{p.kategori}</Badge>
                        <Badge variant="neutral">Target: {p.target}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{p.isi}</p>
                    <div className="pt-1 flex justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deletePengumuman(p.id)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-4">Buat Pengumuman Baru</h2>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!judul.trim() || !isi.trim()) return;
              addPengumuman({
                judul,
                isi,
                kategori,
                target,
                tanggal,
                penulis: role === 'Kepala Sekolah' ? state.settings.kepalaSekolah : 'Admin Sekolah',
              });
              setJudul('');
              setIsi('');
            }}
          >
            <div>
              <FieldLabel required>Judul Pengumuman</FieldLabel>
              <TextInput
                placeholder="cth: Pengambilan Rapor Semester Ganjil"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Kategori</FieldLabel>
                <SelectInput
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as Pengumuman['kategori'])}
                >
                  <option value="Umum">Umum</option>
                  <option value="Akademik">Akademik</option>
                  <option value="Keuangan">Keuangan</option>
                  <option value="Kegiatan">Kegiatan</option>
                </SelectInput>
              </div>
              <div>
                <FieldLabel>Target Penerima</FieldLabel>
                <SelectInput
                  value={target}
                  onChange={(e) => setTarget(e.target.value as Pengumuman['target'])}
                >
                  <option value="Orang Tua">Orang Tua</option>
                  <option value="Semua">Semua</option>
                  <option value="Guru">Guru</option>
                </SelectInput>
              </div>
            </div>
            <div>
              <FieldLabel>Tanggal</FieldLabel>
              <TextInput
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel required>Isi Pengumuman</FieldLabel>
              <TextareaInput
                rows={4}
                placeholder="Tulis informasi lengkap untuk orang tua atau guru..."
                value={isi}
                onChange={(e) => setIsi(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Publikasikan Pengumuman
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
