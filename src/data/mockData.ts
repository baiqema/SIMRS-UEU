import {
  User, Role, Patient, Registration, GeneralConsent, MedicalRecord,
  CPPT, InformedConsent, Coding, Claim, Billing, PharmacyRecord, LabRecord,
  RadiologyRecord, ICD10, ICD9CM, Bed, AuditEntry, DokumenBerkas, AsuhanKeperawatan,
  ResumeMedis, SimClass
} from '../types';

export const INITIAL_CLASSES: SimClass[] = [
  {
    id: 'RMIK-2024-A',
    name: 'RMIK 2024 - Kelas A (Reguler Pagi)',
    dosenId: 'U008',
    dosenName: 'Dr. Wati Susanti, M.Kes',
    semester: 'Ganjil 2026/2027',
    academicYear: '2026/2027',
    createdAt: '2026-08-01',
    active: true,
    description: 'Sistem SIMRS Simulasi Kelas RMIK Angkatan 2024 Pagi'
  },
  {
    id: 'RMIK-2024-B',
    name: 'RMIK 2024 - Kelas B (Reguler Sore)',
    dosenId: 'U008',
    dosenName: 'Dr. Wati Susanti, M.Kes',
    semester: 'Ganjil 2026/2027',
    academicYear: '2026/2027',
    createdAt: '2026-08-01',
    active: true,
    description: 'Sistem SIMRS Simulasi Kelas RMIK Angkatan 2024 Sore'
  },
  {
    id: 'SIMULASI-UTAMA',
    name: 'Simulasi RS RMIK Utama (Benchmark)',
    dosenId: 'U001',
    dosenName: 'Super Administrator',
    semester: 'All Period',
    academicYear: '2026',
    createdAt: '2026-01-01',
    active: true,
    description: 'Lingkungan Induk Praktikum Simulasi Rumah Sakit RMIK'
  }
];

export const INITIAL_USERS: User[] = [
  { id: 'U001', username: 'admin', password: 'admin123', name: 'Super Administrator', roleId: 'R01', active: true, classId: 'SIMULASI-UTAMA' },
  { id: 'U008', username: 'dosen', password: 'dosen123', name: 'Dr. Wati Susanti, M.Kes (Dosen RMIK)', roleId: 'R03', active: true, classId: 'RMIK-2024-A' },
  { id: 'U008B', username: 'dsn.dr.wati', password: 'dosen123', name: 'Dr. Wati Susanti, M.Kes (Dosen RMIK)', roleId: 'R03', active: true, classId: 'RMIK-2024-A' },
  
  // Mahasiswa RMIK Kategori
  { id: 'U007_PENDAFTARAN', username: 'mhs.pendaftaran', password: 'pendaftaran123', name: 'Mahasiswa RMIK - Pendaftaran & VClaim', roleId: 'R07', active: true, classId: 'RMIK-2024-A', nim: '20240306001', tempPassword: 'pendaftaran123' },
  { id: 'U007_KEPERAWATAN', username: 'mhs.keperawatan', password: 'keperawatan123', name: 'Mahasiswa RMIK - Keperawatan & Asuhan', roleId: 'R14', active: true, classId: 'RMIK-2024-A', nim: '20240306002', tempPassword: 'keperawatan123' },
  { id: 'U007_PERAWAT', username: 'mhs.perawat', password: 'perawat123', name: 'Mahasiswa RMIK - Perawat & Triase', roleId: 'R06', active: true, classId: 'RMIK-2024-A', nim: '20240306003', tempPassword: 'perawat123' },
  { id: 'U007_KODING', username: 'mhs.koding', password: 'koding123', name: 'Mahasiswa RMIK - Koding & Casemix', roleId: 'R09', active: true, classId: 'RMIK-2024-A', nim: '20240306044', tempPassword: 'koding123' },
  { id: 'U007_PELAPORAN', username: 'mhs.pelaporan', password: 'pelaporan123', name: 'Mahasiswa RMIK - Pelaporan & Statistik', roleId: 'R13', active: true, classId: 'RMIK-2024-A', nim: '20240306005', tempPassword: 'pelaporan123' },
  { id: 'U007_RME', username: 'mhs.rme', password: 'rme123', name: 'Mahasiswa RMIK - Rekam Medis & CPPT', roleId: 'R08', active: true, classId: 'RMIK-2024-A', nim: '20240306006', tempPassword: 'rme123' },
  { id: 'U007_UMUM', username: 'mhs.umum', password: 'mhs123', name: 'Mahasiswa RMIK - Umum (All Modul)', roleId: 'R04', active: true, classId: 'RMIK-2024-A', nim: '20240306007', tempPassword: 'mhs123' },
  { id: 'U007', username: 'mahasiswa', password: 'mhs123', name: 'Mahasiswa SIMRS (All Modul)', roleId: 'R04', active: true, classId: 'RMIK-2024-A', nim: '20240306008', tempPassword: 'mhs123' },
  { id: 'U007B', username: 'mhs.john', password: 'mhs123', name: 'Mahasiswa RMIK Esa Unggul', roleId: 'R04', active: true, classId: 'RMIK-2024-A', nim: '20240306009', tempPassword: 'mhs123' },
  { id: 'U_20240306044', username: '20240306044', password: 'mhs123', name: 'Anwar Baskoro (20240306044)', roleId: 'R04', active: true, classId: 'RMIK-2024-A', nim: '20240306044', tempPassword: 'mhs123' },

  { id: 'U002', username: 'dr.sari', password: 'dokter123', name: 'dr. Sari Dewi, Sp.PD', roleId: 'R05', active: true },
  { id: 'U002_BEDAH', username: 'dr.ahmad', password: 'dokter123', name: 'dr. Ahmad Fauzi, Sp.B', roleId: 'R05', active: true },
  { id: 'U002_ANAK', username: 'dr.maya', password: 'dokter123', name: 'dr. Maya Indriani, Sp.A', roleId: 'R05', active: true },
  { id: 'U002_OBGYN', username: 'dr.rizky', password: 'dokter123', name: 'dr. Rizky Pratama, Sp.OG', roleId: 'R05', active: true },
  { id: 'U002_JANTUNG', username: 'dr.bambang', password: 'dokter123', name: 'dr. Bambang Sutrisno, Sp.JP', roleId: 'R05', active: true },
  { id: 'U002_SARAF', username: 'dr.hendra', password: 'dokter123', name: 'dr. Hendra Setiawan, Sp.S', roleId: 'R05', active: true },
  { id: 'U002_MATA', username: 'dr.anita', password: 'dokter123', name: 'dr. Anita Wijaya, Sp.M', roleId: 'R05', active: true },
  { id: 'U002_THT', username: 'dr.farida', password: 'dokter123', name: 'dr. Farida Rahmawati, Sp.THT-KL', roleId: 'R05', active: true },
  { id: 'U002_GIGI', username: 'drg.silvia', password: 'dokter123', name: 'drg. Silvia Anggraini, Sp.KG', roleId: 'R05', active: true },
  { id: 'U002_IGD', username: 'dr.tri', password: 'dokter123', name: 'dr. Tri Wahyuni (Dokter Umum IGD)', roleId: 'R05', active: true },
  { id: 'U002_UMUM', username: 'dr.denny', password: 'dokter123', name: 'dr. Denny Chandra (Dokter Umum Ralan)', roleId: 'R05', active: true },
  { id: 'U003', username: 'ns.budi', password: 'perawat123', name: 'Ns. Budi Hartono, S.Kep', roleId: 'R06', active: true },
  { id: 'U004', username: 'reg.rina', password: 'reg123', name: 'Rina Wulandari, A.Md', roleId: 'R07', active: true },
  { id: 'U005', username: 'rm.ana', password: 'rm123', name: 'Ana Ratnasari, S.IKM', roleId: 'R08', active: true },
  { id: 'U006', username: 'coder.dina', password: 'coder123', name: 'Dina Permata, A.Md', roleId: 'R09', active: true },
  { id: 'U009', username: 'lab.wati', password: 'lab123', name: 'Wati Laboratorium, A.Md', roleId: 'R02', active: true },
  { id: 'U010', username: 'kepala.rm', password: 'kepala123', name: 'Drs. Hendra Kusuma, M.Kes', roleId: 'R12', active: true },
  { id: 'U011', username: 'farmasi.adi', password: 'farmasi123', name: 'Adi Nugroho, S.Farm', roleId: 'R10', active: true },
  { id: 'U012', username: 'rad.siti', password: 'rad123', name: 'Siti Aminah, A.Md.Rad', roleId: 'R02', active: true },
  { id: 'U013', username: 'klaim.budi', password: 'klaim123', name: 'Budi Setiawan, A.Md', roleId: 'R11', active: true },
  { id: 'U014', username: 'keu.yuli', password: 'keu123', name: 'Yuliana Dewi, S.E', roleId: 'R10', active: true },
  { id: 'U015', username: 'laporan.rina', password: 'laporan123', name: 'Rina Fitriani, S.IKM', roleId: 'R13', active: true },
];

export const INITIAL_ROLES: Role[] = [
  { id: 'R01', name: 'Super Admin', access: ['all'] },
  { id: 'R02', name: 'Laboran/Radiologi', access: ['dashboard', 'laboratorium', 'radiologi', 'audit'] },
  { 
    id: 'R03', 
    name: 'Dosen', 
    access: [
      'dashboard', 'portal', 'pendaftaran', 'generalconsent', 'rekammedis', 'cppt', 
      'keperawatan', 'informedconsent', 'resumemedis', 'pelepasaninformasi', 'farmasi', 'laboratorium', 
      'radiologi', 'coding', 'klaim', 'pelaporan', 'billing', 'pembayaran', 
      'audit', 'logaktivitas', 'manajemenuser'
    ] 
  },
  { id: 'R04', name: 'Mahasiswa (All Modul)', access: ['all'] },
  { id: 'R05', name: 'Dokter', access: ['dashboard', 'rekammedis', 'cppt', 'informedconsent', 'resumemedis', 'pelepasaninformasi', 'laboratorium', 'radiologi'] },
  { id: 'R06', name: 'Mahasiswa Perawat', access: ['dashboard', 'rekammedis', 'cppt', 'keperawatan', 'informedconsent', 'resumemedis', 'laboratorium', 'radiologi'] },
  { id: 'R07', name: 'Mahasiswa Pendaftaran', access: ['dashboard', 'pendaftaran', 'kunjungan', 'indekspasien', 'generalconsent', 'pelepasaninformasi', 'vclaim', 'sep', 'rekammedis'] },
  { id: 'R08', name: 'Petugas Rekam Medis', access: ['dashboard', 'rekammedis', 'cppt', 'resumemedis', 'pelepasaninformasi', 'coding', 'pelaporan'] },
  { 
    id: 'R09', 
    name: 'Mahasiswa Coding', 
    access: [
      'dashboard', 'coding', 'klaim', 'eklaim', 
      'rekammedis', 'cppt', 'resumemedis', 'pelepasaninformasi', 'informedconsent', 'generalconsent', 
      'farmasi', 'laboratorium', 'radiologi', 'pelaporan'
    ] 
  },
  { id: 'R10', name: 'Keuangan/Farmasi', access: ['dashboard', 'billing', 'pembayaran', 'farmasi'] },
  { id: 'R11', name: 'Petugas Klaim BPJS', access: ['dashboard', 'klaim', 'coding', 'billing', 'pelepasaninformasi'] },
  { id: 'R12', name: 'Kepala Rekam Medis', access: ['dashboard', 'rekammedis', 'pelepasaninformasi', 'coding', 'pelaporan', 'audit', 'manajemenuser'] },
  { id: 'R13', name: 'Mahasiswa Pelaporan', access: ['dashboard', 'pelaporan', 'pelepasaninformasi', 'audit'] },
  { id: 'R14', name: 'Mahasiswa Keperawatan', access: ['dashboard', 'rekammedis', 'cppt', 'keperawatan', 'resumemedis'] },
];

export const INITIAL_DOKUMEN_BERKAS: DokumenBerkas[] = [
  {
    id: 'DOC001',
    patientId: 'P001',
    regId: 'REG001',
    type: 'Radiologi',
    title: 'Hasil Foto Thorax PA Pasien',
    filename: 'Thorax_PA_P001_2026.pdf',
    fileSize: '2.4 MB',
    uploadedBy: 'Dr. Wati Susanti, M.Kes',
    uploadedRole: 'Dosen RMIK',
    uploadedAt: '2026-08-28 10:30',
    notes: 'Kardiomegali ringan dengan CTR 54%, sinus kostofrenikus tajam.'
  },
  {
    id: 'DOC002',
    patientId: 'P002',
    regId: 'REG002',
    type: 'Hasil Laboratorium',
    title: 'Pemeriksaan Darah Lengkap & Troponin T',
    filename: 'Lab_Troponin_T_P002.pdf',
    fileSize: '1.1 MB',
    uploadedBy: 'Dr. Wati Susanti, M.Kes',
    uploadedRole: 'Dosen RMIK',
    uploadedAt: '2026-08-29 14:15',
    notes: 'Troponin T positif 0.85 ng/mL, indikasi ACS / NSTEMI.'
  },
  {
    id: 'DOC003',
    patientId: 'P001',
    regId: 'REG001',
    type: 'CPPT',
    title: 'Lembar Terintegrasi CPPT & Catatan Klinis',
    filename: 'CPPT_Terintegrasi_P001.pdf',
    fileSize: '850 KB',
    uploadedBy: 'Dr. Wati Susanti, M.Kes',
    uploadedRole: 'Dosen RMIK',
    uploadedAt: '2026-08-30 09:00',
    notes: 'Catatan perkembangan terintegrasi DPJP & PPA.'
  }
];

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'P001',
    noRM: '000001',
    nik: '3174011505920001',
    name: 'Tn. Ahmad Fauzi',
    motherName: 'Hj. Rohmah',
    birthPlace: 'Jakarta',
    dob: '1992-05-15',
    gender: 'M',
    religion: 'Islam',
    ethnicity: 'Betawi',
    language: 'Indonesia & Betawi',
    education: '6: S1',
    occupation: '4: Pegawai Swasta/Wirausaha',
    maritalStatus: '2: Kawin',
    address: 'Jl. Kebon Jeruk Raya No. 45, Jakarta Barat',
    rt: '004',
    rw: '007',
    postalCode: '11510',
    phone: '081234567890',
    homePhone: '0215361234',
    bloodType: 'O',
    allergy: 'Penisilin',
    insuranceType: 'BPJS',
    noBPJS: '0001234567891',
    bpjsStatus: 'Aktif',
    bpjsClass: 'Kelas 1',
    country: 'INDONESIA',
    province: 'DKI JAKARTA',
    regency: 'KOTA JAKARTA BARAT',
    district: 'KEBON JERUK',
    subDistrict: 'DURI KEPA',
    addressStreet: 'Jl. Kebon Jeruk Raya No. 45',
    guarantor: {
      name: 'Siti Rahma',
      phone: '081234567891',
      relation: 'Suami/Istri',
      addressStreet: 'Jl. Kebon Jeruk Raya No. 45'
    }
  },
  {
    id: 'P002',
    noRM: '000002',
    nik: '3174022408850002',
    name: 'Ny. Siti Rahma',
    motherName: 'Aminah Putri',
    birthPlace: 'Bandung',
    dob: '1985-08-24',
    gender: 'F',
    religion: 'Islam',
    ethnicity: 'Sunda',
    language: 'Indonesia & Sunda',
    education: '4: D1-D3 sederajat',
    occupation: '4: Pegawai Swasta/Wirausaha',
    maritalStatus: '2: Kawin',
    address: 'Jl. Palmerah Barat No. 12, Jakarta Barat',
    rt: '002',
    rw: '005',
    postalCode: '11480',
    phone: '081398765432',
    bloodType: 'A',
    allergy: 'Tidak Ada',
    insuranceType: 'BPJS',
    noBPJS: '0001234567892',
    bpjsStatus: 'Aktif',
    bpjsClass: 'Kelas 2',
    country: 'INDONESIA',
    province: 'DKI JAKARTA',
    regency: 'KOTA JAKARTA BARAT',
    district: 'PALMERAH',
    subDistrict: 'PALMERAH',
    addressStreet: 'Jl. Palmerah Barat No. 12',
    guarantor: {
      name: 'Ahmad Fauzi',
      phone: '081234567890',
      relation: 'Suami/Istri',
      addressStreet: 'Jl. Palmerah Barat No. 12'
    }
  },
  {
    id: 'P003',
    noRM: '000003',
    nik: '3174031003780003',
    name: 'Tn. Budi Santoso',
    motherName: 'Sri Wahyuni',
    birthPlace: 'Semarang',
    dob: '1978-03-10',
    gender: 'M',
    religion: 'Islam',
    ethnicity: 'Jawa',
    language: 'Indonesia & Jawa',
    education: '6: S1',
    occupation: '1: PNS',
    maritalStatus: '2: Kawin',
    address: 'Jl. Kemanggisan Utama No. 8, Jakarta Barat',
    rt: '001',
    rw: '003',
    postalCode: '11480',
    phone: '085611223344',
    bloodType: 'B',
    allergy: 'Sulfa',
    insuranceType: 'Umum',
    noBPJS: '',
    country: 'INDONESIA',
    province: 'DKI JAKARTA',
    regency: 'KOTA JAKARTA BARAT',
    district: 'PALMERAH',
    subDistrict: 'KEMANGGISAN',
    addressStreet: 'Jl. Kemanggisan Utama No. 8'
  },
  {
    id: 'P004',
    noRM: '000004',
    nik: '3174041812180004',
    name: 'An. Rizky Pratama',
    motherName: 'Ratna Sari',
    birthPlace: 'Jakarta',
    dob: '2018-12-18',
    gender: 'M',
    religion: 'Islam',
    ethnicity: 'Betawi',
    language: 'Bahasa Indonesia',
    education: '1: SD',
    occupation: '0: Tidak bekerja',
    maritalStatus: '1: Belum Kawin',
    address: 'Jl. Arjuna Utara No. 9, Jakarta Barat',
    rt: '003',
    rw: '002',
    postalCode: '11510',
    phone: '081299887766',
    bloodType: 'AB',
    allergy: 'Tidak Ada',
    insuranceType: 'BPJS',
    noBPJS: '0001234567894',
    bpjsStatus: 'Tidak Aktif',
    bpjsClass: 'Kelas 3',
    bpjsNotes: 'Tunggakan Iuran 2 Bulan (Non-Aktif sejak 01/08/2026)',
    country: 'INDONESIA',
    province: 'DKI JAKARTA',
    regency: 'KOTA JAKARTA BARAT',
    district: 'KEBON JERUK',
    subDistrict: 'DURI KEPA',
    addressStreet: 'Jl. Arjuna Utara No. 9',
    guarantor: {
      name: 'Hendra Pratama',
      phone: '081299887766',
      relation: 'Orang Tua'
    }
  },
  {
    id: 'P005',
    noRM: '000005',
    nik: '3174052506950005',
    name: 'Ny. Dewi Lestari',
    motherName: 'Endang Susilowati',
    birthPlace: 'Surabaya',
    dob: '1995-06-25',
    gender: 'F',
    religion: 'Islam',
    ethnicity: 'Jawa',
    language: 'Indonesia & Jawa',
    education: '6: S1',
    occupation: '3: BUMN',
    maritalStatus: '2: Kawin',
    address: 'Jl. Tomang Raya No. 18, Jakarta Barat',
    rt: '005',
    rw: '004',
    postalCode: '11440',
    phone: '087812345678',
    bloodType: 'O',
    allergy: 'Debu',
    insuranceType: 'BPJS',
    noBPJS: '0001234567895',
    bpjsStatus: 'Aktif',
    bpjsClass: 'Kelas 1',
    country: 'INDONESIA',
    province: 'DKI JAKARTA',
    regency: 'KOTA JAKARTA BARAT',
    district: 'GROGOL PETAMBURAN',
    subDistrict: 'TOMANG',
    addressStreet: 'Jl. Tomang Raya No. 18'
  }
];

const getTodayDateStr = () => new Date().toISOString().split('T')[0];

export const INITIAL_REGISTRATIONS: Registration[] = [
  {
    id: 'REG001',
    patientId: 'P001',
    date: getTodayDateStr(),
    registrationTime: '08.15',
    type: 'Rawat Jalan',
    poli: 'Poli Penyakit Dalam',
    dpjp: 'U002',
    status: 'Siap Diperiksa',
    examinationStatus: 'Siap Diperiksa',
    sepNo: '0010R0010826V000001',
    room: null,
    potensiFragmentasi: true,
    fragmentasiReason: 'Kunjungan ulang ke Poli Penyakit Dalam dalam selang 30 hari sejak riwayat pengobatan sebelumnya (REG006).'
  },
  {
    id: 'REG002',
    patientId: 'P002',
    date: getTodayDateStr(),
    registrationTime: '08.30',
    type: 'IGD',
    poli: 'IGD',
    dpjp: 'U002',
    status: 'Siap Diperiksa',
    examinationStatus: 'Siap Diperiksa',
    sepNo: '0010R0010826V000002',
    room: 'IGD-01'
  },
  {
    id: 'REG003',
    patientId: 'P005',
    date: getTodayDateStr(),
    registrationTime: '09.00',
    type: 'Rawat Inap',
    poli: 'Rawat Inap Melati',
    dpjp: 'U002',
    status: 'Selesai Diperiksa',
    examinationStatus: 'Selesai Diperiksa',
    sepNo: '0010R0010826V000003',
    room: 'VVIP-201'
  },
  {
    id: 'REG004',
    patientId: 'P003',
    date: getTodayDateStr(),
    registrationTime: '09.15',
    type: 'Rawat Jalan',
    poli: 'Poli Jantung & Pembuluh Darah',
    dpjp: 'U002',
    status: 'Siap Diperiksa',
    examinationStatus: 'Siap Diperiksa',
    sepNo: '0010R0010826V000004',
    room: null
  },
  {
    id: 'REG005',
    patientId: 'P004',
    date: getTodayDateStr(),
    registrationTime: '09.30',
    type: 'IGD',
    poli: 'IGD',
    dpjp: 'U002',
    status: 'Selesai Diperiksa',
    examinationStatus: 'Selesai Diperiksa',
    sepNo: '0010R0010826V000005',
    room: 'IGD-02'
  },
  {
    id: 'REG006',
    patientId: 'P001',
    date: '2026-09-11',
    registrationTime: '10.00',
    type: 'Rawat Jalan',
    poli: 'Poli Penyakit Dalam',
    dpjp: 'U002',
    status: 'Selesai Diperiksa',
    examinationStatus: 'Selesai Diperiksa',
    sepNo: '0010R0010826V000006',
    room: null
  },
  {
    id: 'REG007',
    patientId: 'P002',
    date: '2026-09-11',
    registrationTime: '10.30',
    type: 'Rawat Jalan',
    poli: 'Poli Jantung & Pembuluh Darah',
    dpjp: 'U002',
    status: 'Selesai Diperiksa',
    examinationStatus: 'Selesai Diperiksa',
    sepNo: '0010R0010826V000007',
    room: null
  }
];

export const INITIAL_GENERAL_CONSENTS: GeneralConsent[] = [
  { id: 'GC001', regId: 'REG001', date: '2026-08-28', patientSign: 'Tn. Ahmad Fauzi', witnessSign: 'Rina Wulandari', status: 'Signed' },
  { id: 'GC002', regId: 'REG002', date: '2026-08-29', patientSign: 'Ny. Siti Rahma', witnessSign: 'Rina Wulandari', status: 'Signed' },
  { id: 'GC003', regId: 'REG003', date: '2026-08-30', patientSign: 'Tn. Budi Santoso', witnessSign: 'Rina Wulandari', status: 'Signed' }
];

export const INITIAL_MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: 'MR001',
    regId: 'REG001',
    noRM: '000001',
    anamnesis: 'Pasien datang dengan keluhan pusing berputar, tengkuk terasa berat sejak 2 hari yang lalu. Mual (+), muntah (-). Riwayat tekanan darah tinggi tidak terkontrol.',
    physicalExam: 'Keadaan Umum: Sedang, Kesadaran: Compos Mentis. TD: 160/100 mmHg, Nadi: 88 x/menit, RR: 20 x/menit, Suhu: 36.8 C, SpO2: 98%. Cor/Pulmo dalam batas normal.',
    diagnosis: 'I10 - Hipertensi Esensial (Primer)',
    diagnosisStatus: 'Verified',
    doctorId: 'U002',
    date: '2026-08-28'
  },
  {
    id: 'MR002',
    regId: 'REG002',
    noRM: '000002',
    anamnesis: 'Nyeri dada kiri menjalar ke bahu kiri sejak 3 jam SMRS. Rasa seperti tertindih beban berat, keringat dingin (+), sesak nafas (+).',
    physicalExam: 'KU: Lemah, Kesadaran: CM. TD: 140/90 mmHg, Nadi: 96 x/m, RR: 24 x/m, Suhu: 37.0 C, SpO2: 96%. EKG: ST deviasi di lead V1-V4.',
    diagnosis: 'I25.1 - Penyakit Jantung Iskemik',
    diagnosisStatus: 'Verified',
    doctorId: 'U002',
    date: '2026-08-29'
  },
  {
    id: 'MR003',
    regId: 'REG003',
    noRM: '000005',
    anamnesis: 'Kontrol rutin penyakit jantung, mengeluh cepat lelah jika beraktivitas berat.',
    physicalExam: 'TD: 130/80 mmHg, Nadi: 76 x/m, RR: 18 x/m, Suhu: 36.5 C. Murmur (-), Gallop (-).',
    diagnosis: 'I25.1 - Penyakit Jantung Iskemik',
    plan: 'Clopidogrel 75 mg 1x1 tab PO, Bisoprolol 2.5 mg 1x1 tab PO pagi, Atorvastatin 20 mg 1x1 tab PO malam.',
    diagnosisStatus: 'Verified',
    doctorId: 'U002',
    date: '2026-08-30'
  },
  {
    id: 'MR005',
    regId: 'REG005',
    noRM: '000004',
    anamnesis: 'Demam sejak 2 hari disertai batuk berdahak dan BAB cair 3x/hari.',
    physicalExam: 'KU: Sedang, CM. Nadi: 104 x/m, RR: 24 x/m, Suhu: 38.2 C, SpO2: 98%. Turgor kulit baik.',
    diagnosis: 'J06.9 - Infeksi Saluran Pernapasan Atas',
    plan: 'Paracetamol 500 mg 3x1 tab k/p demam, Ambroxol 30 mg 3x1 tab pc, Zinc Sulfate 20 mg 1x1 tab.',
    diagnosisStatus: 'Verified',
    doctorId: 'U002',
    date: getTodayDateStr()
  },
  {
    id: 'MR006',
    regId: 'REG006',
    noRM: '000001',
    anamnesis: 'Pasien datang untuk kontrol rutin hipertensi bulanan dan keluhan tengkuk terasa kaku ringan setelah beraktivitas. Pusing (-), mual (-).',
    physicalExam: 'KU: Baik, Kesadaran: Compos Mentis. TD: 140/90 mmHg, Nadi: 80 x/menit reguler, RR: 18 x/menit, Suhu: 36.6 C, SpO2: 99%. JVP tidak meningkat, bising jantung (-).',
    diagnosis: 'I10 - Hipertensi Esensial Stage 1 & E78.5 - Dislipidemia Campuran',
    diagnosisStatus: 'Verified',
    doctorId: 'U002',
    date: '2026-09-11'
  },
  {
    id: 'MR007',
    regId: 'REG007',
    noRM: '000002',
    anamnesis: 'Kontrol rutin pasca rawat inap jantung 2 minggu lalu. Nyeri dada terkontrol, sesak saat istirahat (-), aktivitas ringan mandiri baik.',
    physicalExam: 'KU: Sedang, Kesadaran: Compos Mentis. TD: 125/80 mmHg, Nadi: 76 x/menit, RR: 18 x/menit, Suhu: 36.5 C, SpO2: 99%. S1-S2 murni, murmur (-).',
    diagnosis: 'I25.1 - Penyakit Jantung Iskemik Kronik (CAD Post NSTEMI) & I10 - Hipertensi Terkontrol',
    diagnosisStatus: 'Verified',
    doctorId: 'U002',
    date: '2026-09-11'
  }
];

export const INITIAL_CPPT: CPPT[] = [
  {
    id: 'CPPT001',
    mrId: 'MR001',
    regId: 'REG001',
    date: '2026-08-28',
    time: '10:30',
    subjective: 'Pasien masih merasa pusing berkurang setelah istirahat.',
    objective: 'TD: 145/90 mmHg, N: 82x/m, RR: 18x/m, S: 36.6 C.',
    assessment: 'Hipertensi stage 2 terkontrol sebagian.',
    plan: 'Amlodipine 10mg 1x1 tab PO malam. Observasi tanda vital tiap 4 jam. Edukasi diet rendah garam.',
    doctorId: 'U002',
    nurseId: 'U003',
    profession: 'Dokter Spesialis Penyakit Dalam',
    staffName: 'dr. Sari Dewi, Sp.PD',
    unit: 'IGD',
    verified: true,
    vitalSigns: { systolic: '145', diastolic: '90', heartRate: '82', respRate: '18', temp: '36.6', spo2: '98' }
  },
  {
    id: 'CPPT002',
    mrId: 'MR002',
    regId: 'REG002',
    date: '2026-08-29',
    time: '14:00',
    subjective: 'Nyeri dada berkurang dengan pemberian ISDN sublingual.',
    objective: 'TD: 130/85 mmHg, N: 84x/m, SpO2: 98% on nasal kanul 3 lpm.',
    assessment: 'NSTEMI Teratasi, CAD 2VD.',
    plan: 'Lanjut Clopidogrel 75mg 1x1, Atorvastatin 20mg 1x1, Rawat VVIP.',
    doctorId: 'U002',
    nurseId: 'U003',
    profession: 'Dokter Spesialis Kardiologi',
    staffName: 'dr. Sari Dewi, Sp.PD',
    unit: 'Rawat Inap',
    verified: true,
    vitalSigns: { systolic: '130', diastolic: '85', heartRate: '84', respRate: '20', temp: '36.7', spo2: '98' }
  },
  {
    id: 'CPPT006',
    mrId: 'MR006',
    regId: 'REG006',
    date: '2026-09-11',
    time: '09:45',
    subjective: 'Pasien datang untuk kontrol rutin tensi bulanan. Mengeluh tengkuk agak tegang terutama sore hari, riwayat minum obat rutin Amlodipine.',
    objective: 'KU: Baik, Kesadaran: CM. TD: 140/90 mmHg, HR: 80x/m reguler, RR: 18x/m, Suhu: 36.6 C, SpO2: 99%. Suara nafas vesikuler, edema tungkai (-).',
    assessment: 'Hipertensi Esensial Stage 1 Terkontrol Sebagian & Dislipidemia Campuran.',
    plan: '1. Amlodipine 10mg 1x1 tab PO malam. 2. Atorvastatin 20mg 1x1 tab PO malam. 3. Tindakan: Rekam Elektrokardiogram (EKG 12-Lead) & Cek Profil Lipid Darah Lengkap. 4. Edukasi pola diet rendah garam & olahraga aerobik teratur.',
    doctorId: 'U002',
    nurseId: 'U003',
    profession: 'Dokter Spesialis Penyakit Dalam',
    staffName: 'dr. Sari Dewi, Sp.PD',
    unit: 'Poli Penyakit Dalam',
    verified: true,
    vitalSigns: { systolic: '140', diastolic: '90', heartRate: '80', respRate: '18', temp: '36.6', spo2: '99' }
  },
  {
    id: 'CPPT007',
    mrId: 'MR007',
    regId: 'REG007',
    date: '2026-09-11',
    time: '10:15',
    subjective: 'Pasien kontrol berkala pasca perawatan NSTEMI. Nyeri dada (-) saat istirahat, keluhan sesak nafas berkurang signifikan.',
    objective: 'KU: Sedang, CM. TD: 125/80 mmHg, HR: 76x/m kuat angkat, RR: 18x/m, Suhu: 36.5 C, SpO2: 99%. Jantung S1-S2 normal, murmur (-), gallop (-).',
    assessment: 'Penyakit Jantung Iskemik Kronik (CAD Post NSTEMI Stabil) & Hipertensi Terkontrol.',
    plan: '1. Clopidogrel 75mg 1x1 tab PO. 2. Bisoprolol 2.5mg 1x1 tab PO pagi. 3. Tindakan Medis: Pemeriksaan Echocardiography berkala & Rekam EKG Evaluasi. 4. Kontrol ulang 1 bulan.',
    doctorId: 'U002',
    nurseId: 'U003',
    profession: 'Dokter Spesialis Kardiologi',
    staffName: 'dr. Sari Dewi, Sp.PD',
    unit: 'Poli Jantung & Pembuluh Darah',
    verified: true,
    vitalSigns: { systolic: '125', diastolic: '80', heartRate: '76', respRate: '18', temp: '36.5', spo2: '99' }
  }
];

export const INITIAL_INFORMED_CONSENTS: InformedConsent[] = [
  {
    id: 'IC001',
    cpptId: 'CPPT002',
    action: 'Pemberian Terapi Trombolitik & Tindakan Kateterisasi Jantung',
    risk: 'Risiko perdarahan, reaksi alergi kontras, aritmia transien.',
    complication: 'Hematoma pada area tusukan arteri femoralis.',
    doctorId: 'U002',
    date: '2026-08-29',
    status: 'Approved'
  }
];

export const INITIAL_CODING: Coding[] = [
  {
    id: 'COD001',
    mrId: 'MR001',
    regId: 'REG001',
    icd10: ['I10', 'E78.5'],
    icd10Desc: ['Hipertensi Esensial (Primer)', 'Hiperlipidemia, Tidak Ditetapkan'],
    icd9cm: ['89.13', '99.21'],
    icd9cmDesc: ['Elektrokardiogram (EKG)', 'Injeksi Intramuskular'],
    coderId: 'U006',
    date: '2026-08-28',
    status: 'Locked',
    note: 'Koding terverifikasi sesuai resume klinis DPJP.'
  },
  {
    id: 'COD002',
    mrId: 'MR002',
    regId: 'REG002',
    icd10: ['I25.1', 'I10'],
    icd10Desc: ['Penyakit Jantung Iskemik', 'Hipertensi Esensial (Primer)'],
    icd9cm: ['88.56', '89.13'],
    icd9cmDesc: ['Arteriografi Koroner', 'Elektrokardiogram (EKG)'],
    coderId: 'U006',
    date: '2026-08-29',
    status: 'Locked',
    note: 'Koding terkunci untuk proses klaim BPJS.'
  }
];

export const INITIAL_CLAIMS: Claim[] = [
  {
    id: 'CLM001',
    regId: 'REG001',
    codingId: 'COD001',
    sepNo: '0010R0010826V000001',
    groupCode: 'I-4-10-I',
    description: 'HIPERTENSI DENGAN KOMPLIKASI RINGAN',
    tariff: 3450000,
    status: 'Submitted',
    dateSubmitted: '2026-08-28 15:00'
  },
  {
    id: 'CLM002',
    regId: 'REG002',
    codingId: 'COD002',
    sepNo: '0010R0010826V000002',
    groupCode: 'I-1-04-I',
    description: 'PENYAKIT JANTUNG ISKEMIK BERAT',
    tariff: 14850000,
    status: 'Submitted',
    dateSubmitted: '2026-08-29 16:30'
  }
];

export const INITIAL_BILLING: Billing[] = [
  {
    id: 'BIL001',
    regId: 'REG001',
    services: [
      { name: 'Konsultasi Dokter Spesialis IGD', qty: 1, price: 150000 },
      { name: 'Pemeriksaan EKG 12 Lead', qty: 1, price: 120000 },
      { name: 'Obat & Farmasi', qty: 1, price: 180000 }
    ],
    total: 450000,
    paid: 450000,
    status: 'Paid'
  }
];

export const INITIAL_PHARMACY: PharmacyRecord[] = [
  {
    id: 'PH001',
    regId: 'REG006',
    items: [
      { kfaCode: '92000102', drug: 'Amlodipine 10 mg Tablet', qty: 30, dose: '1x1 tab PO malam', status: 'Dispensed' },
      { kfaCode: '92000142', drug: 'Atorvastatin 20 mg Tablet', qty: 30, dose: '1x1 tab PO malam', status: 'Dispensed' }
    ],
    pharmacist: 'U011',
    date: '2026-09-11',
    status: 'Selesai'
  },
  {
    id: 'PH002',
    regId: 'REG007',
    items: [
      { kfaCode: '92000125', drug: 'Clopidogrel 75 mg Tablet', qty: 30, dose: '1x1 tab PO', status: 'Siap Diambil' },
      { kfaCode: '92000118', drug: 'Bisoprolol Fumarate 2.5 mg Tablet', qty: 30, dose: '1x1 tab PO pagi', status: 'Siap Diambil' }
    ],
    pharmacist: 'U011',
    date: '2026-09-11',
    status: 'Siap Ambil Obat'
  },
  {
    id: 'PH003',
    regId: 'REG005',
    items: [
      { kfaCode: '92000201', drug: 'Paracetamol 500 mg Tablet', qty: 10, dose: '3x1 tab k/p demam', status: 'Diracik' },
      { kfaCode: '92000601', drug: 'Ambroxol HCl 30 mg Tablet', qty: 10, dose: '3x1 tab pc', status: 'Diracik' },
      { kfaCode: '92000905', drug: 'Zinc Sulfate 20 mg Tablet Dispersibel', qty: 10, dose: '1x1 tab', status: 'Diracik' }
    ],
    pharmacist: 'U011',
    date: getTodayDateStr(),
    status: 'Sedang Diracik'
  }
];

export const INITIAL_LAB: LabRecord[] = [
  { id: 'LAB001', regId: 'REG001', tests: [{ name: 'Darah Lengkap', loinc: '57021-8', result: 'Hb 13.2, Leu 7800, Trom 250000', status: 'Final' }, { name: 'Gula Darah Sewaktu', loinc: '2345-7', result: '142 mg/dL', status: 'Final' }], techId: 'U009', date: '2026-03-10', status: 'Completed' },
  { id: 'LAB002', regId: 'REG002', tests: [{ name: 'Troponin T', loinc: '43251-5', result: '0.85 ng/mL (high)', status: 'Final' }, { name: 'CK-MB', loinc: '3254-7', result: '45 U/L (elevated)', status: 'Final' }, { name: 'Lipid Profile', loinc: '57698-3', result: 'Total Chol 265, LDL 168, HDL 38, TG 180', status: 'Final' }], techId: 'U009', date: '2026-03-10', status: 'Completed' },
];

export const INITIAL_RADIOLOGY: RadiologyRecord[] = [
  { id: 'RAD001', regId: 'REG002', exam: 'EKG 12 Lead', loinc: '34534-8', result: 'ST depression V3-V5, inverted T wave lead I, aVL. Impression: Ischemia anterolateral.', radiologist: 'U012', date: '2026-03-10', status: 'Completed' },
  { id: 'RAD002', regId: 'REG004', exam: 'X-Ray Dada PA', loinc: '24627-2', result: 'Cardiomegaly. increased bronchovascular marking bilateral. No infiltrate. Impression: Cardiomegaly dengan kemungkinan CHF.', radiologist: 'U012', date: '2026-03-11', status: 'Completed' },
];

export const INITIAL_ICD10: ICD10[] = [
  { code: 'I10', desc: 'Hipertensi Esensial (Primer)' },
  { code: 'I25.1', desc: 'Penyakit Jantung Iskemik' },
  { code: 'E11.9', desc: 'Diabetes Mellitus Tipe 2 Tanpa Komplikasi' },
  { code: 'J18.9', desc: 'Pneumonia, Spesifikasi Tidak Disebutkan' },
  { code: 'K29.7', desc: 'Gastritis, Tidak Ditetapkan' },
  { code: 'N18.5', desc: 'Penyakit Ginjal Kronik Tahap 5' },
  { code: 'G43.9', desc: 'Migrain, Tidak Ditetapkan' },
  { code: 'M54.5', desc: 'Nyeri Punggung Bawah' },
  { code: 'K35.8', desc: 'Apendisitis Akut, Lainnya' },
  { code: 'S72.0', desc: 'Fraktur Leher Femur' },
  { code: 'J06.9', desc: 'Infeksi Saluran Pernapasan Atas, Lokasi Tidak Ditetapkan' },
  { code: 'E78.5', desc: 'Hiperlipidemia, Tidak Ditetapkan' },
  { code: 'I50.9', desc: 'Gagal Jantung, Tidak Ditetapkan' },
  { code: 'N39.0', desc: 'Infeksi Saluran Kemih, Lokasi Tidak Ditetapkan' },
  { code: 'B82.9', desc: 'Helminthiasis Usus, Tidak Ditetapkan' },
];

export const INITIAL_ICD9CM: ICD9CM[] = [
  { code: '88.56', desc: 'Arteriografi Koroner' },
  { code: '36.06', desc: 'Insertion Stent Koroner' },
  { code: '45.13', desc: 'Endoskopi Saluran Cerna Atas' },
  { code: '81.51', desc: 'Artroplasti Total Lutut' },
  { code: '47.0', desc: 'Apendiktomi' },
  { code: '86.22', desc: 'Eksisi Tumor Kulit Berbahaya' },
  { code: '93.83', desc: 'Fisioterapi' },
  { code: '89.13', desc: 'Elektrokardiogram (EKG)' },
  { code: '87.41', desc: 'X-Ray Dada' },
  { code: '88.79', desc: 'USG Abdomen' },
  { code: '38.93', desc: 'Pemasangan Kateter Intravena' },
  { code: '99.21', desc: 'Injeksi Intramuskular' },
  { code: '96.07', desc: 'Intubasi Endotrakeal' },
  { code: '99.60', desc: 'Resusitasi Kardiopulmoner' },
  { code: '54.11', desc: 'Laparotomi Eksplorasi' },
];

export const INITIAL_BEDS: Bed[] = [
  // Bangsal Mawar (Penyakit Dalam) - 8 Beds
  { id: 'MWR-101-A', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 1', status: 'Occupied', patientId: '000001', roomName: 'Kamar 101', bedNumber: 'Bed A', occupiedSince: '2026-08-20' },
  { id: 'MWR-101-B', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 1', status: 'Occupied', patientId: '000007', roomName: 'Kamar 101', bedNumber: 'Bed B', occupiedSince: '2026-09-20' },
  { id: 'MWR-102-A', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 1', status: 'Available', patientId: null, roomName: 'Kamar 102', bedNumber: 'Bed A' },
  { id: 'MWR-102-B', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 1', status: 'Maintenance', patientId: null, roomName: 'Kamar 102', bedNumber: 'Bed B', maintenanceReason: 'Sterilisasi kamar & pembersihan menyeluruh pasca discharge' },
  { id: 'MWR-201-A', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 2', status: 'Occupied', patientId: '000002', roomName: 'Kamar 201', bedNumber: 'Bed A', occupiedSince: '2026-09-21' },
  { id: 'MWR-201-B', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 2', status: 'Occupied', patientId: '000008', roomName: 'Kamar 201', bedNumber: 'Bed B', occupiedSince: '2026-09-22' },
  { id: 'MWR-202-A', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 2', status: 'Occupied', patientId: '000009', roomName: 'Kamar 202', bedNumber: 'Bed A', occupiedSince: '2026-09-23' },
  { id: 'MWR-202-B', room: 'Bangsal Mawar - Penyakit Dalam', floor: '2', class: 'Kelas 2', status: 'Occupied', patientId: '000010', roomName: 'Kamar 202', bedNumber: 'Bed B', occupiedSince: '2026-09-24' },

  // Bangsal Melati (Bedah Umum) - 5 Beds
  { id: 'MLT-201-A', room: 'Bangsal Melati - Bedah Umum', floor: '3', class: 'Kelas 2', status: 'Occupied', patientId: '000003', roomName: 'Kamar 201', bedNumber: 'Bed A', occupiedSince: '2026-09-22' },
  { id: 'MLT-201-B', room: 'Bangsal Melati - Bedah Umum', floor: '3', class: 'Kelas 2', status: 'Occupied', patientId: '000011', roomName: 'Kamar 201', bedNumber: 'Bed B', occupiedSince: '2026-09-23' },
  { id: 'MLT-301-A', room: 'Bangsal Melati - Bedah Umum', floor: '3', class: 'Kelas 3', status: 'Occupied', patientId: '000012', roomName: 'Kamar 301', bedNumber: 'Bed A', occupiedSince: '2026-09-24' },
  { id: 'MLT-301-B', room: 'Bangsal Melati - Bedah Umum', floor: '3', class: 'Kelas 3', status: 'Available', patientId: null, roomName: 'Kamar 301', bedNumber: 'Bed B' },
  { id: 'MLT-301-C', room: 'Bangsal Melati - Bedah Umum', floor: '3', class: 'Kelas 3', status: 'Maintenance', patientId: null, roomName: 'Kamar 301', bedNumber: 'Bed C', maintenanceReason: 'Perbaikan panel oksigen sentral & tuas hidrolik tempat tidur' },

  // Bangsal Anggrek (Kebidanan & Obgyn) - 3 Beds
  { id: 'AGR-101-A', room: 'Bangsal Anggrek - Kebidanan & Kandungan', floor: '2', class: 'Kelas 1', status: 'Occupied', patientId: '000004', roomName: 'Kamar 101', bedNumber: 'Bed A', occupiedSince: '2026-09-22' },
  { id: 'AGR-101-B', room: 'Bangsal Anggrek - Kebidanan & Kandungan', floor: '2', class: 'Kelas 1', status: 'Occupied', patientId: '000013', roomName: 'Kamar 101', bedNumber: 'Bed B', occupiedSince: '2026-09-23' },
  { id: 'AGR-201-A', room: 'Bangsal Anggrek - Kebidanan & Kandungan', floor: '2', class: 'Kelas 2', status: 'Available', patientId: null, roomName: 'Kamar 201', bedNumber: 'Bed A' },

  // Bangsal Dahlia (Anak) - 2 Beds
  { id: 'DHL-201-A', room: 'Bangsal Dahlia - Anak (Pediatrik)', floor: '3', class: 'Kelas 2', status: 'Occupied', patientId: '000005', roomName: 'Kamar 201', bedNumber: 'Bed A', occupiedSince: '2026-09-23' },
  { id: 'DHL-201-B', room: 'Bangsal Dahlia - Anak (Pediatrik)', floor: '3', class: 'Kelas 2', status: 'Occupied', patientId: '000014', roomName: 'Kamar 201', bedNumber: 'Bed B', occupiedSince: '2026-09-24' },

  // Bangsal Cempaka (Saraf & Jantung) - 2 Beds
  { id: 'CMP-101-A', room: 'Bangsal Cempaka - Saraf & Jantung', floor: '4', class: 'Kelas 1', status: 'Occupied', patientId: '000015', roomName: 'Kamar 101', bedNumber: 'Bed A', occupiedSince: '2026-09-23' },
  { id: 'CMP-201-A', room: 'Bangsal Cempaka - Saraf & Jantung', floor: '4', class: 'Kelas 2', status: 'Occupied', patientId: '000016', roomName: 'Kamar 201', bedNumber: 'Bed A', occupiedSince: '2026-09-24' },

  // VIP & VVIP - 3 Beds
  { id: 'VIP-EDL-01', room: 'Ruang VIP Edelweiss', floor: '5', class: 'VIP', status: 'Occupied', patientId: '000006', roomName: 'Kamar VIP 501', bedNumber: 'Bed Tunggal', occupiedSince: '2026-09-21' },
  { id: 'VIP-EDL-02', room: 'Ruang VIP Edelweiss', floor: '5', class: 'VIP', status: 'Occupied', patientId: '000017', roomName: 'Kamar VIP 502', bedNumber: 'Bed Tunggal', occupiedSince: '2026-09-22' },
  { id: 'VVIP-WJK-01', room: 'Ruang VVIP Wijayakusuma', floor: '5', class: 'VVIP', status: 'Available', patientId: null, roomName: 'Suite VVIP 508', bedNumber: 'Bed Elektrik' },

  // ICU & Isolasi - 2 Beds
  { id: 'ICU-01', room: 'Ruang Perawatan Intensif (ICU)', floor: '2', class: 'ICU', status: 'Occupied', patientId: '000018', roomName: 'ICU Unit', bedNumber: 'Bed 01', occupiedSince: '2026-09-24' },
  { id: 'ICU-02', room: 'Ruang Perawatan Intensif (ICU)', floor: '2', class: 'ICU', status: 'Available', patientId: null, roomName: 'ICU Unit', bedNumber: 'Bed 02' },
  { id: 'ISO-01', room: 'Ruang Isolasi Tekanan Negatif', floor: '2', class: 'Kelas 1', status: 'Available', patientId: null, roomName: 'Isolasi 01', bedNumber: 'Bed Isolasi' },
];

export const INITIAL_AUDIT_TRAIL: AuditEntry[] = [
  {
    id: 'AT001',
    timestamp: new Date().toISOString(),
    userId: 'U001',
    userName: 'Super Administrator',
    action: 'LOGIN',
    entity: 'User',
    entityId: 'U001',
    field_name: 'status',
    old_value: 'offline',
    new_value: 'online',
    ip: '192.168.1.10',
    device: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0',
    module: 'dashboard'
  }
];

export const INITIAL_RESUME_MEDIS: ResumeMedis[] = [
  {
    id: 'RMED-001',
    regId: 'REG002',
    noRM: '000002',
    patientId: 'P002',
    doctorId: 'U002',
    doctorName: 'dr. Sari Dewi, Sp.PD',
    admissionDate: '2026-08-29',
    dischargeDate: '2026-09-02',
    lengthOfStay: 5,
    admissionPoliRoom: 'Penyakit Dalam (Rawat Inap)',
    dischargeRoom: 'Ruang VVIP-201 (Bed A)',
    dischargeType: 'Persetujuan Dokter',
    dischargeCondition: 'Membaik',
    chiefComplaint: 'Nyeri dada kiri menjalar ke bahu kiri sejak 3 jam SMRS seperti tertindih beban berat, keringat dingin (+), sesak nafas (+).',
    historyOfPresentIllness: 'Pasien datang via IGD dengan sindrom koroner akut, dirawat di VVIP-201 selama 5 hari. Dilakukan pemantauan hemodinamik ketat, pemberian terapi trombolitik & antikoagulan, serta kateterisasi diagnostik. Keluhan nyeri dada telah teratasi, toleransi aktivitas membaik.',
    pastMedicalHistory: 'Riwayat hipertensi tidak terkontrol sejak 3 tahun lalu, riwayat dislipidemia.',
    vitalSignsAdmission: {
      td: '140/90 mmHg',
      nadi: '96 x/m',
      rr: '24 x/m',
      suhu: '37.0 C',
      spo2: '96%',
      kesadaran: 'Compos Mentis (GCS E4V5M6)'
    },
    vitalSignsDischarge: {
      td: '120/80 mmHg',
      nadi: '76 x/m',
      rr: '18 x/m',
      suhu: '36.5 C',
      spo2: '99%',
      kesadaran: 'Compos Mentis (GCS 15)'
    },
    physicalExamSummary: 'KU: Baik, Kesadaran: CM. Jantung: S1-S2 normal murni, murmur (-), gallop (-). Paru: Suara nafas vesikuler simetris, ronkhi (-), wheezing (-). Abdomen: Supel, bising usus normal. Ekstremitas: Akral hangat, CRT < 2 detik, edema tungkai (-).',
    labResultsSummary: 'Troponin T: 0.85 ng/mL (High / Positif NSTEMI), CK-MB: 45 U/L (Elevated), Profil Lipid: Kolesterol Total 265 mg/dL, LDL 168 mg/dL, HDL 38 mg/dL, TG 180 mg/dL. Hb: 13.8 g/dL, Leuko: 8.400, Trombosit: 245.000.',
    radiologySummary: 'EKG 12-Lead (RAD001): ST deviasi / depresi di lead V3-V5, inverted T wave lead I, aVL. Kesan: Ischemia anterolateral. Foto Thorax PA: CTR 52%, sinus kostofrenikus tajam, cor dan pulmo stabil.',
    admissionDiagnosis: 'Acute Coronary Syndrome (Suspect NSTEMI) & Hipertensi Grade 1',
    primaryDiagnosisForm: 'I25.1 - Penyakit Jantung Iskemik (CAD Post NSTEMI)',
    primaryDiagnosisVerified: 'I25.1 - Penyakit Jantung Iskemik',
    isDiagnosisMatched: true,
    diagnosisDiscrepancyNotes: 'Diagnosis formulir DPJP telah diverifikasi dan sepenuhnya sesuai dengan Dokumen Verifikasi Koding ICD-10 (I25.1).',
    secondaryDiagnoses: ['I10 - Hipertensi Esensial (Primer)', 'E78.5 - Hiperlipidemia, Tidak Ditetapkan'],
    secondaryDiagnosesVerified: ['I10 - Hipertensi Esensial (Primer)', 'E78.5 - Hiperlipidemia, Tidak Ditetapkan'],
    procedures: [
      { code: '88.56', name: 'Arteriografi Koroner / Kateterisasi Jantung Diagnostik', date: '2026-08-30' },
      { code: '89.13', name: 'Elektrokardiogram (EKG 12-Lead Serial)', date: '2026-08-29' }
    ],
    therapyDuringHospitalization: [
      'Infus NaCl 0.9% 500ml/24 jam',
      'Injeksi Enoxaparin 60mg SC / 12 jam (selama 3 hari)',
      'ISDN 5mg SL bila nyeri dada timbul',
      'Clopidogrel 300mg loading lanjut 75mg PO 1x1',
      'Atorvastatin 40mg PO 1x1 malam'
    ],
    homeMedications: [
      { drugName: 'Clopidogrel 75mg', dose: '75 mg', frequency: '1 x 1 tablet', route: 'Oral (PO)', instructions: 'Diminum pagi hari setelah sarapan, rutin jangan terputus' },
      { drugName: 'Bisoprolol 2.5mg', dose: '2.5 mg', frequency: '1 x 1 tablet', route: 'Oral (PO)', instructions: 'Diminum pagi hari' },
      { drugName: 'Atorvastatin 20mg', dose: '20 mg', frequency: '1 x 1 tablet', route: 'Oral (PO)', instructions: 'Diminum malam hari sebelum tidur' },
      { drugName: 'Nitrogliserin (NTG) Sublingual 0.5mg', dose: '0.5 mg', frequency: 'PRN (Bila Nyeri Dada)', route: 'Sublingual (bawah lidah)', instructions: 'Dihisap bawah lidah bila terasa nyeri dada akut' }
    ],
    dischargeInstructions: '1. Batasi aktivitas fisik berat, hindari stres berlebih. 2. Konsumsi diet rendah garam (<1 sdt/hari) dan rendah lemak jenuh. 3. Hindari rokok dan alkohol. 4. Kontrol teratur ke Poli Jantung sesuai jadwal.',
    followUpPlan: {
      controlDate: '2026-09-09',
      controlPoli: 'Poli Jantung & Pembuluh Darah RS Universitas Esa Unggul',
      controlDoctor: 'dr. Sari Dewi, Sp.PD',
      emergencyWarningSigns: 'Segera ke IGD jika timbul: Nyeri dada hebat menembus punggung >15 menit, sesak nafas mendadak, pingsan, atau keringat dingin berulang.'
    },
    dietRecommendation: 'Diet Jantung II Rendah Garam & Rendah Kolesterol',
    activityRecommendation: 'Jalan santai bertahap 15-20 menit/hari, hindari angkat beban >5 kg',
    status: 'Siap Difinalisasi',
    missingFields: [],
    serviceType: 'Rawat Inap',
    resolutionTargetHours: 48,
    deadlineTimestamp: '2026-09-04 12:00',
    inaCbgPedomanNotes: [
      '[VI. Penyakit-Penyakit Sistem Sirkulasi - I25.1]: Penyakit Jantung Iskemik terverifikasi valid sesuai kaidah morbiditas ICD-10.',
      '[V. Operasi pada Sistem Kardiovaskular - 88.56]: Arteriografi koroner / kateterisasi diagnostik standby PCI sesuai rekomendasi PERKI.'
    ],
    doctorSignature: 'dr. Sari Dewi, Sp.PD',
    doctorSignatureDate: '2026-09-02',
    reminderDeadline: '2026-09-04 12:00 (Maksimal 2x24 Jam - Rawat Inap)',
    createdAt: '2026-09-02 09:30',
    updatedAt: '2026-09-02 11:00'
  },
  {
    id: 'RMED-002',
    regId: 'REG001',
    noRM: '000001',
    patientId: 'P001',
    doctorId: 'U002',
    doctorName: 'dr. Sari Dewi, Sp.PD',
    admissionDate: '2026-08-28',
    dischargeDate: '2026-08-31',
    lengthOfStay: 4,
    admissionPoliRoom: 'IGD / Rawat Inap Ruang Melati',
    dischargeRoom: 'Ruang Melati-102',
    dischargeType: 'Persetujuan Dokter',
    dischargeCondition: 'Membaik',
    chiefComplaint: 'Pusing berputar, tengkuk berat sejak 2 hari, mual (+).',
    historyOfPresentIllness: 'Pasien masuk IGD dengan krisis hipertensi TD 160/100 mmHg. Mendapat terapi antihipertensi parenteral dan oral di bangsal selama 4 hari.',
    pastMedicalHistory: 'Riwayat hipertensi esensial 5 tahun, tidak rutin minum obat.',
    vitalSignsAdmission: {
      td: '160/100 mmHg',
      nadi: '88 x/m',
      rr: '20 x/m',
      suhu: '36.8 C',
      spo2: '98%',
      kesadaran: 'Compos Mentis'
    },
    vitalSignsDischarge: {
      td: '135/85 mmHg',
      nadi: '80 x/m',
      rr: '18 x/m',
      suhu: '36.6 C',
      spo2: '99%',
      kesadaran: 'Compos Mentis'
    },
    physicalExamSummary: 'KU: Baik, CM. Mata: Konjungtiva anemis (-), sklera ikterik (-). Thorax: Cor/Pulmo DBN. Abdomen: Supel, nyeri tekan (-).',
    labResultsSummary: 'Darah Lengkap: Hb 13.2 g/dL, Leuko 7.800, Trombosit 250.000. GDS: 142 mg/dL. Fungsi Ginjal: Ureum 28, Kreatinin 0.9 mg/dL.',
    radiologySummary: 'Foto Thorax: Cor dan pulmo dalam batas normal.',
    admissionDiagnosis: 'Hipertensi Urgensi / Grade 2',
    primaryDiagnosisForm: 'Hipertensi Akut Berat Tidak Terkontrol',
    primaryDiagnosisVerified: 'I10 - Hipertensi Esensial (Primer)',
    isDiagnosisMatched: false,
    diagnosisDiscrepancyNotes: '⚠️ PERINGATAN KETIDAKSESUAIAN DIAGNOSIS: Diagnosis pada formulir DPJP ("Hipertensi Akut Berat") berbeda redaksi & kode dengan Dokumen Verifikasi Koding ("I10 - Hipertensi Esensial"). Diperlukan konfirmasi DPJP/Koder sebelum finalisasi.',
    secondaryDiagnoses: ['E78.5 - Hiperlipidemia'],
    secondaryDiagnosesVerified: ['E78.5 - Dislipidemia Campuran'],
    procedures: [
      { code: '89.13', name: 'Elektrokardiogram (EKG 12-Lead)', date: '2026-08-28' },
      { code: '99.21', name: 'Injeksi Intramuskular / Intravena Terapi', date: '2026-08-28' }
    ],
    therapyDuringHospitalization: [
      'Amlodipine 10mg PO 1x1',
      'Captopril 12.5mg PO 2x1 PRN tensi > 150/90'
    ],
    homeMedications: [
      { drugName: 'Amlodipine 10mg', dose: '10 mg', frequency: '1 x 1 tablet', route: 'Oral', instructions: 'Pagi hari' }
    ],
    dischargeInstructions: '', // Masih kosong -> Belum Lengkap!
    followUpPlan: {
      controlDate: '',
      controlPoli: '',
      controlDoctor: 'dr. Sari Dewi, Sp.PD',
      emergencyWarningSigns: 'Sakit kepala hebat, pandangan kabur, mimisan, muntah proyektil.'
    },
    dietRecommendation: 'Diet Rendah Garam I (<2 gram garam dapur/hari)',
    activityRecommendation: 'Istirahat cukup 7-8 jam per hari, hindari begadang',
    status: 'Belum Lengkap',
    missingFields: [
      'Diagnosis Terverifikasi (Kesesuaian Diagnosis)',
      'Instruksi & Edukasi Pulang',
      'Jadwal Kontrol Poliklinik'
    ],
    serviceType: 'IGD',
    resolutionTargetHours: 24, // 1x24 jam untuk IGD
    deadlineTimestamp: '2026-08-29 12:00',
    inaCbgPedomanNotes: [
      '[VI. Penyakit-Penyakit Sistem Sirkulasi - I10 Hipertensi]: Gunakan kode primer I10. Jika disertai gagal ginjal/jantung perhatikan kode kombinasi I11, I12, I13.'
    ],
    doctorSignature: '',
    reminderDeadline: '2026-08-29 12:00 (Maksimal 1x24 Jam - IGD - Terlambat)',
    createdAt: '2026-08-31 10:00',
    updatedAt: '2026-08-31 10:00'
  },
  {
    id: 'RMED-003',
    regId: 'REG007',
    noRM: '000002',
    patientId: 'P002',
    doctorId: 'U002',
    doctorName: 'dr. Sari Dewi, Sp.PD',
    admissionDate: '2026-09-11',
    dischargeDate: '2026-09-11',
    lengthOfStay: 1,
    admissionPoliRoom: 'Poli Jantung & Pembuluh Darah',
    dischargeRoom: 'Poli Rawat Jalan',
    dischargeType: 'Persetujuan Dokter',
    dischargeCondition: 'Sembuh',
    chiefComplaint: 'Kontrol berkala pasca perawatan NSTEMI 2 minggu lalu.',
    historyOfPresentIllness: 'Pasien kontrol berkala dalam kondisi stabil. Tidak ada keluhan nyeri dada saat istirahat maupun aktivitas biasa. Kepatuhan minum obat sangat baik.',
    pastMedicalHistory: 'Post NSTEMI dirawat Agustus 2026, Hipertensi terkontrol.',
    vitalSignsAdmission: {
      td: '125/80 mmHg',
      nadi: '76 x/m',
      rr: '18 x/m',
      suhu: '36.5 C',
      spo2: '99%',
      kesadaran: 'Compos Mentis (15)'
    },
    vitalSignsDischarge: {
      td: '125/80 mmHg',
      nadi: '76 x/m',
      rr: '18 x/m',
      suhu: '36.5 C',
      spo2: '99%',
      kesadaran: 'Compos Mentis (15)'
    },
    physicalExamSummary: 'KU: Baik, CM. Cor S1-S2 normal murni, murmur (-). Pulmo vesikuler simetris.',
    labResultsSummary: 'Evaluasi Profil Lipid dalam target pengobatan.',
    radiologySummary: 'EKG Rekam Kontrol: Sinus rhythm 75x/m, elevasi ST tidak dijumpai, gelombang T isoelektrik di precordial.',
    admissionDiagnosis: 'Penyakit Jantung Iskemik Kronik (CAD Post NSTEMI) & Hipertensi',
    primaryDiagnosisForm: 'I25.1 - Penyakit Jantung Iskemik',
    primaryDiagnosisVerified: 'I25.1 - Penyakit Jantung Iskemik',
    isDiagnosisMatched: true,
    diagnosisDiscrepancyNotes: 'Terverifikasi dan valid sesuai ICD-10.',
    secondaryDiagnoses: ['I10 - Hipertensi Esensial (Primer)'],
    secondaryDiagnosesVerified: ['I10 - Hipertensi Esensial (Primer)'],
    procedures: [
      { code: '89.13', name: 'Elektrokardiogram (EKG 12-Lead Evaluasi)', date: '2026-09-11' }
    ],
    therapyDuringHospitalization: [
      'Clopidogrel 75mg PO 1x1',
      'Bisoprolol 2.5mg PO 1x1'
    ],
    homeMedications: [
      { drugName: 'Clopidogrel 75mg', dose: '75 mg', frequency: '1 x 1 tablet', route: 'Oral', instructions: 'Pagi setelah sarapan' },
      { drugName: 'Bisoprolol 2.5mg', dose: '2.5 mg', frequency: '1 x 1 tablet', route: 'Oral', instructions: 'Pagi' },
      { drugName: 'Atorvastatin 20mg', dose: '20 mg', frequency: '1 x 1 tablet', route: 'Oral', instructions: 'Malam' }
    ],
    dischargeInstructions: 'Lanjutkan pengobatan rutin, pertahankan gaya hidup sehat, batasi konsumsi garam dan kolesterol.',
    followUpPlan: {
      controlDate: '2026-10-11',
      controlPoli: 'Poli Jantung RS Universitas Esa Unggul',
      controlDoctor: 'dr. Sari Dewi, Sp.PD',
      emergencyWarningSigns: 'Segera kembali jika ada nyeri dada atau sesak nafas.'
    },
    dietRecommendation: 'Diet Sehat Jantung Rendah Garam Rendah Lemak',
    activityRecommendation: 'Aktivitas fisik ringan-sedang rutin 30 menit 5x/minggu',
    status: 'Final',
    missingFields: [],
    serviceType: 'Rawat Jalan',
    resolutionTargetHours: 24, // 1x24 jam untuk Rawat Jalan
    deadlineTimestamp: '2026-09-12 12:00',
    inaCbgPedomanNotes: [
      '[VI. Penyakit-Penyakit Sistem Sirkulasi - I25.1]: Penyakit Jantung Iskemik kronik pasca NSTEMI pada kontrol rawat jalan.'
    ],
    doctorSignature: 'dr. Sari Dewi, Sp.PD',
    doctorSignatureDate: '2026-09-11',
    finalizedAt: '2026-09-11 11:45',
    finalizedBy: 'dr. Sari Dewi, Sp.PD (DPJP)',
    reminderDeadline: '2026-09-12 12:00 (Maksimal 1x24 Jam - Rawat Jalan)',
    createdAt: '2026-09-11 10:30',
    updatedAt: '2026-09-11 11:45'
  }
];

