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
    defaultTargetMenit: 2880, // 2 hari kerja
    description: 'Pengisian formulir medis asuransi oleh DPJP & lampiran resume medis.'
  },
  {
    value: 'SKM',
    label: 'SKM (Surat Keterangan Medis)',
    defaultAlur: 'Dengan Dokter (DPJP)',
    defaultTargetMenit: 1440, // 1 hari kerja
    description: 'Surat keterangan medis resmi ditandatangani dokter pemeriksa / DPJP.'
  },
  {
    value: 'Visum et Repertum',
    label: 'Visum et Repertum (VeR)',
    defaultAlur: 'Dengan Dokter (DPJP)',
    defaultTargetMenit: 4320, // 3 hari kerja
    description: 'Keterangan tertulis dokter atas dasar pemeriksaan forensik/medis sesuai SPV Polri.'
  },
  {
    value: 'Rujukan / Second Opinion',
    label: 'Rujukan / Second Opinion (Salinan Rekam Medis)',
    defaultAlur: 'Pre-Typing / Salinan (Tanpa Dokter)',
    defaultTargetMenit: 60, // 60 menit (pre-typing / copy)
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

export function buildPersyaratanTemplate(tujuan: TujuanPelepasanInformasi): PelepasanPersyaratanItem[] {
  const templates: Record<TujuanPelepasanInformasi, Array<{ label: string; wajib: boolean }>> = {
    Asuransi: [
      { label: 'Formulir Klaim Asuransi dari perusahaan penjamin', wajib: true },
      { label: 'Surat Kuasa bermeterai dari pasien / ahli waris (jika diwakilkan)', wajib: true },
      { label: 'Fotokopi KTP Pasien & KTP Pemohon', wajib: true },
      { label: 'Kartu Kepesertaan / Nomor Polis Asuransi', wajib: false }
    ],
    SKM: [
      { label: 'Surat Permohonan Tertulis Pemohon / Instansi', wajib: true },
      { label: 'Fotokopi KTP Pasien & KTP Pemohon', wajib: true },
      { label: 'Surat Kuasa bermeterai (jika bukan pasien sendiri)', wajib: false },
      { label: 'Kartu Identitas Berobat / No. Rekam Medis Pasien', wajib: true }
    ],
    'Visum et Repertum': [
      { label: 'Surat Permintaan Visum (SPV) / Surat Pengantar Resmi Kepolisian', wajib: true },
      { label: 'Kartu Tanda Anggota (KTA) / Identitas Penyidik Kepolisian', wajib: true },
      { label: 'Identitas Korban / Pasien (KTP / KK / Gelang Pasien)', wajib: true }
    ],
    'Rujukan / Second Opinion': [
      { label: 'Fotokopi KTP Pasien & KTP Pemohon', wajib: true },
      { label: 'Surat Kuasa bermeterai (jika diwakilkan keluarga)', wajib: false },
      { label: 'Surat Pengantar Dokter / Fasyankes Tujuan (opsional)', wajib: false }
    ],
    Lainnya: [
      { label: 'Surat Permohonan Resmi yang menjelaskan tujuan penggunaan informasi', wajib: true },
      { label: 'Fotokopi KTP Pasien & KTP Pemohon', wajib: true },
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

export function generateUploadToken(regNumber: string): string {
  const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `UP-${regNumber.replace(/[^A-Z0-9]/gi, '')}-${suffix}`;
}

export function getPatientUploadLink(token: string): string {
  if (typeof window === 'undefined') return `?uploadToken=${encodeURIComponent(token)}`;
  const url = new URL(window.location.href);
  url.search = `?uploadToken=${encodeURIComponent(token)}`;
  url.hash = '';
  return url.toString();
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
    pemohonName: 'Ny. Siti Aminah',
    pemohonDob: '1982-04-19',
    pemohonPhone: '081288994411',
    pemohonAddress: 'Jl. Kebon Jeruk Raya No. 18, Jakarta Barat',
    hubunganDenganPasien: 'Istri',
    tujuan: 'Asuransi',
    dokumenDiminta: ['Formulir Medis Asuransi (Isian DPJP)', 'Copy / Print Resume Medis Final'],
    alurProses: 'Dengan Dokter (DPJP)',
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
        id: 'REQ-ASUR-3',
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
      },
      {
        id: 'REQ-ASUR-4',
        label: 'Kartu Kepesertaan / Nomor Polis Asuransi',
        wajib: false,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-08 09:22'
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
    pemohonName: 'Ny. Siti Aminah',
    pemohonDob: '1988-09-12',
    pemohonPhone: '081344556677',
    pemohonAddress: 'Jl. Kemanggisan Ilir No. 45, Palmerah, Jakarta Barat',
    hubunganDenganPasien: 'Pasien Sendiri',
    tujuan: 'Rujukan / Second Opinion',
    dokumenDiminta: ['Copy / Print Resume Medis Final', 'Salinan Hasil Laboratorium', 'Salinan Hasil Radiologi / EKG'],
    alurProses: 'Pre-Typing / Salinan (Tanpa Dokter)',
    persyaratan: [
      {
        id: 'REQ-RUJU-1',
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
        id: 'REQ-RUJU-2',
        label: 'Surat Kuasa bermeterai (jika diwakilkan keluarga)',
        wajib: false,
        checked: false
      },
      {
        id: 'REQ-RUJU-3',
        label: 'Surat Pengantar Dokter / Fasyankes Tujuan (opsional)',
        wajib: false,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-09 10:36'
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
    pemohonName: 'Tn. Hendra Wijaya',
    pemohonDob: '1979-11-03',
    pemohonPhone: '081577889900',
    pemohonAddress: 'Jl. Arjuna Selatan No. 12, Jakarta Barat',
    hubunganDenganPasien: 'Orang Tua',
    tujuan: 'SKM',
    dokumenDiminta: ['Surat Keterangan Medis (SKM)'],
    alurProses: 'Dengan Dokter (DPJP)',
    persyaratan: [
      {
        id: 'REQ-SKM-1',
        label: 'Surat Permohonan Tertulis Pemohon / Instansi',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-10 08:12'
      },
      {
        id: 'REQ-SKM-2',
        label: 'Fotokopi KTP Pasien & KTP Pemohon',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-10 08:12'
      },
      {
        id: 'REQ-SKM-3',
        label: 'Surat Kuasa bermeterai (jika bukan pasien sendiri)',
        wajib: false,
        checked: false
      },
      {
        id: 'REQ-SKM-4',
        label: 'Kartu Identitas Berobat / No. Rekam Medis Pasien',
        wajib: true,
        checked: true,
        checkedBy: 'Dewi Lestari, A.Md.RMIK',
        checkedAt: '2026-12-10 08:13'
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
    catatanTambahan: 'SKM untuk keperluan izin sekolah/keperluan medis anak, sedang menunggu tanda tangan dr. Ratna Sari, Sp.A.',
    trackingLogs: [
      { id: 'TRK-1', stage: 'Pengajuan Masuk', timestamp: '2026-12-10T08:05:00', actor: 'Tn. Hendra Wijaya', notes: 'Pengajuan Surat Keterangan Medis anak' },
      { id: 'TRK-2', stage: 'Verifikasi Persyaratan', timestamp: '2026-12-10T08:15:00', actor: 'Dewi Lestari, A.Md.RMIK', notes: 'Persyaratan wajib lengkap' },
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
    pemohonName: 'Briptu Andi Kurniawan',
    pemohonDob: '1993-07-21',
    pemohonPhone: '081900112233',
    pemohonAddress: 'Polsek Kebon Jeruk, Jakarta Barat',
    hubunganDenganPasien: 'Penyidik Kepolisian',
    tujuan: 'Visum et Repertum',
    dokumenDiminta: ['Visum et Repertum (VeR)'],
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
        label: 'Identitas Korban / Pasien (KTP / KK / Gelang Pasien)',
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
