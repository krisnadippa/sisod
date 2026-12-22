'use client';

import React, { useState } from 'react';
import { useApp } from '../lib/AppContext';
import { Button, Card, FieldLabel, PageHeader, TextInput } from '../components/ui';

export function SettingsView() {
  const { state, updateSettings } = useApp();
  const [namaSekolah, setNamaSekolah] = useState(state.settings.namaSekolah);
  const [npsn, setNpsn] = useState(state.settings.npsn);
  const [alamat, setAlamat] = useState(state.settings.alamat);
  const [kepalaSekolah, setKepalaSekolah] = useState(state.settings.kepalaSekolah);
  const [nipKepala, setNipKepala] = useState(state.settings.nipKepala);
  const [kkmDefault, setKkmDefault] = useState(String(state.settings.kkmDefault));
  const [target, setTarget] = useState(String(state.settings.targetKelengkapanBulanan));

  return (
    <div>
      <PageHeader
        title="Pengaturan Sekolah & Sistem"
        subtitle="Identitas sekolah untuk kop rapor, laporan, dan target kelengkapan administrasi."
      />
      <Card className="p-6 max-w-3xl">
        <form
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            updateSettings({
              namaSekolah,
              npsn,
              alamat,
              kepalaSekolah,
              nipKepala,
              kkmDefault: Number(kkmDefault) || 75,
              targetKelengkapanBulanan: Number(target) || 90,
            });
          }}
        >
          <div>
            <FieldLabel required>Nama Sekolah</FieldLabel>
            <TextInput value={namaSekolah} onChange={(e) => setNamaSekolah(e.target.value)} />
          </div>
          <div>
            <FieldLabel>NPSN</FieldLabel>
            <TextInput value={npsn} onChange={(e) => setNpsn(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Alamat Sekolah</FieldLabel>
            <TextInput value={alamat} onChange={(e) => setAlamat(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Kepala Sekolah</FieldLabel>
            <TextInput value={kepalaSekolah} onChange={(e) => setKepalaSekolah(e.target.value)} />
          </div>
          <div>
            <FieldLabel>NIP Kepala Sekolah</FieldLabel>
            <TextInput value={nipKepala} onChange={(e) => setNipKepala(e.target.value)} />
          </div>
          <div>
            <FieldLabel>KKM / KKTP Default</FieldLabel>
            <TextInput
              type="number"
              value={kkmDefault}
              onChange={(e) => setKkmDefault(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Target Kelengkapan Bulanan (%)</FieldLabel>
            <TextInput type="number" value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
          <div className="sm:col-span-2 pt-2">
            <Button type="submit">Simpan Pengaturan</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
