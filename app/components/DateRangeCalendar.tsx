'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

const BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const HARI_SINGKAT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toYmd(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatIndo(ymd: string): string {
  if (!ymd) return '-';
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  return `${d} ${BULAN_INDO[m - 1]?.slice(0, 3) ?? ''} ${y}`;
}

export function DateRangeCalendar({
  startDate,
  endDate,
  onChange,
}: {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // December 2026
  const [selectingStep, setSelectingStep] = useState<'start' | 'end'>('start');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const rawFirstDay = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
  const offset = rawFirstDay === 0 ? 6 : rawFirstDay - 1; // Monday=0..Sunday=6

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (ymd: string) => {
    if (selectingStep === 'start') {
      onChange(ymd, ymd > endDate ? ymd : endDate);
      setSelectingStep('end');
    } else {
      if (ymd < startDate) {
        onChange(ymd, startDate);
      } else {
        onChange(startDate, ymd);
      }
      setSelectingStep('start');
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-400 text-sm font-medium text-slate-700 inline-flex items-center gap-2.5 shadow-xs transition cursor-pointer"
      >
        <Icon name="calendar" className="w-4 h-4 text-blue-600" />
        <span>
          {startDate && endDate
            ? `${formatIndo(startDate)} — ${formatIndo(endDate)}`
            : 'Semua Tanggal'}
        </span>
        <Icon name="chevron-down" className="w-4 h-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 z-40 w-[320px] bg-white border border-slate-200 rounded-2xl shadow-xl p-4">
          {/* Quick Presets */}
          <div className="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-slate-100">
            <button
              type="button"
              onClick={() => {
                onChange('2026-12-01', '2026-12-31');
                setViewYear(2026);
                setViewMonth(11);
                setOpen(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
            >
              Desember 2026
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('2026-12-15', '2026-12-23');
                setViewYear(2026);
                setViewMonth(11);
                setOpen(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
            >
              Minggu Ini
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('', '');
                setOpen(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
            >
              Semua Tanggal
            </button>
          </div>

          {/* Month Header */}
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={prevMonth}
              className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              ‹
            </button>
            <div className="text-sm font-bold text-slate-800">
              {BULAN_INDO[viewMonth]} {viewYear}
            </div>
            <button
              type="button"
              onClick={nextMonth}
              className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              ›
            </button>
          </div>

          {/* Day Names */}
          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400 mb-1">
            {HARI_SINGKAT.map((h) => (
              <div key={h} className="py-1">
                {h}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: offset }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const ymd = toYmd(viewYear, viewMonth, day);
              const isStart = startDate === ymd;
              const isEnd = endDate === ymd;
              const inRange =
                startDate && endDate && ymd > startDate && ymd < endDate;

              return (
                <button
                  key={ymd}
                  type="button"
                  onClick={() => handleDayClick(ymd)}
                  className={`h-8 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isStart || isEnd
                      ? 'bg-blue-600 text-white shadow-xs'
                      : inRange
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              {selectingStep === 'start'
                ? 'Pilih tanggal mulai'
                : 'Pilih tanggal selesai'}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
