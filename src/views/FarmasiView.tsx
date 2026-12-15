import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Pill,
  CheckCircle2,
  Clock,
  Search,
  Plus,
  Stethoscope,
  Sparkles,
  Trash2,
  PackageCheck,
  FlaskConical,
  Users,
  Calendar,
  RefreshCw,
  Activity,
  Building2,
  AlertCircle,
  ClipboardList,
  Lock
} from 'lucide-react';
import {
  KFA_KEMENKES_OBAT_CATALOG,
  KfaObatItem,
  matchKfaObatByName,
  extractDoctorMedicinesFromPlanText,
  searchKfaObat
} from '../data/kfaObatData';
import { PharmacyItem, PharmacyOrderStatus, PharmacyRecord, Registration } from '../types';
import { Modal } from '../components/Modal';

interface AutoDoctorOrder {
  kfaCode?: string;
  drug: string;
  qty: number;
  dose: string;
  source: string;
}

type CanonicalPharmacyStatus =
  | 'Menunggu Diracik'
  | 'Sedang Diracik'
  | 'Siap Ambil Obat'
  | 'Selesai';

const normalizePharmacyStatus = (
  record?: PharmacyRecord | null
): CanonicalPharmacyStatus => {
  if (!record) return 'Menunggu Diracik';
  switch (record.status) {
    case 'Menunggu Diracik':
      return 'Menunggu Diracik';
    case 'Sedang Diracik':
    case 'Pending':
      return 'Sedang Diracik';
    case 'Siap Ambil Obat':
      return 'Siap Ambil Obat';
    case 'Selesai':
    case 'Completed':
      return 'Selesai';
    default:
      return 'Menunggu Diracik';
  }
};

const toItemStatusForOrder = (
  status: CanonicalPharmacyStatus
): PharmacyItem['status'] => {
  switch (status) {
    case 'Menunggu Diracik':
      return 'Pending';
    case 'Sedang Diracik':
      return 'Diracik';
    case 'Siap Ambil Obat':
      return 'Siap Diambil';
    case 'Selesai':
      return 'Dispensed';
  }
};

const resolveExaminedStatus = (
  r: Registration,
  hasMedicalRecord: boolean
): 'Siap Diperiksa' | 'Selesai Diperiksa' => {
  if (r.examinationStatus === 'Selesai Diperiksa' || r.status === 'Selesai Diperiksa') {
    return 'Selesai Diperiksa';
  }
  if (r.examinationStatus === 'Siap Diperiksa') {
    return 'Siap Diperiksa';
  }
  if (hasMedicalRecord) {
    return 'Selesai Diperiksa';
  }
  if (r.status === 'Selesai') {
    return 'Selesai Diperiksa';
  }
  return 'Siap Diperiksa';
};

export const FarmasiView: React.FC = () => {
  const {
    user,
    patients,
    registrations,
    medicalRecords,
    cppt,
    pharmacy,
    addPharmacy,
    updatePharmacy,
    getUser,
    canEditPage
  } = useApp();

  const isEditable = canEditPage('farmasi');
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Filter states matching DaftarKunjunganPemeriksaan
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [isAllDates, setIsAllDates] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<
    'SEMUA' | 'IGD' | 'Rawat Jalan' | 'Rawat Inap'
  >('SEMUA');
  const [statusFilter, setStatusFilter] = useState<'SEMUA' | CanonicalPharmacyStatus>('SEMUA');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // KFA & Prescription Modal states
  const [modalRegId, setModalRegId] = useState<string | null>(null);
  const [modalItems, setModalItems] = useState<PharmacyItem[]>([]);
  const [kfaQuery, setKfaQuery] = useState<string>('');
  const [selectedKfa, setSelectedKfa] = useState<KfaObatItem | null>(null);
  const [qtyInput, setQtyInput] = useState<number>(10);
  const [doseInput, setDoseInput] = useState<string>('');

  const showNotice = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const patientMap = useMemo(() => {
    const map = new Map<string, (typeof patients)[0]>();
    patients.forEach(p => map.set(p.id, p));
    return map;
  }, [patients]);

  // Hanya pasien yang SUDAH DIPERIKSA dokter (Selesai Diperiksa)
  const examinedPharmacyRows = useMemo(() => {
    const statusPriority: Record<CanonicalPharmacyStatus, number> = {
      'Menunggu Diracik': 0,
      'Sedang Diracik': 1,
      'Siap Ambil Obat': 2,
      Selesai: 3
    };

    return registrations
      .map(reg => {
        const patient = patientMap.get(reg.patientId) || null;
        const mr = medicalRecords.find(m => m.regId === reg.id) || null;
        const examStatus = resolveExaminedStatus(reg, Boolean(mr));

        if (examStatus !== 'Selesai Diperiksa') return null;

        const relatedCppt = cppt.filter(c => {
          if (c.isDeleted) return false;
          if (c.regId && c.regId === reg.id) return true;
          if (mr && c.mrId === mr.id) return true;
          return false;
        });

        // Kumpulkan seluruh resep/obat otomatis dari CPPT medicines, CPPT plan, dan MR plan
        const autoOrders: AutoDoctorOrder[] = [];
        const seenDrug = new Set<string>();

        const pushOrder = (order: AutoDoctorOrder) => {
          const key = (order.kfaCode || order.drug).toLowerCase();
          if (seenDrug.has(key)) return;
          seenDrug.add(key);
          autoOrders.push(order);
        };

        relatedCppt.forEach(entry => {
          (entry.medicines || []).forEach(med => {
            const matchedKfa = med.kfaCode
              ? KFA_KEMENKES_OBAT_CATALOG.find(k => k.kfaCode === med.kfaCode)
              : matchKfaObatByName(med.drugName);
            pushOrder({
              kfaCode: med.kfaCode || matchedKfa?.kfaCode,
              drug: matchedKfa?.namaObat || med.drugName,
              qty: Math.max(1, parseInt(String(med.qty || '10'), 10) || 10),
              dose: med.signa || matchedKfa?.defaultSigna || '3 x sehari 1',
              source: `CPPT (${entry.date})`
            });
          });

          extractDoctorMedicinesFromPlanText(entry.plan).forEach(parsed => {
            pushOrder({
              kfaCode: parsed.kfaCode,
              drug: parsed.drugName,
              qty: parsed.qty,
              dose: parsed.dose,
              source: `Plan CPPT (${entry.date})`
            });
          });
        });

        if (mr?.plan) {
          extractDoctorMedicinesFromPlanText(mr.plan).forEach(parsed => {
            pushOrder({
              kfaCode: parsed.kfaCode,
              drug: parsed.drugName,
              qty: parsed.qty,
              dose: parsed.dose,
              source: 'Terapi / Plan Dokter'
            });
          });
        }

        const existingRecords = pharmacy.filter(ph => ph.regId === reg.id);
        const primaryRecord = existingRecords[0] || null;
        const pharmacyStatus = normalizePharmacyStatus(primaryRecord);

        const displayedItems: PharmacyItem[] =
          primaryRecord && primaryRecord.items.length > 0
            ? primaryRecord.items.map(it => ({
                ...it,
                kfaCode: it.kfaCode || matchKfaObatByName(it.drug)?.kfaCode
              }))
            : autoOrders.map(ord => ({
                kfaCode: ord.kfaCode,
                drug: ord.drug,
                qty: ord.qty,
                dose: ord.dose,
                status: 'Pending'
              }));

        const doctorPlanTexts = [
          ...(mr?.plan ? [mr.plan] : []),
          ...relatedCppt.map(c => c.plan).filter((p): p is string => Boolean(p && p.trim()))
        ];

        return {
          reg,
          patient,
          mr,
          relatedCppt,
          autoOrders,
          primaryRecord,
          pharmacyStatus,
          displayedItems,
          doctorPlanText: Array.from(new Set(doctorPlanTexts)).join(' | ')
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .sort((a, b) => {
        const diff = statusPriority[a.pharmacyStatus] - statusPriority[b.pharmacyStatus];
        if (diff !== 0) return diff;
        return b.reg.date.localeCompare(a.reg.date);
      });
  }, [registrations, patientMap, medicalRecords, cppt, pharmacy]);

  // Summary statistics scoped by selected date (or all dates)
  const stats = useMemo(() => {
    const list = examinedPharmacyRows.filter(
      row => isAllDates || row.reg.date === selectedDate
    );
    let menunggu = 0;
    let diracik = 0;
    let siapAmbil = 0;
    let selesai = 0;
    let igd = 0;
    let rawatJalan = 0;
    let rawatInap = 0;

    list.forEach(row => {
      if (row.pharmacyStatus === 'Menunggu Diracik') menunggu++;
      else if (row.pharmacyStatus === 'Sedang Diracik') diracik++;
      else if (row.pharmacyStatus === 'Siap Ambil Obat') siapAmbil++;
      else selesai++;

      if (row.reg.type === 'IGD') igd++;
      else if (row.reg.type === 'Rawat Jalan') rawatJalan++;
      else if (row.reg.type === 'Rawat Inap') rawatInap++;
    });

    return {
      total: list.length,
      menunggu,
      diracik,
      siapAmbil,
      selesai,
      igd,
      rawatJalan,
      rawatInap
    };
  }, [examinedPharmacyRows, isAllDates, selectedDate]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return examinedPharmacyRows.filter(row => {
      if (!isAllDates && row.reg.date !== selectedDate) return false;
      if (selectedCategory !== 'SEMUA' && row.reg.type !== selectedCategory) return false;
      if (statusFilter !== 'SEMUA' && row.pharmacyStatus !== statusFilter) return false;

      if (q) {
        const name = (row.patient?.name || '').toLowerCase();
        const noRM = (row.patient?.noRM || '').toLowerCase();
        const cleanRM = (row.patient?.noRM || '').replace(/\D/g, '');
        const regId = row.reg.id.toLowerCase();
        const poli = (row.reg.poli || '').toLowerCase();
        const doc = (getUser(row.reg.dpjp)?.name || '').toLowerCase();
        const drugsMatch = row.displayedItems.some(
          it =>
            it.drug.toLowerCase().includes(q) ||
            (it.kfaCode || '').toLowerCase().includes(q)
        );
        const planMatch = row.doctorPlanText.toLowerCase().includes(q);

        if (
          !name.includes(q) &&
          !noRM.includes(q) &&
          !cleanRM.includes(q) &&
          !regId.includes(q) &&
          !poli.includes(q) &&
          !doc.includes(q) &&
          !drugsMatch &&
          !planMatch
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    examinedPharmacyRows,
    isAllDates,
    selectedDate,
    selectedCategory,
    statusFilter,
    searchQuery,
    getUser
  ]);

  const activeModalRow = useMemo(
    () => (modalRegId ? examinedPharmacyRows.find(r => r.reg.id === modalRegId) || null : null),
    [modalRegId, examinedPharmacyRows]
  );

  const filteredKfaResults = useMemo(() => searchKfaObat(kfaQuery, 12), [kfaQuery]);

  const applyStatusTransition = (
    row: (typeof examinedPharmacyRows)[number],
    nextStatus: CanonicalPharmacyStatus,
    overrideItems?: PharmacyItem[]
  ) => {
    if (!isEditable) return;
    const itemStatus = toItemStatusForOrder(nextStatus);
    const sourceItems =
      overrideItems && overrideItems.length > 0
        ? overrideItems
        : row.displayedItems.length > 0
        ? row.displayedItems
        : row.autoOrders.map(o => ({
            kfaCode: o.kfaCode,
            drug: o.drug,
            qty: o.qty,
            dose: o.dose,
            status: itemStatus
          }));

    if (sourceItems.length === 0) {
      openKfaModal(row);
      showNotice('Tambahkan minimal 1 obat KFA sebelum memproses status resep.');
      return;
    }

    const updatedItems: PharmacyItem[] = sourceItems.map(it => ({
      ...it,
      status: itemStatus
    }));

    if (row.primaryRecord) {
      updatePharmacy(row.primaryRecord.id, {
        items: updatedItems,
        pharmacist: user?.id || row.primaryRecord.pharmacist || 'U011',
        status: nextStatus as PharmacyOrderStatus
      });
    } else {
      addPharmacy({
        regId: row.reg.id,
        pharmacist: user?.id || 'U011',
        items: updatedItems,
        date: todayStr,
        status: nextStatus as PharmacyOrderStatus
      });
    }

    showNotice(
      `Status obat ${row.patient?.name || row.reg.id} diperbarui ke "${nextStatus}".`
    );
  };

  const openKfaModal = (row: (typeof examinedPharmacyRows)[number]) => {
    setModalRegId(row.reg.id);
    setModalItems(row.displayedItems.map(it => ({ ...it })));
    setKfaQuery('');
    setSelectedKfa(null);
    setQtyInput(10);
    setDoseInput('');
  };

  const closeKfaModal = () => {
    setModalRegId(null);
    setModalItems([]);
    setKfaQuery('');
    setSelectedKfa(null);
  };

  const handleSelectKfaItem = (item: KfaObatItem) => {
    setSelectedKfa(item);
    setDoseInput(item.defaultSigna);
    setQtyInput(item.bentukSediaan.toLowerCase().includes('infus') ? 2 : 10);
  };

  const handleAddKfaToModal = () => {
    if (!selectedKfa) return;
    const newItem: PharmacyItem = {
      kfaCode: selectedKfa.kfaCode,
      drug: selectedKfa.namaObat,
      qty: Math.max(1, qtyInput || 1),
      dose: doseInput.trim() || selectedKfa.defaultSigna,
      status: 'Pending'
    };
    setModalItems(prev => [...prev, newItem]);
    setSelectedKfa(null);
    setKfaQuery('');
    setDoseInput('');
  };

  const handleReloadDoctorOrdersIntoModal = () => {
    if (!activeModalRow || activeModalRow.autoOrders.length === 0) return;
    setModalItems(
      activeModalRow.autoOrders.map(o => ({
        kfaCode: o.kfaCode,
        drug: o.drug,
        qty: o.qty,
        dose: o.dose,
        status: 'Pending'
      }))
    );
    showNotice(
      `${activeModalRow.autoOrders.length} obat dari Plan/Terapi dokter dimuat ulang.`
    );
  };

  const handleSaveModalWithStatus = (targetStatus: CanonicalPharmacyStatus) => {
    if (!activeModalRow || modalItems.length === 0) return;
    applyStatusTransition(activeModalRow, targetStatus, modalItems);
    closeKfaModal();
  };

  const getStatusBadge = (status: CanonicalPharmacyStatus) => {
    switch (status) {
      case 'Menunggu Diracik':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[11px] bg-slate-100 text-slate-700 border border-slate-300 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Menunggu Diracik</span>
          </span>
        );
      case 'Sedang Diracik':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[11px] bg-amber-50 text-amber-800 border border-amber-300 whitespace-nowrap">
            <FlaskConical className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Sedang Diracik</span>
          </span>
        );
      case 'Siap Ambil Obat':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[11px] bg-blue-50 text-blue-800 border border-blue-300 whitespace-nowrap">
            <PackageCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Siap Ambil Obat</span>
          </span>
        );
      case 'Selesai':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Selesai</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Read-Only Mode Notice */}
      {!isEditable && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-xs text-amber-900">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-amber-950">Mode Lihat (Read-Only)</p>
            <p className="text-[11px] text-amber-800">
              Anda dapat memantau daftar pasien yang sudah diperiksa beserta status peracikan obat dan resep KFA. Perubahan status &amp; penyerahan obat khusus Petugas Apotek.
            </p>
          </div>
        </div>
      )}

      {/* Toast Notice */}
      {toastMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* SUMMARY STATS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Pasien Apotek */}
        <div
          onClick={() => setStatusFilter('SEMUA')}
          className={`bg-white border rounded-2xl p-4 shadow-2xs cursor-pointer transition-colors hover:border-blue-300 ${
            statusFilter === 'SEMUA' ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {isAllDates ? 'Total Pasien Apotek' : 'Pasien Apotek Hari Ini'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Pill className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 tabular-nums">{stats.total}</div>
          <div className="mt-1 text-[11px] text-slate-500 flex items-center gap-2 tabular-nums">
            <span>
              RJ: <strong>{stats.rawatJalan}</strong>
            </span>
            <span>&bull;</span>
            <span>
              IGD: <strong>{stats.igd}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Ranap: <strong>{stats.rawatInap}</strong>
            </span>
          </div>
        </div>

        {/* Card 2: Menunggu & Sedang Diracik */}
        <div
          onClick={() =>
            setStatusFilter(
              statusFilter === 'Sedang Diracik' ? 'Menunggu Diracik' : 'Sedang Diracik'
            )
          }
          className={`bg-white border rounded-2xl p-4 shadow-2xs cursor-pointer transition-colors hover:border-amber-300 ${
            statusFilter === 'Sedang Diracik' || statusFilter === 'Menunggu Diracik'
              ? 'border-amber-500 ring-2 ring-amber-100'
              : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
              Antrean &amp; Peracikan
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FlaskConical className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-amber-900 tabular-nums">
            {stats.menunggu + stats.diracik}
          </div>
          <div className="mt-1 text-[11px] text-amber-700 font-medium tabular-nums">
            Menunggu: <strong>{stats.menunggu}</strong> &bull; Diracik:{' '}
            <strong>{stats.diracik}</strong>
          </div>
        </div>

        {/* Card 3: Siap Ambil Obat */}
        <div
          onClick={() => setStatusFilter('Siap Ambil Obat')}
          className={`bg-white border rounded-2xl p-4 shadow-2xs cursor-pointer transition-colors hover:border-blue-300 ${
            statusFilter === 'Siap Ambil Obat'
              ? 'border-blue-500 ring-2 ring-blue-100'
              : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
              Siap Ambil Obat
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <PackageCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-blue-900 tabular-nums">
            {stats.siapAmbil}
          </div>
          <div className="mt-1 text-[11px] text-blue-700 font-medium">
            Obat selesai diracik &amp; siap diambil pasien
          </div>
        </div>

        {/* Card 4: Selesai Diserahkan */}
        <div
          onClick={() => setStatusFilter('Selesai')}
          className={`bg-white border rounded-2xl p-4 shadow-2xs cursor-pointer transition-colors hover:border-emerald-300 ${
            statusFilter === 'Selesai'
              ? 'border-emerald-500 ring-2 ring-emerald-100'
              : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Selesai Diserahkan
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-900 tabular-nums">
            {stats.selesai}
          </div>
          <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{
                width: `${stats.total > 0 ? Math.round((stats.selesai / stats.total) * 100) : 0}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* FILTER & KATEGORI SECTION (Consistent with Daftar Pasien Kunjungan) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
        {/* ROW 1: KATEGORI & STATUS OBAT */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-100 rounded-xl">
            {(
              [
                { id: 'SEMUA', label: 'SEMUA', count: stats.total },
                { id: 'IGD', label: 'IGD', count: stats.igd },
                { id: 'Rawat Jalan', label: 'RAWAT JALAN', count: stats.rawatJalan },
                { id: 'Rawat Inap', label: 'RAWAT INAP', count: stats.rawatInap }
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-2 ${
                  selectedCategory === tab.id
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums ${
                    selectedCategory === tab.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-600">
            <span className="text-[11px] text-slate-400 uppercase font-black mr-1 whitespace-nowrap">
              Status Obat:
            </span>
            {(
              [
                { id: 'SEMUA', label: 'Semua', activeClass: 'bg-slate-800 text-white', idleClass: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
                { id: 'Menunggu Diracik', label: 'Menunggu Diracik', activeClass: 'bg-slate-700 text-white', idleClass: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
                { id: 'Sedang Diracik', label: 'Diracik', activeClass: 'bg-amber-500 text-white', idleClass: 'bg-amber-50 text-amber-800 hover:bg-amber-100' },
                { id: 'Siap Ambil Obat', label: 'Siap Ambil Obat', activeClass: 'bg-blue-600 text-white', idleClass: 'bg-blue-50 text-blue-800 hover:bg-blue-100' },
                { id: 'Selesai', label: 'Selesai', activeClass: 'bg-emerald-600 text-white', idleClass: 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100' }
              ] as const
            ).map(st => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  statusFilter === st.id ? st.activeClass : st.idleClass
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* ROW 2: SEARCH & DATE FILTER */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan No. RM, Nama Pasien, Poli, Obat KFA, atau Dokter..."
              className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                &times;
              </button>
            )}
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <div className="relative flex-1">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={selectedDate}
                onChange={e => {
                  setSelectedDate(e.target.value);
                  setIsAllDates(false);
                }}
                disabled={isAllDates}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors disabled:opacity-50"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedDate(todayStr);
                setIsAllDates(false);
              }}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                !isAllDates && selectedDate === todayStr
                  ? 'bg-blue-50 text-blue-700 border-blue-200 font-black'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Hari Ini
            </button>
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={() => setIsAllDates(!isAllDates)}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                isAllDates
                  ? 'bg-blue-600 text-white border-blue-700 shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAllDates ? 'text-white' : 'text-slate-500'}`} />
              <span>{isAllDates ? 'Semua Tanggal' : 'Filter Tanggal'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* TABEL DAFTAR PASIEN APOTEK & RESEP DOKTER OTOMATIS */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/70">
          <div>
            <h1 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Pill className="w-4 h-4 text-blue-600" />
              <span>Daftar Pengambilan Obat Apotek ({filteredRows.length})</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Khusus pasien yang telah selesai diperiksa dokter beserta resep otomatis dari Plan / Terapi &amp; CPPT.
            </p>
          </div>
          <div className="text-xs font-bold text-slate-500 flex items-center gap-2">
            <span>
              Tanggal: <strong className="text-slate-800">{isAllDates ? 'Semua Tanggal' : selectedDate}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Kategori: <strong className="text-slate-800">{selectedCategory}</strong>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/90 text-slate-700 border-b border-slate-200 font-extrabold uppercase text-[11px] tracking-wider">
                <th className="p-3.5 w-12 text-center">No</th>
                <th className="p-3.5">No. RM</th>
                <th className="p-3.5">Nama Pasien</th>
                <th className="p-3.5">Jenis Kunjungan</th>
                <th className="p-3.5">Poli / Ruangan</th>
                <th className="p-3.5">Dokter / DPJP</th>
                <th className="p-3.5 min-w-[260px]">Resep Obat Dokter (Plan / Terapi)</th>
                <th className="p-3.5 text-center">Status Obat</th>
                <th className="p-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
                        <AlertCircle className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-black text-slate-800">
                        Tidak Ada Antrean Obat Pasien
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {searchQuery
                          ? `Tidak ditemukan pasien atau resep KFA dengan kata kunci "${searchQuery}".`
                          : 'Pasien otomatis muncul di apotek setelah dokter menyelesaikan pemeriksaan (status Selesai Diperiksa) dan mengisi Plan / Terapi.'}
                      </p>
                      {(searchQuery || statusFilter !== 'SEMUA' || !isAllDates) && (
                        <div className="pt-2 flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setStatusFilter('SEMUA');
                              setSelectedCategory('SEMUA');
                              setIsAllDates(true);
                            }}
                            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            Reset Filter
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, index) => {
                  const p = row.patient;
                  const doc = getUser(row.reg.dpjp);
                  const age = p?.dob ? new Date().getFullYear() - new Date(p.dob).getFullYear() : 30;

                  const typeBadgeClass =
                    row.reg.type === 'IGD'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : row.reg.type === 'Rawat Inap'
                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200';

                  return (
                    <tr key={row.reg.id} className="hover:bg-blue-50/40 transition-colors align-top">
                      {/* 1. NO */}
                      <td className="p-3.5 text-center font-bold text-slate-500 tabular-nums">
                        {index + 1}
                      </td>

                      {/* 2. NO. RM */}
                      <td className="p-3.5">
                        <span className="font-mono font-black text-xs text-blue-700 bg-blue-50/80 px-2 py-0.5 rounded border border-blue-200 tabular-nums">
                          {p?.noRM || '-'}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">
                          {row.reg.date}
                        </div>
                      </td>

                      {/* 3. NAMA PASIEN */}
                      <td className="p-3.5">
                        <div className="font-extrabold text-slate-900 text-xs sm:text-sm">
                          {p?.name || 'Pasien'}
                        </div>
                        <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>
                            {p?.gender === 'M' ? 'L' : 'P'}, {age} thn
                          </span>
                          <span>&bull;</span>
                          <span className="font-semibold text-slate-600">
                            {p?.insuranceType || 'BPJS'}
                          </span>
                          <span>&bull;</span>
                          <span className="font-mono text-slate-400 text-[10px]">
                            ID: {row.reg.id}
                          </span>
                        </div>
                      </td>

                      {/* 4. JENIS KUNJUNGAN */}
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-black text-[11px] border whitespace-nowrap ${typeBadgeClass}`}
                        >
                          {row.reg.type === 'IGD' && <Activity className="w-3 h-3 shrink-0" />}
                          {row.reg.type === 'Rawat Jalan' && <Users className="w-3 h-3 shrink-0" />}
                          {row.reg.type === 'Rawat Inap' && <Building2 className="w-3 h-3 shrink-0" />}
                          <span>{row.reg.type}</span>
                        </span>
                      </td>

                      {/* 5. POLI / RUANGAN */}
                      <td className="p-3.5 font-bold text-slate-800">
                        <div>{row.reg.poli || '-'}</div>
                        {row.reg.room && (
                          <div className="text-[11px] text-purple-700 font-medium">
                            Kamar: {row.reg.room}
                          </div>
                        )}
                      </td>

                      {/* 6. DOKTER / DPJP */}
                      <td className="p-3.5">
                        <div className="font-bold text-slate-800">
                          {doc?.name || 'dr. Sari Dewi, Sp.PD'}
                        </div>
                        <div className="text-[10px] text-emerald-700 font-semibold mt-0.5 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>Selesai Diperiksa</span>
                        </div>
                      </td>

                      {/* 7. RESEP OBAT DOKTER (OTOMATIS DARI PLAN / TERAPI) */}
                      <td className="p-3.5">
                        {row.displayedItems.length > 0 ? (
                          <div className="space-y-1">
                            {row.displayedItems.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex flex-wrap items-center gap-1 text-[11px] text-slate-800"
                              >
                                {item.kfaCode && (
                                  <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded">
                                    KFA {item.kfaCode}
                                  </span>
                                )}
                                <strong className="text-slate-900">{item.drug}</strong>
                                <span className="text-slate-500 tabular-nums">
                                  ({item.qty} pcs)
                                </span>
                                <span className="text-emerald-700 font-semibold">
                                  &bull; {item.dose}
                                </span>
                              </div>
                            ))}
                            {row.primaryRecord?.id && (
                              <div className="text-[10px] text-slate-400 font-mono pt-0.5">
                                ID Resep: {row.primaryRecord.id}
                              </div>
                            )}
                          </div>
                        ) : row.doctorPlanText ? (
                          <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                            <span className="font-bold text-slate-700">Plan Dokter: </span>
                            {row.doctorPlanText}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Belum ada resep obat pada Plan / Terapi dokter
                          </span>
                        )}
                      </td>

                      {/* 8. STATUS OBAT */}
                      <td className="p-3.5 text-center">
                        {getStatusBadge(row.pharmacyStatus)}
                      </td>

                      {/* 9. AKSI */}
                      <td className="p-3.5">
                        <div className="flex flex-col gap-1.5 items-stretch min-w-[140px]">
                          {isEditable && row.pharmacyStatus === 'Menunggu Diracik' && (
                            <button
                              type="button"
                              onClick={() => applyStatusTransition(row, 'Sedang Diracik')}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                              <span>Mulai Racik</span>
                            </button>
                          )}

                          {isEditable && row.pharmacyStatus === 'Sedang Diracik' && (
                            <button
                              type="button"
                              onClick={() => applyStatusTransition(row, 'Siap Ambil Obat')}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <PackageCheck className="w-3.5 h-3.5 shrink-0" />
                              <span>Siap Ambil Obat</span>
                            </button>
                          )}

                          {isEditable && row.pharmacyStatus === 'Siap Ambil Obat' && (
                            <button
                              type="button"
                              onClick={() => applyStatusTransition(row, 'Selesai')}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Serahkan Obat</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => openKfaModal(row)}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl font-bold text-xs whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <ClipboardList className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span>{isEditable ? 'Detail & KFA' : 'Lihat Resep'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER LEGEND */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              <strong>Menunggu Diracik</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <strong>Sedang Diracik</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <strong>Siap Ambil Obat</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <strong>Selesai Diserahkan</strong>
            </span>
          </div>
          <div className="text-slate-400 font-mono text-[11px]">
            Terintegrasi CPPT / Plan Dokter &amp; KFA Kemenkes RI
          </div>
        </div>
      </div>

      {/* MODAL DETAIL RESEP & PEMILIHAN OBAT KFA KEMENKES */}
      <Modal
        isOpen={Boolean(activeModalRow)}
        onClose={closeKfaModal}
        title={
          activeModalRow
            ? `Resep & Penyiapan Obat KFA — ${activeModalRow.patient?.name || activeModalRow.reg.id}`
            : 'Resep & Obat KFA'
        }
        maxWidth="max-w-4xl"
      >
        {activeModalRow && (
          <div className="space-y-4">
            {/* Identitas Pasien & Status */}
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-white text-blue-800 border border-blue-200">
                    No. RM {activeModalRow.patient?.noRM || '-'}
                  </span>
                  <span className="font-extrabold text-sm text-slate-900">
                    {activeModalRow.patient?.name || '-'}
                  </span>
                  <span className="text-xs font-mono text-slate-600">
                    ({activeModalRow.reg.id})
                  </span>
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  {activeModalRow.reg.type} &bull; {activeModalRow.reg.poli} &bull; DPJP:{' '}
                  <strong>{getUser(activeModalRow.reg.dpjp)?.name || activeModalRow.reg.dpjp}</strong>
                </div>
              </div>
              <div>{getStatusBadge(activeModalRow.pharmacyStatus)}</div>
            </div>

            {/* Instruksi Plan / Terapi Dokter (Otomatis dari RME/CPPT) */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-blue-600" />
                  <span>Plan / Terapi Tertulis Dokter (CPPT &amp; Pemeriksaan)</span>
                </span>
                {isEditable && activeModalRow.autoOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReloadDoctorOrdersIntoModal}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                  >
                    Muat Ulang dari Resep Dokter
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeModalRow.doctorPlanText ||
                  'Belum ada catatan teks Plan/Terapi tertulis pada RME/CPPT.'}
              </p>
            </div>

            {/* Daftar Item Obat KFA yang akan diproses */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-800">
                Daftar Obat Resep Pasien ({modalItems.length} item)
              </div>
              {modalItems.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-300 rounded-xl">
                  Belum ada item obat. Gunakan katalog KFA Kemenkes di bawah untuk menambahkan obat resmi.
                </div>
              ) : (
                <div className="space-y-2">
                  {modalItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-white border border-slate-200 text-xs"
                    >
                      <div className="sm:col-span-5 min-w-0">
                        {item.kfaCode && (
                          <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 mr-1.5">
                            KFA {item.kfaCode}
                          </span>
                        )}
                        <strong className="text-slate-900">{item.drug}</strong>
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="number"
                          min={1}
                          disabled={!isEditable}
                          value={item.qty}
                          onChange={e => {
                            const nextQty = Math.max(1, parseInt(e.target.value, 10) || 1);
                            setModalItems(prev =>
                              prev.map((it, i) => (i === idx ? { ...it, qty: nextQty } : it))
                            );
                          }}
                          className="w-full px-2 py-1 border border-slate-300 rounded-lg text-xs font-mono tabular-nums disabled:bg-slate-100"
                          title="Jumlah obat"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          disabled={!isEditable}
                          value={item.dose}
                          onChange={e => {
                            const nextDose = e.target.value;
                            setModalItems(prev =>
                              prev.map((it, i) => (i === idx ? { ...it, dose: nextDose } : it))
                            );
                          }}
                          className="w-full px-2 py-1 border border-slate-300 rounded-lg text-xs disabled:bg-slate-100"
                          placeholder="Aturan pakai / signa"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        {isEditable && (
                          <button
                            type="button"
                            onClick={() =>
                              setModalItems(prev => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                            title="Hapus obat"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pemilih Obat KFA Kemenkes (Tanpa Ketik Manual) */}
            {isEditable && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Tambah Obat dari Kamus KFA Kemenkes (Tanpa Ketik Manual)</span>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={kfaQuery}
                    onChange={e => setKfaQuery(e.target.value)}
                    placeholder="Cari Kode KFA, Nama Obat, atau Zat Aktif..."
                    className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white">
                  {filteredKfaResults.length === 0 ? (
                    <div className="p-3 text-center text-[11px] text-slate-500">
                      Obat KFA tidak ditemukan.
                    </div>
                  ) : (
                    filteredKfaResults.map(item => {
                      const active = selectedKfa?.kfaCode === item.kfaCode;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectKfaItem(item)}
                          className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            active ? 'bg-blue-50 text-blue-950 font-semibold' : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">{item.namaObat}</div>
                            <div className="text-[10.5px] text-slate-500 truncate">
                              {item.zatAktif} &bull; {item.bentukSediaan} &bull; {item.kategori}
                            </div>
                          </div>
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 shrink-0">
                            KFA {item.kfaCode}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {selectedKfa && (
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
                    <div className="font-bold text-slate-900">
                      <span className="font-mono text-[10px] text-blue-800 bg-white px-1.5 py-0.5 rounded border border-blue-200 mr-1.5">
                        KFA {selectedKfa.kfaCode}
                      </span>
                      {selectedKfa.namaObat}
                    </div>
                    <div className="grid grid-cols-12 gap-2">
                      <div className="col-span-4">
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-0.5">
                          Jumlah ({selectedKfa.satuan})
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={qtyInput}
                          onChange={e => setQtyInput(Math.max(1, parseInt(e.target.value, 10) || 1))}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div className="col-span-8">
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-0.5">
                          Aturan Pakai / Signa
                        </label>
                        <input
                          type="text"
                          value={doseInput}
                          onChange={e => setDoseInput(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddKfaToModal}
                      className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambahkan Obat KFA ke Resep</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons untuk menyimpan status alur apotek */}
            {isEditable && (
              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={modalItems.length === 0}
                  onClick={() => handleSaveModalWithStatus('Sedang Diracik')}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Simpan: Sedang Diracik</span>
                </button>
                <button
                  type="button"
                  disabled={modalItems.length === 0}
                  onClick={() => handleSaveModalWithStatus('Siap Ambil Obat')}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>Simpan: Siap Ambil Obat</span>
                </button>
                <button
                  type="button"
                  disabled={modalItems.length === 0}
                  onClick={() => handleSaveModalWithStatus('Selesai')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Simpan &amp; Serahkan (Selesai)</span>
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
