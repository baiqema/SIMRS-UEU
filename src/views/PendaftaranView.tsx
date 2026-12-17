import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { ReadOnlyBanner } from '../components/ReadOnlyBanner';
import { TracerIgdModal } from '../components/TracerIgdModal';
import { AsuhanKeperawatanIgdModal } from '../components/AsuhanKeperawatanIgdModal';
import { VClaimSepModal } from '../components/VClaimSepModal';
import { ProfilPasienKomprehensifModal } from '../components/ProfilPasienKomprehensifModal';
import { CetakStrukKunjunganModal } from '../components/CetakStrukKunjunganModal';
import { CetakGeneralConsentModal } from '../components/CetakGeneralConsentModal';
import { EditKunjunganModal } from '../components/EditKunjunganModal';
import { EditIdentitasPasienModal } from '../components/EditIdentitasPasienModal';
import { ModalCekBpjs } from '../components/ModalCekBpjs';
import { BedManagementView } from '../components/bed/BedManagementView';
import Swal from 'sweetalert2';
import {
  ClipboardList, User, ShieldCheck, Stethoscope, RefreshCw,
  Plus, Eye, FileText, ArrowRight, CheckCircle2, Building2,
  Phone, Mail, Calendar, UserPlus, HeartPulse, ShieldAlert,
  Search, Check, Printer, FileCheck, Layers, MapPin, UserCheck, CheckSquare, Square, Bed,
  Download, Edit3, XCircle, AlertTriangle, Filter, BarChart3, Hash, Tag, Baby, FileSignature, X, History, Contact, Users
} from 'lucide-react';
import { RegistrationType, Patient, Registration } from '../types';
import { IndonesianAddressSelector } from '../components/common/IndonesianAddressSelector';
import { checkPotentialFragmentation, checkRawatJalanLimit, checkRawatInapLimit } from '../utils/visitValidation';
import { FragmentasiWarningModal } from '../components/FragmentasiWarningModal';
import { EvaluasiRawatInapModal } from '../components/EvaluasiRawatInapModal';
import { MASTER_POLIKLINIK, getDoctorsByPoliklinik } from '../data/poliklinikData';
import {
  MASTER_SUKU_INDONESIA,
  MASTER_BAHASA_PASIEN,
  KMK_AGAMA_OPTIONS,
  KMK_PENDIDIKAN_OPTIONS,
  KMK_PEKERJAAN_OPTIONS,
  KMK_STATUS_PERNIKAHAN_OPTIONS,
  KMK_PERKIRAAN_UMUR_OPTIONS,
  KMK_HUBUNGAN_PJ_OPTIONS,
  inferSukuFromRegion,
  inferBahasaFromSuku,
  normalizeAgama,
  normalizeStatusPernikahan,
  normalizePendidikan,
  normalizePekerjaan
} from '../data/sukuBahasaData';

export const PendaftaranView: React.FC = () => {
  const {
    registrations, patients, users, beds, generalConsents, medicalRecords,
    addRegistration, addPatient, updatePatient, getPatient, getUser, params, navigate, canEditPage,
    generateNoRM, cancelRegistration, updateRegistration, activePage,
    masterRuangan, masterBed, masterDokter, masterPoli, doctorPoliMappings, getDoctorsForPoli
  } = useApp();

  const isEditable = canEditPage('pendaftaran');

  // Active view mode: 'form' (Form Registrasi) | 'laporan' (Kunjungan Pasien) | 'indeks' (Indeks Utama Pasien / KIUP) | 'list' (Monitoring & Antrean) | 'bedmanagement' (Bed Management Rawat Inap)
  const [viewMode, setViewMode] = useState<'form' | 'laporan' | 'indeks' | 'list' | 'bedmanagement'>(() => {
    if (params?.viewMode === 'indeks' || activePage === 'indekspasien') return 'indeks';
    if (params?.viewMode === 'bedmanagement' || activePage === 'bedmanagement') return 'bedmanagement';
    if (params?.tab === 'kunjungan' || params?.viewMode === 'laporan' || activePage === 'kunjungan') return 'laporan';
    return 'form';
  });

  useEffect(() => {
    if (params?.viewMode === 'indeks' || activePage === 'indekspasien') {
      setViewMode('indeks');
    } else if (params?.viewMode === 'bedmanagement' || activePage === 'bedmanagement') {
      setViewMode('bedmanagement');
    } else if (params?.tab === 'kunjungan' || params?.viewMode === 'laporan' || activePage === 'kunjungan') {
      setViewMode('laporan');
    } else if (params?.viewMode === 'form' || (activePage === 'pendaftaran' && !params?.tab && !params?.viewMode)) {
      setViewMode('form');
    }

    if (params?.regType === 'Rawat Inap') {
      setViewMode('form');
      setServiceType('Rawat Inap');
    }
    if (params?.room) {
      setRuangRawatBangsal(params.room);
    }
    if (params?.bedId) {
      setSelectedBedId(params.bedId);
      const bObj = beds.find(b => b.id === params.bedId);
      if (bObj) {
        setNoKamarBed(`${bObj.roomName || bObj.room} - ${bObj.bedNumber || bObj.id}`);
        setKelasRawatInap(bObj.class);
      }
    }
    if (params?.kelas) {
      setKelasRawatInap(params.kelas);
    }
  }, [params, activePage, beds]);

  const [profilModalRegId, setProfilModalRegId] = useState<string | null>(null);

  // Laporan Kunjungan Search & Filter States
  const [laporanSearchTerm, setLaporanSearchTerm] = useState('');
  const [laporanTahun, setLaporanTahun] = useState('all');
  const [laporanBulan, setLaporanBulan] = useState('all');
  const [laporanTanggal, setLaporanTanggal] = useState('');
  const [laporanCaraBayar, setLaporanCaraBayar] = useState('all');
  const [laporanTipeLayanan, setLaporanTipeLayanan] = useState('all');
  const [laporanStatus, setLaporanStatus] = useState('all');

  // Action Modals State
  const [printStrukRegId, setPrintStrukRegId] = useState<string | null>(null);
  const [printGcRegId, setPrintGcRegId] = useState<string | null>(null);
  const [editRegId, setEditRegId] = useState<string | null>(null);
  const [editIdentitasPatientId, setEditIdentitasPatientId] = useState<string | null>(null);
  const [kiupSearchTerm, setKiupSearchTerm] = useState('');
  const [selectedHistoryPatientId, setSelectedHistoryPatientId] = useState<string | null>(null);
  const [editPoli, setEditPoli] = useState('');
  const [editDpjp, setEditDpjp] = useState('');
  const [editStatus, setEditStatus] = useState<Registration['status']>('Selesai');
  const [editRoom, setEditRoom] = useState('');

  // Filter for list mode
  const [typeFilter, setTypeFilter] = useState<string>(params?.filterType || '');
  const [detailRegId, setDetailRegId] = useState<string | null>(null);
  const [tracerModalRegId, setTracerModalRegId] = useState<string | null>(null);
  const [aksepIgdRegId, setAksepIgdRegId] = useState<string | null>(null);
  const [sepModalRegId, setSepModalRegId] = useState<string | null>(null);
  const [isBedPickerModalOpen, setIsBedPickerModalOpen] = useState(false);

  // VALIDASI KUNJUNGAN, POTENSI FRAGMENTASI & BATASAN WAKTU PELAYANAN
  const [tglRujukanKontrol, setTglRujukanKontrol] = useState(() => new Date().toISOString().split('T')[0]);
  const [overrideRalanLimit, setOverrideRalanLimit] = useState(false);
  const [fragmentasiModalData, setFragmentasiModalData] = useState<{
    isOpen: boolean;
    patient?: Patient;
    targetPoli: string;
    targetDate: string;
    previousVisit?: Registration;
    diffDays?: number;
    reason?: string;
    recommendation?: string;
  } | null>(null);
  const [justifiedFragmentationReason, setJustifiedFragmentationReason] = useState<string>('');
  const [laporanValidasiFilter, setLaporanValidasiFilter] = useState<'all' | 'fragmentasi' | 'batas_waktu'>('all');
  const [evaluasiRanapModalData, setEvaluasiRanapModalData] = useState<{
    registration: Registration;
    patient: Patient | null;
    losDays: number;
  } | null>(null);

  // UNIT SERVICE TYPE (4 DISTINCT FORMS ACCORDING TO KMK 1423 METADATA)
  // 'IGD' | 'Rawat Jalan' | 'Rawat Inap' | 'Bayi Baru Lahir'
  const [serviceType, setServiceType] = useState<RegistrationType>(() => {
    if (params?.regType) return params.regType as RegistrationType;
    if (params?.filterType === 'Rawat Inap' || params?.filterType === 'IGD' || params?.filterType === 'Bayi Baru Lahir') {
      return params.filterType as RegistrationType;
    }
    return 'Rawat Jalan';
  });

  // SECTION I: DATA PRIBADI PASIEN STATE
  const [jenisPasien, setJenisPasien] = useState<'baru' | 'lama'>('baru');
  const [selectedPasienLamaId, setSelectedPasienLamaId] = useState<string>('');

  // Auto-fill Search Inputs
  const [searchNoRM, setSearchNoRM] = useState('');
  const [searchName, setSearchName] = useState('');
  const [searchDob, setSearchDob] = useState('');

  // Filter Pasien Lama by Nama & Tanggal Lahir (Mencegah scroll panjang ke bawah)
  const matchingPasienLama = useMemo(() => {
    const qName = searchName.trim().toLowerCase();
    const qDob = searchDob.trim();
    if (!qName && !qDob) return [];
    
    return patients.filter(p => {
      const matchName = !qName || 
        p.name.toLowerCase().includes(qName) || 
        p.noRM.toLowerCase().includes(qName) || 
        (p.nik && p.nik.includes(qName));
      const matchDob = !qDob || (p.dob && p.dob.includes(qDob));
      return matchName && matchDob;
    });
  }, [patients, searchName, searchDob]);

  const [noRM, setNoRM] = useState<string>(() => generateNoRM());

  // Keep No. RM updated when in "baru" mode
  useEffect(() => {
    if (jenisPasien === 'baru' && !selectedPasienLamaId) {
      setNoRM(generateNoRM());
    }
  }, [jenisPasien, patients.length]);

  const [kewarganegaraan, setKewarganegaraan] = useState('INDONESIA');
  const [wniWna, setWniWna] = useState<'WNI' | 'WNA'>('WNI');
  const [nik, setNik] = useState('');
  const [noIdentitasLain, setNoIdentitasLain] = useState('');
  const [namaIbuKandung, setNamaIbuKandung] = useState('');
  const [satuSehatId, setSatuSehatId] = useState('');
  const [satuSehatSyncing, setSatuSehatSyncing] = useState(false);
  const [namaLengkap, setNamaLengkap] = useState('');

  // 5 GENDER OPTIONS ACCORDING TO KMK 1423 / STANDAR KEMENKES RI:
  // 1: Laki-laki, 2: Perempuan, 0: Tidak diketahui, 3: Tidak dapat ditentukan, 4: Tidak mengisi
  const [jenisKelamin, setJenisKelamin] = useState<string>('1');
  const [tempatLahir, setTempatLahir] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [statusPernikahan, setStatusPernikahan] = useState('1: Belum Kawin');
  const [agama, setAgama] = useState('Islam');
  const [agamaLain, setAgamaLain] = useState('');
  const [suku, setSuku] = useState('');
  const [sukuCustom, setSukuCustom] = useState('');
  const [sukuManual, setSukuManual] = useState(false);
  const [sukuAutoSource, setSukuAutoSource] = useState('');
  const [bahasa, setBahasa] = useState('Bahasa Indonesia');
  const [bahasaCustom, setBahasaCustom] = useState('');
  const [bahasaManual, setBahasaManual] = useState(false);
  const [pendidikan, setPendidikan] = useState('3: SLTA sederajat');
  const [pekerjaan, setPekerjaan] = useState('4: Pegawai Swasta/Wirausaha');
  const [pekerjaanLain, setPekerjaanLain] = useState('');
  const [golonganDarah, setGolonganDarah] = useState('O');
  const [riwayatAlergi, setRiwayatAlergi] = useState('');

  // Pasien Tidak Dikenal (KMK 1423 I.2)
  const [pasienTidakDikenal, setPasienTidakDikenal] = useState(false);
  const [perkiraanUmur, setPerkiraanUmur] = useState('4: 18 - 40 Tahun');
  const [lokasiDitemukan, setLokasiDitemukan] = useState('');
  const [tanggalDitemukan, setTanggalDitemukan] = useState(() => new Date().toISOString().split('T')[0]);

  // Structured Patient Address State (KMK 1423 Berjenjang)
  const [negaraPasien, setNegaraPasien] = useState('INDONESIA');
  const [provinsi, setProvinsi] = useState('');
  const [kabupaten, setKabupaten] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [kelurahan, setKelurahan] = useState('');
  const [alamatJalanKtp, setAlamatJalanKtp] = useState('');
  const [rtKtp, setRtKtp] = useState('');
  const [rwKtp, setRwKtp] = useState('');
  const [kodePosKtp, setKodePosKtp] = useState('');

  // Domisili Berbeda dengan KTP (KMK 1423 I.1.u - ac)
  const [domisiliSamaDenganKtp, setDomisiliSamaDenganKtp] = useState(true);
  const [alamatDomisili, setAlamatDomisili] = useState('');
  const [domisiliNegara, setDomisiliNegara] = useState('INDONESIA');
  const [domisiliProvinsi, setDomisiliProvinsi] = useState('');
  const [domisiliKabupaten, setDomisiliKabupaten] = useState('');
  const [domisiliKecamatan, setDomisiliKecamatan] = useState('');
  const [domisiliKelurahan, setDomisiliKelurahan] = useState('');
  const [rtDomisili, setRtDomisili] = useState('');
  const [rwDomisili, setRwDomisili] = useState('');
  const [kodePosDomisili, setKodePosDomisili] = useState('');

  const [noTelp, setNoTelp] = useState('');
  const [noTelpRumah, setNoTelpRumah] = useState('');
  const [email, setEmail] = useState('');

  // SECTION II: PENANGGUNG JAWAB (GUARANTOR) & PENGANTAR STATE
  const [namaPenanggungJawab, setNamaPenanggungJawab] = useState('');
  const [noHpPenanggungJawab, setNoHpPenanggungJawab] = useState('');
  const [hubunganPenanggungJawab, setHubunganPenanggungJawab] = useState('Kerabat/Saudara');
  const [hubunganPJLain, setHubunganPJLain] = useState('');
  const [namaPengantar, setNamaPengantar] = useState('');
  const [noHpPengantar, setNoHpPengantar] = useState('');
  const [negaraPJ, setNegaraPJ] = useState('INDONESIA');
  const [provinsiPJ, setProvinsiPJ] = useState('');
  const [kabupatenPJ, setKabupatenPJ] = useState('');
  const [kecamatanPJ, setKecamatanPJ] = useState('');
  const [kelurahanPJ, setKelurahanPJ] = useState('');
  const [alamatJalanPJ, setAlamatJalanPJ] = useState('');
  const [pjSamaDenganPasien, setPjSamaDenganPasien] = useState(false);

  // Otomatis pilih Suku & Bahasa berdasarkan Provinsi / Kabupaten / Tempat Lahir (jika belum dipilih manual)
  useEffect(() => {
    if (sukuManual) return;
    const inferred = inferSukuFromRegion(provinsi, kabupaten, tempatLahir);
    if (inferred) {
      setSuku(inferred.suku);
      setSukuAutoSource(inferred.source);
      if (!bahasaManual) {
        setBahasa(inferBahasaFromSuku(inferred.suku));
      }
    }
  }, [provinsi, kabupaten, tempatLahir, sukuManual, bahasaManual]);

  // Helper untuk reset form ke kondisi bersih/kosong tanpa isian dummy
  const resetFormToEmpty = () => {
    setSelectedPasienLamaId('');
    setNamaLengkap('');
    setNik('');
    setNoIdentitasLain('');
    setWniWna('WNI');
    setKewarganegaraan('INDONESIA');
    setTempatLahir('');
    setTanggalLahir('');
    setNamaIbuKandung('');
    setAgama('Islam');
    setAgamaLain('');
    setSuku('');
    setSukuCustom('');
    setSukuManual(false);
    setSukuAutoSource('');
    setBahasa('Bahasa Indonesia');
    setBahasaCustom('');
    setBahasaManual(false);
    setPendidikan('3: SLTA sederajat');
    setPekerjaan('4: Pegawai Swasta/Wirausaha');
    setPekerjaanLain('');
    setStatusPernikahan('1: Belum Kawin');
    setPasienTidakDikenal(false);
    setPerkiraanUmur('4: 18 - 40 Tahun');
    setLokasiDitemukan('');
    setTanggalDitemukan(new Date().toISOString().split('T')[0]);
    setSatuSehatId('');
    setAlamatJalanKtp('');
    setRtKtp('');
    setRwKtp('');
    setKodePosKtp('');
    setDomisiliSamaDenganKtp(true);
    setAlamatDomisili('');
    setDomisiliNegara('INDONESIA');
    setDomisiliProvinsi('');
    setDomisiliKabupaten('');
    setDomisiliKecamatan('');
    setDomisiliKelurahan('');
    setRtDomisili('');
    setRwDomisili('');
    setKodePosDomisili('');
    setNoTelp('');
    setNoTelpRumah('');
    setEmail('');
    setProvinsi('');
    setKabupaten('');
    setKecamatan('');
    setKelurahan('');
    setRiwayatAlergi('');
    setNamaPenanggungJawab('');
    setNoHpPenanggungJawab('');
    setHubunganPenanggungJawab('Kerabat/Saudara');
    setHubunganPJLain('');
    setNamaPengantar('');
    setNoHpPengantar('');
    setAlamatJalanPJ('');
    setProvinsiPJ('');
    setKabupatenPJ('');
    setKecamatanPJ('');
    setKelurahanPJ('');
    setNoAsuransi('');
    setNoRujukanFktp('');
    setCatatanKunjungan('');
    setGeneratedSepDummy('');
    // Reset clinical & admission inputs to clean state
    setIgdKeluhanUtama('');
    setRanapDiagnosisAwal('');
    setBblNamaIbu('');
    setBblNikIbu('');
    setBblUmurIbu('');
    setBblParitas('');
    setBblJamLahir('');
    setBblBeratLahir('');
    setBblPanjangBadan('');
    setBblLingkarKepala('');
    setBblLingkarDada('');
    setBblPenolongPersalinan('');
    setBblRuangPerawatan('');
    setBblKelainanBawaan('');
    setCurrentVclaimStatus({
      checked: false,
      status: 'Aktif',
      statusDesc: 'Belum dicek',
      hakKelas: 'Kelas 1',
      faskes1: '-',
      lastChecked: '-',
      responseCode: '-',
      dbSynced: false
    });
    setNoRM(generateNoRM());
  };

  // SECTION III: DATA KUNJUNGAN UMUM
  const [kodeBooking, setKodeBooking] = useState(() => 'JKN-' + Math.floor(100000 + Math.random() * 900000));
  const [tglKunjungan, setTglKunjungan] = useState(() => new Date().toISOString().split('T')[0]);
  const [jamKunjungan, setJamKunjungan] = useState(() => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
  const [jenisKunjungan, setJenisKunjungan] = useState('Kunjungan Baru');

  // SECTION SPECIFIC: 1. IGD (INSTALASI GAWAT DARURAT)
  const [igdTriage, setIgdTriage] = useState<'Merah (Resusitasi)' | 'Kuning (Emergensi)' | 'Hijau (Non-Emergensi)' | 'Hitam (Meninggal)'>('Kuning (Emergensi)');
  const [igdCaraDatang, setIgdCaraDatang] = useState('Datang Sendiri (Mandiri)');
  const [igdSebabMasuk, setIgdSebabMasuk] = useState('Non Trauma (Penyakit Akut)');
  const [igdGcs, setIgdGcs] = useState('E4M6V5 (Compos Mentis - GCS 15)');
  const [igdKeluhanUtama, setIgdKeluhanUtama] = useState('');
  const [igdDokterJaga, setIgdDokterJaga] = useState('U002');

  // SECTION SPECIFIC: 2. RAWAT JALAN (POLIKLINIK)
  const [poliklinikTujuan, setPoliklinikTujuan] = useState('Poliklinik Penyakit Dalam');
  const [dokterSpesialis, setDokterSpesialis] = useState('');
  const [jadwalDokter, setJadwalDokter] = useState('Pagi (08:00 - 12:00 WIB)');
  const [ralanCaraMasuk, setRalanCaraMasuk] = useState('Rujukan FKTP (Puskesmas / Klinik)');
  const [noRujukanFktp, setNoRujukanFktp] = useState('');

  // SECTION SPECIFIC: 3. RAWAT INAP (ADMISI BANGSAL)
  const [ruangRawatBangsal, setRuangRawatBangsal] = useState('Bangsal Mawar - Penyakit Dalam');
  const [kelasRawatInap, setKelasRawatInap] = useState('Kelas 1');
  const [noKamarBed, setNoKamarBed] = useState('Kamar 102 - Bed A');
  const [selectedBedId, setSelectedBedId] = useState<string>('MWR-102-A');
  const [isNaikKelas, setIsNaikKelas] = useState<boolean>(false);
  const [naikKelasDari, setNaikKelasDari] = useState<string>('Kelas 2');
  const [naikKelasKe, setNaikKelasKe] = useState<string>('Kelas 1');
  const [ranapAsalPasien, setRanapAsalPasien] = useState('Rujukan IGD (Emergency Admission)');
  const [ranapDiagnosisAwal, setRanapDiagnosisAwal] = useState('');
  const [ranapDpjpUtama, setRanapDpjpUtama] = useState('');

  // SECTION SPECIFIC: 4. BAYI BARU LAHIR (NEONATUS / BBL)
  const [bblNamaIbu, setBblNamaIbu] = useState('');
  const [bblNikIbu, setBblNikIbu] = useState('');
  const [bblUmurIbu, setBblUmurIbu] = useState('');
  const [bblParitas, setBblParitas] = useState('');
  const [bblJenisKelahiran, setBblJenisKelahiran] = useState('Tunggal (Single)');
  const [bblCaraPersalinan, setBblCaraPersalinan] = useState('Spontan Pervaginam (Normal)');
  const [bblJamLahir, setBblJamLahir] = useState('');
  const [bblApgar1, setBblApgar1] = useState('8');
  const [bblApgar5, setBblApgar5] = useState('9');
  const [bblApgar10, setBblApgar10] = useState('10');
  const [bblBeratLahir, setBblBeratLahir] = useState(''); // gram
  const [bblPanjangBadan, setBblPanjangBadan] = useState(''); // cm
  const [bblLingkarKepala, setBblLingkarKepala] = useState(''); // cm
  const [bblLingkarDada, setBblLingkarDada] = useState(''); // cm
  const [bblPenolongPersalinan, setBblPenolongPersalinan] = useState('');
  const [bblRuangPerawatan, setBblRuangPerawatan] = useState('');
  const [bblKelainanBawaan, setBblKelainanBawaan] = useState('');

  // SECTION IV: CARA PEMBAYARAN & JAMINAN
  const [caraPembayaran, setCaraPembayaran] = useState('BPJS KESEHATAN');
  const [noAsuransi, setNoAsuransi] = useState('');
  const [catatanKunjungan, setCatatanKunjungan] = useState('');

  // VClaim Bridging & Real-Time Sync State
  const [vclaimChecking, setVclaimChecking] = useState(false);
  const [generatedSepDummy, setGeneratedSepDummy] = useState<string>('');
  const [showQuickCheckModal, setShowQuickCheckModal] = useState(false);

  // Status VClaim & Database Lokal Synchronizer
  const [currentVclaimStatus, setCurrentVclaimStatus] = useState<{
    checked: boolean;
    status: 'Aktif' | 'Tidak Aktif';
    statusDesc: string;
    hakKelas: string;
    faskes1: string;
    lastChecked: string;
    responseCode: string;
    dbSynced: boolean;
  }>({
    checked: false,
    status: 'Aktif',
    statusDesc: 'Belum dilakukan pengecekan SEP',
    hakKelas: 'Kelas 1',
    faskes1: 'Puskesmas Kebon Jeruk (0112001)',
    lastChecked: '-',
    responseCode: 'Aktif',
    dbSynced: false
  });

  // Log Pemantauan Sinkronisasi VClaim (tersimpan di localStorage agar selalu stabil dan muncul)
  const [vclaimSyncLogs, setVclaimSyncLogs] = useState<Array<{
    id: string;
    timestamp: string;
    noBPJS: string;
    nik: string;
    patientName: string;
    noRM: string;
    status: 'Aktif' | 'Tidak Aktif';
    statusDesc: string;
    hakKelas: string;
    faskes1: string;
    sepNo?: string;
    responseCode: string;
    dbSynced: boolean;
  }>>(() => {
    try {
      const stored = localStorage.getItem('simrs_vclaim_sync_logs');
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return [
      {
        id: 'VC-001',
        timestamp: '2026-09-23 09:15:22',
        noBPJS: '0001234567891',
        nik: '3174011505920001',
        patientName: 'Tn. Ahmad Fauzi',
        noRM: '000001',
        status: 'Aktif',
        statusDesc: 'Peserta Mandiri Kelas 1 (Iuran Lunas)',
        hakKelas: 'Kelas 1',
        faskes1: 'Puskesmas Kebon Jeruk (0112001)',
        sepNo: '0012R0010826V000881',
        responseCode: 'Aktif',
        dbSynced: true
      },
      {
        id: 'VC-002',
        timestamp: '2026-09-23 10:02:40',
        noBPJS: '0001234567892',
        nik: '3174022408850002',
        patientName: 'Ny. Siti Rahma',
        noRM: '000002',
        status: 'Aktif',
        statusDesc: 'Peserta PBI APBN (Pemerintah)',
        hakKelas: 'Kelas 2',
        faskes1: 'Puskesmas Palmerah (0112002)',
        sepNo: '0012R0010826V000912',
        responseCode: 'Aktif',
        dbSynced: true
      },
      {
        id: 'VC-003',
        timestamp: '2026-09-23 11:30:15',
        noBPJS: '0001234567894',
        nik: '3174041812180004',
        patientName: 'An. Rizky Pratama',
        noRM: '000004',
        status: 'Tidak Aktif',
        statusDesc: 'Tunggakan Iuran 2 Bulan (Non-Aktif sejak 01/08/2026)',
        hakKelas: 'Kelas 3',
        faskes1: 'Puskesmas Kebon Jeruk (0112001)',
        sepNo: '-',
        responseCode: 'Tidak Aktif',
        dbSynced: true
      }
    ];
  });

  const [vclaimLogFilter, setVclaimLogFilter] = useState<'all' | 'Aktif' | 'Tidak Aktif'>('all');
  const [showVclaimLogPanel, setShowVclaimLogPanel] = useState(true);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('simrs_vclaim_sync_logs', JSON.stringify(vclaimSyncLogs));
    } catch {
      // ignore
    }
  }, [vclaimSyncLogs]);

  // Handler input No BPJS: Hanya angka, maksimal 13 digit
  const handleNoBpjsChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 13);
    setNoAsuransi(digitsOnly);

    // Jika angka belum lengkap 13 digit atau dihapus, hasil SEP tida boleh muncul
    if (digitsOnly.length < 13) {
      setGeneratedSepDummy('');
      setCurrentVclaimStatus(prev => ({
        ...prev,
        checked: false,
        dbSynced: false
      }));
      return;
    }

    // Otomatis sinkronkan status jika nomor 13 digit terdaftar pada database pasien
    const matched = patients.find(p => p.noBPJS === digitsOnly);
    if (matched) {
      const isAktif = matched.bpjsStatus !== 'Tidak Aktif';
      setCurrentVclaimStatus({
        checked: true,
        status: isAktif ? 'Aktif' : 'Tidak Aktif',
        statusDesc: matched.bpjsNotes || (isAktif ? 'Peserta Terdaftar & Iuran Lunas' : 'Tunggakan Iuran 2 Bulan (Non-Aktif)'),
        hakKelas: matched.bpjsClass || 'Kelas 1',
        faskes1: 'Puskesmas Kebon Jeruk (0112001)',
        lastChecked: new Date().toLocaleTimeString('id-ID'),
        responseCode: isAktif ? 'Aktif' : 'Tidak Aktif',
        dbSynced: true
      });
    }
  };

  const doctors = users.filter(u => u.roleId === 'R05');

  // Initialize doctor default
  useEffect(() => {
    if (doctors.length > 0) {
      if (!dokterSpesialis) setDokterSpesialis(doctors[0].id);
      if (!ranapDpjpUtama) setRanapDpjpUtama(doctors[0].id);
      if (!igdDokterJaga) setIgdDokterJaga(doctors[0].id);
    }
  }, [doctors]);

  // Searchable Poli & Searchable Kamar/Bed States (Mencegah scroll panjang)
  // Searchable Poli & Searchable Kamar/Bed States (Mencegah scroll panjang)
  const [poliSearchText, setPoliSearchText] = useState('Poliklinik Penyakit Dalam');
  const [isPoliDropdownOpen, setIsPoliDropdownOpen] = useState(false);
  const [ranapSearchText, setRanapSearchText] = useState('Bangsal Mawar - Penyakit Dalam');
  const [isRanapDropdownOpen, setIsRanapDropdownOpen] = useState(false);

  // Available Polikliniks with instant search filter
  const availablePolis = useMemo(() => {
    const list = masterPoli && masterPoli.length > 0 
      ? masterPoli.filter(p => p.status === 'Aktif')
      : MASTER_POLIKLINIK.map(p => ({
          id: p.name,
          kode: p.kodeSpesialis,
          nama: p.name,
          kelompokLayanan: p.kelompokLayanan,
          lokasi: 'Gedung Rawat Jalan',
          jamPelayanan: 'Senin - Sabtu (08:00 - 16:00 WIB)',
          status: 'Aktif' as const
        }));

    if (!poliSearchText.trim() || poliSearchText.toLowerCase() === poliklinikTujuan.toLowerCase()) return list;
    const q = poliSearchText.toLowerCase();
    return list.filter(p => 
      p.nama.toLowerCase().includes(q) || 
      p.kode.toLowerCase().includes(q) || 
      p.kelompokLayanan.toLowerCase().includes(q)
    );
  }, [masterPoli, poliSearchText, poliklinikTujuan]);

  // Available Rooms for Ranap with instant search filter
  const availableRooms = useMemo(() => {
    const list = masterRuangan && masterRuangan.length > 0 
      ? masterRuangan.filter(r => r.status === 'Aktif')
      : [];

    if (!ranapSearchText.trim() || ranapSearchText.toLowerCase() === ruangRawatBangsal.toLowerCase()) return list;
    const q = ranapSearchText.toLowerCase();
    return list.filter(r => 
      r.nama.toLowerCase().includes(q) || 
      r.kode.toLowerCase().includes(q) || 
      r.jenis.toLowerCase().includes(q) || 
      r.lokasi.toLowerCase().includes(q)
    );
  }, [masterRuangan, ranapSearchText, ruangRawatBangsal]);

  // Doctors for the currently selected Poliklinik (Master Data Mapping & Fallback)
  const currentPoliDoctors = useMemo(() => {
    if (getDoctorsForPoli) {
      const fromMaster = getDoctorsForPoli(poliklinikTujuan);
      if (fromMaster && fromMaster.length > 0) {
        return fromMaster.map(d => ({ id: d.id, name: d.nama, specialty: d.spesialisasi }));
      }
    }
    return getDoctorsByPoliklinik(poliklinikTujuan);
  }, [poliklinikTujuan, getDoctorsForPoli, doctorPoliMappings, masterDokter]);

  // Auto-select doctor corresponding to selected Poliklinik spesialis
  useEffect(() => {
    if (currentPoliDoctors.length > 0) {
      setDokterSpesialis(currentPoliDoctors[0].name);
    }
  }, [poliklinikTujuan, currentPoliDoctors]);

  // Sync PJ Address if checkbox checked
  useEffect(() => {
    if (pjSamaDenganPasien) {
      setNegaraPJ(negaraPasien);
      setProvinsiPJ(provinsi);
      setKabupatenPJ(kabupaten);
      setKecamatanPJ(kecamatan);
      setKelurahanPJ(kelurahan);
      setAlamatJalanPJ(alamatJalanKtp);
    }
  }, [pjSamaDenganPasien, negaraPasien, provinsi, kabupaten, kecamatan, kelurahan, alamatJalanKtp]);

  // Handle service type change
  const handleServiceTypeChange = (type: RegistrationType) => {
    setServiceType(type);
    if (type === 'IGD') {
      setPoliklinikTujuan('Instalasi Gawat Darurat (IGD)');
    } else if (type === 'Rawat Inap') {
      setPoliklinikTujuan('Rawat Inap VVIP / VIP / Bangsal');
    } else if (type === 'Bayi Baru Lahir') {
      setPoliklinikTujuan('Ruang Perinatologi / Rawat Gabung Neonatus');
      if (!namaLengkap || namaLengkap === 'Budi Santoso') {
        setNamaLengkap(`By. Ny. ${bblNamaIbu}`);
      }
    } else {
      setPoliklinikTujuan('Poliklinik Penyakit Dalam');
    }
  };

  const handleCheckVclaim = () => {
    // Validasi No. BPJS: Angka WAJIB dimasukkan terlebih dahulu sebelum cek SEP
    const cleanBpjs = (noAsuransi || '').trim();
    if (!cleanBpjs) {
      setGeneratedSepDummy('');
      setCurrentVclaimStatus(prev => ({ ...prev, checked: false, dbSynced: false }));
      Swal.fire({
        icon: 'warning',
        title: 'Nomor BPJS Belum Diisi',
        text: 'Silakan masukkan nomor kartu BPJS Kesehatan (13 digit angka) terlebih dahulu sebelum melakukan pengecekan SEP.',
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    if (cleanBpjs.length !== 13) {
      setGeneratedSepDummy('');
      setCurrentVclaimStatus(prev => ({ ...prev, checked: false, dbSynced: false }));
      Swal.fire({
        icon: 'warning',
        title: 'Nomor Kartu BPJS Wajib 13 Digit',
        text: `Nomor Kartu BPJS Kesehatan harus tepat 13 digit angka (saat ini ${cleanBpjs.length} digit). Harap masukkan nomor BPJS lengkap terlebih dahulu sebelum melihat hasil SEP.`,
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    setVclaimChecking(true);
    setTimeout(() => {
      setVclaimChecking(false);
      // Resolve patient from current input or selection
      const matchedPatient = patients.find(p =>
        (selectedPasienLamaId && p.id === selectedPasienLamaId) ||
        (cleanBpjs && p.noBPJS === cleanBpjs) ||
        (nik && p.nik === nik) ||
        (namaLengkap && p.name.toLowerCase() === namaLengkap.toLowerCase())
      );

      const resolvedName = namaLengkap.trim() || matchedPatient?.name || `Peserta BPJS (${cleanBpjs})`;
      const resolvedBpjs = cleanBpjs;
      const resolvedNik = nik || matchedPatient?.nik || '-';
      const resolvedRM = noRM || matchedPatient?.noRM || '-';

      // Cek apakah aktif atau tidak aktif
      const isCardActive = matchedPatient
        ? matchedPatient.bpjsStatus !== 'Tidak Aktif'
        : currentVclaimStatus.status === 'Aktif';

      const statusDesc = !isCardActive
        ? (matchedPatient?.bpjsNotes || 'Tunggakan Iuran 2 Bulan (Non-Aktif sejak 01/08/2026)')
        : 'Peserta Mandiri / PBI Aktif (Iuran Terbayar)';

      const hakKelas = matchedPatient?.bpjsClass || currentVclaimStatus.hakKelas || 'Kelas 1';
      const faskes1 = 'Puskesmas Kebon Jeruk (0112001)';
      const respCode = isCardActive ? 'Aktif' : 'Tidak Aktif';
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const newSep = isCardActive ? `0012R0010826V${Math.floor(100000 + Math.random() * 900000)}` : '-';

      if (isCardActive) {
        setGeneratedSepDummy(newSep);
      } else {
        setGeneratedSepDummy('');
      }

      // Perbarui status VClaim aktif saat ini
      setCurrentVclaimStatus({
        checked: true,
        status: isCardActive ? 'Aktif' : 'Tidak Aktif',
        statusDesc,
        hakKelas,
        faskes1,
        lastChecked: new Date().toLocaleTimeString('id-ID'),
        responseCode: respCode,
        dbSynced: true
      });

      // Sinkronkan ke database pasien lokal bila pasien terdaftar
      if (matchedPatient) {
        updatePatient(matchedPatient.id, {
          noBPJS: resolvedBpjs,
          bpjsStatus: isCardActive ? 'Aktif' : 'Tidak Aktif',
          bpjsClass: hakKelas
        });
      }

      // Tambahkan ke log pemantauan sinkronisasi
      const newLogItem = {
        id: `VC-${Date.now().toString().slice(-4)}`,
        timestamp: nowStr,
        noBPJS: resolvedBpjs,
        nik: resolvedNik,
        patientName: resolvedName,
        noRM: resolvedRM,
        status: isCardActive ? ('Aktif' as const) : ('Tidak Aktif' as const),
        statusDesc,
        hakKelas,
        faskes1,
        sepNo: newSep,
        responseCode: respCode,
        dbSynced: true
      };

      setVclaimSyncLogs(prev => [newLogItem, ...prev]);

      Swal.fire({
        icon: isCardActive ? 'success' : 'error',
        title: isCardActive
          ? 'Bridging VClaim BPJS - STATUS AKTIF'
          : 'Bridging VClaim BPJS - STATUS TIDAK AKTIF',
        html: `
          <div class="text-left text-xs space-y-2 p-3.5 rounded-xl border mt-2 ${
            isCardActive ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-rose-50 border-rose-300 text-rose-950'
          }">
            <div class="flex items-center justify-between pb-1.5 border-b ${isCardActive ? 'border-emerald-200' : 'border-rose-200'}">
              <span class="font-bold">Status Sinkronisasi DB Lokal:</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold ${
                isCardActive ? 'bg-emerald-200 text-emerald-900' : 'bg-rose-200 text-rose-900'
              }">
                ${isCardActive ? '✓ TERSINKRONISASI (AKTIF)' : '⚠ TERSINKRONISASI (TIDAK AKTIF)'}
              </span>
            </div>
            <div><strong>Nomor SEP:</strong> <span class="font-mono font-bold">${newSep}</span></div>
            <div><strong>Nama Peserta:</strong> ${resolvedName} (No. RM: ${resolvedRM})</div>
            <div><strong>No. Kartu BPJS:</strong> <span class="font-mono font-bold">${resolvedBpjs}</span> (13 Digit Angka)</div>
            <div><strong>NIK KTP:</strong> <span class="font-mono">${resolvedNik}</span></div>
            <div><strong>Status Kepesertaan:</strong> <span class="font-bold ${isCardActive ? 'text-emerald-700' : 'text-rose-700'}">${isCardActive ? 'AKTIF (PBI APBN / NON-PBI)' : 'TIDAK AKTIF (Tunggakan Premi / Non-Aktif)'}</span></div>
            <div><strong>Keterangan Respon:</strong> ${statusDesc}</div>
            <div><strong>Hak Kelas:</strong> ${hakKelas}</div>
            <div><strong>Faskes Rujukan 1:</strong> ${faskes1}</div>
            ${!isCardActive ? '<div class="p-2.5 bg-white rounded-lg border border-rose-200 text-rose-700 font-semibold mt-1">Peringatan Admisi: Status kartu BPJS TIDAK AKTIF. Pelayanan tidak dijamin oleh BPJS Kesehatan. Pasien disarankan menyelesaikan tunggakan iuran atau dialihkan ke pembayaran UMUM / Mandiri.</div>' : ''}
          </div>
        `,
        confirmButtonColor: isCardActive ? '#059669' : '#e11d48',
        confirmButtonText: isCardActive ? 'Gunakan SEP & Lanjutkan' : 'Pahami Status Tidak Aktif'
      });
    }, 600);
  };

  // Auto fill patient when selected
  const autoFillPatient = (p: Patient) => {
    setSelectedPasienLamaId(p.id);
    setJenisPasien('lama');
    setNoRM(p.noRM);
    setNik(p.nik);
    setNoIdentitasLain(p.otherIdentityNumber || '');
    setWniWna(p.nationalityStatus || (p.country && p.country !== 'INDONESIA' ? 'WNA' : 'WNI'));
    setKewarganegaraan(p.country || 'INDONESIA');
    setNamaLengkap(p.name);
    setNamaIbuKandung(p.motherName || '');
    setTempatLahir(p.birthPlace || '');
    setJenisKelamin(p.gender === 'M' || p.gender === '1' || p.gender === 'L' ? '1' : p.gender === 'F' || p.gender === '2' || p.gender === 'P' ? '2' : p.gender || '1');
    setTanggalLahir(p.dob);
    setGolonganDarah(p.bloodType || 'O');
    setRiwayatAlergi(p.allergy || '');
    setNoTelp(p.phone);
    setNoTelpRumah(p.homePhone || '');
    setEmail(p.email || '');

    const normAgama = normalizeAgama(p.religion);
    setAgama(normAgama);
    setAgamaLain(normAgama === 'Lain-lain' && p.religion && p.religion !== 'Lain-lain' ? p.religion : '');

    setStatusPernikahan(normalizeStatusPernikahan(p.maritalStatus));
    setPendidikan(normalizePendidikan(p.education));
    const normJob = normalizePekerjaan(p.occupation);
    setPekerjaan(normJob.option);
    setPekerjaanLain(normJob.custom);

    if (p.ethnicity) {
      const inMaster = MASTER_SUKU_INDONESIA.includes(p.ethnicity);
      setSukuManual(true);
      setSukuAutoSource('');
      if (inMaster) {
        setSuku(p.ethnicity);
        setSukuCustom('');
      } else {
        setSuku('Lainnya');
        setSukuCustom(p.ethnicity);
      }
    } else {
      setSukuManual(false);
    }

    if (p.language) {
      const inMasterLang = MASTER_BAHASA_PASIEN.includes(p.language);
      setBahasaManual(true);
      if (inMasterLang) {
        setBahasa(p.language);
        setBahasaCustom('');
      } else {
        setBahasa('Lainnya');
        setBahasaCustom(p.language);
      }
    } else {
      setBahasaManual(false);
      setBahasa('Bahasa Indonesia');
    }

    setPasienTidakDikenal(Boolean(p.isUnknownPatient));
    if (p.estimatedAgeRange) setPerkiraanUmur(p.estimatedAgeRange);
    setLokasiDitemukan(p.foundLocation || '');
    if (p.foundDate) setTanggalDitemukan(p.foundDate);
    setNamaPengantar(p.escortName || '');
    setNoHpPengantar(p.escortPhone || '');

    setCaraPembayaran(p.insuranceType === 'BPJS' ? 'BPJS KESEHATAN' : p.insuranceType === 'Umum' ? 'UMUM / CASH / DEBIT' : 'ASURANSI SWASTA');
    const cleanDigits = (p.noBPJS && p.noBPJS !== '-') ? p.noBPJS.replace(/\D/g, '').slice(0, 13) : '';
    setNoAsuransi(cleanDigits);
    setSatuSehatId('P-' + Math.floor(10000000 + Math.random() * 90000000));

    // Sinkronisasi status VClaim & DB Pasien Lokal bila ada nomor BPJS 13 digit
    if (p.insuranceType === 'BPJS' && cleanDigits.length === 13) {
      const isAktif = p.bpjsStatus !== 'Tidak Aktif';
      const autoSep = isAktif ? `0012R0010826V${Math.floor(100000 + Math.random() * 900000)}` : '';
      setGeneratedSepDummy(autoSep);
      setCurrentVclaimStatus({
        checked: true,
        status: isAktif ? 'Aktif' : 'Tidak Aktif',
        statusDesc: p.bpjsNotes || (isAktif ? 'Peserta Terdaftar & Iuran Lunas' : 'Tunggakan Iuran 2 Bulan (Non-Aktif sejak 01/08/2026)'),
        hakKelas: p.bpjsClass || 'Kelas 1',
        faskes1: 'Puskesmas Kebon Jeruk (0112001)',
        lastChecked: new Date().toLocaleTimeString('id-ID'),
        responseCode: isAktif ? 'Aktif' : 'Tidak Aktif',
        dbSynced: true
      });
    } else {
      setGeneratedSepDummy('');
      setCurrentVclaimStatus(prev => ({
        ...prev,
        checked: false,
        dbSynced: false
      }));
    }

    if (p.country) setNegaraPasien(p.country);
    if (p.province) setProvinsi(p.province);
    if (p.regency) setKabupaten(p.regency);
    if (p.district) setKecamatan(p.district);
    if (p.subDistrict) setKelurahan(p.subDistrict);
    if (p.addressStreet) setAlamatJalanKtp(p.addressStreet);
    else setAlamatJalanKtp(p.address || '');
    setRtKtp(p.rt || '');
    setRwKtp(p.rw || '');
    setKodePosKtp(p.postalCode || '');

    const sameDom = p.domicileSameAsKtp !== false && !p.domicileAddress;
    setDomisiliSamaDenganKtp(sameDom);
    setAlamatDomisili(p.domicileAddress || '');
    setDomisiliNegara(p.domicileCountry || p.country || 'INDONESIA');
    setDomisiliProvinsi(p.domicileProvince || '');
    setDomisiliKabupaten(p.domicileRegency || '');
    setDomisiliKecamatan(p.domicileDistrict || '');
    setDomisiliKelurahan(p.domicileSubDistrict || '');
    setRtDomisili(p.domicileRt || '');
    setRwDomisili(p.domicileRw || '');
    setKodePosDomisili(p.domicilePostalCode || '');

    if (p.guarantor) {
      setNamaPenanggungJawab(p.guarantor.name || '');
      setNoHpPenanggungJawab(p.guarantor.phone || '');
      const rel = p.guarantor.relation || 'Kerabat/Saudara';
      const inMasterRel = KMK_HUBUNGAN_PJ_OPTIONS.some(o => o.value === rel);
      setHubunganPenanggungJawab(inMasterRel ? rel : 'Lain-lain');
      setHubunganPJLain(inMasterRel ? '' : rel);
      if (p.guarantor.country) setNegaraPJ(p.guarantor.country);
      if (p.guarantor.province) setProvinsiPJ(p.guarantor.province);
      if (p.guarantor.regency) setKabupatenPJ(p.guarantor.regency);
      if (p.guarantor.district) setKecamatanPJ(p.guarantor.district);
      if (p.guarantor.subDistrict) setKelurahanPJ(p.guarantor.subDistrict);
      if (p.guarantor.addressStreet) setAlamatJalanPJ(p.guarantor.addressStreet);
    }

    Swal.fire({
      icon: 'success',
      title: 'Data Pasien Otomatis Diterapkan!',
      text: `Pasien ${p.name} (${p.noRM}) berhasil dimuat untuk Pendaftaran ${serviceType}.`,
      timer: 1600,
      showConfirmButton: false
    });
  };

  const handleSyncSatuSehat = () => {
    if (!nik || nik.length < 10) {
      Swal.fire({
        icon: 'warning',
        title: 'Validasi NIK',
        text: 'Masukkan 16 Digit NIK KTP Pasien terlebih dahulu',
        confirmButtonColor: '#2563eb'
      });
      return;
    }
    setSatuSehatSyncing(true);
    setTimeout(() => {
      setSatuSehatSyncing(false);
      const generatedSatuSehat = 'P-' + Math.floor(10000000 + Math.random() * 90000000);
      setSatuSehatId(generatedSatuSehat);
      Swal.fire({
        icon: 'success',
        title: 'Terhubung SatuSehat Kemenkes',
        text: `Identitas pasien berhasil disinkronisasi. SatuSehat ID: ${generatedSatuSehat}`,
        timer: 1800,
        showConfirmButton: false
      });
    }, 900);
  };

  const calculateAgeStr = (dobStr: string) => {
    if (!dobStr) return '0 Tahun';
    const birth = new Date(dobStr);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    if (months < 0 || (months === 0 && now.getDate() < birth.getDate())) {
      years--;
      months += 12;
    }
    return `${years} Tahun ${months} Bulan`;
  };

  const searchedPatients = useMemo(() => {
    const list = (!searchNoRM && !searchName && !searchDob) ? patients.slice(0, 10) : patients.filter(p => {
      const matchRM = searchNoRM ? p.noRM.toLowerCase().includes(searchNoRM.toLowerCase()) : true;
      const matchName = searchName ? p.name.toLowerCase().includes(searchName.toLowerCase()) : true;
      const matchDob = searchDob ? p.dob === searchDob : true;
      return matchRM && matchName && matchDob;
    });
    return [...list].sort((a, b) => {
      const numA = parseInt(a.noRM.replace(/\D/g, '') || '0', 10);
      const numB = parseInt(b.noRM.replace(/\D/g, '') || '0', 10);
      return numA - numB;
    });
  }, [patients, searchNoRM, searchName, searchDob]);

  // Computed patient & clinical targets for fragmentation and time-limit checks
  const currentTargetPatientId = jenisPasien === 'lama' ? selectedPasienLamaId : '';
  const currentTargetPatient = currentTargetPatientId ? getPatient(currentTargetPatientId) : null;
  const currentPoliTujuan = serviceType === 'IGD' 
    ? 'Instalasi Gawat Darurat (IGD)' 
    : serviceType === 'Rawat Inap' 
    ? (ruangRawatBangsal || poliklinikTujuan || 'Rawat Inap Bangsal')
    : poliklinikTujuan;

  const currentFragmentationCheck = useMemo(() => {
    if (!currentTargetPatientId) return { isPotential: false };
    return checkPotentialFragmentation(
      currentTargetPatientId,
      currentPoliTujuan,
      serviceType,
      tglKunjungan,
      registrations
    );
  }, [currentTargetPatientId, currentPoliTujuan, serviceType, tglKunjungan, registrations]);

  const currentRalanLimitCheck = useMemo(() => {
    if (serviceType !== 'Rawat Jalan') return { isExceeded: false, diffDays: 0, maxDays: 7, message: '', canBypassWithApproval: false };
    return checkRawatJalanLimit(tglRujukanKontrol, tglKunjungan);
  }, [serviceType, tglRujukanKontrol, tglKunjungan]);

  // Form Submission
  const handleSubmitRegistration = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isEditable) {
      Swal.fire({
        icon: 'warning',
        title: 'Akses Terbatas (Mode Lihat)',
        text: 'Akun Anda berada dalam Mode Lihat (Read-Only) untuk modul Pendaftaran.',
        confirmButtonColor: '#d97706'
      });
      return;
    }

    const trimmedName = namaLengkap.trim();
    if (!trimmedName && serviceType !== 'Bayi Baru Lahir' && !pasienTidakDikenal) {
      Swal.fire({
        icon: 'warning',
        title: 'Nama Pasien Wajib Diisi',
        text: 'Nama Lengkap Pasien merupakan data mandatory dan wajib diisi sebelum menyimpan pendaftaran.',
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    const finalPatientName = serviceType === 'Bayi Baru Lahir'
      ? (trimmedName || `By. Ny. ${(bblNamaIbu || namaIbuKandung).trim() || 'Pasien'}`)
      : pasienTidakDikenal && !trimmedName
      ? `PASIEN TIDAK DIKENAL (${jenisKelamin === '2' ? 'MRS. X' : 'MR. X'})`
      : trimmedName;

    if (!finalPatientName.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Nama Pasien Wajib Diisi',
        text: 'Nama Lengkap Pasien wajib diisi.',
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    let targetPatientId = jenisPasien === 'lama' ? selectedPasienLamaId : '';

    // Validasi Duplikat Pendaftaran di Hari yang Sama (>1x tidak boleh kecuali Pasien Umum)
    const isUmum = caraPembayaran.toUpperCase().includes('UMUM') || 
                   caraPembayaran.toUpperCase().includes('CASH') || 
                   caraPembayaran.toUpperCase().includes('MANDIRI');

    if (!isUmum) {
      const todayDate = tglKunjungan || new Date().toISOString().split('T')[0];
      const duplicateReg = registrations.find(r => {
        if (r.status === 'Batal' || r.date !== todayDate) return false;
        if (targetPatientId && r.patientId === targetPatientId) return true;
        const p = getPatient(r.patientId);
        if (!p) return false;
        if (noRM && p.noRM === noRM) return true;
        if (nik && p.nik === nik) return true;
        if (noAsuransi && p.noBPJS && p.noBPJS === noAsuransi) return true;
        if (finalPatientName && p.name.trim().toLowerCase() === finalPatientName.trim().toLowerCase() && tanggalLahir && p.dob === tanggalLahir) return true;
        return false;
      });

      if (duplicateReg) {
        Swal.fire({
          icon: 'error',
          title: 'Pendaftaran Duplikat Ditolak',
          html: `
            <div class="text-left text-xs space-y-2 mt-1">
              <p class="font-bold text-rose-700">Pasien <strong>${finalPatientName}</strong> sudah memiliki pendaftaran aktif pada hari ini (${todayDate}) dengan No. Registrasi <strong>${duplicateReg.id}</strong> di unit <strong>${duplicateReg.type} (${duplicateReg.poli})</strong>.</p>
              <p class="text-slate-600">Sesuai regulasi penjamin ${caraPembayaran}, pasien tidak diperkenankan mendaftar lebih dari 1 kali pada hari yang sama <strong>kecuali sebagai Pasien UMUM / Mandiri</strong>.</p>
            </div>
          `,
          confirmButtonColor: '#2563eb'
        });
        return;
      }
    }

    // Validasi No. BPJS: Harus angka dan 13 digit
    if (caraPembayaran.includes('BPJS') && noAsuransi && noAsuransi.length !== 13) {
      Swal.fire({
        icon: 'warning',
        title: 'Validasi No. Kartu BPJS',
        text: `Nomor Kartu BPJS Kesehatan harus tepat 13 digit angka (saat ini ${noAsuransi.length} digit). Harap periksa kembali.`,
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    // VALIDASI 1: Batas Waktu Pelayanan Rawat Jalan (Maksimal 7 Hari)
    if (serviceType === 'Rawat Jalan') {
      const ralanLimit = checkRawatJalanLimit(tglRujukanKontrol, tglKunjungan);
      if (ralanLimit.isExceeded && !overrideRalanLimit) {
        Swal.fire({
          icon: 'error',
          title: 'Transaksi Input Dibatasi (Batas Waktu Rawat Jalan Terlampaui)',
          html: `
            <div class="text-left text-xs space-y-2 mt-1">
              <p class="font-bold text-rose-700">Batas waktu kunjungan atau kontrol rawat jalan ditetapkan maksimal selama 7 hari.</p>
              <p class="text-slate-700">Tanggal surat rujukan/kontrol yang dimasukkan (<strong class="font-mono">${tglRujukanKontrol}</strong>) telah melampaui ketentuan batas waktu (<strong class="text-rose-700">${ralanLimit.diffDays} hari yang lalu</strong>).</p>
              <p class="text-slate-600">Sesuai SOP & regulasi sistem, transaksi pendaftaran kontrol dibatasi. Pasien wajib memperbarui surat rujukan dari FKTP atau diterbitkan surat kontrol baru oleh DPJP sebelum pendaftaran dapat diproses.</p>
              <p class="text-slate-500 italic mt-2">* Jika dokter DPJP telah memberikan persetujuan khusus, centang otorisasi surat kontrol baru pada formulir rawat jalan.</p>
            </div>
          `,
          confirmButtonColor: '#2563eb'
        });
        return;
      }
    }

    // VALIDASI 2: Batas Waktu Pelayanan Rawat Inap (Maksimal 30 Hari)
    if (serviceType === 'Rawat Inap' && targetPatientId) {
      const activeRanap = registrations.find(r => 
        r.patientId === targetPatientId && 
        r.type === 'Rawat Inap' && 
        r.status === 'Dirawat'
      );
      if (activeRanap) {
        const ranapLimit = checkRawatInapLimit(activeRanap.date, tglKunjungan);
        if (ranapLimit.isExceeded && !activeRanap.overrideBatasWaktu?.approved) {
          Swal.fire({
            icon: 'error',
            title: 'Transaksi Input Dibatasi (Batas Waktu Rawat Inap Terlampaui)',
            html: `
              <div class="text-left text-xs space-y-2 mt-1">
                <p class="font-bold text-rose-700">Pasien ini masih tercatat aktif dalam perawatan rawat inap (${activeRanap.room || 'Bangsal'}) selama <strong class="font-mono text-rose-800">${ranapLimit.losDays} hari</strong> (Maksimal 30 Hari).</p>
                <p class="text-slate-600">Sesuai ketentuan, batas waktu perawatan rawat inap ditetapkan maksimal selama 30 hari. Input admisi baru atau transaksi perawatan dibatasi hingga evaluasi komite medik dan persetujuan perpanjangan diverifikasi.</p>
              </div>
            `,
            confirmButtonColor: '#2563eb'
          });
          return;
        }
      }
    }

    // VALIDASI 3: Deteksi Potensi Fragmentasi Riwayat Berobat Pasien
    if (currentFragmentationCheck.isPotential && !justifiedFragmentationReason) {
      setFragmentasiModalData({
        isOpen: true,
        patient: currentTargetPatient || (targetPatientId ? getPatient(targetPatientId) : undefined),
        targetPoli: currentPoliTujuan,
        targetDate: tglKunjungan,
        previousVisit: currentFragmentationCheck.previousVisit,
        diffDays: currentFragmentationCheck.diffDays,
        reason: currentFragmentationCheck.reason,
        recommendation: currentFragmentationCheck.recommendation
      });
      return;
    }

    let effectiveDoctor = dokterSpesialis;
    if (serviceType === 'IGD') effectiveDoctor = igdDokterJaga || 'U002';
    if (serviceType === 'Rawat Inap') effectiveDoctor = ranapDpjpUtama || 'U002';
    if (serviceType === 'Bayi Baru Lahir') effectiveDoctor = 'U002';
    if (!effectiveDoctor && doctors.length > 0) effectiveDoctor = doctors[0].id;

    const resolvedSuku = suku === 'Lainnya' ? (sukuCustom.trim() || undefined) : (suku.trim() || undefined);
    const resolvedBahasa = bahasa === 'Lainnya' ? (bahasaCustom.trim() || 'Bahasa Indonesia') : (bahasa.trim() || 'Bahasa Indonesia');
    const resolvedAgama = agama === 'Lain-lain' ? (agamaLain.trim() || 'Lain-lain') : agama;
    const resolvedPekerjaan = pekerjaan === '5: Lain-lain' ? (pekerjaanLain.trim() || '5: Lain-lain') : pekerjaan;
    const resolvedHubunganPJ = hubunganPenanggungJawab === 'Lain-lain' ? (hubunganPJLain.trim() || 'Lain-lain') : hubunganPenanggungJawab;
    const resolvedMotherName = serviceType === 'Bayi Baru Lahir'
      ? (bblNamaIbu.trim() || namaIbuKandung.trim() || undefined)
      : (namaIbuKandung.trim() || undefined);
    const resolvedNik = nik.trim() || (
      serviceType === 'Bayi Baru Lahir'
        ? (bblNikIbu || '9999999999999999')
        : pasienTidakDikenal
        ? '9999999999999999'
        : '3173' + Math.floor(100000000000 + Math.random() * 900000000000)
    );

    // 1. Create or resolve Patient
    if (jenisPasien === 'baru' || !targetPatientId) {
      const rtRwText = (rtKtp || rwKtp) ? `, RT ${rtKtp || '000'}/RW ${rwKtp || '000'}` : '';
      const fullAddr = `${alamatJalanKtp || 'Jl. Raya No. 12'}${rtRwText}, Kel. ${kelurahan || '-'}, Kec. ${kecamatan || '-'}, ${kabupaten || '-'}, ${provinsi || '-'}${kodePosKtp ? ` ${kodePosKtp}` : ''}, ${negaraPasien}`;
      const newPatient = addPatient({
        noRM,
        nik: resolvedNik,
        otherIdentityNumber: noIdentitasLain.trim() || undefined,
        nationalityStatus: wniWna,
        name: finalPatientName,
        birthPlace: tempatLahir.trim() || undefined,
        dob: tanggalLahir || (pasienTidakDikenal ? new Date().toISOString().split('T')[0] : ''),
        gender: jenisKelamin,
        religion: resolvedAgama,
        ethnicity: resolvedSuku,
        language: resolvedBahasa,
        education: pendidikan,
        occupation: resolvedPekerjaan,
        maritalStatus: statusPernikahan,
        address: fullAddr,
        rt: rtKtp.trim() || undefined,
        rw: rwKtp.trim() || undefined,
        postalCode: kodePosKtp.trim() || undefined,
        domicileSameAsKtp: domisiliSamaDenganKtp,
        domicileAddress: domisiliSamaDenganKtp ? (alamatJalanKtp.trim() || undefined) : (alamatDomisili.trim() || undefined),
        domicileRt: domisiliSamaDenganKtp ? (rtKtp.trim() || undefined) : (rtDomisili.trim() || undefined),
        domicileRw: domisiliSamaDenganKtp ? (rwKtp.trim() || undefined) : (rwDomisili.trim() || undefined),
        domicileSubDistrict: domisiliSamaDenganKtp ? (kelurahan || undefined) : (domisiliKelurahan || undefined),
        domicileDistrict: domisiliSamaDenganKtp ? (kecamatan || undefined) : (domisiliKecamatan || undefined),
        domicileRegency: domisiliSamaDenganKtp ? (kabupaten || undefined) : (domisiliKabupaten || undefined),
        domicilePostalCode: domisiliSamaDenganKtp ? (kodePosKtp.trim() || undefined) : (kodePosDomisili.trim() || undefined),
        domicileProvince: domisiliSamaDenganKtp ? (provinsi || undefined) : (domisiliProvinsi || undefined),
        domicileCountry: domisiliSamaDenganKtp ? negaraPasien : domisiliNegara,
        phone: noTelp || '081234567890',
        homePhone: noTelpRumah.trim() || undefined,
        email: email.trim() || undefined,
        bloodType: golonganDarah || 'O',
        allergy: riwayatAlergi || '-',
        insuranceType: caraPembayaran.includes('BPJS') ? 'BPJS' : caraPembayaran.includes('ASURANSI') ? 'Asuransi' : 'Umum',
        noBPJS: noAsuransi || '-',
        bpjsStatus: caraPembayaran.includes('BPJS') ? currentVclaimStatus.status : undefined,
        bpjsClass: caraPembayaran.includes('BPJS') ? currentVclaimStatus.hakKelas : undefined,
        bpjsNotes: caraPembayaran.includes('BPJS') ? currentVclaimStatus.statusDesc : undefined,
        country: negaraPasien,
        province: provinsi,
        regency: kabupaten,
        district: kecamatan,
        subDistrict: kelurahan,
        addressStreet: alamatJalanKtp,
        isUnknownPatient: pasienTidakDikenal || undefined,
        estimatedAgeRange: pasienTidakDikenal ? perkiraanUmur : undefined,
        foundLocation: pasienTidakDikenal ? (lokasiDitemukan.trim() || undefined) : undefined,
        foundDate: pasienTidakDikenal ? (tanggalDitemukan || undefined) : undefined,
        escortName: namaPengantar.trim() || undefined,
        escortPhone: noHpPengantar.trim() || undefined,
        guarantor: {
          name: namaPenanggungJawab,
          phone: noHpPenanggungJawab,
          relation: resolvedHubunganPJ,
          country: negaraPJ,
          province: provinsiPJ,
          regency: kabupatenPJ,
          district: kecamatanPJ,
          subDistrict: kelurahanPJ,
          addressStreet: alamatJalanPJ
        },
        motherNik: serviceType === 'Bayi Baru Lahir' ? bblNikIbu : undefined,
        motherName: resolvedMotherName,
        birthWeight: serviceType === 'Bayi Baru Lahir' ? bblBeratLahir : undefined,
        birthLength: serviceType === 'Bayi Baru Lahir' ? bblPanjangBadan : undefined,
        headCircumference: serviceType === 'Bayi Baru Lahir' ? bblLingkarKepala : undefined,
        apgarScore: serviceType === 'Bayi Baru Lahir' ? `${bblApgar1}-${bblApgar5}-${bblApgar10}` : undefined,
        deliveryMethod: serviceType === 'Bayi Baru Lahir' ? bblCaraPersalinan : undefined
      });
      targetPatientId = newPatient.id;
    } else if (targetPatientId) {
      // Sinkronkan seluruh perbaikan identitas pasien master ke database (koreksi nama, nik, alamat, telp, dll)
      const rtRwText = (rtKtp || rwKtp) ? `, RT ${rtKtp || '000'}/RW ${rwKtp || '000'}` : '';
      const fullAddr = alamatJalanKtp 
        ? `${alamatJalanKtp}${rtRwText}, Kel. ${kelurahan || '-'}, Kec. ${kecamatan || '-'}, ${kabupaten || '-'}, ${provinsi || '-'}${kodePosKtp ? ` ${kodePosKtp}` : ''}, ${negaraPasien}`
        : undefined;

      const patientUpdates: Partial<Patient> = {
        name: finalPatientName,
        nik: nik || undefined,
        otherIdentityNumber: noIdentitasLain.trim() || undefined,
        nationalityStatus: wniWna,
        birthPlace: tempatLahir.trim() || undefined,
        dob: tanggalLahir || undefined,
        gender: jenisKelamin || undefined,
        religion: resolvedAgama || undefined,
        ethnicity: resolvedSuku,
        language: resolvedBahasa,
        education: pendidikan || undefined,
        occupation: resolvedPekerjaan || undefined,
        maritalStatus: statusPernikahan || undefined,
        phone: noTelp || undefined,
        homePhone: noTelpRumah.trim() || undefined,
        email: email.trim() || undefined,
        bloodType: golonganDarah || undefined,
        allergy: riwayatAlergi || undefined,
        country: negaraPasien || undefined,
        province: provinsi || undefined,
        regency: kabupaten || undefined,
        district: kecamatan || undefined,
        subDistrict: kelurahan || undefined,
        addressStreet: alamatJalanKtp || undefined,
        rt: rtKtp.trim() || undefined,
        rw: rwKtp.trim() || undefined,
        postalCode: kodePosKtp.trim() || undefined,
        domicileSameAsKtp: domisiliSamaDenganKtp,
        domicileAddress: domisiliSamaDenganKtp ? (alamatJalanKtp.trim() || undefined) : (alamatDomisili.trim() || undefined),
        domicileRt: domisiliSamaDenganKtp ? (rtKtp.trim() || undefined) : (rtDomisili.trim() || undefined),
        domicileRw: domisiliSamaDenganKtp ? (rwKtp.trim() || undefined) : (rwDomisili.trim() || undefined),
        domicileSubDistrict: domisiliSamaDenganKtp ? (kelurahan || undefined) : (domisiliKelurahan || undefined),
        domicileDistrict: domisiliSamaDenganKtp ? (kecamatan || undefined) : (domisiliKecamatan || undefined),
        domicileRegency: domisiliSamaDenganKtp ? (kabupaten || undefined) : (domisiliKabupaten || undefined),
        domicilePostalCode: domisiliSamaDenganKtp ? (kodePosKtp.trim() || undefined) : (kodePosDomisili.trim() || undefined),
        domicileProvince: domisiliSamaDenganKtp ? (provinsi || undefined) : (domisiliProvinsi || undefined),
        domicileCountry: domisiliSamaDenganKtp ? negaraPasien : domisiliNegara,
        motherName: resolvedMotherName,
        ...(serviceType === 'Bayi Baru Lahir' && bblNikIbu ? { motherNik: bblNikIbu } : {}),
        isUnknownPatient: pasienTidakDikenal || undefined,
        estimatedAgeRange: pasienTidakDikenal ? perkiraanUmur : undefined,
        foundLocation: pasienTidakDikenal ? (lokasiDitemukan.trim() || undefined) : undefined,
        foundDate: pasienTidakDikenal ? (tanggalDitemukan || undefined) : undefined,
        escortName: namaPengantar.trim() || undefined,
        escortPhone: noHpPengantar.trim() || undefined,
      };

      if (fullAddr) patientUpdates.address = fullAddr;

      if (caraPembayaran.includes('BPJS')) {
        patientUpdates.insuranceType = 'BPJS';
        patientUpdates.noBPJS = noAsuransi || '-';
        if (currentVclaimStatus.status) patientUpdates.bpjsStatus = currentVclaimStatus.status;
        if (currentVclaimStatus.hakKelas) patientUpdates.bpjsClass = currentVclaimStatus.hakKelas;
        if (currentVclaimStatus.statusDesc) patientUpdates.bpjsNotes = currentVclaimStatus.statusDesc;
      } else if (caraPembayaran.includes('ASURANSI')) {
        patientUpdates.insuranceType = 'Asuransi';
      } else {
        patientUpdates.insuranceType = 'Umum';
      }

      updatePatient(targetPatientId, patientUpdates);
    }

    // 2. Resolve Active Unit / Poli & Room
    let activePoli = poliklinikTujuan;
    let activeRoom: string | undefined = undefined;

    if (serviceType === 'IGD') {
      activePoli = 'Instalasi Gawat Darurat (IGD)';
    } else if (serviceType === 'Rawat Inap') {
      activePoli = poliklinikTujuan || 'Rawat Inap Bangsal';
      activeRoom = `${ruangRawatBangsal} (${kelasRawatInap}) - ${noKamarBed}`;
    } else if (serviceType === 'Bayi Baru Lahir') {
      activePoli = 'Perinatologi & Rawat Gabung Neonatus';
      activeRoom = `${bblRuangPerawatan} - Boks Bayi 01`;
    }

    const activeSep = caraPembayaran.includes('BPJS')
      ? (generatedSepDummy || `0012R0010826V${Math.floor(100000 + Math.random() * 900000)}`)
      : undefined;

    const newReg = addRegistration({
      patientId: targetPatientId,
      type: serviceType,
      poli: activePoli,
      dpjp: effectiveDoctor,
      sepNo: activeSep,
      room: activeRoom,
      bedId: serviceType === 'Rawat Inap' ? selectedBedId : undefined,
      naikKelas: (serviceType === 'Rawat Inap' && isNaikKelas) ? { isNaik: true, dari: naikKelasDari, ke: naikKelasKe } : undefined,
      potensiFragmentasi: currentFragmentationCheck.isPotential || false,
      fragmentasiReason: justifiedFragmentationReason || currentFragmentationCheck.reason || undefined,
      rujukanDate: serviceType === 'Rawat Jalan' ? tglRujukanKontrol : undefined,
      batasWaktuTerlampaui: serviceType === 'Rawat Jalan' ? currentRalanLimitCheck.isExceeded : false,
      batasWaktuKeterangan: serviceType === 'Rawat Jalan' && currentRalanLimitCheck.isExceeded
        ? `Batas waktu rujukan/kontrol rawat jalan (${currentRalanLimitCheck.diffDays} hari > 7 hari)`
        : undefined,
      overrideBatasWaktu: (serviceType === 'Rawat Jalan' && overrideRalanLimit) ? {
        approved: true,
        approvedBy: 'DPJP Rawat Jalan',
        approvedAt: new Date().toISOString(),
        reason: 'Otorisasi surat kontrol baru disetujui DPJP'
      } : undefined,
      escortName: namaPengantar.trim() || undefined,
      escortPhone: noHpPengantar.trim() || undefined,
      isUnknownPatient: pasienTidakDikenal || undefined,
      estimatedAgeRange: pasienTidakDikenal ? perkiraanUmur : undefined,
      foundLocation: pasienTidakDikenal ? (lokasiDitemukan.trim() || undefined) : undefined,
      foundDate: pasienTidakDikenal ? (tanggalDitemukan || undefined) : undefined
    });

    setJustifiedFragmentationReason('');
    setOverrideRalanLimit(false);

    const docObj = getUser(effectiveDoctor);

    const tracerLabel = serviceType === 'Rawat Jalan' 
      ? '🖨️ Cetak Tracer Rawat Jalan'
      : serviceType === 'Rawat Inap'
      ? '🖨️ Cetak Tracer Rawat Inap'
      : serviceType === 'IGD'
      ? '🖨️ Cetak Tracer IGD'
      : '🖨️ Cetak Tracer Neonatus / Bayi';

    // 3. SweetAlert Confirmation
    Swal.fire({
      icon: 'success',
      title: `Pendaftaran ${serviceType} Berhasil!`,
      html: `
        <div class="text-left text-xs space-y-2 mt-2 bg-blue-50 p-3.5 rounded-xl border border-blue-200 text-slate-800">
          <div><strong>No. Rekam Medis (RM):</strong> <span class="font-mono text-blue-700 font-bold">${noRM}</span></div>
          <div><strong>No. Registrasi:</strong> <span class="font-mono font-bold">${newReg.id}</span></div>
          <div><strong>Nama Pasien:</strong> <strong>${finalPatientName}</strong></div>
          <div><strong>Unit Pelayanan:</strong> ${serviceType} (${activePoli})</div>
          ${serviceType === 'Rawat Inap' ? `<div><strong>Ruang & Tempat Tidur:</strong> ${activeRoom}</div>` : ''}
          ${serviceType === 'Rawat Inap' && isNaikKelas ? `<div class="text-amber-800 font-medium"><strong>Status Naik Kelas:</strong> Ya (${naikKelasDari} → ${naikKelasKe})</div>` : ''}
          <div><strong>DPJP Dokter:</strong> ${docObj?.name || 'dr. Sari Dewi, Sp.PD'}</div>
          <div><strong>Penanggung Jawab:</strong> ${namaPenanggungJawab || '-'} (${hubunganPenanggungJawab})</div>
          <div class="text-emerald-700 font-bold pt-1 border-t border-blue-200 flex items-center gap-1">
            <span>✓ Rekam Medis Elektronik (RME) KMK 1423 & General Consent Diterbitkan</span>
          </div>
        </div>
      `,
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: 'Buka Rekam Medis (RME)',
      denyButtonText: tracerLabel,
      cancelButtonText: 'Daftar Registrasi',
      confirmButtonColor: '#2563eb',
      denyButtonColor: '#e11d48',
      cancelButtonColor: '#64748b'
    }).then((result) => {
      if (result.isConfirmed) {
        navigate('rekammedis', { patientId: targetPatientId, regId: newReg.id, initialTab: 'identitas' });
      } else if (result.isDenied) {
        setTracerModalRegId(newReg.id);
        setViewMode('list');
      } else {
        setViewMode('list');
      }
    });
  };

  // Filtered registrations for Laporan Kunjungan
  const laporanKunjunganFiltered = useMemo(() => {
    return registrations.filter(r => {
      const p = getPatient(r.patientId);
      if (!p) return false;

      if (laporanSearchTerm.trim()) {
        const q = laporanSearchTerm.toLowerCase();
        const matchNik = p.nik ? p.nik.toLowerCase().includes(q) : false;
        const matchBpjs = p.noBPJS ? p.noBPJS.toLowerCase().includes(q) : false;
        const matchRM = p.noRM ? p.noRM.toLowerCase().includes(q) : false;
        const matchName = p.name ? p.name.toLowerCase().includes(q) : false;
        const matchRegId = r.id.toLowerCase().includes(q);
        if (!matchNik && !matchBpjs && !matchRM && !matchName && !matchRegId) {
          return false;
        }
      }

      if (laporanTahun !== 'all' && r.date && !r.date.startsWith(laporanTahun)) return false;
      if (laporanBulan !== 'all' && r.date && r.date.split('-')[1] !== laporanBulan) return false;
      if (laporanTanggal && r.date && r.date !== laporanTanggal) return false;

      if (laporanCaraBayar !== 'all') {
        const isBpjs = p.insuranceType === 'BPJS' || (r.sepNo && r.sepNo !== '-');
        const isAsuransi = p.insuranceType === 'Asuransi';
        if (laporanCaraBayar === 'BPJS' && !isBpjs) return false;
        if (laporanCaraBayar === 'Umum' && (isBpjs || isAsuransi)) return false;
        if (laporanCaraBayar === 'Asuransi' && !isAsuransi) return false;
      }

      if (laporanTipeLayanan !== 'all' && r.type !== laporanTipeLayanan) return false;
      if (laporanStatus !== 'all' && r.status !== laporanStatus) return false;

      if (laporanValidasiFilter === 'fragmentasi') {
        const isFrag = r.potensiFragmentasi || checkPotentialFragmentation(r.patientId, r.poli, r.type, r.date, registrations, r.id).isPotential;
        if (!isFrag) return false;
      }
      if (laporanValidasiFilter === 'batas_waktu') {
        const isRalanLimit = r.type === 'Rawat Jalan' && (r.batasWaktuTerlampaui || (r.rujukanDate ? checkRawatJalanLimit(r.rujukanDate, r.date).isExceeded : false));
        const isRanapLimit = r.type === 'Rawat Inap' && checkRawatInapLimit(r.date).isExceeded;
        if (!isRalanLimit && !isRanapLimit) return false;
      }

      return true;
    }).sort((a, b) => {
      const patA = getPatient(a.patientId);
      const patB = getPatient(b.patientId);
      const numA = parseInt((patA?.noRM || '').replace(/\D/g, '') || '0', 10);
      const numB = parseInt((patB?.noRM || '').replace(/\D/g, '') || '0', 10);
      return numA - numB;
    });
  }, [registrations, patients, laporanSearchTerm, laporanTahun, laporanBulan, laporanTanggal, laporanCaraBayar, laporanTipeLayanan, laporanStatus, laporanValidasiFilter]);

  // Statistics KPI
  const statsKunjungan = useMemo(() => {
    const total = laporanKunjunganFiltered.length;
    const rawatJalan = laporanKunjunganFiltered.filter(r => r.type === 'Rawat Jalan').length;
    const rawatInap = laporanKunjunganFiltered.filter(r => r.type === 'Rawat Inap').length;
    const igd = laporanKunjunganFiltered.filter(r => r.type === 'IGD').length;
    const bbl = laporanKunjunganFiltered.filter(r => r.type === 'Bayi Baru Lahir').length;
    const bpjs = laporanKunjunganFiltered.filter(r => {
      const p = getPatient(r.patientId);
      return p?.insuranceType === 'BPJS' || (r.sepNo && r.sepNo !== '-');
    }).length;
    const umum = total - bpjs;
    const batal = laporanKunjunganFiltered.filter(r => r.status === 'Batal').length;
    const fragmentasiCount = laporanKunjunganFiltered.filter(r => 
      r.potensiFragmentasi || checkPotentialFragmentation(r.patientId, r.poli, r.type, r.date, registrations, r.id).isPotential
    ).length;
    const batasWaktuCount = laporanKunjunganFiltered.filter(r => {
      const isRalan = r.type === 'Rawat Jalan' && (r.batasWaktuTerlampaui || (r.rujukanDate ? checkRawatJalanLimit(r.rujukanDate, r.date).isExceeded : false));
      const isRanap = r.type === 'Rawat Inap' && checkRawatInapLimit(r.date).isExceeded;
      return isRalan || isRanap;
    }).length;

    return { total, rawatJalan, rawatInap, igd, bbl, bpjs, umum, batal, fragmentasiCount, batasWaktuCount };
  }, [laporanKunjunganFiltered, patients, registrations]);

  const handleCancelRegistration = (regId: string) => {
    if (!isEditable) {
      Swal.fire({
        icon: 'warning',
        title: 'Akses Terbatas',
        text: 'Anda tidak memiliki hak akses untuk membatalkan pendaftaran.',
        confirmButtonColor: '#d97706'
      });
      return;
    }

    Swal.fire({
      title: 'Batalkan Registrasi?',
      text: `Apakah Anda yakin ingin membatalkan status registrasi ${regId}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Batalkan Registrasi',
      cancelButtonText: 'Tutup',
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b'
    }).then((result) => {
      if (result.isConfirmed) {
        cancelRegistration(regId);
        Swal.fire({
          icon: 'success',
          title: 'Registrasi Dibatalkan',
          text: `Status kunjungan ${regId} berhasil diubah menjadi Batal.`,
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };

  const handleOpenEditModal = (r: Registration) => {
    setEditRegId(r.id);
    setEditPoli(r.poli);
    setEditDpjp(r.dpjp);
    setEditStatus(r.status || 'Selesai');
    setEditRoom(r.room || '');
  };

  const handleSaveEdit = () => {
    if (!editRegId) return;
    updateRegistration(editRegId, {
      poli: editPoli,
      dpjp: editDpjp,
      status: editStatus,
      room: editRoom || null
    });
    setEditRegId(null);
    Swal.fire({
      icon: 'success',
      title: 'Perubahan Disimpan',
      text: 'Data kunjungan pasien berhasil diperbarui.',
      timer: 1500,
      showConfirmButton: false
    });
  };

  const handleExportCsv = () => {
    const headers = ['No. Reg', 'Tanggal', 'No. RM', 'NIK', 'Nama Pasien', 'Layanan', 'Poli / Ruang', 'DPJP', 'Penjamin', 'No. BPJS/SEP', 'Status'];
    const rows = laporanKunjunganFiltered.map(r => {
      const p = getPatient(r.patientId);
      const doc = getUser(r.dpjp);
      return [
        `"${r.id}"`,
        `"${r.date}"`,
        `"${p?.noRM || '-'}"`,
        `"${p?.nik || '-'}"`,
        `"${p?.name || '-'}"`,
        `"${r.type}"`,
        `"${r.poli} ${r.room ? `(${r.room})` : ''}"`,
        `"${doc?.name || '-'}"`,
        `"${p?.insuranceType || 'Umum'}"`,
        `"${r.sepNo || '-'}"`,
        `"${r.status || 'Selesai'}"`
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Kunjungan_Pasien_SIMRS_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRegs = typeFilter
    ? registrations.filter(r => r.type === typeFilter)
    : registrations;

  const detailReg = detailRegId ? registrations.find(r => r.id === detailRegId) : null;
  const detailPatient = detailReg ? getPatient(detailReg.patientId) : null;
  const detailDoctor = detailReg ? getUser(detailReg.dpjp) : null;

  const kiupFilteredPatients = useMemo(() => {
    if (!kiupSearchTerm.trim()) return patients;
    const q = kiupSearchTerm.toLowerCase().trim();
    return patients.filter(p => {
      const matchRM = p.noRM.toLowerCase().includes(q);
      const matchName = p.name.toLowerCase().includes(q);
      const matchNik = p.nik ? p.nik.includes(q) : false;
      const matchBpjs = p.noBPJS ? p.noBPJS.includes(q) : false;
      const matchAddr = p.address ? p.address.toLowerCase().includes(q) : false;
      const matchDob = p.dob ? p.dob.includes(q) : false;
      return matchRM || matchName || matchNik || matchBpjs || matchAddr || matchDob;
    });
  }, [patients, kiupSearchTerm]);

  return (
    <div className="space-y-6">
      {/* Read-Only Mode Banner */}
      {!isEditable && <ReadOnlyBanner moduleName="Pendaftaran Pasien & Admisi" />}

      {/* Top Header with Module Title & Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              Pendaftaran & Admisi Pasien
            </h1>
            <p className="text-xs text-slate-500">
              Registrasi Pasien Baru, Kunjungan Poliklinik & Rawat Inap
            </p>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl shrink-0 flex-wrap">
          <button
            onClick={() => setViewMode('form')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'form'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-4 h-4" /> Form Registrasi
          </button>
          <button
            onClick={() => setViewMode('laporan')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'laporan'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-500" /> Kunjungan Pasien
          </button>
          <button
            onClick={() => setViewMode('indeks')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'indeks'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-purple-600" /> IUP (Indeks Utama Pasien)
          </button>
          <button
            onClick={() => navigate('bedmanagement')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
          >
            <Bed className="w-4 h-4 text-amber-500" /> Bed Management (Ranap)
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" /> Riwayat & Monitoring
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: FORMULIR REGISTRASI LANGSUNG */}
      {viewMode === 'form' && (
        <div className="space-y-6">
          <form onSubmit={handleSubmitRegistration} className="space-y-6">
          
          {/* SERVICE TYPE SELECTION BAR: 4 DISTINCT UNIT FORMS */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <span>Pilih Unit Pelayanan Pendaftaran Pasien Sesuai Metadata KMK 1423:</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Formulir akan menyesuaikan variabel isian klinis dan admisi berdasarkan unit yang dipilih.
                </p>
              </div>

              {/* Status Pasien (Baru / Lama) */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-slate-500 font-bold">Status:</span>
                <div className="inline-flex rounded-xl p-0.5 bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setJenisPasien('baru');
                      resetFormToEmpty();
                    }}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      jenisPasien === 'baru' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Pasien Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => setJenisPasien('lama')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      jenisPasien === 'lama' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Pasien Lama / Cari RM
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Large Unit Form Switcher Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Form 1: IGD */}
              <button
                type="button"
                onClick={() => handleServiceTypeChange('IGD')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  serviceType === 'IGD'
                    ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-500/20 text-rose-950 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-rose-300 text-slate-700'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  serviceType === 'IGD' ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-600'
                }`}>
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-black text-xs">1. IGD</div>
                  <div className="text-[10px] text-slate-500 font-medium leading-none">Gawat Darurat & Triase</div>
                </div>
              </button>

              {/* Form 2: Rawat Jalan */}
              <button
                type="button"
                onClick={() => handleServiceTypeChange('Rawat Jalan')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  serviceType === 'Rawat Jalan'
                    ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/20 text-blue-950 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-blue-300 text-slate-700'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  serviceType === 'Rawat Jalan' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'
                }`}>
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-black text-xs">2. Rawat Jalan</div>
                  <div className="text-[10px] text-slate-500 font-medium leading-none">Poliklinik Spesialis</div>
                </div>
              </button>

              {/* Form 3: Rawat Inap */}
              <button
                type="button"
                onClick={() => handleServiceTypeChange('Rawat Inap')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  serviceType === 'Rawat Inap'
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-500/20 text-amber-950 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-amber-300 text-slate-700'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  serviceType === 'Rawat Inap' ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-700'
                }`}>
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-black text-xs">3. Rawat Inap</div>
                  <div className="text-[10px] text-slate-500 font-medium leading-none">Admisi Bangsal & Kamar</div>
                </div>
              </button>

              {/* Form 4: Bayi Baru Lahir */}
              <button
                type="button"
                onClick={() => handleServiceTypeChange('Bayi Baru Lahir')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  serviceType === 'Bayi Baru Lahir'
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-950 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-emerald-300 text-slate-700'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  serviceType === 'Bayi Baru Lahir' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  <Baby className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-black text-xs">4. Bayi Baru Lahir</div>
                  <div className="text-[10px] text-slate-500 font-medium leading-none">Neonatus & Perinatologi</div>
                </div>
              </button>
            </div>
          </div>

          {/* AUTO-FILL LOOKUP PANEL (Pencarian Cepat Pasien Lama Berdasarkan Nama & Tanggal Lahir) */}
          {(jenisPasien === 'lama' || serviceType === 'Rawat Inap') && (
            <div className="bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border-2 border-sky-300 p-4 rounded-2xl shadow-xs space-y-3">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-200/70 pb-2.5">
                <div className="flex items-center gap-2.5 text-sky-950 font-bold text-xs">
                  <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-black text-slate-900 block text-xs">Pencarian Pasien Terdaftar (Nama & Tgl Lahir)</span>
                    <span className="text-[10px] text-sky-700 font-normal">Ketik nama dan tanggal lahir untuk menampilkan pilihan pasien yang sesuai (tanpa perlu scroll ke bawah)</span>
                  </div>
                </div>

                {selectedPasienLamaId && (
                  <div className="flex items-center gap-1.5 self-start sm:self-auto">
                    <span className="text-[11px] text-emerald-800 font-bold px-2.5 py-1 bg-emerald-100 border border-emerald-300 rounded-lg flex items-center gap-1 shadow-2xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Data Pasien Terpilih & Terisi</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPasienLamaId('');
                        setSearchName('');
                        setSearchDob('');
                      }}
                      className="text-[11px] text-slate-600 hover:text-rose-600 underline font-semibold px-1.5 py-1 cursor-pointer transition-colors"
                    >
                      Reset / Ganti
                    </button>
                  </div>
                )}
              </div>

              {/* Dual Search Input: Nama Pasien & Tanggal Lahir */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                {/* Search by Name / RM / NIK */}
                <div className="sm:col-span-7 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-sky-600" />
                    <span>Cari Nama Pasien / No. RM / NIK:</span>
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchName}
                      onChange={e => setSearchName(e.target.value)}
                      placeholder="Ketik nama pasien (contoh: Siti / Ahmad) atau No. RM..."
                      className="w-full pl-9 pr-8 py-2 bg-white border border-sky-300 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 shadow-2xs"
                    />
                    {searchName && (
                      <button
                        type="button"
                        onClick={() => setSearchName('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        title="Hapus pencarian nama"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Search by Tanggal Lahir */}
                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-sky-600" />
                    <span>Filter Tanggal Lahir Pasien:</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="date"
                      value={searchDob}
                      onChange={e => setSearchDob(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-sky-300 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400 shadow-2xs cursor-pointer"
                    />
                    {searchDob && (
                      <button
                        type="button"
                        onClick={() => setSearchDob('')}
                        className="px-2.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                        title="Hapus filter tanggal lahir"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Suggestions / Matching Patients Section ("Awalnya pilihan dulu kalau sesuai baru klik") */}
              {(searchName.trim() || searchDob.trim()) ? (
                <div className="space-y-2 pt-1 animate-fade-in">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-700 flex items-center gap-1.5">
                      <span>Daftar Pilihan Pasien yang Sesuai:</span>
                      <span className="px-2 py-0.5 rounded-full bg-sky-200 text-sky-900 font-bold">
                        {matchingPasienLama.length} Pasien
                      </span>
                    </span>
                    <span className="text-slate-500 font-normal italic">
                      *Silakan periksa data, klik pasien yang sesuai untuk memilih
                    </span>
                  </div>

                  {matchingPasienLama.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                      {matchingPasienLama.map(p => {
                        const isSelected = selectedPasienLamaId === p.id;
                        return (
                          <div
                            key={p.id}
                            onClick={() => autoFillPatient(p)}
                            className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 shadow-2xs hover:shadow-xs ${
                              isSelected
                                ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300/50'
                                : 'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/50'
                            }`}
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-black text-xs text-slate-900 truncate">
                                  {p.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800">
                                  RM: {p.noRM}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                <span className="flex items-center gap-1 font-semibold text-slate-800">
                                  <Calendar className="w-3 h-3 text-sky-600" />
                                  <span>Lahir: {p.dob}</span>
                                </span>
                                <span className="text-slate-300">•</span>
                                <span>{p.gender === 'M' || p.gender === 'L' || p.gender === '1' ? 'Laki-laki' : 'Perempuan'}</span>
                                <span className="text-slate-300">•</span>
                                <span className="font-semibold text-sky-700">{p.insuranceType || 'Umum'}</span>
                              </div>
                              {p.address && (
                                <p className="text-[10px] text-slate-500 truncate">
                                  {p.address}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                autoFillPatient(p);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1 transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'bg-sky-600 hover:bg-sky-700 text-white shadow-xs'
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  <span>Terpilih</span>
                                </>
                              ) : (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Pilih Pasien</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl text-center space-y-2">
                      <p className="text-xs text-amber-900 font-medium">
                        Tidak ditemukan pasien terdaftar dengan nama <strong>"{searchName}"</strong> {searchDob ? <>dan tanggal lahir <strong>"{searchDob}"</strong></> : null}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setJenisPasien('baru');
                          if (searchName) setNamaLengkap(searchName);
                          if (searchDob) setTanggalLahir(searchDob);
                          setNoRM(generateNoRM());
                          setSelectedPasienLamaId('');
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Daftarkan Sebagai Pasien Baru</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : !selectedPasienLamaId ? (
                /* Hint & Quick Sample Patients when no search query yet */
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="italic flex items-center gap-1">
                    <span>💡 Masukkan nama atau pilih tanggal lahir di atas untuk melihat pilihan data pasien.</span>
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-slate-600">Pilihan Cepat:</span>
                    {patients.slice(0, 3).map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => autoFillPatient(p)}
                        className="px-2 py-0.5 bg-white border border-sky-200 hover:border-sky-400 hover:bg-sky-50 rounded-md text-[10px] font-medium text-slate-700 transition-all cursor-pointer"
                      >
                        {p.name} ({p.dob})
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* MAIN 2-COLUMN ORDERED METADATA GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: SECTION I (IDENTITAS PASIEN) & SECTION II (PENANGGUNG JAWAB) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* SECTION I: IDENTITAS PASIEN (KMK 1423) */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-600" />
                    <h2 className="font-bold text-sm text-blue-900 tracking-wide">
                      LEMBAR IDENTITAS PASIEN
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl cursor-pointer hover:bg-amber-100/70 transition-colors">
                      <input
                        type="checkbox"
                        checked={pasienTidakDikenal}
                        onChange={e => {
                          const checked = e.target.checked;
                          setPasienTidakDikenal(checked);
                          if (checked && !nik) setNik('9999999999999999');
                        }}
                        className="rounded text-amber-600"
                      />
                      <span>Pasien Tidak Dikenal</span>
                    </label>
                    <span className="text-[11px] font-bold font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-xl flex items-center gap-1.5 shadow-2xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      No. RM: <strong className="text-emerald-700 text-xs tracking-wider">{noRM}</strong>
                      <span className="text-[10px] bg-emerald-200/70 text-emerald-900 px-1.5 py-0.5 rounded font-sans font-bold">6 Digit</span>
                    </span>
                  </div>
                </div>

                {/* Panel Identitas Pasien Tidak Dikenal (KMK 1423 I.2) */}
                {pasienTidakDikenal && (
                  <div className="p-3.5 bg-amber-50/90 border border-amber-300 rounded-2xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Identitas Pasien Tidak Dikenal (KMK 1423)
                      </span>
                      <span className="text-[10px] text-amber-800 font-semibold">NIK otomatis 9999999999999999 bila belum ada</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-amber-950 mb-1">Perkiraan Umur</label>
                        <select
                          value={perkiraanUmur}
                          onChange={e => setPerkiraanUmur(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-medium"
                        >
                          {KMK_PERKIRAAN_UMUR_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-amber-950 mb-1">Lokasi Ditemukan</label>
                        <input
                          type="text"
                          value={lokasiDitemukan}
                          onChange={e => setLokasiDitemukan(e.target.value)}
                          placeholder="Jalan / Wilayah ditemukan"
                          className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-amber-950 mb-1">Tanggal Ditemukan</label>
                        <input
                          type="date"
                          value={tanggalDitemukan}
                          onChange={e => setTanggalDitemukan(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-medium"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 1. Nama Lengkap Pasien & 2. NIK KTP (16 Digit) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Nama Lengkap Pasien {!pasienTidakDikenal && serviceType !== 'Bayi Baru Lahir' && <span className="text-rose-600">*</span>}</span>
                    </label>
                    <input
                      type="text"
                      value={namaLengkap}
                      onChange={e => setNamaLengkap(e.target.value.toUpperCase())}
                      placeholder={pasienTidakDikenal ? 'Kosongkan untuk otomatis Mr./Mrs. X' : 'NAMA LENGKAP SESUAI KTP/KK/AKTA'}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 uppercase focus:bg-white focus:outline-none focus:border-blue-500"
                      required={!pasienTidakDikenal && serviceType !== 'Bayi Baru Lahir'}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>NIK KTP (16 Digit) <span className="text-rose-600">*</span></span>
                      <button
                        type="button"
                        onClick={() => setNik('9999999999999999')}
                        className="text-[10px] font-semibold text-blue-600 hover:underline cursor-pointer"
                        title="Isi 16 digit 9 sesuai standar KMK 1423 bila pasien belum memiliki NIK"
                      >
                        Belum ada NIK (9999...)
                      </button>
                    </label>
                    <input
                      type="text"
                      value={nik}
                      onChange={e => setNik(e.target.value.replace(/\D/g, ''))}
                      placeholder="16 Digit NIK (atau 9999999999999999)"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:bg-white focus:outline-none focus:border-blue-500"
                      maxLength={16}
                    />
                  </div>
                </div>

                {/* 3. Jenis Kelamin (5 Kategori KMK 1423), Tempat Lahir & Tanggal Lahir / Usia */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jenis Kelamin (5 Kategori KMK 1423) <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={jenisKelamin}
                      onChange={e => setJenisKelamin(e.target.value)}
                      className="w-full px-3 py-2 bg-blue-50/60 border border-blue-300 rounded-xl text-xs font-bold text-blue-950 focus:bg-white focus:outline-none focus:border-blue-600"
                      required
                    >
                      <option value="0">0: Tidak diketahui (Unknown)</option>
                      <option value="1">1: Laki-laki (Male)</option>
                      <option value="2">2: Perempuan (Female)</option>
                      <option value="3">3: Tidak dapat ditentukan (Indeterminate)</option>
                      <option value="4">4: Tidak mengisi (Not Stated)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tempat Lahir (Kota/Kabupaten)</label>
                    <input
                      type="text"
                      value={tempatLahir}
                      onChange={e => setTempatLahir(e.target.value)}
                      placeholder="Cth: Jakarta, Bandung, Surabaya"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>

                {/* 4. Tanggal Lahir & Usia Pasien */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tanggal Lahir {!pasienTidakDikenal && <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      type="date"
                      value={tanggalLahir}
                      onChange={e => setTanggalLahir(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required={!pasienTidakDikenal}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Usia Pasien</label>
                    <input
                      type="text"
                      value={calculateAgeStr(tanggalLahir)}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* 5. Nama Ibu Kandung & Kewarganegaraan / Paspor-KITAS (WNA) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Ibu Kandung {!pasienTidakDikenal && serviceType !== 'Bayi Baru Lahir' && <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      type="text"
                      value={namaIbuKandung}
                      onChange={e => {
                        setNamaIbuKandung(e.target.value);
                        if (serviceType === 'Bayi Baru Lahir' && !bblNamaIbu) {
                          setBblNamaIbu(e.target.value);
                        }
                      }}
                      placeholder="Nama lengkap ibu kandung sesuai KTP/KK"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required={!pasienTidakDikenal && serviceType !== 'Bayi Baru Lahir'}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Kewarganegaraan</label>
                      <select
                        value={kewarganegaraan}
                        onChange={e => {
                          const val = e.target.value;
                          setKewarganegaraan(val);
                          setNegaraPasien(val);
                          if (val !== 'INDONESIA') setWniWna('WNA');
                          else setWniWna('WNI');
                        }}
                        className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      >
                        <option value="INDONESIA">INDONESIA</option>
                        <option value="MALAYSIA">MALAYSIA</option>
                        <option value="SINGAPURA">SINGAPURA</option>
                        <option value="WNA LAINNYA">WNA LAINNYA</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                      <select
                        value={wniWna}
                        onChange={e => setWniWna(e.target.value as 'WNI' | 'WNA')}
                        className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      >
                        <option value="WNI">WNI</option>
                        <option value="WNA">WNA</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* No. Identitas Lain (Khusus WNA: Paspor / KITAS) */}
                {wniWna === 'WNA' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nomor Identitas Lain (Khusus WNA): Nomor Paspor / KITAS
                    </label>
                    <input
                      type="text"
                      value={noIdentitasLain}
                      onChange={e => setNoIdentitasLain(e.target.value.toUpperCase())}
                      placeholder="Masukkan Nomor Paspor atau KITAS resmi"
                      className="w-full px-3 py-2 bg-blue-50/40 border border-blue-200 rounded-xl text-xs font-mono font-semibold uppercase"
                    />
                  </div>
                )}

                {/* 6. Suku (Otomatis pilih / manual), Bahasa yang Dikuasai & Agama */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-700">Suku</label>
                      {suku && !sukuManual && sukuAutoSource ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                          Otomatis
                        </span>
                      ) : sukuManual ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSukuManual(false);
                            setSukuCustom('');
                            const inferred = inferSukuFromRegion(provinsi, kabupaten, tempatLahir);
                            if (inferred) {
                              setSuku(inferred.suku);
                              setSukuAutoSource(inferred.source);
                              if (!bahasaManual) setBahasa(inferBahasaFromSuku(inferred.suku));
                            } else {
                              setSuku('');
                              setSukuAutoSource('');
                            }
                          }}
                          className="text-[10px] font-semibold text-blue-600 hover:underline cursor-pointer"
                        >
                          Auto wilayah
                        </button>
                      ) : null}
                    </div>
                    <select
                      value={suku}
                      onChange={e => {
                        const val = e.target.value;
                        setSuku(val);
                        setSukuManual(true);
                        setSukuAutoSource('');
                        if (val && val !== 'Lainnya' && !bahasaManual) {
                          setBahasa(inferBahasaFromSuku(val));
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      <option value="">-- Pilih / Otomatis dari Wilayah --</option>
                      {MASTER_SUKU_INDONESIA.map(sk => (
                        <option key={sk} value={sk}>{sk}</option>
                      ))}
                      <option value="Lainnya">Lainnya (Ketik Manual)</option>
                    </select>
                    {suku === 'Lainnya' && (
                      <input
                        type="text"
                        value={sukuCustom}
                        onChange={e => setSukuCustom(e.target.value)}
                        placeholder="Ketik nama suku..."
                        className="w-full mt-1.5 px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-medium"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Bahasa yang Dikuasai</label>
                    <select
                      value={bahasa}
                      onChange={e => {
                        setBahasa(e.target.value);
                        setBahasaManual(true);
                      }}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      {MASTER_BAHASA_PASIEN.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                      <option value="Lainnya">Lainnya (Ketik Manual)</option>
                    </select>
                    {bahasa === 'Lainnya' && (
                      <input
                        type="text"
                        value={bahasaCustom}
                        onChange={e => setBahasaCustom(e.target.value)}
                        placeholder="Ketik bahasa yang dikuasai..."
                        className="w-full mt-1.5 px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-medium"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Agama</label>
                    <select
                      value={agama}
                      onChange={e => setAgama(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      {KMK_AGAMA_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    {agama === 'Lain-lain' && (
                      <input
                        type="text"
                        value={agamaLain}
                        onChange={e => setAgamaLain(e.target.value)}
                        placeholder="Sebutkan agama/kepercayaan..."
                        className="w-full mt-1.5 px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-medium"
                      />
                    )}
                  </div>
                </div>

                {/* 7. Pendidikan, Pekerjaan, Status Pernikahan & Golongan Darah (KMK 1423) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Pendidikan</label>
                    <select
                      value={pendidikan}
                      onChange={e => setPendidikan(e.target.value)}
                      className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      {KMK_PENDIDIKAN_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Pekerjaan</label>
                    <select
                      value={pekerjaan}
                      onChange={e => setPekerjaan(e.target.value)}
                      className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      {KMK_PEKERJAAN_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    {pekerjaan === '5: Lain-lain' && (
                      <input
                        type="text"
                        value={pekerjaanLain}
                        onChange={e => setPekerjaanLain(e.target.value)}
                        placeholder="Ketik pekerjaan..."
                        className="w-full mt-1.5 px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-medium"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status Pernikahan</label>
                    <select
                      value={statusPernikahan}
                      onChange={e => setStatusPernikahan(e.target.value)}
                      className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      {KMK_STATUS_PERNIKAHAN_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Gol. Darah</label>
                    <select
                      value={golonganDarah}
                      onChange={e => setGolonganDarah(e.target.value)}
                      className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-rose-700"
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="AB">AB</option>
                      <option value="O">O</option>
                      <option value="Tidak Tahu">Tidak Tahu</option>
                    </select>
                  </div>
                </div>

                {/* 8. SatuSehat Sync Bar */}
                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-blue-950 font-medium">
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>SatuSehat Kemenkes ID: </span>
                    <strong className="font-mono text-blue-700">{satuSehatId || 'Belum Terhubung'}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncSatuSehat}
                    disabled={satuSehatSyncing}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[11px] shadow-2xs transition-all flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`w-3 h-3 ${satuSehatSyncing ? 'animate-spin' : ''}`} />
                    {satuSehatSyncing ? 'SatuSehat...' : 'Cek SatuSehat'}
                  </button>
                </div>

                {/* Structured Address (KMK 1423) */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <IndonesianAddressSelector
                    provinsi={provinsi}
                    kabupaten={kabupaten}
                    kecamatan={kecamatan}
                    kelurahan={kelurahan}
                    onChangeProvinsi={setProvinsi}
                    onChangeKabupaten={setKabupaten}
                    onChangeKecamatan={setKecamatan}
                    onChangeKelurahan={setKelurahan}
                    label="ALAMAT LENGKAP BERJENJANG (SESUAI KTP / IDENTITAS)"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Jalan &amp; No. Rumah (KTP)</label>
                      <input
                        type="text"
                        value={alamatJalanKtp}
                        onChange={e => setAlamatJalanKtp(e.target.value)}
                        placeholder="Contoh: Jl. Arjuna Utara No. 9"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">RT (3 Digit)</label>
                      <input
                        type="text"
                        value={rtKtp}
                        onChange={e => setRtKtp(e.target.value.replace(/\D/g, ''))}
                        maxLength={3}
                        placeholder="001"
                        className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">RW (3 Digit)</label>
                      <input
                        type="text"
                        value={rwKtp}
                        onChange={e => setRwKtp(e.target.value.replace(/\D/g, ''))}
                        maxLength={3}
                        placeholder="002"
                        className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode Pos</label>
                      <input
                        type="text"
                        value={kodePosKtp}
                        onChange={e => setKodePosKtp(e.target.value.replace(/\D/g, ''))}
                        maxLength={5}
                        placeholder="11510"
                        className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium"
                      />
                    </div>
                  </div>

                  {/* Alamat Domisili Saat Ini */}
                  <div className="p-3 bg-slate-50/80 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700 uppercase">Alamat Domisili Saat Ini</span>
                      <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer font-semibold">
                        <input
                          type="checkbox"
                          checked={domisiliSamaDenganKtp}
                          onChange={e => setDomisiliSamaDenganKtp(e.target.checked)}
                          className="rounded text-blue-600"
                        />
                        <span>Sama dengan Alamat KTP</span>
                      </label>
                    </div>

                    {!domisiliSamaDenganKtp && (
                      <div className="space-y-2.5 pt-1">
                        <IndonesianAddressSelector
                          provinsi={domisiliProvinsi}
                          kabupaten={domisiliKabupaten}
                          kecamatan={domisiliKecamatan}
                          kelurahan={domisiliKelurahan}
                          onChangeProvinsi={setDomisiliProvinsi}
                          onChangeKabupaten={setDomisiliKabupaten}
                          onChangeKecamatan={setDomisiliKecamatan}
                          onChangeKelurahan={setDomisiliKelurahan}
                          label="WILAYAH DOMISILI SAAT INI"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                          <div className="sm:col-span-5">
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">Alamat Jalan Domisili</label>
                            <input
                              type="text"
                              value={alamatDomisili}
                              onChange={e => setAlamatDomisili(e.target.value)}
                              placeholder="Nama jalan & nomor rumah domisili"
                              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">RT Domisili</label>
                            <input
                              type="text"
                              value={rtDomisili}
                              onChange={e => setRtDomisili(e.target.value.replace(/\D/g, ''))}
                              maxLength={3}
                              placeholder="001"
                              className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">RW Domisili</label>
                            <input
                              type="text"
                              value={rwDomisili}
                              onChange={e => setRwDomisili(e.target.value.replace(/\D/g, ''))}
                              maxLength={3}
                              placeholder="002"
                              className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode Pos &amp; Negara</label>
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={kodePosDomisili}
                                onChange={e => setKodePosDomisili(e.target.value.replace(/\D/g, ''))}
                                maxLength={5}
                                placeholder="Kode Pos"
                                className="w-1/2 px-2 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                              />
                              <input
                                type="text"
                                value={domisiliNegara}
                                onChange={e => setDomisiliNegara(e.target.value.toUpperCase())}
                                placeholder="INDONESIA"
                                className="w-1/2 px-2 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium uppercase"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        No. Telepon Seluler (HP) {!pasienTidakDikenal && <span className="text-rose-600">*</span>}
                      </label>
                      <input
                        type="text"
                        value={noTelp}
                        onChange={e => setNoTelp(e.target.value)}
                        placeholder="Contoh: +6281289123456"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        required={!pasienTidakDikenal}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">No. Telepon Rumah</label>
                      <input
                        type="text"
                        value={noTelpRumah}
                        onChange={e => setNoTelpRumah(e.target.value)}
                        placeholder="Contoh: +62215361234"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email Pasien</label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="pasien@gmail.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION II: PENANGGUNG JAWAB & PENGANTAR PASIEN */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h2 className="font-bold text-sm text-blue-900 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-blue-600" />
                    PENANGGUNG JAWAB &amp; PENGANTAR PASIEN
                  </h2>
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={pjSamaDenganPasien}
                      onChange={e => setPjSamaDenganPasien(e.target.checked)}
                      className="rounded text-blue-600"
                    />
                    <span>Alamat sama dengan pasien</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Penanggung Jawab {!pasienTidakDikenal && <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      type="text"
                      value={namaPenanggungJawab}
                      onChange={e => setNamaPenanggungJawab(e.target.value)}
                      placeholder={pasienTidakDikenal ? 'Sesuai identitas / belum ada' : 'Nama keluarga / penjamin'}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required={!pasienTidakDikenal}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Hubungan dengan Pasien *</label>
                    <select
                      value={hubunganPenanggungJawab}
                      onChange={e => setHubunganPenanggungJawab(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required
                    >
                      {KMK_HUBUNGAN_PJ_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    {hubunganPenanggungJawab === 'Lain-lain' && (
                      <input
                        type="text"
                        value={hubunganPJLain}
                        onChange={e => setHubunganPJLain(e.target.value)}
                        placeholder="Sebutkan hubungan..."
                        className="w-full mt-1.5 px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-medium"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      No. HP Penanggung Jawab {!pasienTidakDikenal && <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      type="text"
                      value={noHpPenanggungJawab}
                      onChange={e => setNoHpPenanggungJawab(e.target.value)}
                      placeholder={pasienTidakDikenal ? 'Boleh kosong bila belum ada' : '0813xxxxxxxx'}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required={!pasienTidakDikenal}
                    />
                  </div>
                </div>

                {/* Identitas Pengantar Pasien (KMK 1423 I.2.e) */}
                <div className="pt-2.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Pengantar Pasien {(serviceType === 'IGD' || pasienTidakDikenal) && <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      type="text"
                      value={namaPengantar}
                      onChange={e => setNamaPengantar(e.target.value)}
                      placeholder="Nama lengkap pengantar pasien"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required={pasienTidakDikenal}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      No. HP Pengantar Pasien {(serviceType === 'IGD' || pasienTidakDikenal) && <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      type="text"
                      value={noHpPengantar}
                      onChange={e => setNoHpPengantar(e.target.value)}
                      placeholder="No. telepon seluler pengantar"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required={pasienTidakDikenal}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: SECTION III (FORMULIR SPESIFIK UNIT) & SECTION IV (CARA BAYAR & BRIDGING) */}
            <div className="lg:col-span-5 space-y-6">

              {/* ========================================================= */}
              {/* SUB-FORM 1: KHUSUS INSTALASI GAWAT DARURAT (IGD)         */}
              {/* ========================================================= */}
              {serviceType === 'IGD' && (
                <div className="bg-rose-50/60 rounded-2xl border-2 border-rose-300 p-5 space-y-4 shadow-xs">
                  <div className="border-b border-rose-200 pb-2.5 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-rose-950 flex items-center gap-2">
                      <HeartPulse className="w-5 h-5 text-rose-600" />
                      FORMULIR MASUK IGD & TRIASE
                    </h2>
                    <span className="text-[10px] font-black bg-rose-200 text-rose-900 px-2 py-0.5 rounded-full uppercase">
                      Emergency Room
                    </span>
                  </div>

                  {/* Kategori Triase */}
                  <div>
                    <label className="block text-xs font-bold text-rose-950 mb-1">
                      Kategori Triase IGD (KMK 1423) *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIgdTriage('Merah (Resusitasi)')}
                        className={`p-2 rounded-xl text-xs font-black border transition-all ${
                          igdTriage === 'Merah (Resusitasi)'
                            ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                            : 'bg-white text-rose-700 border-rose-300 hover:bg-rose-100'
                        }`}
                      >
                        🔴 Merah (Resusitasi)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIgdTriage('Kuning (Emergensi)')}
                        className={`p-2 rounded-xl text-xs font-black border transition-all ${
                          igdTriage === 'Kuning (Emergensi)'
                            ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                            : 'bg-white text-amber-700 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        🟡 Kuning (Emergensi)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIgdTriage('Hijau (Non-Emergensi)')}
                        className={`p-2 rounded-xl text-xs font-black border transition-all ${
                          igdTriage === 'Hijau (Non-Emergensi)'
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                            : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                        }`}
                      >
                        🟢 Hijau (Non-Emergensi)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIgdTriage('Hitam (Meninggal)')}
                        className={`p-2 rounded-xl text-xs font-black border transition-all ${
                          igdTriage === 'Hitam (Meninggal)'
                            ? 'bg-slate-900 text-white border-slate-950 shadow-xs'
                            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        ⚫ Hitam (DOA)
                      </button>
                    </div>
                  </div>

                  {/* Cara Datang & Sebab Masuk */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Cara Datang ke IGD</label>
                      <select
                        value={igdCaraDatang}
                        onChange={e => setIgdCaraDatang(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs font-medium"
                      >
                        <option value="Datang Sendiri (Mandiri)">1: Datang Sendiri (Mandiri)</option>
                        <option value="Rujukan FKTP (Puskesmas/Klinik)">2: Rujukan FKTP</option>
                        <option value="Rujukan RS Lain">3: Rujukan RS Lain</option>
                        <option value="Polisi / Kecelakaan">4: Diantar Polisi / KLL</option>
                        <option value="Ambulans 119">5: Ambulans 119 / AGD</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Sebab Masuk IGD</label>
                      <select
                        value={igdSebabMasuk}
                        onChange={e => setIgdSebabMasuk(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs font-medium"
                      >
                        <option value="Non Trauma (Penyakit Akut)">1: Non-Trauma (Penyakit)</option>
                        <option value="Trauma / Cedera Fisik">2: Trauma / Cedera</option>
                        <option value="Kecelakaan Lalu Lintas (KLL)">3: Kecelakaan Lalu Lintas</option>
                        <option value="Keracunan / Intoksikasi">4: Keracunan / Intoksikasi</option>
                        <option value="Gigitan Hewan / Bencana">5: Gigitan Hewan / Bencana</option>
                      </select>
                    </div>
                  </div>

                  {/* Kesadaran / GCS */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tingkat Kesadaran (GCS)</label>
                    <input
                      type="text"
                      value={igdGcs}
                      onChange={e => setIgdGcs(e.target.value)}
                      placeholder="E4M6V5 (Compos Mentis)"
                      className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs font-medium"
                    />
                  </div>

                  {/* Keluhan Utama Masuk */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Keluhan Utama Masuk IGD *</label>
                    <textarea
                      value={igdKeluhanUtama}
                      onChange={e => setIgdKeluhanUtama(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs font-medium"
                      required
                    />
                  </div>

                  {/* Dokter Jaga IGD */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dokter Jaga IGD *</label>
                    <select
                      value={igdDokterJaga}
                      onChange={e => setIgdDokterJaga(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs font-bold text-slate-800"
                    >
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* SUB-FORM 2: KHUSUS RAWAT JALAN (POLIKLINIK)              */}
              {/* ========================================================= */}
              {serviceType === 'Rawat Jalan' && (
                <div className="bg-blue-50/60 rounded-2xl border-2 border-blue-300 p-5 space-y-4 shadow-xs">
                  <div className="border-b border-blue-200 pb-2.5 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-blue-950 flex items-center gap-2">
                      <Stethoscope className="w-5 h-5 text-blue-600" />
                      FORMULIR RAWAT JALAN (POLIKLINIK)
                    </h2>
                    <span className="text-[10px] font-black bg-blue-200 text-blue-900 px-2 py-0.5 rounded-full uppercase">
                      Polyclinic
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700">
                        Poliklinik Tujuan (Master 21 Poliklinik & Pelayanan) <span className="text-rose-600">*</span>
                      </label>
                      <span className="text-[10px] text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                        Pencarian Instan (Tanpa Scroll)
                      </span>
                    </div>

                    {/* Search Input for Poli */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-blue-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={poliSearchText}
                        onChange={e => {
                          setPoliSearchText(e.target.value);
                          setIsPoliDropdownOpen(true);
                        }}
                        onFocus={() => setIsPoliDropdownOpen(true)}
                        placeholder="Ketik nama poli/spesialis untuk mencari (misal: anak, bedah, mata, dalam, saraf)..."
                        className="w-full pl-8 pr-8 py-2 bg-white border-2 border-blue-300 rounded-xl text-xs font-bold text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                      {poliSearchText && (
                        <button
                          type="button"
                          onClick={() => setPoliSearchText('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Instant Search Results Dropdown List */}
                    {isPoliDropdownOpen && (
                      <div className="p-2 bg-slate-50 border border-blue-200 rounded-xl max-h-48 overflow-y-auto space-y-1 shadow-md scrollbar-thin animate-in fade-in z-20 relative">
                        <div className="text-[10px] font-bold text-slate-400 px-1 uppercase tracking-wider flex items-center justify-between">
                          <span>Pilihan Poliklinik ({availablePolis.length} Unit)</span>
                          <button
                            type="button"
                            onClick={() => setIsPoliDropdownOpen(false)}
                            className="text-blue-600 hover:underline cursor-pointer lowercase"
                          >
                            tutup
                          </button>
                        </div>
                        {availablePolis.length === 0 ? (
                          <div className="text-xs text-slate-400 p-2 text-center">
                            Tidak ditemukan poli dengan kata kunci "{poliSearchText}".
                          </div>
                        ) : (
                          availablePolis.map(p => {
                            const isSelected = poliklinikTujuan.toLowerCase() === p.nama.toLowerCase();
                            return (
                              <button
                                type="button"
                                key={p.id || p.nama}
                                onClick={() => {
                                  setPoliklinikTujuan(p.nama);
                                  setIsPoliDropdownOpen(false);
                                  setPoliSearchText(p.nama);
                                }}
                                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                                    : 'text-slate-800 hover:bg-blue-100/70'
                                }`}
                              >
                                <span>{p.nama}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                                  isSelected ? 'bg-blue-700 text-blue-100' : 'bg-slate-200 text-slate-600'
                                }`}>
                                  {p.kode || p.kelompokLayanan}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}

                    {/* Currently Selected Poli Confirmation Bar */}
                    <div className="flex items-center justify-between p-2.5 bg-blue-50 border border-blue-200 rounded-xl">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="text-xs text-blue-950 font-bold">
                          Poliklinik Terpilih: <span className="text-blue-700 underline">{poliklinikTujuan}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsPoliDropdownOpen(prev => {
                            const next = !prev;
                            if (next) setPoliSearchText(poliklinikTujuan);
                            return next;
                          });
                        }}
                        className="text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-white px-2.5 py-1 rounded-lg border border-blue-200 shadow-2xs cursor-pointer"
                      >
                        {isPoliDropdownOpen ? 'Sembunyikan' : 'Pilih Poli Lain'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Dokter Spesialis DPJP *</label>
                      <select
                        value={dokterSpesialis}
                        onChange={e => setDokterSpesialis(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-bold text-slate-800"
                        required
                      >
                        <optgroup label={`Dokter Spesialis ${poliklinikTujuan}`}>
                          {currentPoliDoctors.map((doc, idx) => (
                            <option key={doc.id} value={doc.name}>
                              {doc.name} (Dokter {idx + 1})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Dokter Lainnya di RS">
                          {doctors.map(d => (
                            <option key={d.id} value={d.name}>{d.name}</option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Jadwal Sesi Dokter</label>
                      <select
                        value={jadwalDokter}
                        onChange={e => setJadwalDokter(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-medium"
                      >
                        <option value="Pagi (08:00 - 12:00 WIB)">Pagi (08:00 - 12:00 WIB)</option>
                        <option value="Siang (13:00 - 16:00 WIB)">Siang (13:00 - 16:00 WIB)</option>
                        <option value="Sore/Malam (17:00 - 20:00 WIB)">Sore/Malam (17:00 - 20:00 WIB)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cara Masuk Rawat Jalan</label>
                    <select
                      value={ralanCaraMasuk}
                      onChange={e => setRalanCaraMasuk(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-medium"
                    >
                      <option value="Rujukan FKTP (Puskesmas / Klinik)">1: Rujukan FKTP (Puskesmas/Klinik)</option>
                      <option value="Datang Sendiri (Mandiri)">2: Datang Sendiri (Mandiri)</option>
                      <option value="Kontrol Post Rawat Inap">3: Kontrol Pasca Rawat Inap</option>
                      <option value="Rujukan Dokter Spesialis Internal">4: Rujukan Spesialis Internal</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">No. Rujukan FKTP / Surat Kontrol</label>
                      <input
                        type="text"
                        value={noRujukanFktp}
                        onChange={e => setNoRujukanFktp(e.target.value)}
                        placeholder="Nomor rujukan BPJS / FKTP"
                        className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Tanggal Rujukan / Rencana Kontrol *
                      </label>
                      <input
                        type="date"
                        value={tglRujukanKontrol}
                        onChange={e => {
                          setTglRujukanKontrol(e.target.value);
                          setOverrideRalanLimit(false);
                        }}
                        className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-semibold"
                        required
                      />
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                        <span>Batas Kontrol: Maks. 7 Hari</span>
                        <span className={`font-mono font-bold ${currentRalanLimitCheck.isExceeded ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {currentRalanLimitCheck.diffDays} / 7 Hari
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* NOTIFIKASI BATAS WAKTU PELAYANAN RAWAT JALAN (> 7 HARI) */}
                  {currentRalanLimitCheck.isExceeded && (
                    <div className="p-3 bg-rose-50 border-2 border-rose-300 rounded-xl space-y-2 text-rose-950 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-rose-950 flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-rose-600" />
                          <span>Batas Waktu Rawat Jalan Terlampaui (&gt; 7 Hari)</span>
                        </span>
                        <span className="text-[10px] bg-rose-200 text-rose-950 px-2 py-0.5 rounded-full font-black">
                          {currentRalanLimitCheck.diffDays} Hari
                        </span>
                      </div>
                      <p className="text-[11px] text-rose-900 leading-relaxed font-medium">
                        ❌ <strong>Transaksi Input Dibatasi:</strong> Sesuai ketentuan, batas waktu kunjungan atau kontrol rawat jalan ditetapkan maksimal selama 7 hari sejak tanggal rencana/rujukan. Pendaftaran kontrol tidak dapat diproses tanpa surat rujukan/kontrol baru.
                      </p>
                      <div className="pt-1 flex items-center gap-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={overrideRalanLimit}
                            onChange={e => setOverrideRalanLimit(e.target.checked)}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                          />
                          <span>Otorisasi Khusus: Surat Kontrol Baru Disetujui DPJP (Buka Kunci)</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* SUB-FORM 3: KHUSUS RAWAT INAP (ADMISI BANGSAL)           */}
              {/* ========================================================= */}
              {serviceType === 'Rawat Inap' && (
                <div className="bg-amber-50/60 rounded-2xl border-2 border-amber-300 p-5 space-y-4 shadow-xs">
                  <div className="border-b border-amber-200 pb-2.5 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-amber-950 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-amber-600" />
                      FORMULIR ADMISI RAWAT INAP
                    </h2>
                    <span className="text-[10px] font-black bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full uppercase">
                      Inpatient Ward
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700">
                        Ruang / Bangsal Rawat Inap (Master Ruangan RS) <span className="text-rose-600">*</span>
                      </label>
                      <span className="text-[10px] text-amber-900 font-bold bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                        Pencarian Instan (Tanpa Scroll)
                      </span>
                    </div>

                    {/* Search Input for Room */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-amber-700 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={ranapSearchText}
                        onChange={e => {
                          setRanapSearchText(e.target.value);
                          setIsRanapDropdownOpen(true);
                        }}
                        onFocus={() => setIsRanapDropdownOpen(true)}
                        placeholder="Ketik nama bangsal/kamar untuk mencari langsung (misal: mawar, melati, icu, vip)..."
                        className="w-full pl-8 pr-8 py-2 bg-white border-2 border-amber-300 rounded-xl text-xs font-bold text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      />
                      {ranapSearchText && (
                        <button
                          type="button"
                          onClick={() => setRanapSearchText('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Dropdown Room List */}
                    {isRanapDropdownOpen && (
                      <div className="p-2 bg-slate-50 border border-amber-200 rounded-xl max-h-48 overflow-y-auto space-y-1 shadow-md scrollbar-thin animate-in fade-in z-20 relative">
                        <div className="text-[10px] font-bold text-slate-400 px-1 uppercase tracking-wider flex items-center justify-between">
                          <span>Daftar Ruangan Master ({availableRooms.length} Ruangan)</span>
                          <button
                            type="button"
                            onClick={() => setIsRanapDropdownOpen(false)}
                            className="text-amber-700 hover:underline cursor-pointer lowercase"
                          >
                            tutup
                          </button>
                        </div>
                        {availableRooms.length === 0 ? (
                          <div className="text-xs text-slate-400 p-2 text-center">
                            Tidak ditemukan ruangan dengan kata kunci "{ranapSearchText}".
                          </div>
                        ) : (
                          availableRooms.map(r => {
                            const isSelected = ruangRawatBangsal.toLowerCase().includes(r.nama.toLowerCase());
                            return (
                              <button
                                type="button"
                                key={r.id}
                                onClick={() => {
                                  setRuangRawatBangsal(r.nama);
                                  setIsRanapDropdownOpen(false);
                                  setRanapSearchText(r.nama);
                                }}
                                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-amber-600 text-white font-bold shadow-xs'
                                    : 'text-slate-800 hover:bg-amber-100/70'
                                }`}
                              >
                                <span>{r.nama}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                                  isSelected ? 'bg-amber-700 text-amber-100' : 'bg-slate-200 text-slate-600'
                                }`}>
                                  {r.jenis} &bull; Kapasitas {r.kapasitas} Bed
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}

                    {/* Currently Selected Room Confirmation Bar */}
                    <div className="flex items-center justify-between p-2.5 bg-amber-100/70 border border-amber-300 rounded-xl">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                        <span className="text-xs text-amber-950 font-bold">
                          Ruangan Terpilih: <span className="text-amber-800 underline">{ruangRawatBangsal}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsRanapDropdownOpen(prev => {
                            const next = !prev;
                            if (next) setRanapSearchText(ruangRawatBangsal);
                            return next;
                          });
                        }}
                        className="text-[11px] font-bold text-amber-900 hover:text-amber-950 bg-white px-2.5 py-1 rounded-lg border border-amber-300 shadow-2xs cursor-pointer"
                      >
                        {isRanapDropdownOpen ? 'Sembunyikan' : 'Pilih Ruangan Lain'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Kelas Perawatan *</label>
                      <select
                        value={kelasRawatInap}
                        onChange={e => setKelasRawatInap(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-medium text-slate-800"
                      >
                        <option value="Kelas 1">Kelas 1</option>
                        <option value="Kelas 2">Kelas 2</option>
                        <option value="Kelas 3">Kelas 3</option>
                        <option value="VIP">VIP</option>
                        <option value="VVIP">VVIP</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-slate-700">Kamar & No. Bed Terpilih *</label>
                        <button
                          type="button"
                          onClick={() => setIsBedPickerModalOpen(true)}
                          className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Bed className="w-3.5 h-3.5" />
                          <span>Buka Denah Bed</span>
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={noKamarBed}
                          onChange={e => setNoKamarBed(e.target.value)}
                          placeholder="Cth: Kamar 102 - Bed A"
                          className="flex-1 px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-medium"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setIsBedPickerModalOpen(true)}
                          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-all cursor-pointer shrink-0"
                          title="Buka Denah Bed untuk memilih kamar & tempat tidur"
                        >
                          <Bed className="w-4 h-4" />
                          <span>Pilih Bed</span>
                        </button>
                      </div>
                      {selectedBedId && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Bed Terpilih: <strong>{noKamarBed}</strong> ({kelasRawatInap})</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CHECKLIST PASIEN NAIK KELAS */}
                  <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-medium text-amber-950 flex items-center gap-1.5">
                        <Tag className="w-4 h-4 text-amber-600" />
                        <span>Apakah Pasien Menghendaki Naik Kelas Perawatan?</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1 text-xs cursor-pointer">
                          <input
                            type="radio"
                            name="naikKelasOption"
                            checked={!isNaikKelas}
                            onChange={() => setIsNaikKelas(false)}
                            className="text-amber-600 focus:ring-amber-500"
                          />
                          <span>Tidak (Sesuai Hak Kelas)</span>
                        </label>
                        <label className="inline-flex items-center gap-1 text-xs cursor-pointer">
                          <input
                            type="radio"
                            name="naikKelasOption"
                            checked={isNaikKelas}
                            onChange={() => setIsNaikKelas(true)}
                            className="text-amber-600 focus:ring-amber-500"
                          />
                          <span className="font-medium text-amber-900">Ya (Naik Kelas)</span>
                        </label>
                      </div>
                    </div>

                    {isNaikKelas && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-amber-200/80">
                        <div>
                          <label className="block text-[11px] font-medium text-amber-900 mb-1">Dari Hak Kelas Kepesertaan BPJS</label>
                          <select
                            value={naikKelasDari}
                            onChange={e => setNaikKelasDari(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-lg text-xs font-medium"
                          >
                            <option value="Kelas 3">Kelas 3</option>
                            <option value="Kelas 2">Kelas 2</option>
                            <option value="Kelas 1">Kelas 1</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-amber-900 mb-1">Naik ke Kelas Perawatan Diminta</label>
                          <select
                            value={naikKelasKe}
                            onChange={e => setNaikKelasKe(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-lg text-xs font-medium"
                          >
                            <option value="Kelas 2">Kelas 2</option>
                            <option value="Kelas 1">Kelas 1</option>
                            <option value="VIP">VIP</option>
                            <option value="VVIP">VVIP</option>
                          </select>
                        </div>
                        <div className="col-span-full text-[10px] text-amber-800 italic">
                          * Selisih biaya naik kelas dihitung otomatis sesuai Permenkes No. 3/2023 pada modul E-Klaim & Kasir.
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dokter Spesialis DPJP Utama *</label>
                    <select
                      value={ranapDpjpUtama}
                      onChange={e => setRanapDpjpUtama(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800"
                      required
                    >
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Asal Rujukan Pasien Masuk</label>
                    <select
                      value={ranapAsalPasien}
                      onChange={e => setRanapAsalPasien(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-medium"
                    >
                      <option value="Rujukan IGD (Emergency Admission)">1: Rujukan IGD (Emergency)</option>
                      <option value="Rujukan Poliklinik (Elective Admission)">2: Rujukan Poliklinik (Elektif)</option>
                      <option value="Rujukan Rumah Sakit Luar">3: Rujukan Rumah Sakit Luar</option>
                      <option value="Rujukan Dokter Spesialis Langsung">4: Rujukan Spesialis Langsung</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Diagnosis Awal Admisi (Indikasi Ranap)</label>
                    <textarea
                      value={ranapDiagnosisAwal}
                      onChange={e => setRanapDiagnosisAwal(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* SUB-FORM 4: KHUSUS BAYI BARU LAHIR (NEONATUS / BBL)      */}
              {/* ========================================================= */}
              {serviceType === 'Bayi Baru Lahir' && (
                <div className="bg-emerald-50/60 rounded-2xl border-2 border-emerald-300 p-5 space-y-4 shadow-xs">
                  <div className="border-b border-emerald-200 pb-2.5 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                      <Baby className="w-5 h-5 text-emerald-600" />
                      FORMULIR REGISTRASI BAYI BARU LAHIR
                    </h2>
                    <span className="text-[10px] font-black bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full uppercase">
                      Neonatal Care
                    </span>
                  </div>

                  {/* Data Ibu Kandung */}
                  <div className="p-3 bg-white border border-emerald-200 rounded-xl space-y-2">
                    <div className="text-[11px] font-black text-emerald-900 uppercase">Data Ibu Kandung Bayi</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500">Nama Ibu Kandung *</label>
                        <input
                          type="text"
                          value={bblNamaIbu}
                          onChange={e => setBblNamaIbu(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500">NIK Ibu Kandung *</label>
                        <input
                          type="text"
                          value={bblNikIbu}
                          onChange={e => setBblNikIbu(e.target.value.replace(/\D/g, ''))}
                          maxLength={16}
                          placeholder="16 Digit NIK Ibu Kandung"
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Persalinan & Jam Kelahiran */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Cara Persalinan *</label>
                      <select
                        value={bblCaraPersalinan}
                        onChange={e => setBblCaraPersalinan(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
                      >
                        <option value="Spontan Pervaginam (Normal)">1: Spontan Pervaginam (Normal)</option>
                        <option value="Sectio Caesarea (SC)">2: Sectio Caesarea (SC)</option>
                        <option value="Vakum Ekstraksi">3: Vakum Ekstraksi</option>
                        <option value="Forceps">4: Forceps</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Jam Kelahiran *</label>
                      <input
                        type="text"
                        value={bblJamLahir}
                        onChange={e => setBblJamLahir(e.target.value)}
                        placeholder="Contoh: 06:45 WIB"
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
                        required
                      />
                    </div>
                  </div>

                  {/* APGAR Score (1', 5', 10') */}
                  <div className="p-3 bg-white border border-emerald-200 rounded-xl space-y-2">
                    <div className="text-[11px] font-black text-emerald-900 uppercase">APGAR Score Bayi Baru Lahir</div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500">1 Menit</label>
                        <input
                          type="number"
                          value={bblApgar1}
                          onChange={e => setBblApgar1(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500">5 Menit</label>
                        <input
                          type="number"
                          value={bblApgar5}
                          onChange={e => setBblApgar5(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500">10 Menit</label>
                        <input
                          type="number"
                          value={bblApgar10}
                          onChange={e => setBblApgar10(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Parameter Antropometri Bayi */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Berat (gram) *</label>
                      <input
                        type="number"
                        value={bblBeratLahir}
                        onChange={e => setBblBeratLahir(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Panjang (cm) *</label>
                      <input
                        type="number"
                        value={bblPanjangBadan}
                        onChange={e => setBblPanjangBadan(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">L. Kepala (cm)</label>
                      <input
                        type="number"
                        value={bblLingkarKepala}
                        onChange={e => setBblLingkarKepala(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">L. Dada (cm)</label>
                      <input
                        type="number"
                        value={bblLingkarDada}
                        onChange={e => setBblLingkarDada(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ruang Perawatan Neonatus</label>
                    <select
                      value={bblRuangPerawatan}
                      onChange={e => setBblRuangPerawatan(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900"
                    >
                      <option value="Ruang Rawat Gabung Ibu-Anak (Rooming-In)">1: Rawat Gabung Ibu-Anak (Rooming-In)</option>
                      <option value="Ruang Perinatologi (Observasi Neonatus)">2: Ruang Perinatologi</option>
                      <option value="Ruang NICU (Perawatan Intensif Bayi)">3: Ruang NICU</option>
                    </select>
                  </div>
                </div>
              )}

              {/* SECTION IV: CARA PEMBAYARAN & JAMINAN (BPJS / UMUM / ASURANSI) */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
                  <h2 className="font-bold text-sm text-blue-900 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-blue-600" />
                    PENJAMIN & CARA PEMBAYARAN
                  </h2>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cara Pembayaran *</label>
                  <select
                    value={caraPembayaran}
                    onChange={e => setCaraPembayaran(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                    required
                  >
                    <option value="BPJS KESEHATAN">BPJS KESEHATAN (JKN-KIS PBI / NON-PBI)</option>
                    <option value="UMUM / CASH / DEBIT">UMUM / CASH / PEMBAYARAN MANDIRI</option>
                    <option value="ASURANSI SWASTA">ASURANSI SWASTA / CORPORATE</option>
                  </select>
                </div>

                {caraPembayaran.includes('BPJS') && (
                  <div className="p-4 bg-gradient-to-br from-emerald-50/90 to-teal-50/60 border border-emerald-300 rounded-2xl space-y-3.5 shadow-2xs">
                    {/* Header VClaim Bridging */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-emerald-950 block">Bridging VClaim BPJS Health</span>
                          <span className="text-[10px] text-emerald-700">Tersinkronisasi Otomatis dengan DB Pasien Lokal</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowQuickCheckModal(true)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
                          title="Buka form cek cepat kartu BPJS (+ Cek BPJS)"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          <span>+ Cek BPJS</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCheckVclaim}
                          disabled={vclaimChecking}
                          className="px-3 py-1.5 bg-white border border-emerald-300 hover:bg-emerald-50 text-emerald-800 active:scale-95 rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
                          title="Klik untuk mengecek keabsahan kartu dan status keaktifan ke server VClaim BPJS"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${vclaimChecking ? 'animate-spin' : ''}`} />
                          <span>{vclaimChecking ? 'Memvalidasi...' : 'Cek VClaim & SEP'}</span>
                        </button>
                      </div>
                    </div>

                    {/* No BPJS Input with 13-digit strictly-numeric validation */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-emerald-950">
                          Nomor Kartu BPJS Kesehatan (13 Digit Angka) *
                        </label>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          noAsuransi.length === 13
                            ? 'bg-emerald-200 text-emerald-900 border border-emerald-300'
                            : noAsuransi.length > 0
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {noAsuransi.length === 13 ? (
                            <span>✓ 13 / 13 Digit (Sesuai Standar BPJS)</span>
                          ) : noAsuransi.length > 0 ? (
                            <span>{noAsuransi.length} / 13 Digit (Kurang {13 - noAsuransi.length} Angka)</span>
                          ) : (
                            <span>Wajib 13 Digit Angka</span>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={13}
                            value={noAsuransi}
                            onChange={e => handleNoBpjsChange(e.target.value)}
                            onKeyDown={e => {
                              // Block alphabet and special characters, allow only navigation/backspace and numbers
                              if (
                                !/[0-9]/.test(e.key) &&
                                !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key) &&
                                !e.ctrlKey && !e.metaKey
                              ) {
                                e.preventDefault();
                              }
                            }}
                            placeholder="Masukkan 13 digit angka (Contoh: 0001234567891)"
                            className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-xs font-mono font-bold tracking-wider text-slate-900 transition-all ${
                              noAsuransi.length === 13
                                ? 'border-emerald-400 ring-2 ring-emerald-100 focus:border-emerald-600'
                                : 'border-slate-300 focus:border-blue-500'
                            }`}
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                            {noAsuransi.length === 13 ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <span className="text-[10px] text-slate-400 font-mono">Hanya Angka</span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowQuickCheckModal(true)}
                          className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0 transition-all"
                          title="Buka form cek cepat kartu BPJS (+ Cek BPJS)"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          <span>+ Cek BPJS</span>
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 italic">
                        * Format nomor kartu BPJS Kesehatan selalu berupa 13 digit angka dan tidak dapat memuat karakter huruf.
                      </p>
                    </div>

                    {/* HASIL VERIFIKASI SEP & VCLAIM BPJS (HANYA MUNCUL JIKA NOMOR BPJS SUDAH DIMASUKKAN & DIVALIDASI) */}
                    {noAsuransi.length === 13 && currentVclaimStatus.checked ? (
                      <div className={`p-3.5 rounded-xl border space-y-2.5 animate-in fade-in transition-all ${
                        currentVclaimStatus.status === 'Aktif'
                          ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                          : 'bg-rose-50/90 border-rose-300 text-rose-950'
                      }`}>
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-200/80">
                          <div className="flex items-center gap-2">
                            {currentVclaimStatus.status === 'Aktif' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-rose-600" />
                            )}
                            <span className="font-bold text-xs">Hasil Verifikasi VClaim & Penerbitan SEP</span>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            currentVclaimStatus.status === 'Aktif'
                              ? 'bg-emerald-200 text-emerald-900 border border-emerald-300'
                              : 'bg-rose-200 text-rose-900 border border-rose-300'
                          }`}>
                            {currentVclaimStatus.status === 'Aktif' ? '✓ STATUS: AKTIF' : '⚠ STATUS: TIDAK AKTIF'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-500 block">Nomor SEP:</span>
                            <span className="font-mono font-bold text-blue-700 text-sm">
                              {generatedSepDummy || 'SEP-OTOMATIS'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block">Hak Kelas Rawat:</span>
                            <span className="font-bold text-slate-800">{currentVclaimStatus.hakKelas}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block">Faskes Tingkat 1:</span>
                            <span className="font-medium text-slate-800">{currentVclaimStatus.faskes1}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block">Keterangan:</span>
                            <span className="font-medium text-slate-800">{currentVclaimStatus.statusDesc}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-white/70 border border-dashed border-emerald-200 rounded-xl text-[11px] text-slate-500 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                        <span>
                          {noAsuransi.length === 0
                            ? 'Nomor kartu BPJS belum dimasukkan. Masukkan 13 digit angka untuk memunculkan hasil SEP.'
                            : noAsuransi.length < 13
                            ? `Nomor kartu baru ${noAsuransi.length}/13 digit. Lengkapi 13 digit angka sebelum hasil SEP dapat ditampilkan.`
                            : 'Nomor BPJS telah dimasukkan. Klik tombol "Cek VClaim & SEP" di atas untuk memvalidasi dan memunculkan hasil SEP.'}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* LIVE PERINGATAN: DETEKSI POTENSI FRAGMENTASI PELAYANAN */}
                {currentFragmentationCheck.isPotential && (
                  <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl space-y-2.5 text-amber-950 shadow-xs animate-in fade-in">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <div className="p-2 bg-amber-500 text-white rounded-xl shrink-0 mt-0.5 shadow-2xs">
                          <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
                        </div>
                        <div>
                          <h4 className="text-xs sm:text-sm font-black text-amber-950 flex items-center gap-2">
                            <span>Peringatan: Deteksi Potensi Fragmentasi Riwayat Berobat Pasien</span>
                            <span className="bg-amber-200 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                              Warning
                            </span>
                          </h4>
                          <p className="text-[11px] text-amber-900 leading-relaxed font-medium mt-1">
                            {currentFragmentationCheck.reason}
                          </p>
                          <p className="text-[10px] text-amber-800 italic mt-0.5">
                            {currentFragmentationCheck.recommendation}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFragmentasiModalData({
                          isOpen: true,
                          patient: currentTargetPatient || undefined,
                          targetPoli: currentPoliTujuan,
                          targetDate: tglKunjungan,
                          previousVisit: currentFragmentationCheck.previousVisit,
                          diffDays: currentFragmentationCheck.diffDays,
                          reason: currentFragmentationCheck.reason,
                          recommendation: currentFragmentationCheck.recommendation
                        })}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer shadow-xs transition-all active:scale-95"
                      >
                        Lihat Alur & Catat Justifikasi
                      </button>
                    </div>

                    {justifiedFragmentationReason && (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="font-bold text-emerald-900">Justifikasi Medis Tercatat:</span> {justifiedFragmentationReason}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* SUBMIT BUTTON */}
                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>SIMPAN & DAFTARKAN PASIEN ({serviceType.toUpperCase()})</span>
                  </button>
                  <p className="text-[10px] text-slate-400 text-center mt-2">
                    Data otomatis sinkron ke Modul Rekam Medis (RME), General Consent, Tracer, dan CPPT.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
        </div>
      )}

      {/* VIEW MODE 2: LAPORAN KUNJUNGAN PASIEN & STATISTIK */}
      {viewMode === 'laporan' && (
        <div className="space-y-6">
          {/* KPI Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Total Kunjungan</div>
              <div className="text-xl font-black text-slate-900 mt-1">{statsKunjungan.total}</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-blue-200 shadow-xs">
              <div className="text-[10px] font-bold text-blue-600 uppercase">Rawat Jalan</div>
              <div className="text-xl font-black text-blue-900 mt-1">{statsKunjungan.rawatJalan}</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-amber-200 shadow-xs">
              <div className="text-[10px] font-bold text-amber-600 uppercase">Rawat Inap</div>
              <div className="text-xl font-black text-amber-900 mt-1">{statsKunjungan.rawatInap}</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-rose-200 shadow-xs">
              <div className="text-[10px] font-bold text-rose-600 uppercase">IGD</div>
              <div className="text-xl font-black text-rose-900 mt-1">{statsKunjungan.igd}</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-emerald-200 shadow-xs">
              <div className="text-[10px] font-bold text-emerald-600 uppercase">Bayi Baru Lahir</div>
              <div className="text-xl font-black text-emerald-900 mt-1">{statsKunjungan.bbl}</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-teal-200 shadow-xs">
              <div className="text-[10px] font-bold text-teal-600 uppercase">BPJS JKN</div>
              <div className="text-xl font-black text-teal-900 mt-1">{statsKunjungan.bpjs}</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Umum / Tunai</div>
              <div className="text-xl font-black text-slate-700 mt-1">{statsKunjungan.umum}</div>
            </div>
            {/* KPI Potensi Fragmentasi */}
            <div 
              onClick={() => setLaporanValidasiFilter(laporanValidasiFilter === 'fragmentasi' ? 'all' : 'fragmentasi')}
              className={`p-3 rounded-2xl border transition-all cursor-pointer shadow-xs ${
                laporanValidasiFilter === 'fragmentasi'
                  ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300'
                  : 'bg-amber-50/80 hover:bg-amber-100/90 text-amber-950 border-amber-300'
              }`}
              title="Klik untuk memfilter kunjungan berpotensi fragmentasi"
            >
              <div className={`text-[10px] font-bold uppercase flex items-center justify-between ${laporanValidasiFilter === 'fragmentasi' ? 'text-amber-100' : 'text-amber-800'}`}>
                <span>Fragmentasi</span>
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
              <div className="text-xl font-black mt-1 font-mono">{statsKunjungan.fragmentasiCount}</div>
            </div>
            {/* KPI Batas Waktu Terlampaui */}
            <div 
              onClick={() => setLaporanValidasiFilter(laporanValidasiFilter === 'batas_waktu' ? 'all' : 'batas_waktu')}
              className={`p-3 rounded-2xl border transition-all cursor-pointer shadow-xs ${
                laporanValidasiFilter === 'batas_waktu'
                  ? 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-300'
                  : 'bg-rose-50/80 hover:bg-rose-100/90 text-rose-950 border-rose-300'
              }`}
              title="Klik untuk memfilter kunjungan melampaui batas waktu (RJ > 7hr / RI > 30hr)"
            >
              <div className={`text-[10px] font-bold uppercase flex items-center justify-between ${laporanValidasiFilter === 'batas_waktu' ? 'text-rose-100' : 'text-rose-800'}`}>
                <span>Batas Waktu</span>
                <ShieldAlert className="w-3.5 h-3.5" />
              </div>
              <div className="text-xl font-black mt-1 font-mono">{statsKunjungan.batasWaktuCount}</div>
            </div>
          </div>

          {/* BANNER NOTIFIKASI SISTEM VALIDASI ALUR PELAYANAN */}
          {(statsKunjungan.fragmentasiCount > 0 || statsKunjungan.batasWaktuCount > 0) && (
            <div className="bg-gradient-to-r from-amber-50 via-rose-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-slate-800 shadow-xs animate-in fade-in">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-amber-500 text-white rounded-xl shrink-0 mt-0.5 shadow-2xs">
                  <ShieldAlert className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>Sistem Validasi Kunjungan, Fragmentasi & Batas Waktu Pelayanan</span>
                  </h4>
                  <p className="text-[11px] text-slate-700 leading-relaxed font-medium mt-0.5">
                    Terdeteksi <strong className="text-amber-900 font-bold">{statsKunjungan.fragmentasiCount} kunjungan</strong> berpotensi fragmentasi dan <strong className="text-rose-900 font-bold">{statsKunjungan.batasWaktuCount} kunjungan</strong> melebihi batas waktu pelayanan (Rawat Jalan &gt; 7 hari / Rawat Inap &gt; 30 hari).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => setLaporanValidasiFilter(laporanValidasiFilter === 'fragmentasi' ? 'all' : 'fragmentasi')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    laporanValidasiFilter === 'fragmentasi'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Potensi Fragmentasi ({statsKunjungan.fragmentasiCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLaporanValidasiFilter(laporanValidasiFilter === 'batas_waktu' ? 'all' : 'batas_waktu')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    laporanValidasiFilter === 'batas_waktu'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Batas Waktu Terlampaui ({statsKunjungan.batasWaktuCount})</span>
                </button>
                {laporanValidasiFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setLaporanValidasiFilter('all')}
                    className="p-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                    title="Reset Filter Validasi"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Search & Export Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={laporanSearchTerm}
                  onChange={e => setLaporanSearchTerm(e.target.value)}
                  placeholder="Cari Nama, No RM, NIK, No Reg..."
                  className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs w-60 focus:bg-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={laporanTipeLayanan}
                onChange={e => setLaporanTipeLayanan(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="all">Semua Layanan</option>
                <option value="Rawat Jalan">Rawat Jalan</option>
                <option value="Rawat Inap">Rawat Inap</option>
                <option value="IGD">IGD</option>
                <option value="Bayi Baru Lahir">Bayi Baru Lahir</option>
              </select>

              <select
                value={laporanCaraBayar}
                onChange={e => setLaporanCaraBayar(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="all">Semua Cara Bayar</option>
                <option value="BPJS">BPJS Kesehatan</option>
                <option value="Umum">Umum / Cash</option>
              </select>

              <select
                value={laporanValidasiFilter}
                onChange={e => setLaporanValidasiFilter(e.target.value as any)}
                className={`px-3 py-1.5 border rounded-xl text-xs font-bold transition-all ${
                  laporanValidasiFilter === 'fragmentasi'
                    ? 'bg-amber-100 text-amber-900 border-amber-400 ring-2 ring-amber-200'
                    : laporanValidasiFilter === 'batas_waktu'
                    ? 'bg-rose-100 text-rose-900 border-rose-400 ring-2 ring-rose-200'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <option value="all">Semua Status Validasi</option>
                <option value="fragmentasi">⚠️ Potensi Fragmentasi</option>
                <option value="batas_waktu">🚨 Batas Waktu Terlampaui</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Rekap</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-2.5 bg-blue-50/80 border-b border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-blue-900">
              <span className="flex items-center gap-1.5 font-medium">
                <Eye className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  <strong>Fitur Kunjungan Terintegrasi:</strong> Klik 2x (double-click) pada baris pasien untuk membuka <strong>Profil Pasien Komprehensif</strong> (CPPT, TTV, Riwayat Pelayanan, Billing).
                </span>
              </span>
              <span className="text-[11px] text-blue-700 font-mono font-bold shrink-0">
                {laporanKunjunganFiltered.length} Data Kunjungan
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 uppercase font-black tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3">No. Reg</th>
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">No. RM</th>
                    <th className="p-3">Nama Pasien</th>
                    <th className="p-3">Unit Layanan</th>
                    <th className="p-3">Poli / Kamar</th>
                    <th className="p-3">DPJP Dokter</th>
                    <th className="p-3">Cara Bayar</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {laporanKunjunganFiltered.map(r => {
                    const p = getPatient(r.patientId);
                    const doc = getUser(r.dpjp);
                    return (
                      <tr
                        key={r.id}
                        onDoubleClick={() => setProfilModalRegId(r.id)}
                        className="hover:bg-blue-50/60 transition-colors cursor-pointer select-none"
                        title="Klik 2x untuk membuka Profil Pasien Komprehensif"
                      >
                        <td className="p-3 font-mono font-bold text-blue-700">{r.id}</td>
                        <td className="p-3 text-slate-600">{r.date}</td>
                        <td className="p-3 font-mono font-bold text-slate-800">{p?.noRM || '-'}</td>
                        <td className="p-3 font-bold text-slate-900">{p?.name || '-'}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            r.type === 'IGD' ? 'bg-rose-100 text-rose-800' :
                            r.type === 'Rawat Inap' ? 'bg-amber-100 text-amber-800' :
                            r.type === 'Bayi Baru Lahir' ? 'bg-emerald-100 text-emerald-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {r.type}
                          </span>
                        </td>
                        <td className="p-3 text-slate-700">{r.room || r.poli}</td>
                        <td className="p-3 text-slate-700">{doc?.name || '-'}</td>
                        <td className="p-3">
                          <span className="font-medium text-slate-700">{p?.insuranceType || 'Umum'}</span>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            r.status === 'Siap Diperiksa'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : r.status === 'Selesai Diperiksa'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : r.status === 'Batal'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {r.status || 'Siap Diperiksa'}
                          </span>
                        </td>
                        <td className="p-3 text-right" onClick={e => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            {/* 1. Ikon Mata - Profil Komprehensif */}
                            <button
                              onClick={() => setProfilModalRegId(r.id)}
                              className="p-1.5 bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700 rounded-lg transition-colors cursor-pointer"
                              title="Lihat Profil Pasien Komprehensif (CPPT & Riwayat)"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {/* 2. Cetak Struk Registrasi */}
                            <button
                              onClick={() => setPrintStrukRegId(r.id)}
                              className="p-1.5 bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-700 rounded-lg transition-colors cursor-pointer"
                              title="Cetak Struk Kunjungan / Registrasi"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>

                            {/* 2.5 Cetak Formulir General Consent */}
                            <button
                              onClick={() => setPrintGcRegId(r.id)}
                              className="p-1.5 bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-700 rounded-lg transition-colors cursor-pointer"
                              title="Cetak Formulir General Consent (Persetujuan Umum)"
                            >
                              <FileSignature className="w-3.5 h-3.5" />
                            </button>

                            {/* 3. Edit Kunjungan */}
                            <button
                              onClick={() => handleOpenEditModal(r)}
                              className="p-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-700 rounded-lg transition-colors cursor-pointer"
                              title="Edit Kunjungan (Poli, Dokter, Ruangan, Status)"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* 3.5 Edit / Koreksi Identitas Pasien Master */}
                            <button
                              onClick={() => setEditIdentitasPatientId(r.patientId)}
                              className="p-1.5 bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-700 rounded-lg transition-colors cursor-pointer"
                              title="Edit / Koreksi Identitas Master Pasien (Nama, NIK, Tgl Lahir, dll)"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>

                            {/* 4. Batal Daftar */}
                            {r.status !== 'Batal' && (
                              <button
                                onClick={() => handleCancelRegistration(r.id)}
                                className="p-1.5 bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                                title="Batalkan Pendaftaran"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {/* 5. Buka RME */}
                            <button
                              onClick={() => navigate('rekammedis', { patientId: r.patientId, regId: r.id })}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold cursor-pointer transition-colors shadow-2xs ml-0.5"
                              title="Buka Lembar Rekam Medis Elektronik"
                            >
                              Buka RME
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODE: INDEKS UTAMA PASIEN (KIUP - KARTU INDEKS UTAMA PASIEN) */}
      {viewMode === 'indeks' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    IUP (Indeks Utama Pasien)
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Master data pasien terintegrasi RMIK, Nomor Rekam Medis (6 digit), NIK SatuSehat & penjamin
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-purple-800 bg-purple-50 border border-purple-200 px-3 py-1.5 rounded-xl">
                Total Master Pasien: {patients.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setViewMode('form');
                  setJenisPasien('baru');
                  resetFormToEmpty();
                }}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>+ Pasien Baru</span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={kiupSearchTerm}
                onChange={e => setKiupSearchTerm(e.target.value)}
                placeholder="Cari dalam Indeks Pasien (No. RM, NIK, Nama Lengkap, Tanggal Lahir, No. BPJS, Alamat)..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-purple-500"
              />
              {kiupSearchTerm && (
                <button
                  onClick={() => setKiupSearchTerm('')}
                  className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Table KIUP */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 uppercase font-black tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3">No. RM</th>
                    <th className="p-3">Nama Lengkap Pasien</th>
                    <th className="p-3">NIK</th>
                    <th className="p-3">JK / Lahir (Usia)</th>
                    <th className="p-3">Alamat</th>
                    <th className="p-3">No. HP</th>
                    <th className="p-3">Penjamin / BPJS</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {kiupFilteredPatients.length > 0 ? (
                    kiupFilteredPatients.map(p => {
                      const jkLabel = p.gender === 'M' || p.gender === 'L' || p.gender === '1' ? 'L' :
                                      p.gender === 'F' || p.gender === 'P' || p.gender === '2' ? 'P' : '-';
                      return (
                        <tr key={p.id} className="hover:bg-purple-50/40 transition-colors">
                          <td className="p-3 font-mono font-bold text-purple-700">
                            <span className="px-2 py-0.5 bg-purple-50 border border-purple-200 rounded-lg">
                              {p.noRM}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{p.name}</div>
                            {p.motherName && (
                              <div className="text-[10px] text-slate-400">Ibu: {p.motherName}</div>
                            )}
                          </td>
                          <td className="p-3 font-mono text-slate-700">{p.nik || '-'}</td>
                          <td className="p-3 text-slate-700">
                            <span className="font-bold">{jkLabel}</span> &bull; {p.dob || '-'}
                            <div className="text-[10px] text-slate-500 font-medium">
                              ({calculateAgeStr(p.dob)})
                            </div>
                          </td>
                          <td className="p-3 text-slate-600 max-w-xs truncate" title={p.addressStreet || p.address}>
                            {p.addressStreet || p.address || '-'}
                          </td>
                          <td className="p-3 font-mono text-slate-700">{p.phone || '-'}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                              p.insuranceType === 'BPJS' ? 'bg-emerald-100 text-emerald-800' :
                              p.insuranceType === 'Asuransi' ? 'bg-amber-100 text-amber-800' :
                              'bg-slate-100 text-slate-800'
                            }`}>
                              {p.insuranceType || 'Umum'}
                            </span>
                            {p.noBPJS && p.noBPJS !== '-' && (
                              <div className="text-[10px] font-mono text-slate-500 mt-0.5">{p.noBPJS}</div>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Edit Identitas Master Pasien */}
                              <button
                                type="button"
                                onClick={() => setEditIdentitasPatientId(p.id)}
                                className="p-1.5 bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-700 rounded-lg transition-colors cursor-pointer"
                                title="Koreksi / Edit Identitas Master Pasien"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Daftarkan Pasien Ini */}
                              <button
                                type="button"
                                onClick={() => {
                                  autoFillPatient(p);
                                  setViewMode('form');
                                }}
                                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold cursor-pointer transition-colors shadow-2xs flex items-center gap-1"
                                title="Daftarkan Kunjungan Baru untuk Pasien Ini"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Daftar</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">
                        Tidak ada pasien ditemukan dengan pencarian "{kiupSearchTerm}".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODE: BED MANAGEMENT (MANAJEMEN TEMPAT TIDUR RAWAT INAP) */}
      {viewMode === 'bedmanagement' && (
        <BedManagementView
          onSelectBed={(bed) => {
            setViewMode('form');
            setServiceType('Rawat Inap');
            setSelectedBedId(bed.id);
            setRuangRawatBangsal(bed.room);
            setNoKamarBed(`${bed.roomName || bed.room} - ${bed.bedNumber || bed.id}`);
            setKelasRawatInap(bed.class);
            Swal.fire({
              icon: 'success',
              title: 'Tempat Tidur Terpilih',
              text: `Membuka formulir pendaftaran Rawat Inap untuk ${bed.room} - ${bed.bedNumber || bed.id}.`,
              timer: 1600,
              showConfirmButton: false
            });
          }}
        />
      )}

      {/* VIEW MODE 3: RIWAYAT & KAMAR */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Monitoring Pendaftaran & Tempat Tidur RS
            </h3>
            <div className="flex items-center gap-2">
              {['', 'Rawat Jalan', 'IGD', 'Rawat Inap', 'Bayi Baru Lahir'].map(tabType => (
                <button
                  key={tabType}
                  onClick={() => setTypeFilter(tabType)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    typeFilter === tabType
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tabType || 'Semua Unit'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRegs.map(reg => {
              const p = getPatient(reg.patientId);
              const doc = getUser(reg.dpjp);
              return (
                <div key={reg.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-mono font-black text-blue-700 text-xs">{reg.id}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                      reg.type === 'IGD' ? 'bg-rose-100 text-rose-800' :
                      reg.type === 'Rawat Inap' ? 'bg-amber-100 text-amber-800' :
                      reg.type === 'Bayi Baru Lahir' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {reg.type}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-slate-900 text-sm">{p?.name || '-'}</div>
                    <div className="text-slate-500 font-mono">No. RM: <strong>{p?.noRM}</strong> &bull; NIK: {p?.nik}</div>
                    <div className="text-slate-700">{reg.room || reg.poli}</div>
                    <div className="text-slate-500 text-[11px]">DPJP: {doc?.name || '-'}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setTracerModalRegId(reg.id)}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer"
                        title="Tracer Berkas"
                      >
                        Tracer
                      </button>
                      <button
                        onClick={() => setPrintGcRegId(reg.id)}
                        className="px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                        title="Cetak General Consent"
                      >
                        <FileSignature className="w-3 h-3" />
                        GC
                      </button>
                      <button
                        onClick={() => setEditIdentitasPatientId(reg.patientId)}
                        className="px-2 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-lg text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                        title="Koreksi / Edit Identitas Master Pasien"
                      >
                        <UserCheck className="w-3 h-3" />
                        Pasien
                      </button>
                    </div>
                    <button
                      onClick={() => navigate('rekammedis', { patientId: reg.patientId, regId: reg.id })}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                      Buka RME &rarr;
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TRACER MODAL */}
      {tracerModalRegId && (
        <TracerIgdModal
          isOpen={!!tracerModalRegId}
          onClose={() => setTracerModalRegId(null)}
          patient={getPatient(registrations.find(r => r.id === tracerModalRegId)?.patientId || '') || null}
          registration={registrations.find(r => r.id === tracerModalRegId) || null}
          doctor={getUser(registrations.find(r => r.id === tracerModalRegId)?.dpjp || '') || null}
        />
      )}

      {/* PROFIL PASIEN KOMPREHENSIF MODAL (DOUBLE CLICK / DETAIL) */}
      {profilModalRegId && (
        <ProfilPasienKomprehensifModal
          isOpen={!!profilModalRegId}
          onClose={() => setProfilModalRegId(null)}
          registration={registrations.find(r => r.id === profilModalRegId) || null}
          patient={getPatient(registrations.find(r => r.id === profilModalRegId)?.patientId || '') || null}
        />
      )}

      {/* CETAK STRUK KUNJUNGAN MODAL */}
      {printStrukRegId && (
        <CetakStrukKunjunganModal
          isOpen={!!printStrukRegId}
          onClose={() => setPrintStrukRegId(null)}
          patient={getPatient(registrations.find(r => r.id === printStrukRegId)?.patientId || '') || null}
          registration={registrations.find(r => r.id === printStrukRegId) || null}
          doctor={getUser(registrations.find(r => r.id === printStrukRegId)?.dpjp || '') || null}
        />
      )}

      {/* CETAK GENERAL CONSENT MODAL */}
      {printGcRegId && (
        <CetakGeneralConsentModal
          isOpen={!!printGcRegId}
          onClose={() => setPrintGcRegId(null)}
          consent={
            generalConsents.find(gc => gc.regId === printGcRegId) || {
              id: `GC-${printGcRegId}`,
              regId: printGcRegId,
              date: new Date().toISOString().substring(0, 10),
              patientSign: getPatient(registrations.find(r => r.id === printGcRegId)?.patientId || '')?.name || 'Pasien / Wali',
              witnessSign: 'Petugas Admisi RMIK',
              status: 'Signed'
            }
          }
          patient={getPatient(registrations.find(r => r.id === printGcRegId)?.patientId || '') || null}
          registration={registrations.find(r => r.id === printGcRegId) || null}
          doctor={getUser(registrations.find(r => r.id === printGcRegId)?.dpjp || '') || null}
        />
      )}

      {/* EDIT KUNJUNGAN MODAL */}
      {editRegId && (
        <EditKunjunganModal
          isOpen={!!editRegId}
          onClose={() => setEditRegId(null)}
          registration={registrations.find(r => r.id === editRegId) || null}
          patientName={getPatient(registrations.find(r => r.id === editRegId)?.patientId || '')?.name}
          doctors={users.filter(u => u.roleId === 'R05' || u.roleId === 'R01' || u.roleId === 'R03')}
          onEditPatient={() => {
            const reg = registrations.find(r => r.id === editRegId);
            if (reg?.patientId) {
              setEditIdentitasPatientId(reg.patientId);
            }
          }}
          onSave={(regId, updates) => {
            updateRegistration(regId, updates);
            Swal.fire({
              icon: 'success',
              title: 'Perubahan Kunjungan Disimpan',
              text: `Data kunjungan ${regId} berhasil diperbarui.`,
              timer: 1500,
              showConfirmButton: false
            });
          }}
        />
      )}

      {/* EDIT IDENTITAS PASIEN MASTER MODAL */}
      {editIdentitasPatientId && (
        <EditIdentitasPasienModal
          isOpen={!!editIdentitasPatientId}
          onClose={() => setEditIdentitasPatientId(null)}
          patient={getPatient(editIdentitasPatientId) || null}
          onSave={(patientId, updates) => {
            updatePatient(patientId, updates);
            // If the patient is currently loaded in the registration form, sync active fields
            if (selectedPasienLamaId === patientId) {
              if (updates.name) setNamaLengkap(updates.name);
              if (updates.nik) setNik(updates.nik);
              if (updates.dob) setTanggalLahir(updates.dob);
              if (updates.gender) setJenisKelamin(updates.gender);
              if (updates.motherName) setNamaIbuKandung(updates.motherName);
              if (updates.birthPlace) setTempatLahir(updates.birthPlace);
              if (updates.religion) setAgama(normalizeAgama(updates.religion));
              if (updates.ethnicity) {
                const inMaster = MASTER_SUKU_INDONESIA.includes(updates.ethnicity);
                setSukuManual(true);
                setSuku(inMaster ? updates.ethnicity : 'Lainnya');
                setSukuCustom(inMaster ? '' : updates.ethnicity);
              }
              if (updates.language) {
                const inMasterLang = MASTER_BAHASA_PASIEN.includes(updates.language);
                setBahasaManual(true);
                setBahasa(inMasterLang ? updates.language : 'Lainnya');
                setBahasaCustom(inMasterLang ? '' : updates.language);
              }
              if (updates.education) setPendidikan(normalizePendidikan(updates.education));
              if (updates.occupation) {
                const j = normalizePekerjaan(updates.occupation);
                setPekerjaan(j.option);
                setPekerjaanLain(j.custom);
              }
              if (updates.maritalStatus) setStatusPernikahan(normalizeStatusPernikahan(updates.maritalStatus));
              if (updates.phone) setNoTelp(updates.phone);
              if (updates.homePhone !== undefined) setNoTelpRumah(updates.homePhone || '');
              if (updates.rt !== undefined) setRtKtp(updates.rt || '');
              if (updates.rw !== undefined) setRwKtp(updates.rw || '');
              if (updates.postalCode !== undefined) setKodePosKtp(updates.postalCode || '');
              if (updates.bloodType) setGolonganDarah(updates.bloodType);
              if (updates.allergy) setRiwayatAlergi(updates.allergy);
              if (updates.addressStreet) setAlamatJalanKtp(updates.addressStreet);
              if (updates.insuranceType === 'BPJS' && updates.noBPJS) {
                setCaraPembayaran('BPJS KESEHATAN');
                setNoAsuransi(updates.noBPJS);
              }
            }
            setEditIdentitasPatientId(null);
          }}
        />
      )}

      {/* MODAL CEK VALIDASI & KEPESERTAAN BPJS (+ CEK BPJS) */}
      {showQuickCheckModal && (
        <ModalCekBpjs
          isOpen={showQuickCheckModal}
          onClose={() => setShowQuickCheckModal(false)}
          patients={patients}
          initialNoBpjs={noAsuransi}
          initialNik={nik}
          onApplyToForm={(data) => {
            setNoAsuransi(data.noBPJS);
            setNik(data.nik);
            setNamaLengkap(data.name);
            setCaraPembayaran('BPJS KESEHATAN');
            if (data.sepNo && data.sepNo !== '-') {
              setGeneratedSepDummy(data.sepNo);
            }
            setCurrentVclaimStatus({
              checked: true,
              status: data.status,
              statusDesc: data.statusDesc,
              hakKelas: data.hakKelas,
              faskes1: 'Puskesmas Kebon Jeruk (0112001)',
              lastChecked: new Date().toLocaleTimeString('id-ID'),
              responseCode: data.status === 'Aktif' ? 'Aktif' : 'Tidak Aktif',
              dbSynced: true
            });
          }}
          onAddToLog={(logItem) => {
            setVclaimSyncLogs(prev => [logItem, ...prev]);
          }}
        />
      )}

      {/* MODAL PILIH BED RAWAT INAP */}
      {isBedPickerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <Bed className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 leading-tight">
                    Pilih Tempat Tidur (Bed Management)
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Klik kartu ruangan untuk melihat denah & pilih bed berwarna Hijau (Tersedia) untuk formulir pasien ini.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBedPickerModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <BedManagementView
              selectedBedId={selectedBedId}
              onSelectBed={(bed) => {
                setSelectedBedId(bed.id);
                setRuangRawatBangsal(bed.room);
                setNoKamarBed(`${bed.roomName || bed.room} - ${bed.bedNumber || bed.id}`);
                setKelasRawatInap(bed.class);
                setIsBedPickerModalOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
