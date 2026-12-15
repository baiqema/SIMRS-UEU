import {
  AlurPelepasanType,
  PelepasanInformasiRecord,
  PelepasanPersyaratanItem,
  TujuanPelepasanInformasi
} from '../types';

export const HUBUNGAN_PEMOHON_OPTIONS: string[] = [
  'Pasien Sendiri',
  'Suami',
  'Istri',
  'Anak Kandung',
  'Orang Tua',
  'Saudara Kandung / Keluarga',
  'Kuasa Hukum',
  'Pihak Asuransi / Penjamin',
  'Penyidik Kepolisian',
  'Lainnya'
];

export const TUJUAN_PELEPASAN_OPTIONS: {
  value: TujuanPelepasanInformasi;
  label: string;
  defaultAlur: AlurPelepasanType;
  defaultTargetMenit: number;
  description: string;
}[] = [
  {
    value: 'Asuransi',
    label: 'Asuransi (Klaim Asuransi / Jasa Raharja / BPJS TK)',
    defaultAlur: 'Dengan Dokter (DPJP)',
    defaultTargetMenit: 2880,
    description: 'Pengisian formulir medis asuransi oleh DPJP & lampiran resume medis.'
  },
  {
    value: 'SKM',
    label: 'SKM (Surat Keterangan Medis)',
    defaultAlur: 'Dengan Dokter (DPJP)',
    defaultTargetMenit: 1440,
    description: 'Surat keterangan medis resmi ditandatangani dokter pemeriksa / DPJP.'
  },
  {
    value: 'Visum et Repertum',
    label: 'Visum et Repertum (VeR)',
    defaultAlur: 'Dengan Dokter (DPJP)',
    defaultTargetMenit: 4320,
    description: 'Keterangan tertulis dokter atas dasar pemeriksaan forensik/medis sesuai SPV Polri.'
  },
  {
    value: 'Rujukan / Second Opinion',
    label: 'Rujukan / Second Opinion (Salinan Rekam Medis)',
    defaultAlur: 'Pre-Typing / Salinan (Tanpa Dokter)',
    defaultTargetMenit: 60,
    description: 'Salinan/copy Resume Medis Final, Hasil Lab & Radiologi yang sudah tervalidasi.'
  },
  {
    value: 'Lainnya',
    label: 'Lainnya (Keperluan Pribadi / Pendidikan / Hukum)',
    defaultAlur: 'Pre-Typing / Salinan (Tanpa Dokter)',
    defaultTargetMenit: 120,
    description: 'Keperluan khusus lain sesuai ketentuan PMK 24/2022 tentang Rekam Medis.'
  }
];

export const DOKUMEN_DIMINTA_OPTIONS: string[] = [
  'Copy / Print Resume Medis Final',
  'Formulir Medis Asuransi (Isian DPJP)',
  'Surat Keterangan Medis (SKM)',
  'Visum et Repertum (VeR)',
  'Salinan Hasil Laboratorium',
  'Salinan Hasil Radiologi / EKG',
  'Surat Keterangan Rawat / Kelahiran'
];

export const PELEPASAN_MAX_HOURS = 7 * 24; // 7x24 jam = 168 jam
export const PELEPASAN_MAX_MINUTES = PELEPASAN_MAX_HOURS * 60; // 10080 menit
export const PELEPASAN_MAX_MS = PELEPASAN_MAX_HOURS * 60 * 60 * 1000;

export function calculateAgeYears(dobStr?: string, referenceDate: Date = new Date()): number | null {
  if (!dobStr || !dobStr.trim()) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  let age = referenceDate.getFullYear() - dob.getFullYear();
  const monthDiff = referenceDate.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function isPatientUnder17(dobStr?: string, manualChildFlag?: boolean, referenceDate: Date = new Date()): boolean {
  if (manualChildFlag === true) return true;
  const age = calculateAgeYears(dobStr, referenceDate);
  if (age !== null) return age < 17;
  return false;
}

export interface PersyaratanTemplateOptions {
  isPasienAnak?: boolean;
  patientDob?: string;
}

export function buildPersyaratanTemplate(
  tujuan: TujuanPelepasanInformasi,
  options?: PersyaratanTemplateOptions
): PelepasanPersyaratanItem[] {
  const isAnak = isPatientUnder17(options?.patientDob, options?.isPasienAnak);

  const identityReq = isAnak
    ? {
        label: 'Fotokopi KK atau KIA Pasien (< 17 Tahun) & KTP Penanggung Jawab / Pemohon (Tanpa KTP Pasien)',
        wajib: true
      }
    : {
        label: 'Fotokopi KTP Pasien & KTP Pemohon',
        wajib: true
      };

  const templates: Record<TujuanPelepasanInformasi, Array<{ label: string; wajib: boolean }>> = {
    Asuransi: [
      { label: 'Formulir Klaim Asuransi dari perusahaan penjamin', wajib: true },
      { label: 'Resume Medis Pasien', wajib: true },
      { label: 'Surat Kuasa bermeterai dari pasien / ahli waris (jika diwakilkan)', wajib: true },
      identityReq,
      { label: 'Kartu Kepesertaan / Nomor Polis Asuransi', wajib: false }
    ],
    SKM: [
      { label: 'Resume Medis Pasien', wajib: true },
      identityReq,
      { label: 'Surat Kuasa bermeterai (jika bukan pasien sendiri / selain orang tua anak)', wajib: false }
    ],
    'Visum et Repertum': [
      { label: 'Surat Permintaan Visum (SPV) / Surat Pengantar Resmi Kepolisian', wajib: true },
      { label: 'Kartu Tanda Anggota (KTA) / Identitas Penyidik Kepolisian', wajib: true },
      isAnak
        ? {
            label: 'Identitas Korban / Pasien Anak (< 17 Thn): KK / KIA & KTP Penanggung Jawab / Orang Tua',
            wajib: true
          }
        : {
            label: 'Identitas Korban / Pasien (KTP) & KTP Pemohon',
            wajib: true
          }
    ],
    'Rujukan / Second Opinion': [
      { label: 'Resume Medis Pasien', wajib: true },
      identityReq,
      { label: 'Surat Kuasa bermeterai (jika diwakilkan keluarga)', wajib: false },
      { label: 'Surat Pengantar Dokter / Fasyankes Tujuan (opsional)', wajib: false }
    ],
    Lainnya: [
      { label: 'Resume Medis Pasien', wajib: true },
      identityReq,
      { label: 'Surat Kuasa / Persetujuan Tertulis Pasien (jika diwakilkan)', wajib: true }
    ]
  };

  return templates[tujuan].map((item, idx) => ({
    id: `REQ-${tujuan.replace(/[^A-Z0-9]/gi, '').slice(0, 4).toUpperCase()}-${idx + 1}`,
    label: item.label,
    wajib: item.wajib,
    checked: false
  }));
}

export interface PelepasanTimeLimitInfo {
  startMs: number;
  deadlineMs: number;
  deadlineDisplay: string;
  elapsedMinutes: number;
  remainingMinutes: number;
  isExpired: boolean;
  isNearLimit: boolean;
  statusLabel: string;
}

export function getPelepasanTimeLimitStatus(
  rec: Pick<PelepasanInformasiRecord, 'tanggalPengajuan' | 'jamPengajuan' | 'createdAt' | 'statusPengajuan' | 'handedOverAt' | 'readyAt' | 'currentStage'>,
  nowMs: number = Date.now()
): PelepasanTimeLimitInfo {
  const startCandidate = rec.tanggalPengajuan
    ? new Date(`${rec.tanggalPengajuan}T${rec.jamPengajuan || '08:00'}:00`).getTime()
    : new Date(rec.createdAt).getTime();
  const startMs = Number.isFinite(startCandidate) ? startCandidate : nowMs;
  const deadlineMs = startMs + PELEPASAN_MAX_MS;

  const deadlineDate = new Date(deadlineMs);
  const deadlineDisplay = `${deadlineDate.toISOString().split('T')[0]} ${deadlineDate.toTimeString().slice(0, 5)} WIB`;

  const isCompletedOrRejected =
    rec.statusPengajuan === 'Ditolak' ||
    rec.currentStage === 'Sudah Diserahkan' ||
    rec.currentStage === 'Siap Diambil';

  const compareMs =
    isCompletedOrRejected && (rec.handedOverAt || rec.readyAt)
      ? new Date(rec.handedOverAt || rec.readyAt!).getTime()
      : nowMs;

  const safeCompareMs = Number.isFinite(compareMs) ? compareMs : nowMs;
  const elapsedMinutes = Math.max(0, Math.round((safeCompareMs - startMs) / 60000));
  const remainingMinutes = Math.max(0, Math.round((deadlineMs - safeCompareMs) / 60000));
  const isExpired = safeCompareMs > deadlineMs;
  const isNearLimit = !isExpired && remainingMinutes <= 24 * 60;

  let statusLabel = `Sisa ${formatDurationMinutes(remainingMinutes)} (dari batas 7x24 jam)`;
  if (rec.statusPengajuan === 'Ditolak') {
    statusLabel = isExpired
      ? 'Melewati batas 7x24 jam — Ditolak otomatis'
      : 'Pengajuan ditolak sebelum batas 7x24 jam';
  } else if (rec.statusPengajuan === 'Diterima' && (rec.currentStage === 'Sudah Diserahkan' || rec.currentStage === 'Siap Diambil')) {
    statusLabel = isExpired ? 'Selesai melewati 7x24 jam' : 'Selesai dalam batas 7x24 jam';
  } else if (isExpired) {
    statusLabel = 'Melewati batas 7x24 jam (168 jam) — Otomatis Ditolak';
  }

  return {
    startMs,
    deadlineMs,
    deadlineDisplay,
    elapsedMinutes,
    remainingMinutes,
    isExpired,
    isNearLimit,
    statusLabel
  };
}

export function applyAutoRejectExpiredPelepasan(
  records: PelepasanInformasiRecord[],
  nowMs: number = Date.now()
): { updated: PelepasanInformasiRecord[]; expiredCount: number } {
  let expiredCount = 0;
  const nowIso = new Date(nowMs).toISOString();

  const updated = records.map(rec => {
    if (rec.statusPengajuan !== 'Menunggu Verifikasi') return rec;
    const limitInfo = getPelepasanTimeLimitStatus(rec, nowMs);
    if (!limitInfo.isExpired) return rec;

    expiredCount += 1;
    const reason =
      'Otomatis ditolak sistem: pengajuan melebihi batas waktu 7x24 jam (168 jam) tanpa verifikasi & kelengkapan berkas.';
    return {
      ...rec,
      statusPengajuan: 'Ditolak' as const,
      currentStage: 'Ditolak' as const,
      alasanPenolakan: rec.alasanPenolakan || reason,
      trackingLogs: [
        ...(rec.trackingLogs || []),
        {
          id: `TRK-EXPIRED-${rec.id}-${nowMs}`,
          stage: 'Ditolak' as const,
          timestamp: nowIso,
          actor: 'Sistem SIMRS (Batas 7x24 Jam)',
          notes: reason
        }
      ],
      updatedAt: nowIso
    };
  });

  return { updated, expiredCount };
}

export function generateUploadToken(regNumber: string): string {
  const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `UP-${regNumber.replace(/[^A-Z0-9]/gi, '')}-${suffix}`;
}

export function getPublicAppOrigin(): string {
  if (typeof window === 'undefined') return '';
  return window.location.origin.replace(/\/+$/, '');
}

export function getPatientUploadLink(token: string, classId?: string): string {
  const safeToken = encodeURIComponent(token.trim());
  const params = new URLSearchParams();
  if (classId) params.set('classId', classId);
  const qs = params.toString() ? `?${params.toString()}` : '';
  const path = `/form-pengajuan/${safeToken}${qs}`;
  if (typeof window === 'undefined') return path;
  return `${getPublicAppOrigin()}${path}`;
}

export function getSelfPengajuanLink(classId?: string): string {
  const params = new URLSearchParams();
  if (classId) params.set('classId', classId);
  const qs = params.toString() ? `?${params.toString()}` : '';
  const path = `/form-pengajuan${qs}`;
  if (typeof window === 'undefined') return path;
  return `${getPublicAppOrigin()}${path}`;
}

export interface StandalonePortalRoute {
  isStandalone: boolean;
  uploadToken: string;
  pengajuanMode: boolean;
  classId: string;
}

export function parseStandalonePortalUrl(
  loc?: Pick<Location, 'pathname' | 'search' | 'hash'>
): StandalonePortalRoute {
  const target = loc ?? (typeof window !== 'undefined' ? window.location : null);
  if (!target) {
    return { isStandalone: false, uploadToken: '', pengajuanMode: false, classId: '' };
  }

  const pathname = (target.pathname || '').replace(/\/+$/, '');
  const pathMatch = pathname.match(/^\/(?:form-pengajuan|pengajuan-pelepasan)(?:\/([^/]+))?$/i);
  let pathToken = '';
  if (pathMatch?.[1]) {
    try {
      pathToken = decodeURIComponent(pathMatch[1]).trim();
    } catch {
      pathToken = pathMatch[1].trim();
    }
  }

  const sp = new URLSearchParams(target.search || '');
  const rawHash = (target.hash || '').replace(/^#/, '');
  let hashPathMatch: RegExpMatchArray | null = null;
  let hashParams = new URLSearchParams();

  if (rawHash) {
    const [hashPathPart, hashQueryPart] = rawHash.split('?');
    if (hashPathPart.startsWith('/')) {
      hashPathMatch = hashPathPart
        .replace(/\/+$/, '')
        .match(/^\/(?:form-pengajuan|pengajuan-pelepasan)(?:\/([^/]+))?$/i);
      if (hashQueryPart) hashParams = new URLSearchParams(hashQueryPart);
    } else if (hashPathPart.includes('=')) {
      hashParams = new URLSearchParams(rawHash);
    }
  }

  let hashToken = '';
  if (hashPathMatch?.[1]) {
    try {
      hashToken = decodeURIComponent(hashPathMatch[1]).trim();
    } catch {
      hashToken = hashPathMatch[1].trim();
    }
  }

  const rawToken = (
    pathToken ||
    sp.get('uploadToken') ||
    hashToken ||
    hashParams.get('uploadToken') ||
    ''
  ).trim();
  const isNewToken = rawToken.toUpperCase() === 'BARU';
  const uploadToken = isNewToken ? '' : rawToken;

  const pengajuanMode = Boolean(
    pathMatch ||
      hashPathMatch ||
      isNewToken ||
      sp.get('pengajuanPelepasan') === '1' ||
      sp.get('form') === 'pelepasan' ||
      sp.get('gform') === 'pelepasan' ||
      hashParams.get('pengajuanPelepasan') === '1' ||
      hashParams.get('form') === 'pelepasan' ||
      hashParams.get('gform') === 'pelepasan'
  );

  const classId = (sp.get('classId') || hashParams.get('classId') || '').trim();
  const isStandalone = Boolean(pengajuanMode || uploadToken);

  return { isStandalone, uploadToken, pengajuanMode, classId };
}

export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isGoogleFormEditUrl(raw: string): boolean {
  const normalized = normalizeExternalUrl(raw);
  return /docs\.google\.com\/forms\/d\/[^/]+\/edit/i.test(normalized);
}

export function toGoogleFormViewUrl(raw: string): string {
  const normalized = normalizeExternalUrl(raw);
  if (!normalized) return '';
  return normalized.replace(/\/edit(\?.*)?$/i, '/viewform?usp=sf_link');
}

export function formatDurationMinutes(totalMinutes: number): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) return '-';
  const rounded = Math.round(totalMinutes);
  if (rounded < 60) return `${rounded} menit`;
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours < 24) {
    return mins > 0 ? `${hours} jam ${mins} mnt` : `${hours} jam`;
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days} hari ${remHours} jam` : `${days} hari`;
}

export function calculatePelepasanDurationStats(rec: PelepasanInformasiRecord): {
  totalMinutes: number;
  doctorMinutes: number | null;
  rmMinutes: number | null;
  slaStatus: 'Sesuai SLA' | 'Mendekati Batas' | 'Melebihi SLA' | 'Ditolak';
} {
  if (rec.statusPengajuan === 'Ditolak') {
    const startMs = new Date(`${rec.tanggalPengajuan}T${rec.jamPengajuan || '08:00'}:00`).getTime();
    const endMs = new Date(rec.updatedAt || rec.createdAt).getTime();
    const mins = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs ? (endMs - startMs) / 60000 : 15;
    return { totalMinutes: Math.max(1, Math.round(mins)), doctorMinutes: null, rmMinutes: null, slaStatus: 'Ditolak' };
  }

  const startStr = `${rec.tanggalPengajuan}T${rec.jamPengajuan || '08:00'}:00`;
  const startMs = new Date(startStr).getTime();
  const endStr = rec.handedOverAt || rec.readyAt || (rec.currentStage === 'Sudah Diserahkan' ? rec.updatedAt : undefined);
  const endMs = endStr ? new Date(endStr).getTime() : Date.now();
  const totalMinutes = Number.isFinite(startMs) && Number.isFinite(endMs)
    ? Math.max(1, Math.round((endMs - startMs) / 60000))
    : 0;

  let doctorMinutes: number | null = null;
  if (rec.sentToDoctorAt) {
    const docStart = new Date(rec.sentToDoctorAt).getTime();
    const docEnd = rec.doctorCompletedAt ? new Date(rec.doctorCompletedAt).getTime() : Date.now();
    if (Number.isFinite(docStart) && Number.isFinite(docEnd) && docEnd >= docStart) {
      doctorMinutes = Math.max(1, Math.round((docEnd - docStart) / 60000));
    }
  }

  let rmMinutes: number | null = null;
  if (doctorMinutes !== null && totalMinutes >= doctorMinutes) {
    rmMinutes = totalMinutes - doctorMinutes;
  } else {
    rmMinutes = totalMinutes;
  }

  const target = rec.durasiTargetMenit || 1440;
  let slaStatus: 'Sesuai SLA' | 'Mendekati Batas' | 'Melebihi SLA' = 'Sesuai SLA';
  if (totalMinutes > target) slaStatus = 'Melebihi SLA';
  else if (totalMinutes >= target * 0.8) slaStatus = 'Mendekati Batas';

  return { totalMinutes, doctorMinutes, rmMinutes, slaStatus };
}

export const INITIAL_PELEPASAN_INFORMASI: PelepasanInformasiRecord[] = [
  {
    id: 'PI001',
    noRegister: 'PI-2026-0001',
    tanggalPengajuan: '2026-12-08',
    jamPengajuan: '09:15',
    patientId: 'P001',
    patientNoRM: '00-01-01',
    patientName: 'Tn. Ahmad Fauzi',
    patientDob: '1980-05-15',
    isPasienAnak: false,
    pemohonName: 'Ny. Siti Aminah',
    pemohonDob: '1982-04-19',
    pemohonPhone: '081288994411',
    pemohonAddress: 'Jl. Kebon Jeruk Raya No. 18, Jakarta Barat',
    hubunganDenganPasien: 'Istri',
    penanggungJawab: 'Ny. Siti Aminah',
    hubunganPenanggungJawab: 'Istri',
    tujuan: 'Asuransi',
    keperluanPermohonan: 'Klaim rawat inap asuransi Prudential atas nama Tn. Ahmad Fauzi',
    dokumenDiminta: [],
    alurProses: 'Dengan Dokter (DPJP)',
    pemohonSubmittedAt: '2026-12-08T09:18:00',
    persyaratan: [
      {
        id: 'REQ-ASUR-1',
        label: 'Formulir Klaim Asuransi dari perusahaan penjamin',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-08 09:20',
        fileName: 'Form_Klaim_Prudential_AhmadFauzi.pdf',
        fileSize: '420 KB',
        fileMimeType: 'application/pdf',
        uploadedBy: 'Pasien (Link Unggah)',
        uploadedAt: '2026-12-08 09:18',
        validationStatus: 'Diterima',
        validationNote: 'Formulir klaim lengkap dan terbaca jelas',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-08 09:20'
      },
      {
        id: 'REQ-ASUR-2',
        label: 'Resume Medis Pasien',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-08 09:20',
        validationStatus: 'Diterima',
        validationNote: 'Resume medis final terlampir',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-08 09:20'
      },
      {
        id: 'REQ-ASUR-3',
        label: 'Surat Kuasa bermeterai dari pasien / ahli waris (jika diwakilkan)',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-08 09:21',
        fileName: 'Surat_Kuasa_Bermeterai.jpg',
        fileSize: '310 KB',
        fileMimeType: 'image/jpeg',
        uploadedBy: 'Pasien (Link Unggah)',
        uploadedAt: '2026-12-08 09:18',
        validationStatus: 'Diterima',
        validationNote: 'Meterai dan tanda tangan sesuai KTP',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-08 09:21'
      },
      {
        id: 'REQ-ASUR-4',
        label: 'Fotokopi KTP Pasien & KTP Pemohon',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-08 09:22',
        fileName: 'KTP_Pasien_Pemohon.jpg',
        fileSize: '280 KB',
        fileMimeType: 'image/jpeg',
        uploadedBy: 'Petugas',
        uploadedAt: '2026-12-08 09:22',
        validationStatus: 'Diterima',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-08 09:22'
      }
    ],
    uploadToken: 'UP-PI20260001-ASX91',
    statusPengajuan: 'Diterima',
    currentStage: 'Sudah Diserahkan',
    durasiTargetMenit: 2880,
    verifiedAt: '2026-12-08T09:25:00',
    sentToDoctorAt: '2026-12-08T10:00:00',
    doctorCompletedAt: '2026-12-09T11:30:00',
    doctorName: 'dr. Andika Pratama, Sp.PD',
    readyAt: '2026-12-09T13:15:00',
    handedOverAt: '2026-12-09T14:20:00',
    petugasName: 'Dewi Lestari, A.Md.RMIK',
    catatanTambahan: 'Formulir klaim rawat inap telah diisi lengkap dan distempel basah RS.',
    trackingLogs: [
      { id: 'TRK-1', stage: 'Pengajuan Masuk', timestamp: '2026-12-08T09:15:00', actor: 'Ny. Siti Aminah', notes: 'Pengajuan klaim asuransi rawat inap' },
      { id: 'TRK-2', stage: 'Verifikasi Persyaratan', timestamp: '2026-12-08T09:25:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: '4/4 syarat diverifikasi & diterima' },
      { id: 'TRK-3', stage: 'Proses di Dokter', timestamp: '2026-12-08T10:00:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Disposisi ke dr. Andika Pratama, Sp.PD' },
      { id: 'TRK-4', stage: 'Finalisasi & Legalitas', timestamp: '2026-12-09T11:30:00', actor: 'dr. Andika Pratama, Sp.PD', notes: 'Form asuransi selesai diisi & ditandatangani DPJP' },
      { id: 'TRK-5', stage: 'Siap Diambil', timestamp: '2026-12-09T13:15:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Berkas dilegalisasi Kepala RM, pemohon dihubungi via WA' },
      { id: 'TRK-6', stage: 'Sudah Diserahkan', timestamp: '2026-12-09T14:20:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Diterima langsung oleh Ny. Siti Aminah' }
    ],
    createdAt: '2026-12-08T09:15:00',
    updatedAt: '2026-12-09T14:20:00'
  },
  {
    id: 'PI002',
    noRegister: 'PI-2026-0002',
    tanggalPengajuan: '2026-12-09',
    jamPengajuan: '10:30',
    patientId: 'P002',
    patientNoRM: '00-01-02',
    patientName: 'Ny. Siti Aminah',
    patientDob: '1988-09-12',
    isPasienAnak: false,
    pemohonName: 'Ny. Siti Aminah',
    pemohonDob: '1988-09-12',
    pemohonPhone: '081344556677',
    pemohonAddress: 'Jl. Kemanggisan Ilir No. 45, Palmerah, Jakarta Barat',
    hubunganDenganPasien: 'Pasien Sendiri',
    penanggungJawab: 'Ny. Siti Aminah',
    hubunganPenanggungJawab: 'Pasien Sendiri',
    tujuan: 'Rujukan / Second Opinion',
    keperluanPermohonan: 'Kontrol rujukan & second opinion ke Poliklinik Penyakit Dalam RSCM',
    dokumenDiminta: [],
    alurProses: 'Pre-Typing / Salinan (Tanpa Dokter)',
    persyaratan: [
      {
        id: 'REQ-RUJU-1',
        label: 'Resume Medis Pasien',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-09 10:35',
        validationStatus: 'Diterima',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-09 10:35'
      },
      {
        id: 'REQ-RUJU-2',
        label: 'Fotokopi KTP Pasien & KTP Pemohon',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-09 10:35',
        fileName: 'KTP_Siti_Aminah.jpg',
        fileSize: '215 KB',
        fileMimeType: 'image/jpeg',
        uploadedBy: 'Petugas',
        uploadedAt: '2026-12-09 10:35',
        validationStatus: 'Diterima',
        validationNote: 'Identitas sesuai data master pasien',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-09 10:35'
      },
      {
        id: 'REQ-RUJU-3',
        label: 'Surat Kuasa bermeterai (jika diwakilkan keluarga)',
        wajib: false,
        checked: false
      }
    ],
    uploadToken: 'UP-PI20260002-PRT42',
    statusPengajuan: 'Diterima',
    currentStage: 'Siap Diambil',
    durasiTargetMenit: 60,
    verifiedAt: '2026-12-09T10:36:00',
    preTypingAt: '2026-12-09T10:38:00',
    readyAt: '2026-12-09T10:55:00',
    petugasName: 'Dewi Lestari, A.Md.RMIK',
    catatanTambahan: 'Copy & cetak Resume Medis Final langsung oleh unit RM (Pre-Typing tanpa perlu tanda tangan ulang dokter).',
    trackingLogs: [
      { id: 'TRK-1', stage: 'Pengajuan Masuk', timestamp: '2026-12-09T10:30:00', actor: 'Ny. Siti Aminah', notes: 'Meminta copy Resume Medis Final untuk kontrol RSCM' },
      { id: 'TRK-2', stage: 'Verifikasi Persyaratan', timestamp: '2026-12-09T10:36:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Syarat lengkap, pengajuan diterima' },
      { id: 'TRK-3', stage: 'Proses Pre-Typing RM', timestamp: '2026-12-09T10:38:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Salinan resume medis final dicetak langsung (tanpa antrean DPJP)' },
      { id: 'TRK-4', stage: 'Siap Diambil', timestamp: '2026-12-09T10:55:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Selesai dalam 25 menit, siap diserahkan di loket RM' }
    ],
    createdAt: '2026-12-09T10:30:00',
    updatedAt: '2026-12-09T10:55:00'
  },
  {
    id: 'PI003',
    noRegister: 'PI-2026-0003',
    tanggalPengajuan: '2026-12-10',
    jamPengajuan: '08:05',
    patientId: 'P003',
    patientNoRM: '00-01-03',
    patientName: 'An. Rizky Ramadhan',
    patientDob: '2016-05-12',
    isPasienAnak: true,
    pemohonName: 'Tn. Hendra Wijaya',
    pemohonDob: '1979-11-03',
    pemohonPhone: '081577889900',
    pemohonAddress: 'Jl. Arjuna Selatan No. 12, Jakarta Barat',
    hubunganDenganPasien: 'Orang Tua',
    penanggungJawab: 'Tn. Hendra Wijaya',
    hubunganPenanggungJawab: 'Orang Tua',
    tujuan: 'SKM',
    keperluanPermohonan: 'Surat Keterangan Medis anak (< 17 tahun) untuk keperluan izin sekolah',
    dokumenDiminta: [],
    alurProses: 'Dengan Dokter (DPJP)',
    persyaratan: [
      {
        id: 'REQ-SKM-1',
        label: 'Resume Medis Pasien',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-10 08:12',
        validationStatus: 'Diterima',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-10 08:12'
      },
      {
        id: 'REQ-SKM-2',
        label: 'Fotokopi KK atau KIA Pasien (< 17 Tahun) & KTP Penanggung Jawab / Pemohon (Tanpa KTP Pasien)',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-10 08:12',
        validationStatus: 'Diterima',
        validatedBy: 'Dewi Lestari, A.Md.RMIK',
        validatedAt: '2026-12-10 08:12'
      },
      {
        id: 'REQ-SKM-3',
        label: 'Surat Kuasa bermeterai (jika bukan pasien sendiri / selain orang tua anak)',
        wajib: false,
        checked: false
      }
    ],
    uploadToken: 'UP-PI20260003-SKM18',
    statusPengajuan: 'Diterima',
    currentStage: 'Proses di Dokter',
    durasiTargetMenit: 1440,
    verifiedAt: '2026-12-10T08:15:00',
    sentToDoctorAt: '2026-12-10T08:30:00',
    doctorName: 'dr. Ratna Sari, Sp.A',
    petugasName: 'Dewi Lestari, A.Md.RMIK',
    catatanTambahan: 'SKM pasien anak (< 17 tahun) menggunakan KK/KIA pasien dan KTP orang tua/penanggung jawab.',
    trackingLogs: [
      { id: 'TRK-1', stage: 'Pengajuan Masuk', timestamp: '2026-12-10T08:05:00', actor: 'Tn. Hendra Wijaya', notes: 'Pengajuan Surat Keterangan Medis anak' },
      { id: 'TRK-2', stage: 'Verifikasi Persyaratan', timestamp: '2026-12-10T08:15:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Resume medis & KK/KIA anak + KTP orang tua lengkap' },
      { id: 'TRK-3', stage: 'Proses di Dokter', timestamp: '2026-12-10T08:30:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Diserahkan ke poli anak untuk pengisian & TTD DPJP' }
    ],
    createdAt: '2026-12-10T08:05:00',
    updatedAt: '2026-12-10T08:30:00'
  },
  {
    id: 'PI004',
    noRegister: 'PI-2026-0004',
    tanggalPengajuan: '2026-12-09',
    jamPengajuan: '14:10',
    patientId: 'P004',
    patientNoRM: '00-01-04',
    patientName: 'Tn. Budi Santoso',
    patientDob: '1976-02-18',
    isPasienAnak: false,
    pemohonName: 'Briptu Andi Kurniawan',
    pemohonDob: '1993-07-21',
    pemohonPhone: '081900112233',
    pemohonAddress: 'Polsek Kebon Jeruk, Jakarta Barat',
    hubunganDenganPasien: 'Penyidik Kepolisian',
    penanggungJawab: 'Briptu Andi Kurniawan (Polsek Kebon Jeruk)',
    hubunganPenanggungJawab: 'Penyidik Kepolisian',
    tujuan: 'Visum et Repertum',
    keperluanPermohonan: 'Keperluan penyidikan laporan polisi kasus kecelakaan/penganiayaan IGD',
    dokumenDiminta: [],
    alurProses: 'Dengan Dokter (DPJP)',
    persyaratan: [
      {
        id: 'REQ-VISU-1',
        label: 'Surat Permintaan Visum (SPV) / Surat Pengantar Resmi Kepolisian',
        wajib: true,
        checked: false
      },
      {
        id: 'REQ-VISU-2',
        label: 'Kartu Tanda Anggota (KTA) / Identitas Penyidik Kepolisian',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-09 14:15'
      },
      {
        id: 'REQ-VISU-3',
        label: 'Identitas Korban / Pasien (KTP) & KTP Pemohon',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-09 14:15'
      }
    ],
    uploadToken: 'UP-PI20260004-VER77',
    statusPengajuan: 'Ditolak',
    alasanPenolakan: 'Surat Permintaan Visum (SPV) resmi bernomor registrasi kepolisian belum dilampirkan.',
    currentStage: 'Ditolak',
    durasiTargetMenit: 4320,
    petugasName: 'Dewi Lestari, A.Md.RMIK',
    catatanTambahan: 'Pemohon diminta mengunggah atau membawa fisik Surat Permintaan Visum (SPV) terlebih dahulu.',
    trackingLogs: [
      { id: 'TRK-1', stage: 'Pengajuan Masuk', timestamp: '2026-12-09T14:10:00', actor: 'Briptu Andi Kurniawan', notes: 'Permintaan Visum et Repertum IGD' },
      { id: 'TRK-2', stage: 'Ditolak', timestamp: '2026-12-09T14:22:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Ditolak sementara: Surat Pengantar / SPV resmi kepolisian belum dilampirkan.' }
    ],
    createdAt: '2026-12-09T14:10:00',
    updatedAt: '2026-12-09T14:22:00'
  }
];
