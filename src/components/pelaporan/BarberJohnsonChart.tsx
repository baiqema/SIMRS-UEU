import React, { useMemo, useState } from 'react';
import { SirsRl31Row } from '../../data/sirsRl3Data';
import { SlidersHorizontal, CheckCircle2, AlertTriangle, Info, Eye } from 'lucide-react';

interface BarberJohnsonChartProps {
  rows: SirsRl31Row[];
  periodDays?: number;
}

interface HoveredElementInfo {
  id: string;
  title: string;
  color: string;
  kind: 'Garis' | 'Garis Batas' | 'Area' | 'Titik';
  description: string;
  valueText: string;
  svgX?: number;
  svgY?: number;
}

export const BarberJohnsonChart: React.FC<BarberJohnsonChartProps> = ({
  rows,
  periodDays = 30
}) => {
  const defaultFocus = rows.find(r => r.no === '77' || r.isTotal) || rows[0];
  const [selectedNo, setSelectedNo] = useState<string>(defaultFocus?.no || '77');
  const [simMode, setSimMode] = useState<boolean>(false);

  // Interactive calculator parameters
  const [simHP, setSimHP] = useState<number>(640);
  const [simD, setSimD] = useState<number>(152);
  const [simTT, setSimTT] = useState<number>(28);
  const [simPeriod, setSimPeriod] = useState<number>(periodDays);

  // Layer visibility checkboxes & hovered/pinned element inspection
  const [showActiveLines, setShowActiveLines] = useState(true);
  const [showRefLines, setShowRefLines] = useState(true);
  const [showEfficiencyArea, setShowEfficiencyArea] = useState(true);
  const [showOtherUnits, setShowOtherUnits] = useState(true);
  const [hoveredInfo, setHoveredInfo] = useState<HoveredElementInfo | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const activeRow = useMemo(() => {
    if (simMode) {
      const safeTT = Math.max(1, simTT);
      const safeD = Math.max(1, simD);
      const safeT = Math.max(1, simPeriod);
      const safeHP = Math.max(0, Math.min(simHP, safeTT * safeT));
      const bor = (safeHP / (safeTT * safeT)) * 100;
      const alos = safeHP / safeD;
      const toi = (safeTT * safeT - safeHP) / safeD;
      const bto = safeD / safeTT;
      return {
        no: 'SIM',
        jenisPelayanan: 'Perhitungan Mandiri',
        bor: Number(bor.toFixed(1)),
        alos: Number(alos.toFixed(2)),
        bto: Number(bto.toFixed(2)),
        toi: Number(toi.toFixed(2)),
        ndr: 0,
        gdr: 0
      };
    }
    return rows.find(r => r.no === selectedNo) || defaultFocus || {
      no: '77',
      jenisPelayanan: 'Rata-rata',
      bor: 72.0,
      alos: 4.0,
      bto: 5.4,
      toi: 1.5,
      ndr: 1.5,
      gdr: 3.0
    };
  }, [simMode, simHP, simD, simTT, simPeriod, rows, selectedNo, defaultFocus]);

  const effectivePeriod = simMode ? Math.max(1, simPeriod) : periodDays;

  // Annualized BTO equivalent for Efficiency Zone check (BTO >= 30x/year <=> ALOS + TOI <= 12.17)
  const btoAnnualized = useMemo(() => {
    return (activeRow.bto / effectivePeriod) * 365;
  }, [activeRow.bto, effectivePeriod]);

  const sumAlosToi = activeRow.alos + activeRow.toi;

  // SVG Plot Geometry
  const svgW = 600;
  const svgH = 440;
  const margin = { top: 28, right: 28, bottom: 54, left: 62 };
  const plotW = svgW - margin.left - margin.right;
  const plotH = svgH - margin.top - margin.bottom;

  const maxDataToi = Math.max(activeRow.toi, ...rows.map(r => r.toi));
  const maxDataAlos = Math.max(activeRow.alos, ...rows.map(r => r.alos));

  const xMax = Math.max(8, Math.ceil(maxDataToi + 1));
  const yMax = Math.max(15, Math.ceil(maxDataAlos + 1.5));

  const toSvgX = (x: number) => margin.left + (Math.max(0, Math.min(xMax, x)) / xMax) * plotW;
  const toSvgY = (y: number) => margin.top + plotH - (Math.max(0, Math.min(yMax, y)) / yMax) * plotH;

  // Compute clipped ray endpoints from origin (0,0) with slope m = BOR / (100 - BOR)
  const borRayEnd = (borPct: number) => {
    const m = borPct / (100 - borPct);
    const xAtYMax = yMax / m;
    if (xAtYMax <= xMax) {
      return { x: xAtYMax, y: yMax };
    }
    return { x: xMax, y: m * xMax };
  };

  // Compute clipped line endpoints for ALOS + TOI = K (slope -1)
  const btoLineSegment = (k: number) => {
    if (k <= 0) return null;
    const startX = k > yMax ? k - yMax : 0;
    const startY = Math.min(k, yMax);
    const endX = Math.min(k, xMax);
    const endY = k > xMax ? k - xMax : 0;
    if (startX > xMax || endY > yMax) return null;
    return { x1: startX, y1: startY, x2: endX, y2: endY };
  };

  // Shaded Ideal Efficiency Region (Barber-Johnson):
  // TOI in [1, 3], BOR in [75%, 85%], ALOS + TOI <= 12 (BTO >= ~30x/yr)
  const efficiencyPolygonPoints = [
    `${toSvgX(1)},${toSvgY(3)}`,
    `${toSvgX(1)},${toSvgY(85 / 15)}`,
    `${toSvgX(1.8)},${toSvgY(10.2)}`,
    `${toSvgX(3)},${toSvgY(9)}`
  ].join(' ');

  const bor60End = borRayEnd(60);
  const bor75End = borRayEnd(75);
  const bor85End = borRayEnd(85);
  const idealBtoLine = btoLineSegment(12);

  // Active point's 4 parameter lines intersecting at (activeRow.toi, activeRow.alos)
  const activeBor = Math.min(99.5, Math.max(0.5, activeRow.bor));
  const activeBorEnd = borRayEnd(activeBor);
  const activeBtoLine = btoLineSegment(sumAlosToi);

  // Check Efficiency Status
  const checks = useMemo(() => {
    const borIdeal = activeRow.bor >= 75 && activeRow.bor <= 85;
    const borAcceptable = activeRow.bor >= 60 && activeRow.bor <= 85;
    const toiIdeal = activeRow.toi >= 1 && activeRow.toi <= 3;
    const alosIdeal = activeRow.alos >= 3 && activeRow.alos <= 12;
    const btoIdeal = btoAnnualized >= 30;
    const insideEfficiencyBox =
      activeRow.toi >= 1 &&
      activeRow.toi <= 3 &&
      activeRow.bor >= 75 &&
      activeRow.bor <= 85 &&
      sumAlosToi <= 12.17;

    let summary = 'Di dalam Daerah Efisiensi Ideal Barber-Johnson';
    let tone: 'emerald' | 'amber' | 'rose' = 'emerald';

    if (!insideEfficiencyBox) {
      tone = borAcceptable && toiIdeal ? 'amber' : 'rose';
      const issues: string[] = [];
      if (activeRow.bor < 60) issues.push('BOR di bawah 60% (utilisasi tempat tidur rendah)');
      else if (activeRow.bor < 75) issues.push('BOR di bawah batas efisien Barber-Johnson 75% (masih dalam rentang Kemenkes 60–85%)');
      else if (activeRow.bor > 85) issues.push('BOR melebihi 85% (risiko kepadatan & mutu layanan menurun)');

      if (activeRow.toi > 3) issues.push('TOI > 3 hari (tempat tidur terlalu lama kosong)');
      else if (activeRow.toi < 1) issues.push('TOI < 1 hari (perputaran TT terlalu padat)');

      if (btoAnnualized < 30) issues.push('BTO tahunan < 30x/tahun (produktivitas TT rendah)');
      summary = issues.join('; ') || 'Berada di luar poligon efisiensi standar Barber-Johnson';
    }

    return { borIdeal, borAcceptable, toiIdeal, alosIdeal, btoIdeal, insideEfficiencyBox, summary, tone };
  }, [activeRow, btoAnnualized, sumAlosToi]);

  // Catalog of all inspectable lines/points/regions for hover & side legend
  const elementCatalog: Record<string, HoveredElementInfo> = useMemo(() => {
    const pointColor = checks.insideEfficiencyBox ? '#059669' : '#e11d48';
    return {
      'active-point': {
        id: 'active-point',
        title: `Titik Potong 4 Parameter (${activeRow.jenisPelayanan})`,
        color: pointColor,
        kind: 'Titik',
        description: checks.insideEfficiencyBox
          ? 'Pertemuan garis BOR, ALOS, TOI, dan BTO berada di dalam Daerah Efisiensi Ideal.'
          : 'Pertemuan keempat garis parameter berada di luar Daerah Efisiensi Ideal.',
        valueText: `TOI ${activeRow.toi.toFixed(1)} hr • ALOS ${activeRow.alos.toFixed(1)} hr • BOR ${activeRow.bor.toFixed(1)}% • BTO ${activeRow.bto.toFixed(2)}x`,
        svgX: toSvgX(activeRow.toi),
        svgY: toSvgY(activeRow.alos)
      },
      'active-bor': {
        id: 'active-bor',
        title: 'Garis BOR Aktif (Biru)',
        color: '#0B5ED7',
        kind: 'Garis',
        description: 'Persentase pemakaian tempat tidur (Bed Occupancy Rate). Semakin curam ke atas, nilai BOR semakin tinggi.',
        valueText: `BOR = ${activeRow.bor.toFixed(1)}% (Standar BJ: 75–85%)`,
        svgX: toSvgX(activeRow.toi * 0.65),
        svgY: toSvgY(activeRow.alos * 0.65)
      },
      'active-alos': {
        id: 'active-alos',
        title: 'Garis ALOS Aktif (Hijau)',
        color: '#059669',
        kind: 'Garis',
        description: 'Garis horizontal rata-rata lama rawat pasien (Average Length of Stay) dari sumbu Y ke titik potong.',
        valueText: `ALOS = ${activeRow.alos.toFixed(1)} hari (Standar: 3–12 hari)`,
        svgX: toSvgX(activeRow.toi * 0.5),
        svgY: toSvgY(activeRow.alos)
      },
      'active-toi': {
        id: 'active-toi',
        title: 'Garis TOI Aktif (Oranye / Cokelat)',
        color: '#d97706',
        kind: 'Garis',
        description: 'Garis vertikal rata-rata lama tempat tidur kosong sampai terisi kembali (Turn Over Interval).',
        valueText: `TOI = ${activeRow.toi.toFixed(1)} hari (Standar BJ: 1–3 hari)`,
        svgX: toSvgX(activeRow.toi),
        svgY: toSvgY(activeRow.alos * 0.5)
      },
      'active-bto': {
        id: 'active-bto',
        title: 'Garis BTO Aktif (Ungu)',
        color: '#9333ea',
        kind: 'Garis',
        description: 'Garis diagonal produktivitas frekuensi pemakaian setiap tempat tidur (Bed Turn Over: ALOS + TOI = t / BTO).',
        valueText: `BTO = ${activeRow.bto.toFixed(2)}x/periode (~${btoAnnualized.toFixed(0)}x/thn, Standar ≥30x/thn)`,
        svgX: toSvgX(activeRow.toi + 0.4),
        svgY: toSvgY(Math.max(0.5, activeRow.alos - 0.4))
      },
      'efficiency-zone': {
        id: 'efficiency-zone',
        title: 'Area Daerah Efisiensi Ideal (Hijau Arsiran)',
        color: '#10b981',
        kind: 'Area',
        description: 'Zona efisiensi pengelolaan tempat tidur menurut Barber-Johnson: TOI 1–3 hari, BOR 75–85%, dan BTO ≥ 30x/tahun.',
        valueText: 'TOI 1–3 hari • BOR 75–85% • BTO ≥30x/thn',
        svgX: toSvgX(2.0),
        svgY: toSvgY(6.0)
      },
      'ref-bor-85': {
        id: 'ref-bor-85',
        title: 'Garis Batas BOR 85% (Oranye Putus-putus)',
        color: '#d97706',
        kind: 'Garis Batas',
        description: 'Batas atas efisiensi hunian tempat tidur. Di atas garis ini risiko kepadatan dan infeksi nosokomial meningkat.',
        valueText: 'Batas Atas Efisiensi BOR = 85%',
        svgX: toSvgX(bor85End.x * 0.6),
        svgY: toSvgY(bor85End.y * 0.6)
      },
      'ref-bor-75': {
        id: 'ref-bor-75',
        title: 'Garis Batas BOR 75% (Biru Muda Putus-putus)',
        color: '#0284c7',
        kind: 'Garis Batas',
        description: 'Batas bawah Daerah Efisiensi Barber-Johnson untuk tingkat keterisian tempat tidur.',
        valueText: 'Batas Bawah Efisiensi BOR = 75%',
        svgX: toSvgX(bor75End.x * 0.65),
        svgY: toSvgY(bor75End.y * 0.65)
      },
      'ref-bor-60': {
        id: 'ref-bor-60',
        title: 'Garis Batas BOR 60% (Abu-abu Putus-putus)',
        color: '#64748b',
        kind: 'Garis Batas',
        description: 'Batas bawah rentang aman standar Kemenkes RI (60–85%). Di bawah garis ini utilisasi TT terlalu rendah.',
        valueText: 'Batas Minimal Kemenkes BOR = 60%',
        svgX: toSvgX(bor60End.x * 0.65),
        svgY: toSvgY(bor60End.y * 0.65)
      },
      'ref-toi-1': {
        id: 'ref-toi-1',
        title: 'Garis Batas TOI = 1 Hari (Hijau Putus-putus Kiri)',
        color: '#059669',
        kind: 'Garis Batas',
        description: 'Batas kiri Daerah Efisiensi (tempat tidur kosong minimal 1 hari sebelum pasien berikutnya).',
        valueText: 'Batas Bawah TOI = 1 Hari',
        svgX: toSvgX(1),
        svgY: toSvgY(yMax * 0.65)
      },
      'ref-toi-3': {
        id: 'ref-toi-3',
        title: 'Garis Batas TOI = 3 Hari (Hijau Putus-putus Kanan)',
        color: '#059669',
        kind: 'Garis Batas',
        description: 'Batas kanan Daerah Efisiensi. Jika titik berada di kanan garis ini, tempat tidur terlalu lama menganggur.',
        valueText: 'Batas Atas TOI = 3 Hari',
        svgX: toSvgX(3),
        svgY: toSvgY(yMax * 0.65)
      },
      'ref-bto-30': {
        id: 'ref-bto-30',
        title: 'Garis Batas BTO 30x/Tahun (Ungu Putus-putus)',
        color: '#7c3aed',
        kind: 'Garis Batas',
        description: 'Batas atas efisiensi diagonal (ALOS + TOI = 12 hari). Titik di bawah garis ini berarti BTO ≥ 30x/tahun.',
        valueText: 'ALOS + TOI = 12 hari (BTO 30x/thn)',
        svgX: toSvgX(4.8),
        svgY: toSvgY(7.2)
      }
    };
  }, [activeRow, btoAnnualized, checks.insideEfficiencyBox, bor60End.x, bor60End.y, bor75End.x, bor75End.y, bor85End.x, bor85End.y, yMax]);

  const activeInspection: HoveredElementInfo | null = useMemo(() => {
    if (hoveredInfo) return hoveredInfo;
    if (pinnedId && elementCatalog[pinnedId]) return elementCatalog[pinnedId];
    return null;
  }, [hoveredInfo, pinnedId, elementCatalog]);

  const isHighlighted = (id: string) => activeInspection?.id === id;

  const xTicks = Array.from({ length: xMax + 1 }, (_, i) => i);
  const yTicks = Array.from({ length: Math.floor(yMax / 3) + 1 }, (_, i) => i * 3);

  const legendEntries: Array<{
    id: string;
    label: string;
    shortDesc: string;
    color: string;
    swatchType: 'solid' | 'dashed' | 'dot' | 'area';
  }> = [
    {
      id: 'active-bor',
      label: `Garis BOR (${activeRow.bor.toFixed(1)}%)`,
      shortDesc: 'Biru solid — kemiringan rasio hunian tempat tidur',
      color: '#0B5ED7',
      swatchType: 'solid'
    },
    {
      id: 'active-alos',
      label: `Garis ALOS (${activeRow.alos.toFixed(1)} hr)`,
      shortDesc: 'Hijau horizontal — rata-rata lama rawat inap',
      color: '#059669',
      swatchType: 'solid'
    },
    {
      id: 'active-toi',
      label: `Garis TOI (${activeRow.toi.toFixed(1)} hr)`,
      shortDesc: 'Oranye vertikal — lama tempat tidur kosong',
      color: '#d97706',
      swatchType: 'solid'
    },
    {
      id: 'active-bto',
      label: `Garis BTO (${activeRow.bto.toFixed(2)}x)`,
      shortDesc: 'Ungu diagonal — produktivitas pemakaian tempat tidur',
      color: '#9333ea',
      swatchType: 'solid'
    },
    {
      id: 'active-point',
      label: 'Titik Potong 4 Parameter',
      shortDesc: checks.insideEfficiencyBox
        ? 'Titik hijau — lokasi pertemuan di dalam daerah efisien'
        : 'Titik merah — lokasi pertemuan di luar daerah efisien',
      color: checks.insideEfficiencyBox ? '#059669' : '#e11d48',
      swatchType: 'dot'
    },
    {
      id: 'efficiency-zone',
      label: 'Area Daerah Efisiensi',
      shortDesc: 'Arsiran hijau — TOI 1–3 hr, BOR 75–85%, BTO ≥30x/thn',
      color: '#10b981',
      swatchType: 'area'
    },
    {
      id: 'ref-bor-85',
      label: 'Garis Batas BOR 85%',
      shortDesc: 'Oranye putus-putus — batas atas ideal hunian TT',
      color: '#d97706',
      swatchType: 'dashed'
    },
    {
      id: 'ref-bor-75',
      label: 'Garis Batas BOR 75%',
      shortDesc: 'Biru muda putus-putus — batas bawah efisiensi BJ',
      color: '#0284c7',
      swatchType: 'dashed'
    },
    {
      id: 'ref-bor-60',
      label: 'Garis Batas BOR 60%',
      shortDesc: 'Abu-abu putus-putus — batas minimal standar Kemenkes',
      color: '#64748b',
      swatchType: 'dashed'
    },
    {
      id: 'ref-toi-1',
      label: 'Batas TOI 1 – 3 Hari',
      shortDesc: 'Hijau putus-putus vertikal — rentang TOI efisien',
      color: '#059669',
      swatchType: 'dashed'
    },
    {
      id: 'ref-bto-30',
      label: 'Batas BTO 30x/Tahun',
      shortDesc: 'Ungu putus-putus diagonal — batas ALOS + TOI = 12',
      color: '#7c3aed',
      swatchType: 'dashed'
    }
  ];

  // Dynamic tooltip placement inside SVG
  const renderSvgTooltip = () => {
    if (!activeInspection || activeInspection.svgX === undefined || activeInspection.svgY === undefined) {
      return null;
    }
    const tipW = 228;
    const tipH = 54;
    const rawX = activeInspection.svgX + 12;
    const tx = rawX + tipW > svgW - 8 ? Math.max(margin.left + 4, activeInspection.svgX - tipW - 12) : rawX;
    const ty = Math.max(margin.top + 4, Math.min(svgH - margin.bottom - tipH - 4, activeInspection.svgY - 26));

    return (
      <g transform={`translate(${tx}, ${ty})`} pointerEvents="none">
        <rect
          x="0"
          y="0"
          width={tipW}
          height={tipH}
          rx="8"
          fill="#0f172a"
          fillOpacity="0.95"
          stroke={activeInspection.color}
          strokeWidth="1.5"
        />
        <circle cx="13" cy="15" r="4.5" fill={activeInspection.color} stroke="#ffffff" strokeWidth="1.2" />
        <text x="23" y="18" fontSize="9.5" fontWeight="700" fill="#ffffff">
          {activeInspection.title.length > 34
            ? `${activeInspection.title.slice(0, 33)}…`
            : activeInspection.title}
        </text>
        <text x="10" y="33" fontSize="8.5" fill="#cbd5e1">
          {activeInspection.valueText.length > 42
            ? `${activeInspection.valueText.slice(0, 41)}…`
            : activeInspection.valueText}
        </text>
        <text x="10" y="45" fontSize="8" fill="#94a3b8">
          {activeInspection.kind}: arahkan kursor / klik keterangan di samping
        </text>
      </g>
    );
  };

  return (
    <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Grafik Barber-Johnson — Efisiensi Pengelolaan Tempat Tidur (RL 3.1)
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Arahkan kursor ke garis, area, atau titik pada grafik untuk melihat keterangan detailnya, atau cek daftar warna di samping.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSimMode(prev => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
              simMode
                ? 'bg-[#0B5ED7] text-white border-[#0B5ED7]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{simMode ? 'Mode Hitung Mandiri Aktif (Kembali ke RL 3.1)' : 'Kalkulator Hitung Mandiri (HP, D, TT)'}</span>
          </button>
        </div>
      </div>

      {/* Unit Selector Strip (from RL 3.1 rows) */}
      {!simMode && (
        <div className="flex flex-wrap items-center gap-1.5">
          {rows.map(r => {
            const isSelected = activeRow.no === r.no;
            return (
              <button
                key={r.no}
                type="button"
                onClick={() => setSelectedNo(r.no)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {r.no === '77' ? 'Semua RS (Rata-rata)' : r.jenisPelayanan}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content: SVG Graph (Left) + Color Legend, Analysis & Controls (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* SVG Barber-Johnson Canvas */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-2xs space-y-3">
          {/* Layer Checkboxes Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 text-[11px]">
            <span className="font-bold text-slate-700 flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-blue-600" />
              <span>Cek Tampilan Lapisan Grafik:</span>
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showActiveLines}
                  onChange={e => setShowActiveLines(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>4 Garis Parameter</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showEfficiencyArea}
                  onChange={e => setShowEfficiencyArea(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600"
                />
                <span>Daerah Efisiensi</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showRefLines}
                  onChange={e => setShowRefLines(e.target.checked)}
                  className="rounded border-slate-300 text-slate-600"
                />
                <span>Garis Batas</span>
              </label>
              {!simMode && (
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={showOtherUnits}
                    onChange={e => setShowOtherUnits(e.target.checked)}
                    className="rounded border-slate-300 text-slate-600"
                  />
                  <span>Titik Unit Lain</span>
                </label>
              )}
            </div>
          </div>

          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto select-none font-sans"
            role="img"
            aria-label="Grafik Barber-Johnson"
          >
            {/* Plot Background */}
            <rect
              x={margin.left}
              y={margin.top}
              width={plotW}
              height={plotH}
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1"
            />

            {/* Gridlines */}
            {xTicks.map(t => (
              <g key={`x-${t}`}>
                <line
                  x1={toSvgX(t)}
                  y1={margin.top}
                  x2={toSvgX(t)}
                  y2={margin.top + plotH}
                  stroke={t === 0 ? '#334155' : '#e2e8f0'}
                  strokeWidth={t === 0 ? '1.5' : '1'}
                />
                <text
                  x={toSvgX(t)}
                  y={margin.top + plotH + 16}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#475569"
                  fontFamily="monospace"
                >
                  {t}
                </text>
              </g>
            ))}

            {yTicks.map(t => (
              <g key={`y-${t}`}>
                <line
                  x1={margin.left}
                  y1={toSvgY(t)}
                  x2={margin.left + plotW}
                  y2={toSvgY(t)}
                  stroke={t === 0 ? '#334155' : '#e2e8f0'}
                  strokeWidth={t === 0 ? '1.5' : '1'}
                />
                <text
                  x={margin.left - 8}
                  y={toSvgY(t) + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#475569"
                  fontFamily="monospace"
                >
                  {t}
                </text>
              </g>
            ))}

            {/* Shaded Daerah Efisiensi Ideal */}
            {showEfficiencyArea && (
              <g
                className="cursor-pointer"
                onMouseEnter={() => setHoveredInfo(elementCatalog['efficiency-zone'])}
                onMouseLeave={() => setHoveredInfo(null)}
                onClick={() => setPinnedId(prev => (prev === 'efficiency-zone' ? null : 'efficiency-zone'))}
              >
                <polygon
                  points={efficiencyPolygonPoints}
                  fill={isHighlighted('efficiency-zone') ? 'rgba(16, 185, 129, 0.30)' : 'rgba(16, 185, 129, 0.16)'}
                  stroke="#059669"
                  strokeWidth={isHighlighted('efficiency-zone') ? '2.5' : '1.75'}
                />
                <text
                  x={toSvgX(2.05)}
                  y={toSvgY(6.3)}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#065f46"
                  pointerEvents="none"
                >
                  DAERAH
                </text>
                <text
                  x={toSvgX(2.05)}
                  y={toSvgY(5.3)}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#065f46"
                  pointerEvents="none"
                >
                  EFISIENSI
                </text>
              </g>
            )}

            {/* Reference Boundary Lines */}
            {showRefLines && (
              <>
                {/* TOI = 1 */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['ref-toi-1'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'ref-toi-1' ? null : 'ref-toi-1'))}
                >
                  <line
                    x1={toSvgX(1)}
                    y1={margin.top}
                    x2={toSvgX(1)}
                    y2={margin.top + plotH}
                    stroke="#059669"
                    strokeWidth={isHighlighted('ref-toi-1') ? '2.5' : '1.1'}
                    strokeDasharray="4 4"
                    opacity={isHighlighted('ref-toi-1') ? '1' : '0.65'}
                  />
                  <line
                    x1={toSvgX(1)}
                    y1={margin.top}
                    x2={toSvgX(1)}
                    y2={margin.top + plotH}
                    stroke="transparent"
                    strokeWidth="12"
                  />
                </g>

                {/* TOI = 3 */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['ref-toi-3'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'ref-toi-3' ? null : 'ref-toi-3'))}
                >
                  <line
                    x1={toSvgX(3)}
                    y1={margin.top}
                    x2={toSvgX(3)}
                    y2={margin.top + plotH}
                    stroke="#059669"
                    strokeWidth={isHighlighted('ref-toi-3') ? '2.5' : '1.1'}
                    strokeDasharray="4 4"
                    opacity={isHighlighted('ref-toi-3') ? '1' : '0.65'}
                  />
                  <line
                    x1={toSvgX(3)}
                    y1={margin.top}
                    x2={toSvgX(3)}
                    y2={margin.top + plotH}
                    stroke="transparent"
                    strokeWidth="12"
                  />
                </g>

                {/* BOR 60% */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['ref-bor-60'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'ref-bor-60' ? null : 'ref-bor-60'))}
                >
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(bor60End.x)}
                    y2={toSvgY(bor60End.y)}
                    stroke="#64748b"
                    strokeWidth={isHighlighted('ref-bor-60') ? '2.5' : '1.1'}
                    strokeDasharray="5 4"
                    opacity={isHighlighted('ref-bor-60') ? '1' : '0.65'}
                  />
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(bor60End.x)}
                    y2={toSvgY(bor60End.y)}
                    stroke="transparent"
                    strokeWidth="12"
                  />
                  <text
                    x={toSvgX(bor60End.x) - 4}
                    y={toSvgY(bor60End.y) - 6}
                    textAnchor="end"
                    fontSize="9"
                    fontWeight="700"
                    fill="#475569"
                  >
                    BOR 60%
                  </text>
                </g>

                {/* BOR 75% */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['ref-bor-75'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'ref-bor-75' ? null : 'ref-bor-75'))}
                >
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(bor75End.x)}
                    y2={toSvgY(bor75End.y)}
                    stroke="#0284c7"
                    strokeWidth={isHighlighted('ref-bor-75') ? '2.5' : '1.2'}
                    strokeDasharray="4 3"
                    opacity={isHighlighted('ref-bor-75') ? '1' : '0.75'}
                  />
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(bor75End.x)}
                    y2={toSvgY(bor75End.y)}
                    stroke="transparent"
                    strokeWidth="12"
                  />
                  <text
                    x={toSvgX(bor75End.x) + 4}
                    y={toSvgY(bor75End.y) + 12}
                    textAnchor="start"
                    fontSize="9"
                    fontWeight="700"
                    fill="#0369a1"
                  >
                    BOR 75%
                  </text>
                </g>

                {/* BOR 85% */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['ref-bor-85'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'ref-bor-85' ? null : 'ref-bor-85'))}
                >
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(bor85End.x)}
                    y2={toSvgY(bor85End.y)}
                    stroke="#d97706"
                    strokeWidth={isHighlighted('ref-bor-85') ? '2.5' : '1.2'}
                    strokeDasharray="4 3"
                    opacity={isHighlighted('ref-bor-85') ? '1' : '0.8'}
                  />
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(bor85End.x)}
                    y2={toSvgY(bor85End.y)}
                    stroke="transparent"
                    strokeWidth="12"
                  />
                  <text
                    x={toSvgX(bor85End.x) - 4}
                    y={toSvgY(bor85End.y) + 12}
                    textAnchor="end"
                    fontSize="9"
                    fontWeight="700"
                    fill="#b45309"
                  >
                    BOR 85%
                  </text>
                </g>

                {/* BTO 30x/thn */}
                {idealBtoLine && (
                  <g
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredInfo(elementCatalog['ref-bto-30'])}
                    onMouseLeave={() => setHoveredInfo(null)}
                    onClick={() => setPinnedId(prev => (prev === 'ref-bto-30' ? null : 'ref-bto-30'))}
                  >
                    <line
                      x1={toSvgX(idealBtoLine.x1)}
                      y1={toSvgY(idealBtoLine.y1)}
                      x2={toSvgX(idealBtoLine.x2)}
                      y2={toSvgY(idealBtoLine.y2)}
                      stroke="#7c3aed"
                      strokeWidth={isHighlighted('ref-bto-30') ? '2.5' : '1.2'}
                      strokeDasharray="5 4"
                      opacity={isHighlighted('ref-bto-30') ? '1' : '0.7'}
                    />
                    <line
                      x1={toSvgX(idealBtoLine.x1)}
                      y1={toSvgY(idealBtoLine.y1)}
                      x2={toSvgX(idealBtoLine.x2)}
                      y2={toSvgY(idealBtoLine.y2)}
                      stroke="transparent"
                      strokeWidth="12"
                    />
                    <text
                      x={toSvgX(5.2)}
                      y={toSvgY(6.9)}
                      fontSize="9"
                      fontWeight="700"
                      fill="#6d28d9"
                      transform={`rotate(-35 ${toSvgX(5.2)} ${toSvgY(6.9)})`}
                    >
                      BTO 30x/thn (ALOS+TOI=12)
                    </text>
                  </g>
                )}
              </>
            )}

            {/* ACTIVE POINT: 4 Intersecting Parameter Lines */}
            {showActiveLines && (
              <>
                {/* 1. Active BOR Ray */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['active-bor'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'active-bor' ? null : 'active-bor'))}
                >
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(activeBorEnd.x)}
                    y2={toSvgY(activeBorEnd.y)}
                    stroke="#0B5ED7"
                    strokeWidth={isHighlighted('active-bor') ? '4' : '2.2'}
                  />
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(activeBorEnd.x)}
                    y2={toSvgY(activeBorEnd.y)}
                    stroke="transparent"
                    strokeWidth="14"
                  />
                </g>

                {/* 2. Active BTO Line */}
                {activeBtoLine && (
                  <g
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredInfo(elementCatalog['active-bto'])}
                    onMouseLeave={() => setHoveredInfo(null)}
                    onClick={() => setPinnedId(prev => (prev === 'active-bto' ? null : 'active-bto'))}
                  >
                    <line
                      x1={toSvgX(activeBtoLine.x1)}
                      y1={toSvgY(activeBtoLine.y1)}
                      x2={toSvgX(activeBtoLine.x2)}
                      y2={toSvgY(activeBtoLine.y2)}
                      stroke="#9333ea"
                      strokeWidth={isHighlighted('active-bto') ? '4' : '2.2'}
                    />
                    <line
                      x1={toSvgX(activeBtoLine.x1)}
                      y1={toSvgY(activeBtoLine.y1)}
                      x2={toSvgX(activeBtoLine.x2)}
                      y2={toSvgY(activeBtoLine.y2)}
                      stroke="transparent"
                      strokeWidth="14"
                    />
                  </g>
                )}

                {/* 3. Active ALOS Horizontal */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['active-alos'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'active-alos' ? null : 'active-alos'))}
                >
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(activeRow.alos)}
                    x2={toSvgX(activeRow.toi)}
                    y2={toSvgY(activeRow.alos)}
                    stroke="#059669"
                    strokeWidth={isHighlighted('active-alos') ? '4' : '2.2'}
                  />
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(activeRow.alos)}
                    x2={toSvgX(activeRow.toi)}
                    y2={toSvgY(activeRow.alos)}
                    stroke="transparent"
                    strokeWidth="14"
                  />
                </g>

                {/* 4. Active TOI Vertical */}
                <g
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredInfo(elementCatalog['active-toi'])}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setPinnedId(prev => (prev === 'active-toi' ? null : 'active-toi'))}
                >
                  <line
                    x1={toSvgX(activeRow.toi)}
                    y1={toSvgY(0)}
                    x2={toSvgX(activeRow.toi)}
                    y2={toSvgY(activeRow.alos)}
                    stroke="#d97706"
                    strokeWidth={isHighlighted('active-toi') ? '4' : '2.2'}
                  />
                  <line
                    x1={toSvgX(activeRow.toi)}
                    y1={toSvgY(0)}
                    x2={toSvgX(activeRow.toi)}
                    y2={toSvgY(activeRow.alos)}
                    stroke="transparent"
                    strokeWidth="14"
                  />
                </g>
              </>
            )}

            {/* Other service markers */}
            {!simMode && showOtherUnits &&
              rows
                .filter(r => r.no !== activeRow.no)
                .map(r => {
                  const unitId = `unit-${r.no}`;
                  const info: HoveredElementInfo = {
                    id: unitId,
                    title: `Titik Pelayanan: ${r.no === '77' ? 'Semua RS (Rata-rata)' : r.jenisPelayanan}`,
                    color: '#475569',
                    kind: 'Titik',
                    description: 'Klik titik ini untuk memfokuskan analisis 4 garis parameter pada unit pelayanan tersebut.',
                    valueText: `BOR ${r.bor.toFixed(1)}% • ALOS ${r.alos.toFixed(1)} hr • TOI ${r.toi.toFixed(1)} hr • BTO ${r.bto.toFixed(2)}x`,
                    svgX: toSvgX(r.toi),
                    svgY: toSvgY(r.alos)
                  };
                  return (
                    <g
                      key={`pt-${r.no}`}
                      className="cursor-pointer"
                      onClick={() => setSelectedNo(r.no)}
                      onMouseEnter={() => setHoveredInfo(info)}
                      onMouseLeave={() => setHoveredInfo(null)}
                    >
                      <circle
                        cx={toSvgX(r.toi)}
                        cy={toSvgY(r.alos)}
                        r={isHighlighted(unitId) ? '6.5' : '4.5'}
                        fill="#ffffff"
                        stroke={isHighlighted(unitId) ? '#0B5ED7' : '#64748b'}
                        strokeWidth={isHighlighted(unitId) ? '2.4' : '1.8'}
                      />
                      <circle cx={toSvgX(r.toi)} cy={toSvgY(r.alos)} r="11" fill="transparent" />
                    </g>
                  );
                })}

            {/* Active Intersection Dot & Static Callout */}
            <g
              className="cursor-pointer"
              onMouseEnter={() => setHoveredInfo(elementCatalog['active-point'])}
              onMouseLeave={() => setHoveredInfo(null)}
              onClick={() => setPinnedId(prev => (prev === 'active-point' ? null : 'active-point'))}
            >
              {isHighlighted('active-point') && (
                <circle
                  cx={toSvgX(activeRow.toi)}
                  cy={toSvgY(activeRow.alos)}
                  r="11"
                  fill="none"
                  stroke={checks.insideEfficiencyBox ? '#059669' : '#e11d48'}
                  strokeWidth="2"
                  opacity="0.45"
                />
              )}
              <circle
                cx={toSvgX(activeRow.toi)}
                cy={toSvgY(activeRow.alos)}
                r={isHighlighted('active-point') ? '8' : '6.5'}
                fill={checks.insideEfficiencyBox ? '#059669' : '#e11d48'}
                stroke="#ffffff"
                strokeWidth="2.2"
              />
              <circle cx={toSvgX(activeRow.toi)} cy={toSvgY(activeRow.alos)} r="13" fill="transparent" />
            </g>

            {/* Default active label when no other tooltip overlaps */}
            {!activeInspection && (
              <g
                transform={`translate(${Math.min(
                  svgW - 165,
                  toSvgX(activeRow.toi) + 10
                )}, ${Math.max(margin.top + 8, toSvgY(activeRow.alos) - 28)})`}
                pointerEvents="none"
              >
                <rect x="0" y="0" width="152" height="34" rx="6" fill="#0f172a" opacity="0.9" />
                <text x="8" y="14" fontSize="9.5" fontWeight="700" fill="#ffffff">
                  {activeRow.jenisPelayanan}
                </text>
                <text x="8" y="27" fontSize="9" fill="#cbd5e1" fontFamily="monospace">
                  TOI {activeRow.toi.toFixed(1)} • ALOS {activeRow.alos.toFixed(1)}
                </text>
              </g>
            )}

            {/* Interactive Hover / Pinned Tooltip inside SVG */}
            {renderSvgTooltip()}

            {/* Axis Titles */}
            <text
              x={margin.left + plotW / 2}
              y={svgH - 12}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#1e293b"
            >
              TOI — Turn Over Interval (Hari)
            </text>
            <text
              x={18}
              y={margin.top + plotH / 2}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#1e293b"
              transform={`rotate(-90 18 ${margin.top + plotH / 2})`}
            >
              ALOS / AvLOS — Lama Rawat Rata-rata (Hari)
            </text>
          </svg>

          {/* Live Hover / Inspection Description Box right under SVG */}
          <div
            className="rounded-xl border px-3.5 py-2.5 text-xs transition-colors flex items-start justify-between gap-3"
            style={{
              backgroundColor: activeInspection ? '#f8fafc' : '#f1f5f9',
              borderColor: activeInspection ? activeInspection.color : '#e2e8f0'
            }}
          >
            {activeInspection ? (
              <>
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 border border-white shadow-2xs"
                    style={{ backgroundColor: activeInspection.color }}
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                      <span>{activeInspection.title}</span>
                      <span className="font-mono text-[11px] font-semibold text-slate-600">
                        {activeInspection.valueText}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                      {activeInspection.description}
                    </p>
                  </div>
                </div>
                {pinnedId && (
                  <button
                    type="button"
                    onClick={() => setPinnedId(null)}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 shrink-0 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>
                  Arahkan kursor ke garis berwarna, garis putus-putus, area hijau, atau titik pada grafik (atau klik keterangan warna di samping) untuk mengecek arti dan nilainya.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Panel: Legend Colors + Controls + Parameter Breakdown */}
        <div className="xl:col-span-5 space-y-3.5 text-xs">
          {/* Interactive Color Legend Card RIGHT BESIDE THE CHART */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="font-bold text-slate-900">
                Keterangan Warna Garis &amp; Titik (Arahkan / Klik untuk Cek)
              </div>
            </div>

            <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1">
              {legendEntries.map(entry => {
                const active = isHighlighted(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => {
                      if (elementCatalog[entry.id]) setHoveredInfo(elementCatalog[entry.id]);
                    }}
                    onMouseLeave={() => setHoveredInfo(null)}
                    onClick={() => setPinnedId(prev => (prev === entry.id ? null : entry.id))}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl border transition-all flex items-start gap-2.5 cursor-pointer ${
                      active
                        ? 'bg-blue-50/70 border-blue-400 shadow-2xs'
                        : 'bg-slate-50/60 border-transparent hover:bg-slate-100 hover:border-slate-200'
                    }`}
                  >
                    {/* Color Swatch */}
                    <span className="w-6 h-4 flex items-center justify-center shrink-0 mt-0.5">
                      {entry.swatchType === 'solid' && (
                        <span
                          className="w-5 h-1 rounded-full inline-block"
                          style={{ backgroundColor: entry.color }}
                        />
                      )}
                      {entry.swatchType === 'dashed' && (
                        <span
                          className="w-5 border-t-2 border-dashed inline-block"
                          style={{ borderColor: entry.color }}
                        />
                      )}
                      {entry.swatchType === 'dot' && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-2xs inline-block"
                          style={{ backgroundColor: entry.color }}
                        />
                      )}
                      {entry.swatchType === 'area' && (
                        <span
                          className="w-4 h-3.5 rounded-xs border inline-block"
                          style={{
                            backgroundColor: 'rgba(16, 185, 129, 0.22)',
                            borderColor: entry.color
                          }}
                        />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 leading-tight text-[11px]">
                        {entry.label}
                      </div>
                      <div className="text-[10.5px] text-slate-600 leading-tight mt-0.5">
                        {entry.shortDesc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Calculator Inputs */}
          {simMode && (
            <div className="bg-white border border-blue-200 rounded-2xl p-4 shadow-2xs space-y-3">
              <div className="font-bold text-blue-900 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4" />
                <span>Kalkulator Parameter Barber-Johnson</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Hari Perawatan (HP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={simHP}
                    onChange={e => setSimHP(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Pasien Keluar H+M (D)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={simD}
                    onChange={e => setSimD(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Jumlah Tempat Tidur (A)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={simTT}
                    onChange={e => setSimTT(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Periode Hari (t)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={366}
                    value={simPeriod}
                    onChange={e => setSimPeriod(Math.max(1, Number(e.target.value) || 30))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Efficiency Interpretation Card */}
          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              checks.tone === 'emerald'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : checks.tone === 'amber'
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-start gap-2">
              {checks.tone === 'emerald' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold">
                  Status Efisiensi: {activeRow.jenisPelayanan}
                </div>
                <p className="text-[11px] mt-0.5 leading-relaxed">{checks.summary}</p>
              </div>
            </div>
          </div>

          {/* 4 Parameter Breakdown Table with Color Swatches */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-2.5">
            <div className="font-bold text-slate-800 border-b border-slate-100 pb-2">
              Rincian 4 Parameter Barber-Johnson (Periode t = {effectivePeriod} Hari)
            </div>

            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200 text-left">
                  <th className="py-1.5">Indikator &amp; Warna Garis</th>
                  <th className="py-1.5 text-right">Nilai Hitung</th>
                  <th className="py-1.5 text-right">Standar BJ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                <tr>
                  <td className="py-2 font-sans font-semibold text-slate-800">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-1 rounded-full bg-[#0B5ED7] inline-block shrink-0" />
                      BOR (Bed Occupancy Rate)
                    </span>
                  </td>
                  <td className="py-2 text-right font-bold text-blue-800">{activeRow.bor.toFixed(1)}%</td>
                  <td className="py-2 text-right text-slate-600">75 – 85%</td>
                </tr>
                <tr>
                  <td className="py-2 font-sans font-semibold text-slate-800">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-1 rounded-full bg-[#059669] inline-block shrink-0" />
                      ALOS (Avg. Length of Stay)
                    </span>
                  </td>
                  <td className="py-2 text-right font-bold text-emerald-800">{activeRow.alos.toFixed(1)} hr</td>
                  <td className="py-2 text-right text-slate-600">3 – 12 hr</td>
                </tr>
                <tr>
                  <td className="py-2 font-sans font-semibold text-slate-800">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-1 rounded-full bg-[#d97706] inline-block shrink-0" />
                      TOI (Turn Over Interval)
                    </span>
                  </td>
                  <td className="py-2 text-right font-bold text-amber-800">{activeRow.toi.toFixed(1)} hr</td>
                  <td className="py-2 text-right text-slate-600">1 – 3 hr</td>
                </tr>
                <tr>
                  <td className="py-2 font-sans font-semibold text-slate-800">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-1 rounded-full bg-[#9333ea] inline-block shrink-0" />
                      BTO (Bed Turn Over)
                    </span>
                  </td>
                  <td className="py-2 text-right font-bold text-purple-800">
                    {activeRow.bto.toFixed(2)}x <span className="text-[10px] text-slate-500">({btoAnnualized.toFixed(0)}x/thn)</span>
                  </td>
                  <td className="py-2 text-right text-slate-600">&ge;30x/thn</td>
                </tr>
              </tbody>
            </table>

            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                Keempat garis bertemu tepat di koordinat <strong>(TOI={activeRow.toi.toFixed(1)}, ALOS={activeRow.alos.toFixed(1)})</strong> sesuai relasi{' '}
                <span className="font-mono">ALOS/TOI = BOR/(100-BOR)</span> dan <span className="font-mono">ALOS + TOI = t/BTO</span>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
