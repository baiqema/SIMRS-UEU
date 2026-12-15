import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  PlusCircle,
  BookOpen,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Upload,
  Link2,
  Copy,
  Check,
  FileSignature,
  Printer,
  Trash2,
  Stethoscope,
  Zap,
  ArrowRight,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Eye,
  RotateCcw
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AlurPelepasanType,
  PelepasanInformasiRecord,
  PelepasanPersyaratanItem,
  PelepasanTrackingLog,
  StatusPengajuanPelepasan,
  StatusValidasiBerkas,
  TahapTrackingPelepasan,
  TujuanPelepasanInformasi
} from '../types';
import {
  HUBUNGAN_PEMOHON_OPTIONS,
  TUJUAN_PELEPASAN_OPTIONS,
  buildPersyaratanTemplate,
  generateUploadToken,
  getPatientUploadLink,
  getSelfPengajuanLink,
  normalizeExternalUrl,
  isGoogleFormEditUrl,
  toGoogleFormViewUrl,
  formatDurationMinutes,
  calculatePelepasanDurationStats,
  getPelepasanTimeLimitStatus,
  isPatientUnder17
} from '../data/pelepasanInformasiData';
import { PelepasanUploadPortalModal } from '../components/pelepasan/PelepasanUploadPortalModal';
import { SuratPelepasanInformasiModal } from '../components/pelepasan/SuratPelepasanInformasiModal';
import { PelepasanDocPreviewModal } from '../components/pelepasan/PelepasanDocPreviewModal';
import { PrintFormModal } from '../components/forms/PrintFormModal';
import { ReadOnlyBanner } from '../components/ReadOnlyBanner';

type ActiveSubTab = 'register' | 'pengajuan' | 'tracking';

export const PelepasanInformasiView: React.FC = () => {
  const {
    user,
    activeClass,
    patients,
    masterDokter,
    pelepasanInformasi,
    addPelepasanInformasi,
    updatePelepasanInformasi,
    deletePelepasanInformasi,
    canEditPage,
    params
  } = useApp();

  const isEditable = canEditPage('pelepasaninformasi');
  const petugasLabel = user?.name || 'Petugas Rekam Medis';

  const [activeTab, setActiveTab] = useState<ActiveSubTab>('register');
  const [selectedRecordId, setSelectedRecordId] = useState<string>(pelepasanInformasi[0]?.id || '');

  // Filter states for Buku Register
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTujuan, setFilterTujuan] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterAlur, setFilterAlur] = useState<string>('ALL');

  // Modals & notifications
  const [uploadModalRecordId, setUploadModalRecordId] = useState<string | null>(null);
  const [consentModalRecordId, setConsentModalRecordId] = useState<string | null>(null);
  const [previewDocContext, setPreviewDocContext] = useState<{ recordId: string; reqId: string } | null>(null);
  const [previewDraftReq, setPreviewDraftReq] = useState<PelepasanPersyaratanItem | null>(null);
  const [returningReqId, setReturningReqId] = useState<string | null>(null);
  const [returnReasonInput, setReturnReasonInput] = useState<string>('');
  const [isPrintRegisterOpen, setIsPrintRegisterOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const registerPrintRef = useRef<HTMLDivElement>(null);

  // Form Pengajuan State
  const todayStr = new Date().toISOString().split('T')[0];
  const nowTimeStr = new Date().toTimeString().slice(0, 5);

  const nextRegisterNo = useMemo(() => {
    const year = new Date().getFullYear();
    const maxSeq = pelepasanInformasi.reduce((max, rec) => {
      const m = rec.noRegister.match(/(\d+)$/);
      return m ? Math.max(max, parseInt(m[1], 10)) : max;
    }, 0);
    return `PI-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
  }, [pelepasanInformasi]);

  const [formNoRegister, setFormNoRegister] = useState(nextRegisterNo);
  const [formTanggal, setFormTanggal] = useState(todayStr);
  const [formJam, setFormJam] = useState(nowTimeStr);
  const [formPatientId, setFormPatientId] = useState<string>('');
  const [formPatientSearch, setFormPatientSearch] = useState<string>('');
  const [showPatientPicker, setShowPatientPicker] = useState<boolean>(false);
  const [formPatientName, setFormPatientName] = useState<string>('');
  const [formPatientNoRM, setFormPatientNoRM] = useState<string>('');
  const [formPatientDob, setFormPatientDob] = useState<string>('');
  const [formIsPasienAnak, setFormIsPasienAnak] = useState<boolean>(false);
  const [formPemohonName, setFormPemohonName] = useState<string>('');
  const [formPemohonDob, setFormPemohonDob] = useState<string>('');
  const [formPemohonPhone, setFormPemohonPhone] = useState<string>('');
  const [formPemohonAddress, setFormPemohonAddress] = useState<string>('');
  const [formHubungan, setFormHubungan] = useState<string>('Pasien Sendiri');
  const [formPenanggungJawab, setFormPenanggungJawab] = useState<string>('');
  const [formHubunganPJ, setFormHubunganPJ] = useState<string>('Pasien Sendiri');
  const [formTujuan, setFormTujuan] = useState<TujuanPelepasanInformasi>('Asuransi');
  const [formTujuanLainnya, setFormTujuanLainnya] = useState<string>('');
  const [formKeperluan, setFormKeperluan] = useState<string>('');
  const [formAlur, setFormAlur] = useState<AlurPelepasanType>('Dengan Dokter (DPJP)');
  const [formDoctorName, setFormDoctorName] = useState<string>(masterDokter[0]?.nama || 'dr. Andika Pratama, Sp.PD');
  const [formPersyaratan, setFormPersyaratan] = useState<PelepasanPersyaratanItem[]>(() =>
    buildPersyaratanTemplate('Asuransi')
  );
  const [formUploadToken, setFormUploadToken] = useState<string>(() => generateUploadToken(nextRegisterNo));
  const [formGformUrl, setFormGformUrl] = useState<string>(() =>
    typeof window !== 'undefined' ? localStorage.getItem('simrs_pelepasan_default_gform_url') || '' : ''
  );
  const [formStatus, setFormStatus] = useState<StatusPengajuanPelepasan>('Menunggu Verifikasi');
  const [formAlasanTolak, setFormAlasanTolak] = useState<string>('');
  const [formCatatan, setFormCatatan] = useState<string>('');
  const [customReqInput, setCustomReqInput] = useState<string>('');
  const [copiedSelfFormLink, setCopiedSelfFormLink] = useState(false);

  // Sync subtab when sidebar navigates with params.tab
  useEffect(() => {
    if (params?.tab === 'pengajuan') {
      setActiveTab('pengajuan');
    } else if (params?.tab === 'tracking') {
      setActiveTab('tracking');
    } else if (params?.tab === 'register') {
      setActiveTab('register');
    }
  }, [params]);

  useEffect(() => {
    setFormNoRegister(nextRegisterNo);
  }, [nextRegisterNo]);

  useEffect(() => {
    if (!selectedRecordId && pelepasanInformasi.length > 0) {
      setSelectedRecordId(pelepasanInformasi[0].id);
    }
  }, [pelepasanInformasi, selectedRecordId]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const syncPersyaratanWithAge = (
    tujuan: TujuanPelepasanInformasi,
    dob: string,
    isAnak: boolean
  ) => {
    const template = buildPersyaratanTemplate(tujuan, {
      patientDob: dob,
      isPasienAnak: isAnak
    });
    setFormPersyaratan(prev =>
      template.map(item => {
        const existing = prev.find(p => p.id === item.id);
        return existing
          ? {
              ...item,
              checked: existing.checked,
              checkedBy: existing.checkedBy,
              checkedAt: existing.checkedAt,
              fileName: existing.fileName,
              fileSize: existing.fileSize,
              fileMimeType: existing.fileMimeType,
              fileDataUrl: existing.fileDataUrl,
              uploadedBy: existing.uploadedBy,
              uploadedAt: existing.uploadedAt,
              validationStatus: existing.validationStatus,
              validationNote: existing.validationNote,
              validatedBy: existing.validatedBy,
              validatedAt: existing.validatedAt
            }
          : item;
      })
    );
  };

  // Update dynamic requirements & suggested workflow when Tujuan changes
  const handleTujuanChange = (newTujuan: TujuanPelepasanInformasi) => {
    setFormTujuan(newTujuan);
    setFormPersyaratan(
      buildPersyaratanTemplate(newTujuan, {
        patientDob: formPatientDob,
        isPasienAnak: formIsPasienAnak
      })
    );

    const meta = TUJUAN_PELEPASAN_OPTIONS.find(o => o.value === newTujuan);
    if (meta) {
      setFormAlur(meta.defaultAlur);
    }
  };

  const searchedPatients = useMemo(() => {
    const q = formPatientSearch.trim().toLowerCase();
    if (!q) return patients.slice(0, 12);
    return patients
      .filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.noRM.toLowerCase().includes(q) ||
          (p.nik || '').toLowerCase().includes(q)
      )
      .slice(0, 15);
  }, [patients, formPatientSearch]);

  const handleSelectPatient = (pid: string) => {
    setFormPatientId(pid);
    setShowPatientPicker(false);
    const p = patients.find(item => item.id === pid);
    if (p) {
      setFormPatientSearch(`${p.noRM} — ${p.name}`);
      setFormPatientName(p.name);
      setFormPatientNoRM(p.noRM);
      const nextDob = p.dob || '';
      const nextAnak = isPatientUnder17(nextDob, false);
      setFormPatientDob(nextDob);
      setFormIsPasienAnak(nextAnak);
      syncPersyaratanWithAge(formTujuan, nextDob, nextAnak);

      if (p.guarantor?.name) {
        setFormPenanggungJawab(p.guarantor.name);
        setFormHubunganPJ(p.guarantor.relation || 'Keluarga');
      } else if (formHubungan === 'Pasien Sendiri') {
        setFormPenanggungJawab(p.name);
        setFormHubunganPJ('Pasien Sendiri');
      }
      if (formHubungan === 'Pasien Sendiri') {
        setFormPemohonName(p.name);
        setFormPemohonDob(p.dob || '');
        setFormPemohonPhone(p.phone || '');
        setFormPemohonAddress(p.address || '');
      }
    }
  };

  const handlePatientDobChange = (nextDob: string) => {
    setFormPatientDob(nextDob);
    const nextAnak = isPatientUnder17(nextDob, false);
    setFormIsPasienAnak(nextAnak);
    syncPersyaratanWithAge(formTujuan, nextDob, nextAnak);
  };

  const handleTogglePasienAnak = (nextAnak: boolean) => {
    setFormIsPasienAnak(nextAnak);
    syncPersyaratanWithAge(formTujuan, formPatientDob, nextAnak);
  };

  const handleHubunganChange = (val: string) => {
    setFormHubungan(val);
    if (val === 'Pasien Sendiri' && formPatientId) {
      const p = patients.find(item => item.id === formPatientId);
      if (p) {
        setFormPemohonName(p.name);
        setFormPemohonDob(p.dob || '');
        setFormPemohonPhone(p.phone || '');
        setFormPemohonAddress(p.address || '');
      }
    }
  };

  const handleToggleFormRequirement = (reqId: string) => {
    const nowStamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setFormPersyaratan(prev =>
      prev.map(item =>
        item.id === reqId
          ? {
              ...item,
              checked: !item.checked,
              checkedBy: !item.checked ? petugasLabel : undefined,
              checkedAt: !item.checked ? nowStamp : undefined
            }
          : item
      )
    );
  };

  const handleFormStaffUpload = (reqId: string, file: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Ukuran berkas maksimal 5 MB.');
      return;
    }
    const nowStamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const sizeStr =
      file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

    const applyFile = (dataUrl?: string) => {
      setFormPersyaratan(prev =>
        prev.map(item =>
          item.id === reqId
            ? {
                ...item,
                checked: true,
                checkedBy: petugasLabel,
                checkedAt: nowStamp,
                fileName: file.name,
                fileSize: sizeStr,
                fileMimeType: file.type || undefined,
                fileDataUrl: dataUrl,
                uploadedBy: 'Petugas',
                uploadedAt: nowStamp,
                validationStatus: 'Diterima',
                validationNote: 'Diunggah dan diverifikasi petugas RM',
                validatedBy: petugasLabel,
                validatedAt: nowStamp
              }
            : item
        )
      );
    };

    const canEmbed =
      file.type.startsWith('image/') ||
      file.type === 'application/pdf' ||
      /\.(png|jpe?g|webp|gif|bmp|svg|pdf)$/i.test(file.name);
    if (canEmbed) {
      const reader = new FileReader();
      reader.onload = () => applyFile(typeof reader.result === 'string' ? reader.result : undefined);
      reader.onerror = () => applyFile(undefined);
      reader.readAsDataURL(file);
    } else {
      applyFile(undefined);
    }
  };

  const handleAddCustomRequirement = () => {
    const trimmed = customReqInput.trim();
    if (!trimmed) return;
    setFormPersyaratan(prev => [
      ...prev,
      {
        id: `REQ-CUST-${Date.now()}`,
        label: trimmed,
        wajib: false,
        checked: false
      }
    ]);
    setCustomReqInput('');
  };

  const resetForm = () => {
    const freshReg = nextRegisterNo;
    setFormNoRegister(freshReg);
    setFormTanggal(new Date().toISOString().split('T')[0]);
    setFormJam(new Date().toTimeString().slice(0, 5));
    setFormPatientId('');
    setFormPatientSearch('');
    setShowPatientPicker(false);
    setFormPatientName('');
    setFormPatientNoRM('');
    setFormPatientDob('');
    setFormIsPasienAnak(false);
    setFormPemohonName('');
    setFormPemohonDob('');
    setFormPemohonPhone('');
    setFormPemohonAddress('');
    setFormHubungan('Pasien Sendiri');
    setFormPenanggungJawab('');
    setFormHubunganPJ('Pasien Sendiri');
    setFormTujuan('Asuransi');
    setFormPersyaratan(buildPersyaratanTemplate('Asuransi'));
    setFormAlur('Dengan Dokter (DPJP)');
    setFormTujuanLainnya('');
    setFormKeperluan('');
    setFormUploadToken(generateUploadToken(freshReg));
    setFormStatus('Menunggu Verifikasi');
    setFormAlasanTolak('');
    setFormCatatan('');
  };

  const handleSubmitPengajuan = (openConsentAfter = false) => {
    if (!isEditable) return;

    if (!formPatientName.trim()) {
      showToast('error', 'Nama Pasien wajib diisi atau dipilih dari data pasien.');
      return;
    }
    if (!formPemohonName.trim() || !formPemohonPhone.trim() || !formPemohonAddress.trim()) {
      showToast('error', 'Identitas Pemohon (Nama, Nomor HP, dan Alamat) wajib dilengkapi.');
      return;
    }
    if (formStatus === 'Ditolak' && !formAlasanTolak.trim()) {
      showToast('error', 'Alasan penolakan wajib diisi jika status pengajuan Ditolak.');
      return;
    }

    const startTimestamp = `${formTanggal}T${formJam || '08:00'}:00`;
    const metaTujuan = TUJUAN_PELEPASAN_OPTIONS.find(t => t.value === formTujuan);
    const defaultTarget =
      formAlur === 'Pre-Typing / Salinan (Tanpa Dokter)'
        ? 60
        : metaTujuan?.defaultTargetMenit || 1440;

    let initialStage: TahapTrackingPelepasan = 'Pengajuan Masuk';
    const logs: PelepasanTrackingLog[] = [
      {
        id: `TRK-${Date.now()}-1`,
        stage: 'Pengajuan Masuk',
        timestamp: startTimestamp,
        actor: formPemohonName.trim(),
        notes: `Pengajuan ${formTujuan} (${formAlur})`
      }
    ];

    if (formStatus === 'Diterima') {
      initialStage = 'Verifikasi Persyaratan';
      logs.push({
        id: `TRK-${Date.now()}-2`,
        stage: 'Verifikasi Persyaratan',
        timestamp: new Date().toISOString(),
        actor: petugasLabel,
        notes: 'Persyaratan diterima dan terverifikasi petugas RM'
      });
    } else if (formStatus === 'Ditolak') {
      initialStage = 'Ditolak';
      logs.push({
        id: `TRK-${Date.now()}-2`,
        stage: 'Ditolak',
        timestamp: new Date().toISOString(),
        actor: petugasLabel,
        notes: formAlasanTolak.trim()
      });
    }

    const rawGform = formGformUrl.trim();
    const normalizedGform = rawGform
      ? isGoogleFormEditUrl(rawGform)
        ? toGoogleFormViewUrl(rawGform)
        : normalizeExternalUrl(rawGform)
      : '';

    if (normalizedGform && typeof window !== 'undefined') {
      localStorage.setItem('simrs_pelepasan_default_gform_url', normalizedGform);
    }

    const newRec = addPelepasanInformasi({
      noRegister: formNoRegister,
      tanggalPengajuan: formTanggal,
      jamPengajuan: formJam,
      patientId: formPatientId || undefined,
      patientNoRM: formPatientNoRM.trim() || '-',
      patientName: formPatientName.trim(),
      patientDob: formPatientDob || undefined,
      isPasienAnak: formIsPasienAnak,
      pemohonName: formPemohonName.trim(),
      pemohonDob: formPemohonDob,
      pemohonPhone: formPemohonPhone.trim(),
      pemohonAddress: formPemohonAddress.trim(),
      hubunganDenganPasien: formHubungan,
      penanggungJawab: formPenanggungJawab.trim() || formPemohonName.trim(),
      hubunganPenanggungJawab: formHubunganPJ,
      tujuan: formTujuan,
      tujuanLainnya: formTujuan === 'Lainnya' ? formTujuanLainnya.trim() : undefined,
      keperluanPermohonan: formKeperluan.trim() || undefined,
      dokumenDiminta: [],
      alurProses: formAlur,
      persyaratan: formPersyaratan,
      uploadToken: formUploadToken || generateUploadToken(formNoRegister),
      gformUrl: normalizedGform || undefined,
      statusPengajuan: formStatus,
      alasanPenolakan: formStatus === 'Ditolak' ? formAlasanTolak.trim() : undefined,
      currentStage: initialStage,
      trackingLogs: logs,
      durasiTargetMenit: defaultTarget,
      verifiedAt: formStatus === 'Diterima' ? new Date().toISOString() : undefined,
      doctorName: formAlur === 'Dengan Dokter (DPJP)' ? formDoctorName : undefined,
      petugasName: petugasLabel,
      catatanTambahan: formCatatan.trim() || undefined,
      createdAt: startTimestamp,
      updatedAt: new Date().toISOString()
    });

    setSelectedRecordId(newRec.id);
    showToast('success', `Pengajuan ${newRec.noRegister} berhasil dicatat ke Buku Register.`);
    resetForm();

    if (openConsentAfter) {
      setConsentModalRecordId(newRec.id);
    } else {
      setActiveTab('register');
    }
  };

  // Filtered list
  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pelepasanInformasi
      .filter(rec => {
        if (filterTujuan !== 'ALL' && rec.tujuan !== filterTujuan) return false;
        if (filterStatus !== 'ALL' && rec.statusPengajuan !== filterStatus) return false;
        if (filterAlur !== 'ALL' && rec.alurProses !== filterAlur) return false;
        if (!q) return true;
        return (
          rec.noRegister.toLowerCase().includes(q) ||
          rec.patientName.toLowerCase().includes(q) ||
          rec.patientNoRM.toLowerCase().includes(q) ||
          rec.pemohonName.toLowerCase().includes(q) ||
          rec.pemohonPhone.toLowerCase().includes(q) ||
          rec.tujuan.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => `${b.tanggalPengajuan} ${b.jamPengajuan}`.localeCompare(`${a.tanggalPengajuan} ${a.jamPengajuan}`));
  }, [pelepasanInformasi, searchQuery, filterTujuan, filterStatus, filterAlur]);

  // Summary Metrics
  const kpiStats = useMemo(() => {
    const total = pelepasanInformasi.length;
    const diterima = pelepasanInformasi.filter(r => r.statusPengajuan === 'Diterima').length;
    const ditolak = pelepasanInformasi.filter(r => r.statusPengajuan === 'Ditolak').length;
    const preTypingList = pelepasanInformasi.filter(
      r => r.alurProses === 'Pre-Typing / Salinan (Tanpa Dokter)' && r.statusPengajuan === 'Diterima'
    );
    const doctorList = pelepasanInformasi.filter(
      r => r.alurProses === 'Dengan Dokter (DPJP)' && r.statusPengajuan === 'Diterima'
    );

    const avgPre =
      preTypingList.length > 0
        ? Math.round(
            preTypingList.reduce((acc, r) => acc + calculatePelepasanDurationStats(r).totalMinutes, 0) /
              preTypingList.length
          )
        : 0;
    const avgDoc =
      doctorList.length > 0
        ? Math.round(
            doctorList.reduce((acc, r) => acc + calculatePelepasanDurationStats(r).totalMinutes, 0) /
              doctorList.length
          )
        : 0;

    return { total, diterima, ditolak, avgPre, avgDoc, menunggu: total - diterima - ditolak };
  }, [pelepasanInformasi]);

  const activeRecord = useMemo(
    () => pelepasanInformasi.find(r => r.id === selectedRecordId) || pelepasanInformasi[0] || null,
    [pelepasanInformasi, selectedRecordId]
  );

  const uploadModalRecord = useMemo(
    () => pelepasanInformasi.find(r => r.id === uploadModalRecordId) || null,
    [pelepasanInformasi, uploadModalRecordId]
  );

  const consentModalRecord = useMemo(
    () => pelepasanInformasi.find(r => r.id === consentModalRecordId) || null,
    [pelepasanInformasi, consentModalRecordId]
  );

  const [trackingGformUrl, setTrackingGformUrl] = useState('');
  const [trackingGformSub, setTrackingGformSub] = useState('');

  useEffect(() => {
    setTrackingGformUrl(activeRecord?.gformUrl || '');
    setTrackingGformSub(activeRecord?.gformSubmissionLink || '');
  }, [activeRecord?.id, activeRecord?.gformUrl, activeRecord?.gformSubmissionLink]);

  const handleCopyUploadUrl = async (rec: PelepasanInformasiRecord) => {
    try {
      await navigator.clipboard.writeText(getPatientUploadLink(rec.uploadToken, activeClass?.id));
      setCopiedId(rec.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('error', 'Gagal menyalin link. Buka Portal Unggah untuk menyalin manual.');
    }
  };

  // Tracking & Requirement Actions on existing record
  const handleToggleExistingReq = (rec: PelepasanInformasiRecord, reqId: string) => {
    if (!isEditable) return;
    const nowStamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updatedReqs = rec.persyaratan.map(item =>
      item.id === reqId
        ? {
            ...item,
            checked: !item.checked,
            checkedBy: !item.checked ? petugasLabel : undefined,
            checkedAt: !item.checked ? nowStamp : undefined,
            validationStatus: !item.checked ? ('Diterima' as const) : ('Belum Diperiksa' as const),
            validatedBy: !item.checked ? petugasLabel : undefined,
            validatedAt: !item.checked ? nowStamp : undefined
          }
        : item
    );
    updatePelepasanInformasi(rec.id, { persyaratan: updatedReqs });
  };

  const handleValidateExistingReq = (
    rec: PelepasanInformasiRecord,
    reqId: string,
    status: StatusValidasiBerkas,
    reasonOrNote?: string
  ) => {
    if (!isEditable) return;
    const targetReq = rec.persyaratan.find(item => item.id === reqId);
    if (!targetReq) return;

    const nowIso = new Date().toISOString();
    const nowStamp = nowIso.replace('T', ' ').substring(0, 16);
    const cleanNote = (reasonOrNote || '').trim();

    if (status === 'Dikembalikan' && !cleanNote) {
      showToast('error', 'Alasan pengembalian berkas wajib diisi.');
      return;
    }

    const updatedReqs = rec.persyaratan.map(item =>
      item.id === reqId
        ? {
            ...item,
            checked: status === 'Diterima',
            checkedBy: status === 'Diterima' ? petugasLabel : undefined,
            checkedAt: status === 'Diterima' ? nowStamp : undefined,
            validationStatus: status,
            validationNote:
              status === 'Dikembalikan'
                ? cleanNote
                : cleanNote || 'Berkas lengkap, jelas, dan sesuai persyaratan.',
            validatedBy: petugasLabel,
            validatedAt: nowStamp
          }
        : item
    );

    const logNote =
      status === 'Diterima'
        ? `Validasi berkas diterima (${targetReq.label})${cleanNote ? `: ${cleanNote}` : ''}`
        : `Berkas dikembalikan (${targetReq.label}) — Alasan: ${cleanNote}`;

    updatePelepasanInformasi(rec.id, {
      persyaratan: updatedReqs,
      trackingLogs: [
        ...rec.trackingLogs,
        {
          id: `TRK-${Date.now()}`,
          stage: rec.currentStage,
          timestamp: nowIso,
          actor: petugasLabel,
          notes: logNote
        }
      ]
    });

    setReturningReqId(null);
    setReturnReasonInput('');
    showToast(
      status === 'Diterima' ? 'success' : 'error',
      status === 'Diterima'
        ? `Berkas "${targetReq.label}" divalidasi DITERIMA.`
        : `Berkas "${targetReq.label}" DIKEMBALIKAN dengan alasan: ${cleanNote}`
    );
  };

  const handleTrackingStaffUpload = (rec: PelepasanInformasiRecord, reqId: string, file: File | null) => {
    if (!isEditable || !file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Ukuran berkas maksimal 5 MB.');
      return;
    }
    const nowIso = new Date().toISOString();
    const nowStamp = nowIso.replace('T', ' ').substring(0, 16);
    const sizeStr =
      file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

    const applyUpload = (dataUrl?: string) => {
      const targetReq = rec.persyaratan.find(item => item.id === reqId);
      const updatedReqs = rec.persyaratan.map(item =>
        item.id === reqId
          ? {
              ...item,
              checked: true,
              checkedBy: petugasLabel,
              checkedAt: nowStamp,
              fileName: file.name,
              fileSize: sizeStr,
              fileMimeType: file.type || undefined,
              fileDataUrl: dataUrl,
              uploadedBy: 'Petugas' as const,
              uploadedAt: nowStamp,
              validationStatus: 'Diterima' as const,
              validationNote: 'Diunggah dan diterima oleh petugas RM',
              validatedBy: petugasLabel,
              validatedAt: nowStamp
            }
          : item
      );
      updatePelepasanInformasi(rec.id, {
        persyaratan: updatedReqs,
        trackingLogs: [
          ...rec.trackingLogs,
          {
            id: `TRK-${Date.now()}`,
            stage: rec.currentStage,
            timestamp: nowIso,
            actor: petugasLabel,
            notes: `Mengunggah & memvalidasi berkas "${file.name}" (${targetReq?.label || 'Persyaratan'})`
          }
        ]
      });
      showToast('success', `Berkas "${file.name}" diunggah dan divalidasi.`);
    };

    const canEmbed =
      file.type.startsWith('image/') ||
      file.type === 'application/pdf' ||
      /\.(png|jpe?g|webp|gif|bmp|svg|pdf)$/i.test(file.name);
    if (canEmbed) {
      const reader = new FileReader();
      reader.onload = () => applyUpload(typeof reader.result === 'string' ? reader.result : undefined);
      reader.onerror = () => applyUpload(undefined);
      reader.readAsDataURL(file);
    } else {
      applyUpload(undefined);
    }
  };

  const handlePortalUpdatePersyaratan = (
    recordId: string,
    updatedItems: PelepasanPersyaratanItem[],
    actorLabel: string
  ) => {
    const rec = pelepasanInformasi.find(r => r.id === recordId);
    if (!rec) return;
    const uploadedCount = updatedItems.filter(i => Boolean(i.fileName)).length;
    const nextLogs = [
      ...rec.trackingLogs,
      {
        id: `TRK-${Date.now()}`,
        stage: rec.currentStage,
        timestamp: new Date().toISOString(),
        actor: actorLabel,
        notes: `Mengunggah dokumen persyaratan melalui Link Unggah (${uploadedCount}/${updatedItems.length} file)`
      }
    ];
    updatePelepasanInformasi(recordId, {
      persyaratan: updatedItems,
      trackingLogs: nextLogs
    });
  };

  const handleChangeDecisionStatus = (
    rec: PelepasanInformasiRecord,
    newStatus: StatusPengajuanPelepasan,
    rejectionReason?: string
  ) => {
    if (!isEditable) return;
    const nowIso = new Date().toISOString();
    if (newStatus === 'Ditolak') {
      const reason = (rejectionReason || rec.alasanPenolakan || 'Persyaratan wajib belum terpenuhi').trim();
      updatePelepasanInformasi(rec.id, {
        statusPengajuan: 'Ditolak',
        alasanPenolakan: reason,
        currentStage: 'Ditolak',
        trackingLogs: [
          ...rec.trackingLogs,
          {
            id: `TRK-${Date.now()}`,
            stage: 'Ditolak',
            timestamp: nowIso,
            actor: petugasLabel,
            notes: `Pengajuan Ditolak: ${reason}`
          }
        ]
      });
      showToast('error', `Pengajuan ${rec.noRegister} ditandai Ditolak.`);
      return;
    }

    if (newStatus === 'Diterima') {
      const nextStage: TahapTrackingPelepasan =
        rec.currentStage === 'Pengajuan Masuk' || rec.currentStage === 'Ditolak'
          ? 'Verifikasi Persyaratan'
          : rec.currentStage;
      updatePelepasanInformasi(rec.id, {
        statusPengajuan: 'Diterima',
        alasanPenolakan: undefined,
        currentStage: nextStage,
        verifiedAt: rec.verifiedAt || nowIso,
        trackingLogs: [
          ...rec.trackingLogs,
          {
            id: `TRK-${Date.now()}`,
            stage: nextStage,
            timestamp: nowIso,
            actor: petugasLabel,
            notes: 'Pengajuan diterima setelah pemeriksaan persyaratan oleh Unit RM'
          }
        ]
      });
      showToast('success', `Pengajuan ${rec.noRegister} diterima dan siap diproses.`);
    }
  };

  const handleAdvanceStage = (rec: PelepasanInformasiRecord, nextStage: TahapTrackingPelepasan, note: string) => {
    if (!isEditable) return;
    const nowIso = new Date().toISOString();
    const patch: Partial<PelepasanInformasiRecord> = {
      statusPengajuan: 'Diterima',
      currentStage: nextStage,
      trackingLogs: [
        ...rec.trackingLogs,
        {
          id: `TRK-${Date.now()}`,
          stage: nextStage,
          timestamp: nowIso,
          actor: nextStage === 'Finalisasi & Legalitas' ? rec.doctorName || petugasLabel : petugasLabel,
          notes: note
        }
      ]
    };

    if (nextStage === 'Verifikasi Persyaratan' && !rec.verifiedAt) patch.verifiedAt = nowIso;
    if (nextStage === 'Proses di Dokter' && !rec.sentToDoctorAt) patch.sentToDoctorAt = nowIso;
    if (nextStage === 'Finalisasi & Legalitas' && !rec.doctorCompletedAt) patch.doctorCompletedAt = nowIso;
    if (nextStage === 'Proses Pre-Typing RM' && !rec.preTypingAt) patch.preTypingAt = nowIso;
    if (nextStage === 'Siap Diambil' && !rec.readyAt) patch.readyAt = nowIso;
    if (nextStage === 'Sudah Diserahkan' && !rec.handedOverAt) {
      if (!rec.readyAt) patch.readyAt = nowIso;
      patch.handedOverAt = nowIso;
    }

    updatePelepasanInformasi(rec.id, patch);
    showToast('success', `${rec.noRegister} berlanjut ke tahap "${nextStage}".`);
  };

  const handleSaveSignatures = (
    recordId: string,
    payload: {
      pemohonName: string;
      pemohonSignatureImage: string;
      petugasName: string;
      petugasSignatureImage: string;
    }
  ) => {
    const rec = pelepasanInformasi.find(r => r.id === recordId);
    if (!rec) return;
    updatePelepasanInformasi(recordId, {
      pemohonName: payload.pemohonName,
      pemohonSignatureImage: payload.pemohonSignatureImage,
      petugasName: payload.petugasName,
      petugasSignatureImage: payload.petugasSignatureImage,
      trackingLogs: [
        ...rec.trackingLogs,
        {
          id: `TRK-${Date.now()}`,
          stage: rec.currentStage,
          timestamp: new Date().toISOString(),
          actor: payload.petugasName,
          notes: 'Surat Pelepasan Informasi / Informed Consent ditandatangani secara elektronik'
        }
      ]
    });
  };

  const getStatusBadge = (status: StatusPengajuanPelepasan) => {
    if (status === 'Diterima') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
    if (status === 'Ditolak') {
      return 'bg-rose-50 text-rose-800 border-rose-200';
    }
    return 'bg-amber-50 text-amber-800 border-amber-200';
  };

  const getWorkflowStages = (alur: AlurPelepasanType): TahapTrackingPelepasan[] =>
    alur === 'Dengan Dokter (DPJP)'
      ? [
          'Pengajuan Masuk',
          'Verifikasi Persyaratan',
          'Proses di Dokter',
          'Finalisasi & Legalitas',
          'Siap Diambil',
          'Sudah Diserahkan'
        ]
      : [
          'Pengajuan Masuk',
          'Verifikasi Persyaratan',
          'Proses Pre-Typing RM',
          'Siap Diambil',
          'Sudah Diserahkan'
        ];

  return (
    <div className="space-y-5">
      {!isEditable && <ReadOnlyBanner moduleName="Pelepasan Informasi Medis" />}

      {/* Header + Submenu Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Pelepasan Informasi Medis (Buku Register &amp; Pengajuan)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Registrasi permohonan informasi kesehatan, ceklis persyaratan, link unggah pasien, tracking durasi (DPJP &amp; Pre-Typing), serta Informed Consent.
          </p>
        </div>

        {/* Submenu Pills / Tabs */}
        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'register'
                ? 'bg-[#0B5ED7] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>Buku Register</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pengajuan')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'pengajuan'
                ? 'bg-[#0B5ED7] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Pengajuan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tracking')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'tracking'
                ? 'bg-[#0B5ED7] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Tracking &amp; Durasi</span>
          </button>
        </div>
      </div>

      {/* Toast Notice */}
      {toastMsg && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            toastMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {toastMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* KPI Strip (Max 4 cards, tabular numerals) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Total Register</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">{kpiStats.total}</span>
            <span className="text-[11px] font-semibold text-slate-500">
              {kpiStats.menunggu} menunggu
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Keputusan Verifikasi</div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-2xl font-black text-emerald-700 font-mono tabular-nums">{kpiStats.diterima}</span>
            <span className="text-xs font-semibold text-emerald-700">Diterima</span>
            <span className="text-slate-300">/</span>
            <span className="text-lg font-bold text-rose-700 font-mono tabular-nums">{kpiStats.ditolak}</span>
            <span className="text-xs font-semibold text-rose-700">Ditolak</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Rata-rata Alur Dokter</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-black text-blue-900 font-mono tabular-nums">
              {kpiStats.avgDoc > 0 ? formatDurationMinutes(kpiStats.avgDoc) : '-'}
            </span>
            <span className="text-[11px] text-slate-500">Asuransi / SKM / VeR</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Rata-rata Pre-Typing</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-black text-emerald-800 font-mono tabular-nums">
              {kpiStats.avgPre > 0 ? formatDurationMinutes(kpiStats.avgPre) : '-'}
            </span>
            <span className="text-[11px] text-slate-500">Copy / Print Tanpa Dokter</span>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: BUKU REGISTER PELEPASAN INFORMASI                              */}
      {/* ===================================================================== */}
      {activeTab === 'register' && (
        <div className="space-y-4">
          {/* Search & Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-xs">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Cari No. Reg, pasien, pemohon, HP..."
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={filterTujuan}
                onChange={e => setFilterTujuan(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="ALL">Semua Tujuan</option>
                {TUJUAN_PELEPASAN_OPTIONS.map(t => (
                  <option key={t.value} value={t.value}>{t.value}</option>
                ))}
              </select>

              <select
                value={filterAlur}
                onChange={e => setFilterAlur(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="ALL">Semua Alur Proses</option>
                <option value="Dengan Dokter (DPJP)">Dengan Dokter (DPJP)</option>
                <option value="Pre-Typing / Salinan (Tanpa Dokter)">Pre-Typing (Tanpa Dokter)</option>
              </select>

              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="ALL">Semua Status</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Diterima">Diterima</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(getSelfPengajuanLink(activeClass?.id));
                    setCopiedSelfFormLink(true);
                    setTimeout(() => setCopiedSelfFormLink(false), 2000);
                    showToast('success', 'Link Formulir Publik disalin — bisa langsung dibuka semua orang tanpa login.');
                  } catch {
                    showToast('error', 'Gagal menyalin link formulir publik.');
                  }
                }}
                className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Bagikan link pengisian pengajuan publik untuk semua pemohon tanpa perlu login SIMRS"
              >
                {copiedSelfFormLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5 text-blue-700" />}
                <span>{copiedSelfFormLink ? 'Link Publik Tersalin' : 'Salin Link Form Publik'}</span>
              </button>
              <a
                href={getSelfPengajuanLink(activeClass?.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                title="Buka formulir pengisian pengajuan publik di tab baru"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Form</span>
              </a>
              <button
                type="button"
                onClick={() => setIsPrintRegisterOpen(true)}
                className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Cetak Buku Register</span>
              </button>
              {isEditable && (
                <button
                  type="button"
                  onClick={() => setActiveTab('pengajuan')}
                  className="px-3.5 py-2 bg-[#0B5ED7] hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Pengajuan Baru</span>
                </button>
              )}
            </div>
          </div>

          {/* Delete Confirm Banner */}
          {confirmDeleteId && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-bold text-rose-900">
                Hapus entri Buku Register Pelepasan Informasi ini? Tindakan ini tercatat pada Log Audit.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deletePelepasanInformasi(confirmDeleteId);
                    setConfirmDeleteId(null);
                    showToast('success', 'Data register pelepasan informasi dihapus.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                >
                  Ya, Hapus Data
                </button>
              </div>
            </div>
          )}

          {/* Register Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    <th className="py-3 px-4">No. Register &amp; Waktu</th>
                    <th className="py-3 px-4">Pasien</th>
                    <th className="py-3 px-4">Identitas Pemohon</th>
                    <th className="py-3 px-4">Tujuan &amp; Alur</th>
                    <th className="py-3 px-4">Persyaratan &amp; Status</th>
                    <th className="py-3 px-4">Tahap &amp; Durasi</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        Belum ada data register yang sesuai filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map(rec => {
                      const checkedCount = rec.persyaratan.filter(p => p.checked).length;
                      const uploadedCount = rec.persyaratan.filter(p => Boolean(p.fileName)).length;
                      const returnedCount = rec.persyaratan.filter(p => p.validationStatus === 'Dikembalikan').length;
                      const stats = calculatePelepasanDurationStats(rec);
                      const limitInfo = getPelepasanTimeLimitStatus(rec);
                      const isAnak = isPatientUnder17(rec.patientDob, rec.isPasienAnak);

                      return (
                        <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors align-top">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-slate-900">{rec.noRegister}</div>
                            <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                              {rec.tanggalPengajuan} &bull; {rec.jamPengajuan}
                            </div>
                            <div
                              className={`inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                                rec.statusPengajuan === 'Ditolak' && limitInfo.isExpired
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : limitInfo.isNearLimit && rec.statusPengajuan === 'Menunggu Verifikasi'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                              title={`Batas akhir 7x24 jam: ${limitInfo.deadlineDisplay}`}
                            >
                              <Clock className="w-2.5 h-2.5 shrink-0" />
                              <span>
                                {rec.statusPengajuan === 'Menunggu Verifikasi'
                                  ? `Batas 7×24j: ${formatDurationMinutes(limitInfo.remainingMinutes)}`
                                  : limitInfo.isExpired && rec.statusPengajuan === 'Ditolak'
                                  ? 'Auto-Tolak > 7×24j'
                                  : 'Batas 7×24 jam'}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-900">{rec.patientName}</span>
                              {isAnak && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold">
                                  Anak &lt; 17 Thn
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              No. RM: {rec.patientNoRM && rec.patientNoRM !== '-' ? rec.patientNoRM : 'Opsional (-)'}
                            </div>
                            {rec.penanggungJawab && (
                              <div className="text-[10.5px] text-slate-600 mt-0.5">
                                PJ: <span className="font-semibold text-slate-800">{rec.penanggungJawab}</span>
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-4 max-w-[230px]">
                            <div className="font-bold text-slate-800">{rec.pemohonName}</div>
                            <div className="text-[11px] text-slate-600">
                              Hub: <span className="font-semibold">{rec.hubunganDenganPasien}</span>
                              {rec.pemohonDob ? ` • Lhr ${rec.pemohonDob}` : ''}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">{rec.pemohonPhone}</div>
                            <div className="text-[11px] text-slate-500 truncate" title={rec.pemohonAddress}>
                              {rec.pemohonAddress}
                            </div>
                            {rec.pemohonSubmittedAt && (
                              <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                Diisi Mandiri via Link
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4">
                            <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 font-bold text-[11px]">
                              {rec.tujuan}
                            </span>
                            {rec.keperluanPermohonan && (
                              <div className="text-[10.5px] text-slate-700 mt-1 max-w-[210px] line-clamp-2" title={rec.keperluanPermohonan}>
                                {rec.keperluanPermohonan}
                              </div>
                            )}
                            <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold">
                              {rec.alurProses === 'Pre-Typing / Salinan (Tanpa Dokter)' ? (
                                <span className="text-emerald-700 flex items-center gap-1">
                                  <Zap className="w-3 h-3 shrink-0" />
                                  Pre-Typing (Tanpa Dokter)
                                </span>
                              ) : (
                                <span className="text-slate-700 flex items-center gap-1">
                                  <Stethoscope className="w-3 h-3 shrink-0 text-blue-600" />
                                  Melalui Dokter
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${getStatusBadge(rec.statusPengajuan)}`}>
                              {rec.statusPengajuan}
                            </span>
                            <div className="text-[11px] text-slate-600 mt-1 font-mono tabular-nums">
                              Ceklis: <strong>{checkedCount}/{rec.persyaratan.length}</strong>
                              {uploadedCount > 0 && (
                                <span className="ml-1.5 text-blue-700">({uploadedCount} unggahan)</span>
                              )}
                            </div>
                            {returnedCount > 0 && (
                              <div className="text-[10px] font-bold text-rose-700 mt-0.5">
                                {returnedCount} berkas dikembalikan
                              </div>
                            )}
                            {rec.statusPengajuan === 'Ditolak' && rec.alasanPenolakan && (
                              <div className="text-[10px] text-rose-700 mt-0.5 max-w-[190px] line-clamp-2">
                                {rec.alasanPenolakan}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-bold text-slate-800">{rec.currentStage}</div>
                            <div className="text-[11px] font-mono tabular-nums text-slate-600 mt-0.5">
                              Total: <strong>{formatDurationMinutes(stats.totalMinutes)}</strong>
                            </div>
                            {stats.doctorMinutes !== null && (
                              <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                                Dokter: {formatDurationMinutes(stats.doctorMinutes)}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedRecordId(rec.id);
                                  setActiveTab('tracking');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] cursor-pointer transition-colors"
                                title="Kelola Tracking, Checklist & Status"
                              >
                                Tracking
                              </button>

                              <button
                                type="button"
                                onClick={() => setUploadModalRecordId(rec.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                                title="Buka Portal Unggah & Salin Link Pasien"
                              >
                                <Link2 className="w-3 h-3" />
                                <span>Link Unggah</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setConsentModalRecordId(rec.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                                title="Surat Pelepasan Informasi (TTD Online & Cetak)"
                              >
                                <FileSignature className="w-3 h-3" />
                                <span>Surat / TTD</span>
                              </button>

                              {isEditable && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(rec.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                                  title="Hapus Baris Register"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: SUBMENU PENGAJUAN PELEPASAN INFORMASI                         */}
      {/* ===================================================================== */}
      {activeTab === 'pengajuan' && (
        <div className="space-y-4">
          {/* Public Self-Service Form Link Card */}
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Link Formulir Pengajuan Publik (Alternatif GForm — Bisa Diakses Semua Orang Tanpa Login)</span>
              </div>
              <p className="text-[11px] text-blue-900">
                Bagikan tautan ini ke pasien/pemohon atau mahasiswa. Pemohon dapat mengisi identitas lengkap, tujuan, keperluan, dan mengunggah berkas persyaratan langsung masuk ke Buku Register SIMRS.
              </p>
              <div className="font-mono text-[11px] bg-white border border-blue-200 rounded-lg px-2.5 py-1.5 text-slate-700 break-all">
                {getSelfPengajuanLink(activeClass?.id)}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(getSelfPengajuanLink(activeClass?.id));
                    setCopiedSelfFormLink(true);
                    setTimeout(() => setCopiedSelfFormLink(false), 2000);
                    showToast('success', 'Link Formulir Publik disalin ke clipboard.');
                  } catch {
                    showToast('error', 'Gagal menyalin link formulir publik.');
                  }
                }}
                className="px-3.5 py-2 bg-[#0B5ED7] hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedSelfFormLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSelfFormLink ? 'Link Tersalin' : 'Salin Link Publik'}</span>
              </button>
              <a
                href={getSelfPengajuanLink(activeClass?.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-white hover:bg-blue-100 text-blue-800 border border-blue-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Form</span>
              </a>
            </div>
          </div>

          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Batas Waktu Kelengkapan &amp; Verifikasi Pengajuan: 7×24 Jam (168 Jam).</strong>{' '}
              Pengajuan dengan status <em>Menunggu Verifikasi</em> yang melewati batas 7×24 jam sejak waktu pengajuan akan otomatis ditolak oleh sistem SIMRS.
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Form Column (7 cols) */}
          <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Formulir Pengajuan Pelepasan Informasi Medis
                </h2>
                <p className="text-[11px] text-slate-500">
                  Isi waktu pengajuan, identitas pemohon yang ringkas, pasien, tujuan, dan alur layanan.
                </p>
              </div>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200">
                {formNoRegister}
              </span>
            </div>

            {/* 1. Waktu & Identitas Pasien */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                1. Waktu Pengajuan &amp; Identitas Pasien
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal *</label>
                  <input
                    type="date"
                    disabled={!isEditable}
                    value={formTanggal}
                    onChange={e => setFormTanggal(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Jam *</label>
                  <input
                    type="time"
                    disabled={!isEditable}
                    value={formJam}
                    onChange={e => setFormJam(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-2 relative">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Cari Pasien Terdaftar (Opsional — Ketik Nama / No. RM)
                  </label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      disabled={!isEditable}
                      value={formPatientSearch}
                      onFocus={() => setShowPatientPicker(true)}
                      onBlur={() => setTimeout(() => setShowPatientPicker(false), 180)}
                      onChange={e => {
                        setFormPatientSearch(e.target.value);
                        setShowPatientPicker(true);
                        if (!e.target.value.trim()) {
                          setFormPatientId('');
                        }
                      }}
                      placeholder="Ketik nama pasien atau No. RM..."
                      className="w-full pl-8 pr-14 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                    {(formPatientSearch || formPatientId) && isEditable && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormPatientId('');
                          setFormPatientSearch('');
                          setFormPatientName('');
                          setFormPatientNoRM('');
                          setFormPatientDob('');
                          setFormIsPasienAnak(false);
                          syncPersyaratanWithAge(formTujuan, '', false);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 hover:text-rose-600 px-1.5 py-0.5 rounded bg-slate-100 cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  {showPatientPicker && isEditable && (
                    <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-100">
                      {searchedPatients.length === 0 ? (
                        <div className="px-3 py-2.5 text-[11px] text-slate-500">
                          Pasien tidak ditemukan — silakan isi nama pasien secara manual di bawah.
                        </div>
                      ) : (
                        searchedPatients.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            onMouseDown={e => {
                              e.preventDefault();
                              handleSelectPatient(p.id);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-blue-50 transition-colors cursor-pointer flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate">{p.name}</div>
                              <div className="text-[10.5px] text-slate-500 font-mono">
                                RM: {p.noRM} {p.dob ? `• Lhr ${p.dob}` : ''}
                              </div>
                            </div>
                            {isPatientUnder17(p.dob, false) && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                                Anak &lt; 17 Thn
                              </span>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Pasien *</label>
                  <input
                    type="text"
                    disabled={!isEditable}
                    value={formPatientName}
                    onChange={e => setFormPatientName(e.target.value)}
                    placeholder="Contoh: Tn. Ahmad Fauzi"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">No. Rekam Medis (Opsional)</label>
                  <input
                    type="text"
                    disabled={!isEditable}
                    value={formPatientNoRM}
                    onChange={e => setFormPatientNoRM(e.target.value)}
                    placeholder="00-01-XX (boleh dikosongkan)"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir Pasien (Opsional)</label>
                  <input
                    type="date"
                    disabled={!isEditable}
                    value={formPatientDob}
                    onChange={e => handlePatientDobChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 text-xs font-semibold text-indigo-950 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isEditable}
                  checked={formIsPasienAnak}
                  onChange={e => handleTogglePasienAnak(e.target.checked)}
                  className="rounded border-indigo-300 text-indigo-600"
                />
                <span>
                  Pasien Anak (&lt; 17 Tahun — Syarat identitas memakai KK atau KIA Pasien &amp; KTP Penanggung Jawab, tanpa KTP Pasien)
                </span>
              </label>
            </div>

            {/* 2. Identitas Pemohon (Ringkas: Tgl Lahir, No HP, Alamat, Hubungan) */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                2. Identitas Pemohon (Ringkas)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap Pemohon *</label>
                  <input
                    type="text"
                    disabled={!isEditable}
                    value={formPemohonName}
                    onChange={e => setFormPemohonName(e.target.value)}
                    placeholder="Nama pemohon"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hubungan dengan Pasien *</label>
                  <select
                    disabled={!isEditable}
                    value={formHubungan}
                    onChange={e => handleHubunganChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {HUBUNGAN_PEMOHON_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir Pemohon</label>
                  <input
                    type="date"
                    disabled={!isEditable}
                    value={formPemohonDob}
                    onChange={e => setFormPemohonDob(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nomor HP / WhatsApp *</label>
                  <input
                    type="tel"
                    disabled={!isEditable}
                    value={formPemohonPhone}
                    onChange={e => setFormPemohonPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili Pemohon *</label>
                  <input
                    type="text"
                    disabled={!isEditable}
                    value={formPemohonAddress}
                    onChange={e => setFormPemohonAddress(e.target.value)}
                    placeholder="Jalan, Kelurahan, Kecamatan, Kota"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Penanggung Jawab Pasien</label>
                  <input
                    type="text"
                    disabled={!isEditable}
                    value={formPenanggungJawab}
                    onChange={e => setFormPenanggungJawab(e.target.value)}
                    placeholder="Nama penanggung jawab pasien"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hubungan Penanggung Jawab</label>
                  <select
                    disabled={!isEditable}
                    value={formHubunganPJ}
                    onChange={e => setFormHubunganPJ(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {HUBUNGAN_PEMOHON_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Tujuan, Dokumen & Alur Proses */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                3. Tujuan Pelepasan &amp; Alur Pemrosesan
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className={formTujuan === 'Lainnya' ? '' : 'sm:col-span-2'}>
                  <label className="block font-semibold text-slate-700 mb-1">Tujuan Pelepasan Informasi *</label>
                  <select
                    disabled={!isEditable}
                    value={formTujuan}
                    onChange={e => handleTujuanChange(e.target.value as TujuanPelepasanInformasi)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {TUJUAN_PELEPASAN_OPTIONS.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                {formTujuan === 'Lainnya' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Sebutkan Tujuan Lainnya</label>
                    <input
                      type="text"
                      disabled={!isEditable}
                      value={formTujuanLainnya}
                      onChange={e => setFormTujuanLainnya(e.target.value)}
                      placeholder="Contoh: Keperluan Pendidikan / Pengadilan"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Keperluan / Keterangan Permohonan
                  </label>
                  <input
                    type="text"
                    disabled={!isEditable}
                    value={formKeperluan}
                    onChange={e => setFormKeperluan(e.target.value)}
                    placeholder="Contoh: Klaim asuransi rawat inap / surat izin sekolah / rujukan lanjutan"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Alur: Dengan Dokter vs Pre-Typing */}
              <div className="text-xs space-y-2">
                <label className="block font-semibold text-slate-700">Alur Pembuatan Dokumen</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={!isEditable}
                    onClick={() => setFormAlur('Dengan Dokter (DPJP)')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      formAlur === 'Dengan Dokter (DPJP)'
                        ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Stethoscope className="w-4 h-4 text-blue-600" />
                      <span>Melalui Dokter (DPJP)</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Pengisian formulir asuransi, SKM, atau Visum yang memerlukan verifikasi &amp; tanda tangan dokter.
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={!isEditable}
                    onClick={() => setFormAlur('Pre-Typing / Salinan (Tanpa Dokter)')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      formAlur === 'Pre-Typing / Salinan (Tanpa Dokter)'
                        ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <span>Pre-Typing / Salinan (Tanpa Dokter)</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Copy / print Resume Medis Final atau hasil penunjang tervalidasi langsung oleh Unit RM.
                    </p>
                  </button>
                </div>

                {formAlur === 'Dengan Dokter (DPJP)' && (
                  <div className="pt-1">
                    <label className="block font-semibold text-slate-700 mb-1">Dokter DPJP Tujuan Disposisi</label>
                    <select
                      disabled={!isEditable}
                      value={formDoctorName}
                      onChange={e => setFormDoctorName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                    >
                      {masterDokter.map(d => (
                        <option key={d.id} value={d.nama}>
                          {d.nama} ({d.spesialisasi})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Requirements & Decision Column (5 cols) */}
          <div className="xl:col-span-5 space-y-4">
            {/* Dynamic Requirements Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Daftar Persyaratan: {formTujuan}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Ceklis kelengkapan berkas atau unggah langsung file persyaratan.
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-blue-800 tabular-nums">
                  {formPersyaratan.filter(p => p.checked).length}/{formPersyaratan.length}
                </span>
              </div>

              <div className="space-y-2">
                {formPersyaratan.map(req => (
                  <div
                    key={req.id}
                    className={`p-2.5 rounded-xl border text-xs transition-colors ${
                      req.checked ? 'bg-emerald-50/60 border-emerald-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-start gap-2 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          disabled={!isEditable}
                          checked={req.checked}
                          onChange={() => handleToggleFormRequirement(req.id)}
                          className="mt-0.5 rounded border-slate-300 text-emerald-600"
                        />
                        <div>
                          <span className="font-semibold text-slate-800">{req.label}</span>
                          {req.wajib && (
                            <span className="ml-1.5 text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200">
                              Wajib
                            </span>
                          )}
                          {req.fileName && (
                            <div className="text-[10px] text-emerald-800 mt-0.5 font-medium">
                              Lampiran: {req.fileName} ({req.fileSize})
                            </div>
                          )}
                        </div>
                      </label>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {req.fileName && (
                          <button
                            type="button"
                            onClick={() => setPreviewDraftReq(req)}
                            className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 hover:bg-blue-100 text-[10px] font-bold text-blue-800 flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Lihat</span>
                          </button>
                        )}
                        {isEditable && (
                          <label className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[10px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer">
                            <Upload className="w-3 h-3 text-blue-600" />
                            <span>Unggah</span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={e => {
                                handleFormStaffUpload(req.id, e.target.files?.[0] || null);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add extra requirement */}
              {isEditable && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={customReqInput}
                    onChange={e => setCustomReqInput(e.target.value)}
                    placeholder="Tambah syarat khusus (opsional)..."
                    className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomRequirement}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    + Tambah
                  </button>
                </div>
              )}

              {/* Link Unggah & Integrasi Google Form Info Box */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-[11px] space-y-2">
                <div className="font-bold text-blue-900 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Link Unggah Mandiri Pasien &amp; Integrasi Google Form</span>
                </div>
                <p className="text-blue-800">
                  Setelah pengajuan disimpan, pasien dapat langsung mengunggah file syarat lewat link token{' '}
                  <span className="font-mono font-bold">{formUploadToken}</span>, atau diarahkan ke Google Form eksternal jika diisi di bawah:
                </p>
                <input
                  type="url"
                  disabled={!isEditable}
                  value={formGformUrl}
                  onChange={e => setFormGformUrl(e.target.value)}
                  placeholder="Opsional: https://docs.google.com/forms/d/.../viewform"
                  className="w-full px-2.5 py-1.5 bg-white border border-blue-200 rounded-lg text-[11px] text-slate-800 outline-none focus:border-blue-500"
                />
                {isGoogleFormEditUrl(formGformUrl) && (
                  <div className="p-2 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Link berakhir dengan <span className="font-mono font-bold">/edit</span> (hanya pembuat form yang bisa membuka). Ubah ke link responden publik agar semua orang bisa mengisi.
                    </span>
                    <button
                      type="button"
                      onClick={() => setFormGformUrl(toGoogleFormViewUrl(formGformUrl))}
                      className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                    >
                      Ubah ke Link Responden Publik (/viewform)
                    </button>
                  </div>
                )}
                <p className="text-[10.5px] text-blue-800/80">
                  Jika menggunakan Google Form eksternal, pastikan setelan Google Form tidak dibatasi hanya untuk domain organisasi dan gunakan tautan <span className="font-mono">/viewform</span>.
                </p>
              </div>
            </div>

            {/* Status Pengajuan & Simpan */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3.5 text-xs">
              <h3 className="text-sm font-bold text-slate-900">Keputusan Awal &amp; Catatan</h3>

              <div className="grid grid-cols-3 gap-2">
                {(['Menunggu Verifikasi', 'Diterima', 'Ditolak'] as StatusPengajuanPelepasan[]).map(st => (
                  <button
                    key={st}
                    type="button"
                    disabled={!isEditable}
                    onClick={() => setFormStatus(st)}
                    className={`py-2 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-all ${
                      formStatus === st
                        ? st === 'Diterima'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : st === 'Ditolak'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-amber-500 text-white border-amber-500'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {formStatus === 'Ditolak' && (
                <div>
                  <label className="block font-semibold text-rose-800 mb-1">Alasan Penolakan *</label>
                  <textarea
                    rows={2}
                    disabled={!isEditable}
                    value={formAlasanTolak}
                    onChange={e => setFormAlasanTolak(e.target.value)}
                    placeholder="Contoh: Surat kuasa bermeterai / Surat Pengantar Kepolisian belum dilampirkan..."
                    className="w-full px-3 py-2 border border-rose-300 rounded-xl text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Catatan Petugas (Opsional)</label>
                <textarea
                  rows={2}
                  disabled={!isEditable}
                  value={formCatatan}
                  onChange={e => setFormCatatan(e.target.value)}
                  placeholder="Catatan tambahan keperluan pemohon atau loket RM..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              {isEditable && (
                <div className="pt-1 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => handleSubmitPengajuan(false)}
                    className="flex-1 py-2.5 px-4 bg-[#0B5ED7] hover:bg-blue-800 text-white font-bold rounded-xl cursor-pointer transition-colors shadow-xs"
                  >
                    Simpan ke Buku Register
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitPengajuan(true)}
                    className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <FileSignature className="w-4 h-4" />
                    <span>Simpan &amp; Surat Consent</span>
                  </button>
                </div>
              )}
            </div>
          </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: TRACKING & DURASI PROSES                                       */}
      {/* ===================================================================== */}
      {activeTab === 'tracking' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Queue Selector (4 cols) */}
          <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-2.5">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide px-1">
              Pilih Berkas Register ({pelepasanInformasi.length})
            </h3>
            <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {pelepasanInformasi.map(rec => {
                const isSelected = activeRecord?.id === rec.id;
                const stats = calculatePelepasanDurationStats(rec);
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedRecordId(rec.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 shadow-2xs'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-xs text-slate-900">{rec.noRegister}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${getStatusBadge(rec.statusPengajuan)}`}>
                        {rec.statusPengajuan}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-800 mt-1">{rec.patientName}</div>
                    <div className="text-[11px] text-slate-600">
                      {rec.tujuan} &bull; {rec.pemohonName}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
                      <span>{rec.currentStage}</span>
                      <span className="font-bold text-slate-700">{formatDurationMinutes(stats.totalMinutes)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detailed Tracking Workspace (8 cols) */}
          <div className="xl:col-span-8 space-y-4">
            {activeRecord ? (
              (() => {
                const stats = calculatePelepasanDurationStats(activeRecord);
                const limitInfo = getPelepasanTimeLimitStatus(activeRecord);
                const stages = getWorkflowStages(activeRecord.alurProses);
                const currentIdx = stages.indexOf(activeRecord.currentStage);

                return (
                  <>
                    {/* Header Summary + Action Buttons */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-black text-sm text-slate-900">
                              {activeRecord.noRegister}
                            </span>
                            <span className={`text-[11px] px-2 py-0.5 rounded border font-bold ${getStatusBadge(activeRecord.statusPengajuan)}`}>
                              {activeRecord.statusPengajuan}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                              {activeRecord.alurProses}
                            </span>
                            <span
                              className={`text-[10.5px] px-2 py-0.5 rounded border font-semibold ${
                                limitInfo.isExpired && activeRecord.statusPengajuan === 'Ditolak'
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : limitInfo.isNearLimit && activeRecord.statusPengajuan === 'Menunggu Verifikasi'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-blue-50 text-blue-800 border-blue-200'
                              }`}
                            >
                              Batas 7×24 Jam: {limitInfo.deadlineDisplay} &bull; {limitInfo.statusLabel}
                            </span>
                            {activeRecord.pemohonSubmittedAt && (
                              <span className="text-[10.5px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                                Diisi Mandiri via Link ({activeRecord.pemohonSubmittedAt.replace('T', ' ').substring(0, 16)})
                              </span>
                            )}
                          </div>
                          <h2 className="text-base font-bold text-slate-900 mt-1">
                            {activeRecord.patientName}{' '}
                            <span className="font-mono text-xs text-slate-500">
                              ({activeRecord.patientNoRM && activeRecord.patientNoRM !== '-' ? activeRecord.patientNoRM : 'RM Opsional'})
                            </span>
                          </h2>
                          <p className="text-xs text-slate-600">
                            Pemohon: <strong>{activeRecord.pemohonName}</strong> ({activeRecord.hubunganDenganPasien}) &bull; HP: <span className="font-mono">{activeRecord.pemohonPhone}</span> &bull; Tujuan: <strong>{activeRecord.tujuan}</strong>
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            Penanggung Jawab: <strong>{activeRecord.penanggungJawab || activeRecord.pemohonName}</strong>
                            {activeRecord.hubunganPenanggungJawab ? ` (${activeRecord.hubunganPenanggungJawab})` : ''}
                            {activeRecord.keperluanPermohonan ? ` • Keperluan: ${activeRecord.keperluanPermohonan}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyUploadUrl(activeRecord)}
                            className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedId === activeRecord.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedId === activeRecord.id ? 'Link Tersalin' : 'Salin Link Unggah'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setUploadModalRecordId(activeRecord.id)}
                            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl text-xs font-bold text-blue-800 flex items-center gap-1.5 cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Portal Pasien</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setConsentModalRecordId(activeRecord.id)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <FileSignature className="w-3.5 h-3.5" />
                            <span>Surat Informed Consent</span>
                          </button>
                        </div>
                      </div>

                      {/* Duration Breakdown Cards */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-500">Durasi Total</div>
                          <div className="font-mono font-black text-slate-900 text-sm tabular-nums mt-0.5">
                            {formatDurationMinutes(stats.totalMinutes)}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-500">Durasi di Dokter</div>
                          <div className="font-mono font-bold text-blue-900 text-sm tabular-nums mt-0.5">
                            {activeRecord.alurProses === 'Pre-Typing / Salinan (Tanpa Dokter)'
                              ? 'Tidak Perlu Dokter'
                              : stats.doctorMinutes !== null
                              ? formatDurationMinutes(stats.doctorMinutes)
                              : 'Belum ke Dokter'}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-500">Durasi Unit RM</div>
                          <div className="font-mono font-bold text-slate-800 text-sm tabular-nums mt-0.5">
                            {stats.rmMinutes !== null ? formatDurationMinutes(stats.rmMinutes) : '-'}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-500">Status SLA</div>
                          <div
                            className={`font-bold text-sm mt-0.5 ${
                              stats.slaStatus === 'Sesuai SLA'
                                ? 'text-emerald-700'
                                : stats.slaStatus === 'Mendekati Batas'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                            }`}
                          >
                            {stats.slaStatus}
                          </div>
                        </div>
                      </div>

                      {/* Horizontal Stage Stepper */}
                      {activeRecord.statusPengajuan !== 'Ditolak' ? (
                        <div className="space-y-2">
                          <div className="text-[11px] font-bold text-slate-600 uppercase">
                            Alur Tahapan ({activeRecord.alurProses})
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                            {stages.map((st, idx) => {
                              const done = currentIdx >= idx;
                              const isCurrent = currentIdx === idx;
                              return (
                                <div
                                  key={st}
                                  className={`p-2.5 rounded-xl border text-[11px] ${
                                    isCurrent
                                      ? 'bg-blue-50 border-blue-500 text-blue-900 font-bold'
                                      : done
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                                      : 'bg-slate-50 border-slate-200 text-slate-500'
                                  }`}
                                >
                                  <div className="font-mono text-[10px] opacity-75">Tahap {idx + 1}</div>
                                  <div className="mt-0.5 leading-tight">{st}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
                          <strong>Pengajuan Ditolak:</strong> {activeRecord.alasanPenolakan || 'Persyaratan tidak lengkap.'}
                        </div>
                      )}

                      {/* Quick Workflow Actions for Staff */}
                      {isEditable && (
                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {activeRecord.statusPengajuan !== 'Diterima' && (
                              <button
                                type="button"
                                onClick={() => handleChangeDecisionStatus(activeRecord, 'Diterima')}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Terima Pengajuan</span>
                              </button>
                            )}

                            {activeRecord.statusPengajuan !== 'Ditolak' && activeRecord.currentStage !== 'Sudah Diserahkan' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleChangeDecisionStatus(
                                    activeRecord,
                                    'Ditolak',
                                    'Persyaratan wajib belum lengkap saat verifikasi petugas RM.'
                                  )
                                }
                                className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Tolak</span>
                              </button>
                            )}
                          </div>

                          {activeRecord.statusPengajuan === 'Diterima' && (
                            <div className="flex flex-wrap items-center gap-2">
                              {activeRecord.alurProses === 'Dengan Dokter (DPJP)' && (
                                <>
                                  {activeRecord.currentStage === 'Verifikasi Persyaratan' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdvanceStage(
                                          activeRecord,
                                          'Proses di Dokter',
                                          `Disposisi ke ${activeRecord.doctorName || 'Dokter DPJP'}`
                                        )
                                      }
                                      className="px-3.5 py-1.5 bg-[#0B5ED7] hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <span>Kirim ke Dokter DPJP</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {activeRecord.currentStage === 'Proses di Dokter' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdvanceStage(
                                          activeRecord,
                                          'Finalisasi & Legalitas',
                                          'Dokumen telah diisi dan ditandatangani oleh DPJP'
                                        )
                                      }
                                      className="px-3.5 py-1.5 bg-[#0B5ED7] hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <span>Dokter Selesai → Legalitas RM</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {activeRecord.currentStage === 'Finalisasi & Legalitas' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdvanceStage(
                                          activeRecord,
                                          'Siap Diambil',
                                          'Dokumen selesai dilegalisasi, pemohon dihubungi untuk pengambilan'
                                        )
                                      }
                                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <span>Tandai Siap Diambil</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}

                              {activeRecord.alurProses === 'Pre-Typing / Salinan (Tanpa Dokter)' && (
                                <>
                                  {activeRecord.currentStage === 'Verifikasi Persyaratan' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdvanceStage(
                                          activeRecord,
                                          'Proses Pre-Typing RM',
                                          'Proses cetak/salin Resume Medis Final langsung di Unit RM (tanpa antrean DPJP)'
                                        )
                                      }
                                      className="px-3.5 py-1.5 bg-[#0B5ED7] hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <span>Mulai Pre-Typing / Copy Print</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {activeRecord.currentStage === 'Proses Pre-Typing RM' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdvanceStage(
                                          activeRecord,
                                          'Siap Diambil',
                                          'Salinan / print Resume Medis Final siap diambil di loket RM'
                                        )
                                      }
                                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <span>Tandai Siap Diambil</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}

                              {activeRecord.currentStage === 'Siap Diambil' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAdvanceStage(
                                      activeRecord,
                                      'Sudah Diserahkan',
                                      `Dokumen diserahkan kepada ${activeRecord.pemohonName}`
                                    )
                                  }
                                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Serahkan Dokumen ke Pemohon</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Integrasi Google Form (GForm) & Link Bukti Drive */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div>
                          <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                            <Link2 className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Integrasi Google Form (GForm) &amp; Bukti Google Drive</span>
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Pasien dapat mengunggah langsung lewat link token SIMRS, atau diarahkan ke Google Form unit RM dan menyimpan tautan Drive hasilnya di sini.
                          </p>
                        </div>
                        {activeRecord.gformUrl && (
                          <a
                            href={
                              isGoogleFormEditUrl(activeRecord.gformUrl)
                                ? toGoogleFormViewUrl(activeRecord.gformUrl)
                                : normalizeExternalUrl(activeRecord.gformUrl)
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 self-start"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Buka GForm</span>
                          </a>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            URL Google Form (Opsional)
                          </label>
                          <input
                            type="url"
                            disabled={!isEditable}
                            value={trackingGformUrl}
                            onChange={e => setTrackingGformUrl(e.target.value)}
                            placeholder="https://docs.google.com/forms/d/.../viewform"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[11px] text-slate-800 outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Tautan Bukti Submit / Google Drive Pemohon
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="url"
                              disabled={!isEditable}
                              value={trackingGformSub}
                              onChange={e => setTrackingGformSub(e.target.value)}
                              placeholder="https://drive.google.com/file/d/..."
                              className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-[11px] text-slate-800 outline-none focus:border-blue-500"
                            />
                            {isEditable && (
                              <button
                                type="button"
                                onClick={() => {
                                  const rawGform = trackingGformUrl.trim();
                                  const cleanGform = rawGform
                                    ? isGoogleFormEditUrl(rawGform)
                                      ? toGoogleFormViewUrl(rawGform)
                                      : normalizeExternalUrl(rawGform)
                                    : '';
                                  const cleanSub = trackingGformSub.trim()
                                    ? normalizeExternalUrl(trackingGformSub.trim())
                                    : '';
                                  if (cleanGform) {
                                    setTrackingGformUrl(cleanGform);
                                    if (typeof window !== 'undefined') {
                                      localStorage.setItem('simrs_pelepasan_default_gform_url', cleanGform);
                                    }
                                  }
                                  if (cleanSub) {
                                    setTrackingGformSub(cleanSub);
                                  }
                                  updatePelepasanInformasi(activeRecord.id, {
                                    gformUrl: cleanGform || undefined,
                                    gformSubmissionLink: cleanSub || undefined
                                  });
                                  showToast('success', `Tautan Google Form / Drive untuk ${activeRecord.noRegister} diperbarui.`);
                                }}
                                className="px-3 py-1.5 bg-[#0B5ED7] hover:bg-blue-800 text-white rounded-xl text-[11px] font-bold cursor-pointer shrink-0"
                              >
                                Simpan
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      {isGoogleFormEditUrl(trackingGformUrl) && (
                        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] text-amber-900 flex flex-wrap items-center justify-between gap-2">
                          <span>
                            URL Google Form masih memakai tautan <span className="font-mono font-bold">/edit</span> (tidak bisa dibuka responden umum).
                          </span>
                          <button
                            type="button"
                            onClick={() => setTrackingGformUrl(toGoogleFormViewUrl(trackingGformUrl))}
                            className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                          >
                            Ubah ke Link Responden Publik (/viewform)
                          </button>
                        </div>
                      )}
                      <p className="text-[10.5px] text-slate-500">
                        Catatan akses umum: jika menggunakan Google Form eksternal, pastikan setelan Form tidak dibatasi hanya untuk domain organisasi dan gunakan tautan <span className="font-mono">/viewform</span>.
                      </p>
                    </div>

                    {/* Bottom Two Columns: Checklist Verification + Audit Timeline */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                            Checklist &amp; Validasi Berkas Persyaratan
                          </h3>
                          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                            {activeRecord.persyaratan.filter(p => p.checked).length}/{activeRecord.persyaratan.length} valid
                          </span>
                        </div>
                        <div className="space-y-2.5 text-xs">
                          {activeRecord.persyaratan.map(req => {
                            const isReturned = req.validationStatus === 'Dikembalikan';
                            const isAccepted =
                              req.validationStatus === 'Diterima' ||
                              (!req.validationStatus && req.checked && Boolean(req.fileName));
                            const isReturningThis = returningReqId === req.id;

                            return (
                              <div
                                key={req.id}
                                className={`p-3 rounded-xl border space-y-2 ${
                                  isReturned
                                    ? 'bg-rose-50/70 border-rose-300'
                                    : isAccepted || req.checked
                                    ? 'bg-emerald-50/50 border-emerald-200'
                                    : 'bg-slate-50 border-slate-200'
                                }`}
                              >
                                <div className="flex items-start gap-2.5">
                                  <input
                                    type="checkbox"
                                    disabled={!isEditable}
                                    checked={req.checked}
                                    onChange={() => handleToggleExistingReq(activeRecord, req.id)}
                                    className="mt-0.5 rounded border-slate-300 text-emerald-600 cursor-pointer"
                                  />
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <div className="font-semibold text-slate-800">{req.label}</div>

                                    {req.fileName && (
                                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-blue-900 bg-white/80 border border-blue-200 rounded-lg px-2.5 py-1.5">
                                        <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                        <span className="font-semibold truncate max-w-[200px]" title={req.fileName}>
                                          {req.fileName}
                                        </span>
                                        {req.fileSize && <span className="text-slate-500">({req.fileSize})</span>}
                                        <span className="text-slate-500">&bull; {req.uploadedBy}</span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setPreviewDocContext({ recordId: activeRecord.id, reqId: req.id })
                                          }
                                          className="ml-auto px-2.5 py-1 rounded-md bg-[#0B5ED7] hover:bg-blue-800 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer shrink-0"
                                        >
                                          <Eye className="w-3 h-3" />
                                          <span>Lihat Dokumen</span>
                                        </button>
                                      </div>
                                    )}

                                    {/* Validation Readout */}
                                    {isAccepted && (
                                      <div className="text-[11px] text-emerald-900 bg-emerald-100/70 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                                        <div className="font-bold flex items-center gap-1">
                                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                          <span>Validasi Berkas: Diterima</span>
                                        </div>
                                        <div className="text-[10px] text-emerald-800 mt-0.5">
                                          Oleh: {req.validatedBy || req.checkedBy || petugasLabel} ({req.validatedAt || req.checkedAt || '-'})
                                          {req.validationNote ? ` • ${req.validationNote}` : ''}
                                        </div>
                                      </div>
                                    )}

                                    {isReturned && (
                                      <div className="text-[11px] text-rose-900 bg-rose-100/80 border border-rose-300 rounded-lg px-2.5 py-1.5">
                                        <div className="font-bold flex items-center gap-1">
                                          <RotateCcw className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                                          <span>Berkas Dikembalikan ke Pemohon</span>
                                        </div>
                                        <div className="text-[11px] mt-0.5">
                                          Alasan: <strong>{req.validationNote || 'Berkas salah / tidak sesuai'}</strong>
                                        </div>
                                        {req.validatedBy && (
                                          <div className="text-[10px] text-rose-700 mt-0.5">
                                            Oleh: {req.validatedBy} ({req.validatedAt})
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {req.fileName && !isAccepted && !isReturned && (
                                      <div className="text-[10px] font-semibold text-amber-800">
                                        Menunggu validasi berkas oleh petugas RM
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Staff Quick Actions: Upload / Accept / Return */}
                                {isEditable && (
                                  <div className="pl-6 flex flex-wrap items-center gap-1.5 pt-0.5">
                                    <label className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[10.5px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer">
                                      <Upload className="w-3 h-3 text-blue-600" />
                                      <span>{req.fileName ? 'Ganti File' : 'Unggah Berkas'}</span>
                                      <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        className="hidden"
                                        onChange={e => {
                                          handleTrackingStaffUpload(activeRecord, req.id, e.target.files?.[0] || null);
                                          e.target.value = '';
                                        }}
                                      />
                                    </label>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleValidateExistingReq(
                                          activeRecord,
                                          req.id,
                                          'Diterima',
                                          'Berkas lengkap, jelas, dan sesuai persyaratan.'
                                        )
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>Terima Berkas</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setReturningReqId(prev => (prev === req.id ? null : req.id));
                                        setReturnReasonInput(req.validationStatus === 'Dikembalikan' ? req.validationNote || '' : '');
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <RotateCcw className="w-3 h-3" />
                                      <span>Kembalikan (Salah)</span>
                                    </button>
                                  </div>
                                )}

                                {/* Inline Return Reason Box */}
                                {isEditable && isReturningThis && (
                                  <div className="ml-6 p-2.5 rounded-xl bg-white border border-rose-300 space-y-2">
                                    <div className="text-[11px] font-bold text-rose-900">
                                      Tuliskan alasan pengembalian berkas:
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {[
                                        'Berkas buram / tidak terbaca',
                                        'Dokumen salah / bukan syarat yang diminta',
                                        'Belum bermeterai / belum ditandatangani'
                                      ].map(preset => (
                                        <button
                                          key={preset}
                                          type="button"
                                          onClick={() => setReturnReasonInput(preset)}
                                          className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[10px] text-rose-800 font-semibold cursor-pointer"
                                        >
                                          {preset}
                                        </button>
                                      ))}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="text"
                                        value={returnReasonInput}
                                        onChange={e => setReturnReasonInput(e.target.value)}
                                        placeholder="Alasan berkas dikembalikan..."
                                        className="flex-1 px-2.5 py-1.5 border border-rose-300 rounded-lg text-[11px] text-slate-800 outline-none focus:border-rose-500"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleValidateExistingReq(
                                            activeRecord,
                                            req.id,
                                            'Dikembalikan',
                                            returnReasonInput
                                          )
                                        }
                                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer shrink-0"
                                      >
                                        Kembalikan
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                          Riwayat Tracking &amp; Log Proses
                        </h3>
                        <div className="space-y-2.5 text-xs max-h-[340px] overflow-y-auto pr-1">
                          {activeRecord.trackingLogs.map(log => (
                            <div
                              key={log.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-900">{log.stage}</span>
                                <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                                  {log.timestamp.replace('T', ' ').substring(0, 16)}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-700">{log.notes || '-'}</div>
                              <div className="text-[10px] text-slate-500">Oleh: {log.actor}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
                Belum ada pengajuan pelepasan informasi. Buat pengajuan baru melalui submenu Pengajuan.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hidden Offscreen Printable Buku Register for PrintFormModal */}
      <div className="hidden">
        <div ref={registerPrintRef} data-print-page="true" className="text-slate-900 text-xs space-y-4 p-4">
          <div className="border-b-2 border-slate-900 pb-2 text-center">
            <h1 className="text-base font-black uppercase">RS UNIVERSITAS ESA UNGGUL JAKARTA</h1>
            <h2 className="text-sm font-bold uppercase mt-0.5">
              BUKU REGISTER PELEPASAN INFORMASI MEDIS
            </h2>
            <p className="text-[11px] text-slate-600">
              Dicetak oleh: {petugasLabel} &bull; Total Entri: {filteredRecords.length}
            </p>
          </div>
          <table className="w-full border-collapse text-[10px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-400 px-2 py-1 text-left">No. Reg &amp; Waktu</th>
                <th className="border border-slate-400 px-2 py-1 text-left">Pasien &amp; No. RM</th>
                <th className="border border-slate-400 px-2 py-1 text-left">Pemohon &amp; Hubungan</th>
                <th className="border border-slate-400 px-2 py-1 text-left">Tujuan &amp; Alur</th>
                <th className="border border-slate-400 px-2 py-1 text-left">Status &amp; Durasi</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map(rec => {
                const stats = calculatePelepasanDurationStats(rec);
                return (
                  <tr key={rec.id}>
                    <td className="border border-slate-300 px-2 py-1 font-mono">
                      <div className="font-bold">{rec.noRegister}</div>
                      <div>{rec.tanggalPengajuan} {rec.jamPengajuan}</div>
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      <div className="font-bold">{rec.patientName}</div>
                      <div className="font-mono">{rec.patientNoRM}</div>
                      {rec.penanggungJawab && (
                        <div>PJ: {rec.penanggungJawab}</div>
                      )}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      <div className="font-bold">{rec.pemohonName} ({rec.hubunganDenganPasien})</div>
                      <div>HP: {rec.pemohonPhone} | Lhr: {rec.pemohonDob || '-'}</div>
                      <div>{rec.pemohonAddress}</div>
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      <div className="font-bold">{rec.tujuan}</div>
                      {rec.keperluanPermohonan && <div>{rec.keperluanPermohonan}</div>}
                      <div>{rec.alurProses}</div>
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      <div className="font-bold">{rec.statusPengajuan} — {rec.currentStage}</div>
                      <div>Durasi: {formatDurationMinutes(stats.totalMinutes)}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Self-Upload Portal Modal */}
      <PelepasanUploadPortalModal
        isOpen={Boolean(uploadModalRecord)}
        onClose={() => setUploadModalRecordId(null)}
        record={uploadModalRecord}
        classId={activeClass?.id}
        patient={
          uploadModalRecord
            ? patients.find(
                p =>
                  p.id === uploadModalRecord.patientId ||
                  p.noRM === uploadModalRecord.patientNoRM
              ) || null
            : null
        }
        onUpdatePersyaratan={handlePortalUpdatePersyaratan}
        onUpdateGformInfo={(recordId, payload) => {
          const rec = pelepasanInformasi.find(r => r.id === recordId);
          if (!rec) return;
          updatePelepasanInformasi(recordId, {
            ...payload,
            trackingLogs: [
              ...rec.trackingLogs,
              {
                id: `TRK-${Date.now()}`,
                stage: rec.currentStage,
                timestamp: new Date().toISOString(),
                actor: petugasLabel,
                notes: payload.gformSubmissionLink
                  ? `Menyimpan tautan Google Form / Drive: ${payload.gformSubmissionLink}`
                  : 'Memperbarui tautan Google Form'
              }
            ]
          });
          showToast('success', 'Tautan Google Form / Google Drive tersimpan.');
        }}
      />

      {/* Informed Consent / Surat Pelepasan Modal (Online Sign + A4 Print) */}
      <SuratPelepasanInformasiModal
        isOpen={Boolean(consentModalRecord)}
        onClose={() => setConsentModalRecordId(null)}
        record={consentModalRecord}
        defaultPetugasName={petugasLabel}
        readOnly={!isEditable}
        onSaveSignatures={handleSaveSignatures}
      />

      {/* Print Buku Register Modal */}
      <PrintFormModal
        isOpen={isPrintRegisterOpen}
        onClose={() => setIsPrintRegisterOpen(false)}
        sourceElement={registerPrintRef.current}
        documentTitle="Buku Register Pelepasan Informasi Medis"
        fileBaseName={`Buku_Register_Pelepasan_Informasi_${todayStr}`}
      />

      {/* Document Preview & Validation Modal */}
      {(() => {
        const previewRec = previewDocContext
          ? pelepasanInformasi.find(r => r.id === previewDocContext.recordId) || null
          : null;
        const previewReq = previewRec && previewDocContext
          ? previewRec.persyaratan.find(p => p.id === previewDocContext.reqId) || null
          : null;
        const matchedPatient = previewRec
          ? patients.find(
              p =>
                p.id === previewRec.patientId ||
                p.noRM === previewRec.patientNoRM
            ) || null
          : formPatientId
          ? patients.find(p => p.id === formPatientId) || null
          : null;
        return (
          <PelepasanDocPreviewModal
            isOpen={Boolean((previewRec && previewReq) || previewDraftReq)}
            onClose={() => {
              setPreviewDocContext(null);
              setPreviewDraftReq(null);
            }}
            requirement={previewReq || previewDraftReq}
            record={previewRec}
            patient={matchedPatient}
            noRegister={previewRec?.noRegister || formNoRegister}
            patientName={previewRec?.patientName || formPatientName}
            canValidate={Boolean(isEditable && previewRec && previewReq)}
            onValidate={(reqId, status, reasonOrNote) => {
              if (previewRec) {
                handleValidateExistingReq(previewRec, reqId, status, reasonOrNote);
              }
            }}
          />
        );
      })()}
    </div>
  );
};
