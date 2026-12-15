import React, { useState, useRef } from 'react';
import { Patient, Registration, User as UserType, ExaminationSavePayload } from '../../types';
import {
  LembarIdentitasSection,
  CaraPembayaranSection,
  GeneralConsentSection,
  initialGeneralConsentState,
  GeneralConsentState,
  BODY_PARTS_28
} from './FormSharedSections';
import {
  Bed, Stethoscope, Activity, HeartPulse, ShieldCheck, Printer,
  Save, CheckCircle2, AlertTriangle, Plus, Trash2, FileText,
  Clock, Calendar, UserCheck, CheckSquare, Layers, History, ClipboardList,
  Scale, Flame, Apple, Moon, Sparkles, User, FileSpreadsheet, Eye
} from 'lucide-react';
import Swal from 'sweetalert2';
import { SequentialHospitalLogos } from '../Logos';
import {
  INITIAL_RANAP_PSIKOSOSIAL,
  INITIAL_RANAP_POLA,
  INITIAL_RANAP_PENUNJANG,
  INITIAL_RANAP_TERAPI,
  INITIAL_DISCHARGE_PLANNING_12,
  INITIAL_ORIENTASI_9,
  INITIAL_MORSE_RANAP,
  INITIAL_BRADEN_RANAP,
  INITIAL_BARTHEL_10_RANAP,
  INITIAL_ANALISA_DATA_RANAP,
  INITIAL_DIAGNOSA_RANAP,
  INITIAL_INTERVENSI_RANAP,
  INITIAL_IMPLEMENTASI_RANAP,
  INITIAL_PEMERIKSAAN_FISIK_DETAIL,
  RanapPsikososialData,
  RanapPolaKebiasaanData,
  RanapPemeriksaanPenunjangItem,
  RanapTerapiItem,
  RanapDischargePlanningCriteria,
  RanapOrientasiItem,
  RanapMorseScaleData,
  RanapBradenScaleData,
  RanapBarthelItem,
  RanapAnalisaDataItem,
  RanapDiagnosaItem,
  RanapIntervensiItem,
  RanapImplementasiItem,
  RanapPemeriksaanFisikDetail
} from '../../data/formatPengkajianRanapData';
import { FormRanapOfficialPaperView } from './FormRanapOfficialPaperView';
import { PrintFormModal } from './PrintFormModal';
import { tryNativePrint } from '../../utils/formPrintHelper';

interface FormRawatInapProps {
  patient: Patient;
  registration?: Registration;
  user?: UserType | null;
  onSaveSuccess?: (payload?: ExaminationSavePayload) => void;
  isReadOnly?: boolean;
}

export const FormRawatInap: React.FC<FormRawatInapProps> = ({
  patient,
  registration,
  user,
  onSaveSuccess,
  isReadOnly = false
}) => {
  const [caraBayar, setCaraBayar] = useState<'JKN' | 'Mandiri' | 'Asuransi lainnya'>('JKN');
  const [gcState, setGcState] = useState<GeneralConsentState>(initialGeneralConsentState);

  // VIEW MODE: 'paper' (Persis Dokumen Resmi Format Pengkajian Individu 16 Halaman) vs 'tab' (Mode Tabulasi Interaktif)
  const [ranapViewMode, setRanapViewMode] = useState<'paper' | 'tab'>('paper');

  // SUB-TAB NAVIGATION UNTUK MENATA 16 HALAMAN PDF AGAR TIDAK TERLALU MENUMPUK
  const [activeRanapSubTab, setActiveRanapSubTab] = useState<'anamnesis_ttv' | 'psikososial_pola' | 'fisik_headtotoe' | 'skrining_skala' | 'penunjang_terapi' | 'askep_ranap'>('anamnesis_ttv');

  // HEADER PENGKAJIAN (Format_Pengkajian_74df0d89.pdf Page 1)
  const [tglPengkajian, setTglPengkajian] = useState(new Date().toISOString().substring(0, 10));
  const [jamPengkajian, setJamPengkajian] = useState(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
  const [sumberData, setSumberData] = useState<'Pasien' | 'Keluarga' | 'Lainnya'>('Pasien');
  const [sumberDataLain, setSumberDataLain] = useState('');
  const [ruangan, setRuangan] = useState('Bangsal Melati Bed 03');
  const [tanggalMasuk, setTanggalMasuk] = useState(new Date().toISOString().substring(0, 10));
  const [jamMasuk, setJamMasuk] = useState('08:00');
  const [dikirimDari, setDikirimDari] = useState<'IGD' | 'Poliklinik' | 'Ruangan Lain'>('IGD');

  // IDENTITAS PASIEN & PENANGGUNG JAWAB (Page 1)
  const [agama, setAgama] = useState('Islam');
  const [pendidikan, setPendidikan] = useState('SMA');
  const [pekerjaan, setPekerjaan] = useState('Karyawan Swasta');
  const [statusPerkawinan, setStatusPerkawinan] = useState<'Kawin' | 'Tidak Kawin'>('Kawin');
  const [suku, setSuku] = useState('Jawa');
  const [kewarganegaraan, setKewarganegaraan] = useState<'WNI' | 'WNA'>('WNI');
  const [pembiayaan, setPembiayaan] = useState<'BPJS' | 'Asuransi Swasta' | 'Mandiri'>('BPJS');
  const [namaPj, setNamaPj] = useState('Siti Rahma');
  const [pekerjaanPj, setPekerjaanPj] = useState('Ibu Rumah Tangga');
  const [jkPj, setJkPj] = useState('Perempuan');
  const [alamatPj, setAlamatPj] = useState('Jl. Palmerah Barat No. 12, Jakarta Barat');
  const [hubunganPj, setHubunganPj] = useState('Istri');

  // RIWAYAT KESEHATAN KRONOLOGIS (Page 1)
  const [alasanMasukRs, setAlasanMasukRs] = useState('Pasien mengeluh nyeri dada sebelah kiri menjalar ke punggung dan sesak napas sejak 2 jam sebelum masuk RS saat beraktivitas.');
  const [diagnosaMasukRs, setDiagnosaMasukRs] = useState('Acute Coronary Syndrome (ACS) dd STEMI Anterior');
  const [diagnosaSaatIni, setDiagnosaSaatIni] = useState('STEMI Anterior Ekstensif post fibrinolisis, Hipertensi Grade 2');
  const [keluhanSaatIni, setKeluhanSaatIni] = useState('Nyeri dada berkurang, masih terasa lemas dan sesak ringan bila berbaring terlentang datar.');

  // KEADAAN UMUM & VITAL SIGNS (Page 2)
  const [keadaanUmum, setKeadaanUmum] = useState<'Sakit Ringan' | 'Sedang' | 'Berat'>('Sedang');
  const [alasanKeadaan, setAlasanKeadaan] = useState<string[]>(['berbaring lemah', 'sesak nafas']);
  const [alasanKeadaanLain, setAlasanKeadaanLain] = useState('Semi-fowler 30 derajat');
  const [kesadaran, setKesadaran] = useState<'Compos mentis' | 'Apatis' | 'Somnolen' | 'Soporocoma' | 'Coma'>('Compos mentis');
  const [gcsE, setGcsE] = useState('4');
  const [gcsV, setGcsV] = useState('5');
  const [gcsM, setGcsM] = useState('6');
  const [td, setTd] = useState('130/85');
  const [nadi, setNadi] = useState('88');
  const [rr, setRr] = useState('20');
  const [suhu, setSuhu] = useState('36.8');
  const [spo2, setSpo2] = useState('98');
  const [tb, setTb] = useState('168');
  const [bb, setBb] = useState('65');

  // Kalkulasi IMT otomatis
  const tbMeter = parseFloat(tb) / 100 || 1.68;
  const bbNum = parseFloat(bb) || 65;
  const imtVal = (bbNum / (tbMeter * tbMeter)).toFixed(1);

  // RIWAYAT PENYAKIT TERDAHULU (1 - 7) (Page 2)
  const [riwayatPenyakit, setRiwayatPenyakit] = useState('Hipertensi sejak 3 tahun lalu. Riwayat gastritis kronis.');
  const [tindakanUpaya, setTindakanUpaya] = useState('Konsumsi Amlodipine 10mg dari Puskesmas, antasida k/p.');
  const [riwayatAlergiObat, setRiwayatAlergiObat] = useState('Ampicillin (Ruam kemerahan)');
  const [riwayatAlergiMakanan, setRiwayatAlergiMakanan] = useState('Tidak Ada');
  const [riwayatAlergiUdara, setRiwayatAlergiUdara] = useState('Tidak Ada');
  const [riwayatAlergiLain, setRiwayatAlergiLain] = useState('Tidak Ada');
  const [imunisasiDasar, setImunisasiDasar] = useState('Lengkap');
  const [imunisasiTambahan, setImunisasiTambahan] = useState('Vaksin Covid-19 Dosis 1, 2, Booster 1 & 2');
  const [riwayatPengobatan, setRiwayatPengobatan] = useState('Amlodipine 10mg 1x1, Paracetamol 500mg bila demam.');
  const [kebiasaanRokok, setKebiasaanRokok] = useState('Merokok 1 bungkus/hari (berhenti sejak 3 bulan lalu), minum kopi 1 gelas/hari, alkohol disangkal.');

  // GENOGRAM KELUARGA 3 GENERASI (Page 2)
  const [genogramKeluarga, setGenogramKeluarga] = useState('Generasi I: Kakek & Nenek meninggal karena usia tua dan riwayat hipertensi.\nGenerasi II: Ayah (meninggal sakit jantung usia 65), Ibu masih hidup (usia 68, riwayat DM).\nGenerasi III: Pasien (anak kedua dari 3 bersaudara, riwayat HT & PJK). Pasien tinggal serumah dengan istri dan 2 anak.');
  const [genogramFamilyMembers, setGenogramFamilyMembers] = useState<Array<{
    id: string;
    label: string;
    generation: 1 | 2 | 3;
    gender: 'M' | 'F';
    isPatient?: boolean;
    isAffected?: boolean;
    isDeceased?: boolean;
    sameHousehold?: boolean;
  }>>([
    { id: 'g1_1', label: 'Kakek Ayah', generation: 1, gender: 'M', isDeceased: true },
    { id: 'g1_2', label: 'Nenek Ayah', generation: 1, gender: 'F', isDeceased: true },
    { id: 'g1_3', label: 'Kakek Ibu', generation: 1, gender: 'M', isDeceased: true },
    { id: 'g1_4', label: 'Nenek Ibu', generation: 1, gender: 'F', isDeceased: true },
    { id: 'g2_1', label: 'Ayah Pasien', generation: 2, gender: 'M', isAffected: true, isDeceased: true },
    { id: 'g2_2', label: 'Ibu Pasien', generation: 2, gender: 'F', isAffected: true },
    { id: 'g3_1', label: 'Kakak Pasien', generation: 3, gender: 'M' },
    { id: 'g3_2', label: 'Pasien Sendiri', generation: 3, gender: 'M', isPatient: true, isAffected: true, sameHousehold: true },
    { id: 'g3_3', label: 'Istri Pasien', generation: 3, gender: 'F', sameHousehold: true },
    { id: 'g3_4', label: 'Anak Pertama', generation: 3, gender: 'M', sameHousehold: true }
  ]);
  const [genogramImage, setGenogramImage] = useState<{
    dataUrl: string;
    fileName: string;
    uploadedAt?: string;
  } | null>(null);

  // PROSEDUR INVASIF / PENUNJANG TERPASANG (Page 2)
  const [oksigenTerpasang, setOksigenTerpasang] = useState('Nasal kanul, 3 liter/menit');
  const [kateterUrine, setKateterUrine] = useState('Terpasang Foley Kateter No. 16, produksi 1200 cc / 24 jam');
  const [infusTerpasang, setInfusTerpasang] = useState('Vena metacarpal tangan kanan, cairan Ringer Laktat (RL), jumlah 500 ml, kecepatan 20 tts/menit');
  const [ngtTerpasang, setNgtTerpasang] = useState('Tidak terpasang');
  const [prosedurLain, setProsedurLain] = useState('Elektroda EKG monitor serial');

  // PSIKOSOSIAL & SPIRITUAL 16 POIN LENGKAP (Page 2 & 3)
  const [psikososial, setPsikososial] = useState<RanapPsikososialData>(INITIAL_RANAP_PSIKOSOSIAL);

  // POLA KEBIASAAN SAAT INI (Nutrisi, Minum, BAB, BAK, Istirahat, Kebersihan) (Page 3 & 4)
  const [polaKebiasaan, setPolaKebiasaan] = useState<RanapPolaKebiasaanData>(INITIAL_RANAP_POLA);

  // PENGKAJIAN NYERI LENGKAP PQRST (Page 4)
  const [adaNyeri, setAdaNyeri] = useState<'Tidak' | 'Ya'>('Ya');
  const [skalaNyeri, setSkalaNyeri] = useState(4);
  const [lokasiNyeri, setLokasiNyeri] = useState('Dada substernal kiri');
  const [frekuensiNyeri, setFrekuensiNyeri] = useState<'Jarang' | 'Hilang timbul' | 'Terus-menerus'>('Hilang timbul');
  const [lamaNyeri, setLamaNyeri] = useState('10 - 15 menit');
  const [nyeriMenjalar, setNyeriMenjalar] = useState('Ya, menjalar ke bahu dan lengan kiri');
  const [kualitasNyeri, setKualitasNyeri] = useState<'Tumpul' | 'Tajam' | 'Panas/terbakar' | 'Lain-lain'>('Tumpul');
  const [faktorPemicu, setFaktorPemicu] = useState('Aktivitas fisik berlebih, stres');
  const [faktorPereda, setFaktorPereda] = useState('Istirahat baring posisi semi fowler, ISDN sublingual');

  // PEMERIKSAAN FISIK HEAD TO TOE SPESIFIK RAWAT INAP (Page 4, 5, 6)
  const [fisikRanap, setFisikRanap] = useState({
    rambut: 'Warna hitam beruban, tumbuh subur, kulit kepala bersih, tidak ada benjolan/lesi',
    mata: 'Visus 6/6 dengan kacamata baca, fungsi jelas, sklera tidak ikterik, pupil isokor 3mm/3mm bereaksi terhadap cahaya, konjungtiva tidak anemis',
    hidung: 'Penciuman normal, tidak ada polip, tidak ada perdarahan/peradangan, septum di tengah',
    telinga: 'Pendengaran normal, serumen minimal, tidak ada cairan atau peradangan',
    mulut: 'Rongga bersih, sariawan (-), lidah bersih, tonsil T1/T1 tenang, caries gigi ringan, reflek menelan baik',
    leher: 'Kelenjar tiroid tidak teraba membesar, tekanan vena jugularis JVP 5+2 cmH2O (normal)',
    pernapasan: 'Obstruksi jalan napas (-), sesak ringan k/p baring datar, bentuk dada nomochest simetris, bunyi napas vesikuler normal (+/+), ronkhi (-), wheezing (-)',
    kardiovaskuler: 'Iktus kordis teraba di ICS V LMCS, batas jantung normal, bunyi jantung S1-S2 murni, murmur (-), gallop (-), CRT < 2 detik, akral hangat, edema tungkai (-)',
    gastrointestinal: 'Makan oral, abdomen datar, bising usus 10x/menit, supel, nyeri tekan epigastrium ringan, hepar dan lien tidak teraba membesar, stoma (-), drain (-)',
    muskuloskeletal: 'Fraktur (-), mobilitas dibantu sebagian, edema (-), kekuatan otot 5/5/5/5, refleks fisiologis bisep/trisep/patella (+/+), refleks patologis babinski (-)',
    neurologi: 'GCS 15, kesulitan bicara (-), kelemahan alat gerak (-), tremor (-)',
    urogenital: 'Terpasang kateter urine, warna kuning jernih, nyeri ketok ginjal (-)',
    integumen: 'Warna kulit sawo matang tidak pucat, suhu hangat 36.8°C, turgor kulit elastis, tidak ada dekubitus'
  });
  const [fisikDetail, setFisikDetail] = useState<RanapPemeriksaanFisikDetail>(INITIAL_PEMERIKSAAN_FISIK_DETAIL);

  // SKRINING NUTRISI MST & RUMUS MIFFLIN (Page 6 & 7)
  const [mstTurunBb, setMstTurunBb] = useState<number>(0);
  const [mstNafsuMakan, setMstNafsuMakan] = useState<number>(1);
  const [mstSakitBerat, setMstSakitBerat] = useState<number>(1);
  const totalMst = mstTurunBb + mstNafsuMakan + mstSakitBerat;

  // Rumus Mifflin Kalkulasi
  const [levelAktivitas, setLevelAktivitas] = useState<number>(1.2); // 1.2 s/d 1.725
  const bmrMifflin = Math.round(
    patient.gender === 'F'
      ? (10 * bbNum) + (6.25 * (parseFloat(tb) || 168)) - (5 * 45) - 161
      : (10 * bbNum) + (6.25 * (parseFloat(tb) || 168)) - (5 * 45) + 5
  );
  const teeMifflin = Math.round(bmrMifflin * levelAktivitas);

  // SKALA MORSE & BRADEN & BARTHEL INDEX (Page 7 & 8)
  const [morseData, setMorseData] = useState<RanapMorseScaleData>(INITIAL_MORSE_RANAP);
  const [bradenData, setBradenData] = useState<RanapBradenScaleData>(INITIAL_BRADEN_RANAP);
  const [barthelItems, setBarthelItems] = useState<RanapBarthelItem[]>(INITIAL_BARTHEL_10_RANAP);

  const morseScore =
    morseData.riwayatJatuh +
    morseData.diagnosaSekunder +
    morseData.alatBantuJalan +
    morseData.infusLock +
    morseData.caraBerjalan +
    morseData.statusMental;

  const bradenScore =
    bradenData.persepsiSensori +
    bradenData.kelembaban +
    bradenData.aktivitas +
    bradenData.mobilisasi +
    bradenData.statusNutrisi +
    bradenData.friksiGesekan;

  const barthelScore = barthelItems.reduce((acc, curr) => acc + curr.skor, 0);

  // TABEL PENUNJANG & TERAPI (Page 8 & 9)
  const [penunjangList, setPenunjangList] = useState<RanapPemeriksaanPenunjangItem[]>(INITIAL_RANAP_PENUNJANG);
  const [terapiList, setTerapiList] = useState<RanapTerapiItem[]>(INITIAL_RANAP_TERAPI);

  // KEBUTUHAN EDUKASI & DISCHARGE PLANNING (Page 9)
  const [edukasiKeluarga, setEdukasiKeluarga] = useState({
    pengetahuan: 'Keluarga mengetahui pasien mengalami penyakit jantung koroner dan hipertensi.',
    kebutuhanInfo: 'Informasi tentang pantangan makanan, batasan aktivitas fisik, serta jadwal minum obat rutin.',
    keterlibatan: 'Istri dan anak pertama berkomitmen mendampingi proses perawatan dan pengawasan minum obat.'
  });
  const [tempatTinggalPulang, setTempatTinggalPulang] = useState('Rumah Tinggal Sendiri bersama Keluarga');
  const [dischargeList, setDischargeList] = useState<RanapDischargePlanningCriteria[]>(INITIAL_DISCHARGE_PLANNING_12);
  const [orientasiList, setOrientasiList] = useState<RanapOrientasiItem[]>(INITIAL_ORIENTASI_9);

  // Helper Tambah & Hapus Baris (Bekerja Langsung Tanpa prompt)
  const handleAddPenunjangRow = () => {
    const nextNo = penunjangList.length > 0 ? Math.max(...penunjangList.map(p => p.no)) + 1 : 1;
    setPenunjangList([...penunjangList, { no: nextNo, pemeriksaan: '', hasil: '', nilaiNormal: '' }]);
  };
  const handleRemovePenunjangRow = (idx: number) => {
    setPenunjangList(penunjangList.filter((_, i) => i !== idx));
  };

  const handleAddTerapiRow = () => {
    const nextNo = terapiList.length > 0 ? Math.max(...terapiList.map(t => t.no)) + 1 : 1;
    setTerapiList([...terapiList, { no: nextNo, terapiObat: '', dosis: '', caraPemberian: 'Oral', indikasi: '' }]);
  };
  const handleRemoveTerapiRow = (idx: number) => {
    setTerapiList(terapiList.filter((_, i) => i !== idx));
  };

  // MODUL PENCATATAN BERULANG LONGITUDINAL (EXISTING)
  const [longitudinalNotes, setLongitudinalNotes] = useState<
    { id: string; tanggal: string; jam: string; petugas: string; role: string; unit: string; catatan: string; status: string }[]
  >([
    {
      id: 'L01',
      tanggal: new Date().toISOString().substring(0, 10),
      jam: '06:30',
      petugas: 'Ns. Fitriani, S.Kep',
      role: 'Perawat Jaga Pagi',
      unit: 'Bangsal Melati',
      catatan: 'Vital sign: BP 120/80 mmHg, HR 82 bpm, T 36.8°C, RR 18x/m. Pasien menyatakan nyeri dada berkurang, infus lancar 20 tts/menit, tidak ada flebitis.',
      status: 'Terverifikasi'
    },
    {
      id: 'L02',
      tanggal: new Date().toISOString().substring(0, 10),
      jam: '09:15',
      petugas: 'dr. Sari Dewi, Sp.PD',
      role: 'Dokter DPJP',
      unit: 'Bangsal Melati',
      catatan: 'Visite DPJP: Keadaan umum membaik, bising usus normal, keluhan nyeri dada teratasi. Lanjutkan terapi antiplatelet dan diet rendah garam.',
      status: 'Terverifikasi DPJP'
    }
  ]);
  const [newNote, setNewNote] = useState('');

  // ASUHAN KEPERAWATAN RAWAT INAP (Data Fokus, Analisa Data, PES, Intervensi, Implementasi SOAP) (Page 10 - 16)
  const [dataFokusSubyektif, setDataFokusSubyektif] = useState(
    '- Pasien mengatakan nyeri dada sudah jauh berkurang dibanding saat masuk IGD\n- Pasien mengeluh badan masih terasa agak lemas bila berjalan ke kamar mandi\n- Pasien mengatakan nafsu makan mulai membaik (menghabiskan 3/4 porsi bubur)'
  );
  const [dataFokusObyektif, setDataFokusObyektif] = useState(
    '- Keadaan umum sedang, kesadaran compos mentis (GCS 15)\n- TD: 125/80 mmHg, Nadi: 84 x/menit, Suhu: 36.7 °C, RR: 18 x/menit, SpO2: 99%\n- Akral hangat, CRT < 2 detik, tidak ada edema perifer\n- Terpasang IVFD RL 20 tts/menit di tangan kanan lancar'
  );
  const [analisaDataRanap, setAnalisaDataRanap] = useState<RanapAnalisaDataItem[]>(INITIAL_ANALISA_DATA_RANAP);
  const [diagnosaKeperawatanPes, setDiagnosaKeperawatanPes] = useState(
    'Intoleransi Aktivitas berhubungan dengan ketidakseimbangan antara suplai dan kebutuhan oksigen ditandai dengan mengeluh lemas saat beraktivitas, TD 125/80 mmHg, nadi 84 x/menit.'
  );
  const [diagnosaList, setDiagnosaList] = useState<RanapDiagnosaItem[]>(INITIAL_DIAGNOSA_RANAP);
  const [intervensiRanap, setIntervensiRanap] = useState<RanapIntervensiItem[]>(INITIAL_INTERVENSI_RANAP);
  const [implementasiRanap, setImplementasiRanap] = useState<RanapImplementasiItem[]>(INITIAL_IMPLEMENTASI_RANAP);

  const handleAddAnalisaRow = () => {
    const nextNo = analisaDataRanap.length > 0 ? Math.max(...analisaDataRanap.map(a => a.no)) + 1 : 1;
    setAnalisaDataRanap([...analisaDataRanap, { no: nextNo, symptom: '', etiology: '', problem: '' }]);
  };
  const handleRemoveAnalisaRow = (idx: number) => {
    setAnalisaDataRanap(analisaDataRanap.filter((_, i) => i !== idx));
  };

  const handleAddDiagnosaRow = () => {
    const nextNo = diagnosaList.length > 0 ? Math.max(...diagnosaList.map(d => d.no)) + 1 : 1;
    setDiagnosaList([...diagnosaList, { no: nextNo, diagnosa: '', namaJelas: user?.name || 'Perawat Bertugas' }]);
  };
  const handleRemoveDiagnosaRow = (idx: number) => {
    setDiagnosaList(diagnosaList.filter((_, i) => i !== idx));
  };

  const handleAddIntervensiRow = () => {
    setIntervensiRanap([
      ...intervensiRanap,
      {
        tgl: new Date().toISOString().substring(0, 10),
        diagnosa: '',
        tujuanKriteria: '',
        intervensi: '',
        rasional: '',
        ttdNama: user?.name || 'Perawat Bertugas'
      }
    ]);
  };
  const handleRemoveIntervensiRow = (idx: number) => {
    setIntervensiRanap(intervensiRanap.filter((_, i) => i !== idx));
  };

  const handleAddImplementasiRow = () => {
    setImplementasiRanap([
      ...implementasiRanap,
      {
        tanggal: new Date().toISOString().substring(0, 10),
        diagnosa: '',
        waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        tindakan: '',
        namaJelas: user?.name || 'Perawat Bertugas',
        evaluasiSOAP: { s: '', o: '', a: '', p: '' }
      }
    ]);
  };
  const handleRemoveImplementasiRow = (idx: number) => {
    setImplementasiRanap(implementasiRanap.filter((_, i) => i !== idx));
  };

  const handleAddLongitudinalNote = () => {
    if (!newNote.trim()) return;
    const item = {
      id: `L0${longitudinalNotes.length + 1}`,
      tanggal: new Date().toISOString().substring(0, 10),
      jam: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      petugas: user?.name || 'Dokter/Perawat Jaga',
      role: 'PPA Bertugas',
      unit: ruangan,
      catatan: newNote,
      status: 'Tercatat'
    };
    setLongitudinalNotes([item, ...longitudinalNotes]);
    setNewNote('');
    Swal.fire({
      icon: 'success',
      title: 'Catatan Longitudinal Tersimpan',
      text: 'Data terintegrasi ke rekam medis rawat inap tanpa menduplikasi identitas pasien.',
      timer: 1500,
      showConfirmButton: false
    });
  };

  const handleSaveForm = (isFinal = false) => {
    if (isReadOnly) {
      Swal.fire({
        icon: 'warning',
        title: 'Akses Terbatas (Mode Lihat)',
        text: 'Akun Coder/Koding hanya memiliki hak akses melihat data klinis Rawat Inap (View-Only). Anda tidak dapat mengubah data rekam medis dokter.',
        confirmButtonColor: '#d97706'
      });
      return;
    }

    const medsPlan = terapiList
      .filter(t => t.terapiObat.trim())
      .map(t => `${t.terapiObat} ${t.dosis} (${t.caraPemberian})`.trim())
      .join(', ');

    Swal.fire({
      icon: 'success',
      title: isFinal ? 'Formulir Asesmen Rawat Inap Terverifikasi!' : 'Draft Rawat Inap Tersimpan',
      html: `
        <div class="text-left text-xs space-y-1 text-slate-600">
          <p><strong>Pasien:</strong> ${patient.name} (${patient.noRM})</p>
          <p><strong>Bangsal / Ruang:</strong> ${ruangan}</p>
          <p><strong>Keadaan Umum:</strong> ${keadaanUmum} (GCS E${gcsE}V${gcsV}M${gcsM})</p>
          <p><strong>Status:</strong> ${isFinal ? 'Final & Tervalidasi DPJP Rawat Inap' : 'Draft Tersimpan'}</p>
          <p><strong>Waktu:</strong> ${new Date().toLocaleString('id-ID')}</p>
        </div>
      `,
      confirmButtonText: 'Tutup',
      confirmButtonColor: '#0284c7'
    });
    if (onSaveSuccess) {
      onSaveSuccess({
        diagnosis: `Rawat Inap (${ruangan})`,
        anamnesis: `Masuk dari ${dikirimDari}, sumber data ${sumberData}.`,
        physicalExam: `Keadaan Umum: ${keadaanUmum} (GCS E${gcsE}V${gcsV}M${gcsM})`,
        plan: medsPlan ? `Terapi Rawat Inap: ${medsPlan}` : '',
        medicines: terapiList
          .filter(t => t.terapiObat.trim())
          .map(t => ({ name: t.terapiObat, dose: t.dosis, timing: t.caraPemberian }))
      });
    }
  };

  const formRootRef = useRef<HTMLDivElement>(null);
  const [printModalState, setPrintModalState] = useState<{ open: boolean; officialOnly: boolean }>({
    open: false,
    officialOnly: true
  });

  const handleSmartPrint = async (officialOnly = false) => {
    const ok = await tryNativePrint(officialOnly);
    if (!ok) {
      setPrintModalState({ open: true, officialOnly });
    }
  };

  return (
    <div ref={formRootRef} className={`printable-form space-y-6 max-w-5xl mx-auto pb-12 font-sans text-slate-800 print:pb-0 print:max-w-none print:space-y-4 ${isReadOnly ? 'select-text' : ''}`}>
      {/* BANNER MODE LIHAT KHUSUS CODER */}
      {isReadOnly && (
        <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-center justify-between text-xs text-amber-900 shadow-xs print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-xs">
              🔒
            </div>
            <div>
              <p className="font-extrabold text-amber-950 flex items-center gap-2 text-sm">
                <span>Mode Telaah Klinis (View-Only) — Coder / Perekam Medis</span>
                <span className="text-[10px] px-2.5 py-0.5 bg-amber-200/90 text-amber-950 rounded-full font-black uppercase">
                  Hanya Melihat
                </span>
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Anda dapat melihat seluruh riwayat klinis rawat inap, pengkajian sistem, catatan longitudinal, dan instruksi DPJP untuk keperluan koding ICD-10 & ICD-9-CM. Pengubahan berkas dinonaktifkan.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HEADER KOP RESMI FORMULIR MEDIS RAWAT INAP */}
      <div className="non-official-print-section bg-white border-2 border-sky-300 rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:shadow-none print:border print:border-slate-400">
        <SequentialHospitalLogos size="md" showSubtitle={true} />
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="text-right">
            <div className="inline-block px-3 py-1 bg-sky-700 text-white font-mono font-black text-xs rounded-xl uppercase tracking-wider">
              FORMAT PENGKAJIAN INDIVIDU & RAWAT INAP
            </div>
            <div className="text-xs font-bold text-sky-800 mt-1">
              Standar Format_Pengkajian Resmi & KMK 1423 Kemenkes RI
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end print:hidden">
            {ranapViewMode === 'paper' && (
              <button
                type="button"
                onClick={() => handleSmartPrint(true)}
                className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title="Cetak hanya Format Dokumen Resmi 16 Halaman sesuai PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Dokumen Resmi (16 Hal)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSmartPrint(false)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Cetak seluruh berkas Rawat Inap (Bagian I - V)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Semua Bagian</span>
            </button>
          </div>
        </div>
      </div>

      {/* BAGIAN I - III (Disembunyikan saat mode cetak Dokumen Resmi 16 Halaman saja) */}
      <div className="non-official-print-section space-y-6 print:space-y-4">
        {/* BAGIAN I — LEMBAR IDENTITAS PASIEN (EXISTING) */}
        <LembarIdentitasSection patient={patient} />

        {/* BAGIAN II — CARA PEMBAYARAN (EXISTING) */}
        <CaraPembayaranSection
          caraBayar={caraBayar}
          setCaraBayar={setCaraBayar}
          noKartu={patient?.nik || '3173012345670001'}
        />

        {/* BAGIAN III — GENERAL CONSENT (EXISTING) */}
        <GeneralConsentSection
          gcState={gcState}
          setGcState={setGcState}
          patient={patient}
        />
      </div>

      {/* ========================================================================= */}
      {/* BAGIAN IV — FORMULIR PENGKAJIAN RAWAT INAP LENGKAP */}
      {/* ========================================================================= */}
      <div className="bg-white border-2 border-sky-200 rounded-2xl p-5 space-y-6 shadow-xs print:border-none print:p-0 print:shadow-none print:rounded-none">
        <div className="border-b border-sky-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-700 text-white flex items-center justify-center font-black text-sm">
              IV
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                BAGIAN IV — PENGKAJIAN ASUHAN KEPERAWATAN RAWAT INAP
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                Format Pengkajian Individu, Keadaan Umum, Riwayat, Pola Kebiasaan, Head to Toe, Mifflin, Skala Klinis & Askep
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* VIEW MODE SWITCHER */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-300 print:hidden">
              <button
                type="button"
                onClick={() => setRanapViewMode('paper')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  ranapViewMode === 'paper'
                    ? 'bg-sky-700 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>📄 Format Dokumen Resmi (Persis PDF 16 Halaman)</span>
              </button>
              <button
                type="button"
                onClick={() => setRanapViewMode('tab')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  ranapViewMode === 'tab'
                    ? 'bg-sky-700 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>📑 Mode Tabulasi Interaktif</span>
              </button>
            </div>

            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
              Ruang: {ruangan}
            </span>
          </div>
        </div>

        {ranapViewMode === 'paper' ? (
          <FormRanapOfficialPaperView
            patient={patient}
            registration={registration}
            user={user}
            isReadOnly={isReadOnly}
            onPrintRequest={handleSmartPrint}
            tglPengkajian={tglPengkajian}
            setTglPengkajian={setTglPengkajian}
            jamPengkajian={jamPengkajian}
            setJamPengkajian={setJamPengkajian}
            sumberData={sumberData}
            setSumberData={setSumberData}
            sumberDataLain={sumberDataLain}
            setSumberDataLain={setSumberDataLain}
            ruangan={ruangan}
            setRuangan={setRuangan}
            tanggalMasuk={tanggalMasuk}
            setTanggalMasuk={setTanggalMasuk}
            jamMasuk={jamMasuk}
            setJamMasuk={setJamMasuk}
            dikirimDari={dikirimDari}
            setDikirimDari={setDikirimDari}
            agama={agama}
            setAgama={setAgama}
            pendidikan={pendidikan}
            setPendidikan={setPendidikan}
            pekerjaan={pekerjaan}
            setPekerjaan={setPekerjaan}
            statusPerkawinan={statusPerkawinan}
            setStatusPerkawinan={setStatusPerkawinan}
            suku={suku}
            setSuku={setSuku}
            kewarganegaraan={kewarganegaraan}
            setKewarganegaraan={setKewarganegaraan}
            pembiayaan={pembiayaan}
            setPembiayaan={setPembiayaan}
            namaPj={namaPj}
            setNamaPj={setNamaPj}
            pekerjaanPj={pekerjaanPj}
            setPekerjaanPj={setPekerjaanPj}
            jkPj={jkPj}
            setJkPj={setJkPj}
            alamatPj={alamatPj}
            setAlamatPj={setAlamatPj}
            hubunganPj={hubunganPj}
            setHubunganPj={setHubunganPj}
            alasanMasukRs={alasanMasukRs}
            setAlasanMasukRs={setAlasanMasukRs}
            diagnosaMasukRs={diagnosaMasukRs}
            setDiagnosaMasukRs={setDiagnosaMasukRs}
            diagnosaSaatIni={diagnosaSaatIni}
            setDiagnosaSaatIni={setDiagnosaSaatIni}
            keluhanSaatIni={keluhanSaatIni}
            setKeluhanSaatIni={setKeluhanSaatIni}
            keadaanUmum={keadaanUmum}
            setKeadaanUmum={setKeadaanUmum}
            alasanKeadaan={alasanKeadaan}
            setAlasanKeadaan={setAlasanKeadaan}
            alasanKeadaanLain={alasanKeadaanLain}
            setAlasanKeadaanLain={setAlasanKeadaanLain}
            kesadaran={kesadaran}
            setKesadaran={setKesadaran}
            gcsE={gcsE}
            setGcsE={setGcsE}
            gcsV={gcsV}
            setGcsV={setGcsV}
            gcsM={gcsM}
            setGcsM={setGcsM}
            td={td}
            setTd={setTd}
            nadi={nadi}
            setNadi={setNadi}
            rr={rr}
            setRr={setRr}
            suhu={suhu}
            setSuhu={setSuhu}
            spo2={spo2}
            setSpo2={setSpo2}
            tb={tb}
            setTb={setTb}
            bb={bb}
            setBb={setBb}
            riwayatPenyakit={riwayatPenyakit}
            setRiwayatPenyakit={setRiwayatPenyakit}
            tindakanUpaya={tindakanUpaya}
            setTindakanUpaya={setTindakanUpaya}
            riwayatAlergiObat={riwayatAlergiObat}
            setRiwayatAlergiObat={setRiwayatAlergiObat}
            imunisasiDasar={imunisasiDasar}
            setImunisasiDasar={setImunisasiDasar}
            imunisasiTambahan={imunisasiTambahan}
            setImunisasiTambahan={setImunisasiTambahan}
            riwayatPengobatan={riwayatPengobatan}
            setRiwayatPengobatan={setRiwayatPengobatan}
            kebiasaanRokok={kebiasaanRokok}
            setKebiasaanRokok={setKebiasaanRokok}
            genogramKeluarga={genogramKeluarga}
            setGenogramKeluarga={setGenogramKeluarga}
            genogramFamilyMembers={genogramFamilyMembers}
            setGenogramFamilyMembers={setGenogramFamilyMembers}
            genogramImage={genogramImage}
            setGenogramImage={setGenogramImage}
            oksigenTerpasang={oksigenTerpasang}
            setOksigenTerpasang={setOksigenTerpasang}
            kateterUrine={kateterUrine}
            setKateterUrine={setKateterUrine}
            infusTerpasang={infusTerpasang}
            setInfusTerpasang={setInfusTerpasang}
            ngtTerpasang={ngtTerpasang}
            setNgtTerpasang={setNgtTerpasang}
            prosedurLain={prosedurLain}
            setProsedurLain={setProsedurLain}
            psikososial={psikososial}
            setPsikososial={setPsikososial}
            polaKebiasaan={polaKebiasaan}
            setPolaKebiasaan={setPolaKebiasaan}
            adaNyeri={adaNyeri}
            setAdaNyeri={setAdaNyeri}
            skalaNyeri={skalaNyeri}
            setSkalaNyeri={setSkalaNyeri}
            lokasiNyeri={lokasiNyeri}
            setLokasiNyeri={setLokasiNyeri}
            frekuensiNyeri={frekuensiNyeri}
            setFrekuensiNyeri={setFrekuensiNyeri}
            lamaNyeri={lamaNyeri}
            setLamaNyeri={setLamaNyeri}
            nyeriMenjalar={nyeriMenjalar}
            setNyeriMenjalar={setNyeriMenjalar}
            kualitasNyeri={kualitasNyeri}
            setKualitasNyeri={setKualitasNyeri}
            faktorPemicu={faktorPemicu}
            setFaktorPemicu={setFaktorPemicu}
            faktorPereda={faktorPereda}
            setFaktorPereda={setFaktorPereda}
            fisikRanap={fisikRanap}
            setFisikRanap={setFisikRanap}
            fisikDetail={fisikDetail}
            setFisikDetail={setFisikDetail}
            mstTurunBb={mstTurunBb}
            setMstTurunBb={setMstTurunBb}
            mstNafsuMakan={mstNafsuMakan}
            setMstNafsuMakan={setMstNafsuMakan}
            mstSakitBerat={mstSakitBerat}
            setMstSakitBerat={setMstSakitBerat}
            levelAktivitas={levelAktivitas}
            setLevelAktivitas={setLevelAktivitas}
            morseData={morseData}
            setMorseData={setMorseData}
            bradenData={bradenData}
            setBradenData={setBradenData}
            barthelItems={barthelItems}
            setBarthelItems={setBarthelItems}
            penunjangList={penunjangList}
            setPenunjangList={setPenunjangList}
            terapiList={terapiList}
            setTerapiList={setTerapiList}
            edukasiKeluarga={edukasiKeluarga}
            setEdukasiKeluarga={setEdukasiKeluarga}
            tempatTinggalPulang={tempatTinggalPulang}
            setTempatTinggalPulang={setTempatTinggalPulang}
            dischargeList={dischargeList}
            setDischargeList={setDischargeList}
            orientasiList={orientasiList}
            setOrientasiList={setOrientasiList}
            dataFokusSubyektif={dataFokusSubyektif}
            setDataFokusSubyektif={setDataFokusSubyektif}
            dataFokusObyektif={dataFokusObyektif}
            setDataFokusObyektif={setDataFokusObyektif}
            analisaDataRanap={analisaDataRanap}
            setAnalisaDataRanap={setAnalisaDataRanap}
            diagnosaKeperawatanPes={diagnosaKeperawatanPes}
            setDiagnosaKeperawatanPes={setDiagnosaKeperawatanPes}
            diagnosaList={diagnosaList}
            setDiagnosaList={setDiagnosaList}
            intervensiRanap={intervensiRanap}
            setIntervensiRanap={setIntervensiRanap}
            implementasiRanap={implementasiRanap}
            setImplementasiRanap={setImplementasiRanap}
          />
        ) : (
          <div className="space-y-6">
            {/* SUB-TABS NAVIGATION UNTUK MENJAGA KEBERSIHAN VIEW */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 text-xs font-bold text-slate-700 print:hidden">
          <button
            type="button"
            onClick={() => setActiveRanapSubTab('anamnesis_ttv')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeRanapSubTab === 'anamnesis_ttv'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>1. Pengkajian, TTV & Riwayat</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRanapSubTab('psikososial_pola')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeRanapSubTab === 'psikososial_pola'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>2. Psikososial & Pola Kebiasaan</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRanapSubTab('fisik_headtotoe')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeRanapSubTab === 'fisik_headtotoe'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>3. Nyeri & Fisik Head to Toe</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRanapSubTab('skrining_skala')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeRanapSubTab === 'skrining_skala'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>4. MST, Mifflin, Morse & Braden</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRanapSubTab('penunjang_terapi')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeRanapSubTab === 'penunjang_terapi'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>5. Penunjang, Terapi & Discharge</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRanapSubTab('askep_ranap')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeRanapSubTab === 'askep_ranap'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>6. Rencana & Catatan Askep Ranap</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* SUB-TAB 1: PENGKAJIAN, TTV, DAN RIWAYAT PENYAKIT */}
        {/* ========================================================================= */}
        {activeRanapSubTab === 'anamnesis_ttv' && (
          <div className="space-y-5 text-xs">
            {/* Header Admisi & Asal Rujukan */}
            <div className="p-4 bg-sky-50/70 rounded-2xl border border-sky-200 space-y-3">
              <span className="font-black text-sky-950 uppercase text-xs block border-b border-sky-200 pb-1.5">
                INFORMASI MASUK RAWAT INAP & PENANGGUNG JAWAB
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Ruangan / Bangsal:</span>
                  <input type="text" value={ruangan} onChange={e => setRuangan(e.target.value)} className="w-full p-1.5 bg-white rounded border border-slate-300 font-bold mt-0.5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Tgl & Jam Masuk:</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <input type="date" value={tanggalMasuk} onChange={e => setTanggalMasuk(e.target.value)} className="w-full p-1.5 bg-white rounded border border-slate-300 font-semibold" />
                    <input type="text" value={jamMasuk} onChange={e => setJamMasuk(e.target.value)} className="w-20 p-1.5 bg-white rounded border border-slate-300 font-mono font-bold text-center" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Dikirim Dari:</span>
                  <select value={dikirimDari} onChange={e => setDikirimDari(e.target.value as any)} className="w-full p-1.5 bg-white rounded border border-slate-300 font-bold mt-0.5">
                    <option value="IGD">IGD (Gawat Darurat)</option>
                    <option value="Poliklinik">Poliklinik Rawat Jalan</option>
                    <option value="Ruangan Lain">Ruangan Lain / Rujukan Luar</option>
                  </select>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Sumber Data:</span>
                  <select value={sumberData} onChange={e => setSumberData(e.target.value as any)} className="w-full p-1.5 bg-white rounded border border-slate-300 font-bold mt-0.5">
                    <option value="Pasien">Pasien Langsung</option>
                    <option value="Keluarga">Keluarga</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Riwayat Kesehatan & Kronologi Pra-RS */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                <FileText className="w-4 h-4 text-sky-700" />
                RIWAYAT KESEHATAN KRONOLOGIS (PRA-RS S/D SAAT INI)
              </span>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">
                    Alasan Masuk RS (Keluhan Utama) & Ilustrasi Kronologi:
                  </span>
                  <textarea rows={2} value={alasanMasukRs} onChange={e => setAlasanMasukRs(e.target.value)} className="w-full p-2 bg-slate-50 rounded-xl border border-slate-200 font-medium" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Diagnosa Medis Saat Masuk RS:</span>
                    <input type="text" value={diagnosaMasukRs} onChange={e => setDiagnosaMasukRs(e.target.value)} className="w-full p-1.5 bg-slate-50 rounded border border-slate-200 font-bold text-blue-900" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Diagnosa Medis Saat Ini (Di Ruangan):</span>
                    <input type="text" value={diagnosaSaatIni} onChange={e => setDiagnosaSaatIni(e.target.value)} className="w-full p-1.5 bg-slate-50 rounded border border-slate-200 font-bold text-emerald-900" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Keluhan Saat Ini (Hal yang memperberat & meringankan):</span>
                  <textarea rows={2} value={keluhanSaatIni} onChange={e => setKeluhanSaatIni(e.target.value)} className="w-full p-2 bg-slate-50 rounded-xl border border-slate-200 font-medium" />
                </div>
              </div>
            </div>

            {/* Keadaan Umum, Kesadaran & Vital Signs */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                <HeartPulse className="w-4 h-4 text-rose-600" />
                KEADAAN UMUM, KESADARAN & TANDA VITAL LENGKAP
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Klien Tampak:</span>
                  <select value={keadaanUmum} onChange={e => setKeadaanUmum(e.target.value as any)} className="w-full p-1.5 bg-white rounded border border-slate-300 font-bold mt-0.5">
                    <option value="Sakit Ringan">Sakit Ringan</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Berat">Berat</option>
                  </select>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Tingkat Kesadaran:</span>
                  <select value={kesadaran} onChange={e => setKesadaran(e.target.value as any)} className="w-full p-1.5 bg-white rounded border border-slate-300 font-bold mt-0.5">
                    <option value="Compos mentis">Compos Mentis</option>
                    <option value="Apatis">Apatis</option>
                    <option value="Somnolen">Somnolen</option>
                    <option value="Soporocoma">Soporocoma</option>
                    <option value="Coma">Coma</option>
                  </select>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">GCS (E / V / M) Total:</span>
                  <div className="flex items-center gap-1 mt-0.5 font-bold font-mono">
                    <input type="text" placeholder="E" value={gcsE} onChange={e => setGcsE(e.target.value)} className="w-full p-1.5 bg-white rounded border text-center" />
                    <input type="text" placeholder="V" value={gcsV} onChange={e => setGcsV(e.target.value)} className="w-full p-1.5 bg-white rounded border text-center" />
                    <input type="text" placeholder="M" value={gcsM} onChange={e => setGcsM(e.target.value)} className="w-full p-1.5 bg-white rounded border text-center" />
                    <span className="px-2 py-1 bg-slate-200 rounded text-slate-700">15</span>
                  </div>
                </div>
              </div>

              {/* Tanda-tanda Vital Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2 border-t border-slate-200 font-mono text-[11px]">
                <div className="p-2 bg-white rounded-lg border text-center">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">TD (mmHg)</span>
                  <input type="text" value={td} onChange={e => setTd(e.target.value)} className="w-full text-center font-bold" />
                </div>
                <div className="p-2 bg-white rounded-lg border text-center">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">Nadi (x/m)</span>
                  <input type="text" value={nadi} onChange={e => setNadi(e.target.value)} className="w-full text-center font-bold" />
                </div>
                <div className="p-2 bg-white rounded-lg border text-center">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">Napas (x/m)</span>
                  <input type="text" value={rr} onChange={e => setRr(e.target.value)} className="w-full text-center font-bold" />
                </div>
                <div className="p-2 bg-white rounded-lg border text-center">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">Suhu (°C)</span>
                  <input type="text" value={suhu} onChange={e => setSuhu(e.target.value)} className="w-full text-center font-bold" />
                </div>
                <div className="p-2 bg-white rounded-lg border text-center">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">SpO2 (%)</span>
                  <input type="text" value={spo2} onChange={e => setSpo2(e.target.value)} className="w-full text-center font-bold text-blue-700" />
                </div>
                <div className="p-2 bg-white rounded-lg border text-center">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">TB / BB</span>
                  <div className="font-bold">{tb}cm / {bb}kg</div>
                </div>
                <div className="p-2 bg-sky-50 rounded-lg border border-sky-200 text-center">
                  <span className="text-[9px] font-bold text-sky-800 uppercase block">IMT</span>
                  <div className="font-bold text-sky-900">{imtVal} kg/m²</div>
                </div>
              </div>
            </div>

            {/* Riwayat Penyakit Terdahulu (1-7) & Prosedur Invasif Terpasang */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                <span className="font-black text-slate-900 uppercase text-xs block border-b pb-1">
                  Riwayat Penyakit Terdahulu (1 - 7):
                </span>
                <div className="space-y-1.5 text-[11px]">
                  <div>
                    <span className="text-slate-500 font-bold">1. Penyakit dialami:</span>
                    <input type="text" value={riwayatPenyakit} onChange={e => setRiwayatPenyakit(e.target.value)} className="w-full p-1 border rounded" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">2. Pengobatan sebelumnya:</span>
                    <input type="text" value={tindakanUpaya} onChange={e => setTindakanUpaya(e.target.value)} className="w-full p-1 border rounded" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">3. Alergi Obat/Makanan:</span>
                    <input type="text" value={riwayatAlergiObat} onChange={e => setRiwayatAlergiObat(e.target.value)} className="w-full p-1 border rounded text-rose-700 font-semibold" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">6. Obat rutin:</span>
                    <input type="text" value={riwayatPengobatan} onChange={e => setRiwayatPengobatan(e.target.value)} className="w-full p-1 border rounded" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">7. Kebiasaan (merokok/kopi):</span>
                    <input type="text" value={kebiasaanRokok} onChange={e => setKebiasaanRokok(e.target.value)} className="w-full p-1 border rounded" />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                <span className="font-black text-slate-900 uppercase text-xs block border-b pb-1">
                  Prosedur Invasif / Penunjang Terpasang Saat Ini:
                </span>
                <div className="space-y-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 font-bold">Oksigen:</span>
                    <input type="text" value={oksigenTerpasang} onChange={e => setOksigenTerpasang(e.target.value)} className="w-full p-1 border rounded font-medium" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">Kateter Urine:</span>
                    <input type="text" value={kateterUrine} onChange={e => setKateterUrine(e.target.value)} className="w-full p-1 border rounded font-medium" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">Infus Terpasang:</span>
                    <input type="text" value={infusTerpasang} onChange={e => setInfusTerpasang(e.target.value)} className="w-full p-1 border rounded font-medium" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">NGT / Lain-lain:</span>
                    <input type="text" value={prosedurLain} onChange={e => setProsedurLain(e.target.value)} className="w-full p-1 border rounded font-medium" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 2: PSIKOSOSIAL SPIRITUAL & POLA KEBIASAAN SAAT INI */}
        {/* ========================================================================= */}
        {activeRanapSubTab === 'psikososial_pola' && (
          <div className="space-y-5 text-xs">
            {/* 16 Poin Psikososial & Spiritual */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <User className="w-4 h-4 text-sky-700" />
                RIWAYAT / KEADAAN PSIKOSOSIAL DAN SPIRITUAL (16 POIN LENGKAP)
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <div>
                    <span className="font-bold text-slate-600 block">1. Bahasa yang digunakan:</span>
                    <input type="text" value={psikososial.bahasa} onChange={e => setPsikososial({ ...psikososial, bahasa: e.target.value })} className="w-full p-1.5 border rounded" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-600 block">2. Pola Bicara:</span>
                    <select value={psikososial.bicara} onChange={e => setPsikososial({ ...psikososial, bicara: e.target.value as any })} className="w-full p-1.5 border rounded font-bold">
                      <option value="Jelas">Jelas</option>
                      <option value="Relevan">Relevan</option>
                      <option value="Tidak sesuai">Tidak Sesuai</option>
                    </select>
                  </div>
                  <div>
                    <span className="font-bold text-slate-600 block">3. Persepsi Pasien Tentang Penyakitnya:</span>
                    <textarea rows={2} value={psikososial.persepsiPenyakit} onChange={e => setPsikososial({ ...psikososial, persepsiPenyakit: e.target.value })} className="w-full p-1.5 border rounded" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-600 block">6. Hubungan dengan Keluarga:</span>
                    <input type="text" value={psikososial.hubunganKeluarga} onChange={e => setPsikososial({ ...psikososial, hubunganKeluarga: e.target.value })} className="w-full p-1.5 border rounded" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div>
                    <span className="font-bold text-slate-600 block">9. Ibadah yang Dilakukan:</span>
                    <textarea rows={2} value={psikososial.ibadah} onChange={e => setPsikososial({ ...psikososial, ibadah: e.target.value })} className="w-full p-1.5 border rounded" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 bg-slate-50 rounded border">
                      <span className="font-bold text-slate-600 block text-[10px]">11. Masalah Perkawinan:</span>
                      <select value={psikososial.masalahPerkawinan} onChange={e => setPsikososial({ ...psikososial, masalahPerkawinan: e.target.value as any })} className="w-full p-1 border rounded font-semibold mt-1">
                        <option value="Tidak ada">Tidak ada</option>
                        <option value="Ada">Ada</option>
                      </select>
                    </div>
                    <div className="p-2 bg-slate-50 rounded border">
                      <span className="font-bold text-slate-600 block text-[10px]">12. Kekerasan Fisik:</span>
                      <select value={psikososial.kekerasanFisik} onChange={e => setPsikososial({ ...psikososial, kekerasanFisik: e.target.value as any })} className="w-full p-1 border rounded font-semibold mt-1">
                        <option value="Tidak ada">Tidak ada</option>
                        <option value="Ada">Ada</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 bg-slate-50 rounded border">
                      <span className="font-bold text-slate-600 block text-[10px]">14. Gangguan Tidur:</span>
                      <select value={psikososial.gangguanTidur} onChange={e => setPsikososial({ ...psikososial, gangguanTidur: e.target.value as any })} className="w-full p-1 border rounded font-semibold mt-1">
                        <option value="Tidak ada">Tidak ada</option>
                        <option value="Ada">Ada</option>
                      </select>
                    </div>
                    <div className="p-2 bg-sky-50 rounded border border-sky-200">
                      <span className="font-bold text-sky-900 block text-[10px]">16. Perlu Rohaniawan:</span>
                      <select value={psikososial.perluRohaniawan} onChange={e => setPsikososial({ ...psikososial, perluRohaniawan: e.target.value as any })} className="w-full p-1 border rounded font-bold mt-1 text-sky-900">
                        <option value="Ya">Ya, Butuh Bimbingan</option>
                        <option value="Tidak">Tidak</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pola Kebiasaan Saat Ini: Nutrisi, Minum, BAB, BAK, Istirahat, Kebersihan */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <Apple className="w-4 h-4 text-emerald-600" />
                POLA KEBIASAAN SAAT INI (NUTRISI, ELIMINASI, ISTIRAHAT & KEBERSIHAN)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                  <span className="font-bold text-emerald-800 uppercase block text-[11px]">Nutrisi & Makan:</span>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Porsi Dihabiskan:</span>
                    <select value={polaKebiasaan.nutrisi.porsiMakan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, porsiMakan: e.target.value as any } })} className="w-full p-1 border rounded font-bold mt-0.5">
                      <option value="1 porsi">1 Porsi Penuh</option>
                      <option value="1/2 porsi">1/2 Porsi</option>
                      <option value="1/4 porsi">1/4 Porsi</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Keluhan Makan:</span>
                    <input type="text" value={polaKebiasaan.nutrisi.masalahMakan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, masalahMakan: e.target.value } })} className="w-full p-1 border rounded text-[11px]" />
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                  <span className="font-bold text-blue-800 uppercase block text-[11px]">Eliminasi BAB & BAK:</span>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">BAB / hari:</span>
                    <input type="text" value={polaKebiasaan.eliminasiBab.frekuensi} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBab: { ...polaKebiasaan.eliminasiBab, frekuensi: e.target.value } })} className="w-full p-1 border rounded text-[11px]" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">BAK (Foley Kateter):</span>
                    <input type="text" value={polaKebiasaan.eliminasiBak.jumlahUrine} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBak: { ...polaKebiasaan.eliminasiBak, jumlahUrine: e.target.value } })} className="w-full p-1 border rounded text-[11px]" />
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                  <span className="font-bold text-purple-800 uppercase block text-[11px]">Istirahat & Mandiri:</span>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Tidur Malam:</span>
                    <input type="text" value={`${polaKebiasaan.polaIstirahat.tidurMalamJam} jam/hari`} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, polaIstirahat: { ...polaKebiasaan.polaIstirahat, tidurMalamJam: e.target.value } })} className="w-full p-1 border rounded text-[11px]" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Tingkat Kemandirian ADL:</span>
                    <select value={polaKebiasaan.aktivitas} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, aktivitas: e.target.value as any })} className="w-full p-1 border rounded font-semibold mt-0.5">
                      <option value="dapat menolong diri sendiri">Dapat Mandiri</option>
                      <option value="ditolong dengan bantuan minimum">Bantuan Minimum</option>
                      <option value="ditolong dengan bantuan maksimum">Bantuan Maksimum</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 3: NYERI & FISIK HEAD TO TOE LENGKAP */}
        {/* ========================================================================= */}
        {activeRanapSubTab === 'fisik_headtotoe' && (
          <div className="space-y-5 text-xs">
            {/* Asesmen Nyeri Rawat Inap */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-rose-600" />
                  PENGKAJIAN NYERI RAWAT INAP (NUMERIC & WONG-BAKER FACES)
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-500 font-bold">Ketik (0-10):</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={skalaNyeri}
                      onChange={e => {
                        const val = Math.min(10, Math.max(0, parseInt(e.target.value) || 0));
                        setSkalaNyeri(val);
                        setAdaNyeri(val > 0 ? 'Ya' : 'Tidak');
                      }}
                      className="w-12 text-center p-0.5 border border-rose-300 font-bold text-xs bg-rose-50 rounded"
                    />
                    <span className="text-xs font-bold text-slate-600">/ 10</span>
                  </div>
                  <span className="font-bold text-rose-700 font-mono text-xs px-2 py-0.5 rounded bg-rose-50 border border-rose-200">
                    {skalaNyeri === 0 ? '0 (Tidak Nyeri)' : skalaNyeri <= 3 ? `${skalaNyeri} (Nyeri Ringan)` : skalaNyeri <= 6 ? `${skalaNyeri} (Nyeri Sedang)` : `${skalaNyeri} (Nyeri Berat)`}
                  </span>
                </div>
              </div>

              {/* Clickable Wong-Baker Faces */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center text-center font-bold mb-2">
                  {[
                    { score: 0, label: '0\nNO HURT', emoji: '😊' },
                    { score: 2, label: '2\nHURTS LITTLE BIT', emoji: '🙂' },
                    { score: 4, label: '4\nHURTS LITTLE MORE', emoji: '😐' },
                    { score: 6, label: '6\nHURTS EVEN MORE', emoji: '🙁' },
                    { score: 8, label: '8\nHURTS WHOLE LOT', emoji: '😢' },
                    { score: 10, label: '10\nHURTS WORST', emoji: '😭' }
                  ].map(face => (
                    <button
                      key={face.score}
                      type="button"
                      onClick={() => {
                        setSkalaNyeri(face.score);
                        setAdaNyeri(face.score > 0 ? 'Ya' : 'Tidak');
                      }}
                      className={`flex flex-col items-center cursor-pointer p-1.5 rounded-lg transition-transform ${
                        skalaNyeri === face.score ? 'scale-105 bg-amber-100 ring-2 ring-amber-500 shadow-xs' : 'hover:bg-slate-200'
                      }`}
                    >
                      <span className="text-2xl">{face.emoji}</span>
                      <span className="text-[9px] font-bold whitespace-pre-line mt-1 text-slate-700">{face.label}</span>
                    </button>
                  ))}
                </div>

                {/* Grid Button 0 - 10 */}
                <div className="pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 mb-1">
                    <span>Pilih Skala Nyeri (0 - 10):</span>
                    <span>Klik angka di bawah:</span>
                  </div>
                  <div className="grid grid-cols-11 gap-1">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setSkalaNyeri(num);
                          setAdaNyeri(num > 0 ? 'Ya' : 'Tidak');
                        }}
                        className={`py-1.5 text-center text-xs font-black rounded border cursor-pointer transition-all ${
                          skalaNyeri === num
                            ? num === 0
                              ? 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-300'
                              : num <= 3
                              ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300'
                              : num <= 6
                              ? 'bg-orange-500 text-white border-orange-600 ring-2 ring-orange-300'
                              : 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-300'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <input
                type="range"
                min="0"
                max="10"
                value={skalaNyeri}
                onChange={e => {
                  const val = Number(e.target.value);
                  setSkalaNyeri(val);
                  setAdaNyeri(val > 0 ? 'Ya' : 'Tidak');
                }}
                className="w-full accent-rose-600 cursor-pointer"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 font-bold">Lokasi:</span>
                  <input type="text" value={lokasiNyeri} onChange={e => setLokasiNyeri(e.target.value)} className="w-full p-1 border rounded" />
                </div>
                <div>
                  <span className="text-slate-500 font-bold">Kualitas:</span>
                  <select value={kualitasNyeri} onChange={e => setKualitasNyeri(e.target.value as any)} className="w-full p-1 border rounded">
                    <option value="Tumpul">Tumpul</option>
                    <option value="Tajam">Tajam</option>
                    <option value="Panas/terbakar">Panas / Terbakar</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>
                <div>
                  <span className="text-slate-500 font-bold">Pemicu:</span>
                  <input type="text" value={faktorPemicu} onChange={e => setFaktorPemicu(e.target.value)} className="w-full p-1 border rounded" />
                </div>
                <div>
                  <span className="text-slate-500 font-bold">Pereda:</span>
                  <input type="text" value={faktorPereda} onChange={e => setFaktorPereda(e.target.value)} className="w-full p-1 border rounded" />
                </div>
              </div>
            </div>

            {/* Pemeriksaan Fisik Head to Toe Spesifik */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <Stethoscope className="w-4 h-4 text-sky-700" />
                PEMERIKSAAN FISIK HEAD TO TOE SISTEMIK RAWAT INAP
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Rambut & Kebersihan Kepala:</span>
                    <input type="text" value={fisikRanap.rambut} onChange={e => setFisikRanap({ ...fisikRanap, rambut: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Mata (Visus, Sklera, Pupil):</span>
                    <input type="text" value={fisikRanap.mata} onChange={e => setFisikRanap({ ...fisikRanap, mata: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Hidung & Telinga:</span>
                    <input type="text" value={fisikRanap.hidung} onChange={e => setFisikRanap({ ...fisikRanap, hidung: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Mulut & Leher (JVP / Tiroid):</span>
                    <input type="text" value={fisikRanap.mulut} onChange={e => setFisikRanap({ ...fisikRanap, mulut: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Pernapasan & Thorax (Pulmo):</span>
                    <input type="text" value={fisikRanap.pernapasan} onChange={e => setFisikRanap({ ...fisikRanap, pernapasan: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Kardiovaskuler (Cor & CRT):</span>
                    <input type="text" value={fisikRanap.kardiovaskuler} onChange={e => setFisikRanap({ ...fisikRanap, kardiovaskuler: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Gastrointestinal & Abdomen:</span>
                    <input type="text" value={fisikRanap.gastrointestinal} onChange={e => setFisikRanap({ ...fisikRanap, gastrointestinal: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                  <div className="p-2 bg-white rounded-lg border">
                    <span className="font-bold text-slate-700 block">Muskuloskeletal & Integumen:</span>
                    <input type="text" value={fisikRanap.muskuloskeletal} onChange={e => setFisikRanap({ ...fisikRanap, muskuloskeletal: e.target.value })} className="w-full p-1 border rounded text-[11px] mt-0.5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 4: SKRINING NUTRISI MST, MIFFLIN, MORSE & BRADEN */}
        {/* ========================================================================= */}
        {activeRanapSubTab === 'skrining_skala' && (
          <div className="space-y-5 text-xs">
            {/* Skrining Nutrisi MST & Rumus Mifflin Kalori */}
            <div className="p-4 bg-white rounded-2xl border-2 border-emerald-300 space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                <span className="font-black text-emerald-950 uppercase text-xs flex items-center gap-1.5">
                  <Apple className="w-4 h-4 text-emerald-600" />
                  SKRINING NUTRISI (MST) & PERHITUNGAN KALORI RUMUS MIFFLIN
                </span>
                <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Total MST: {totalMst} ({totalMst >= 4 ? 'Risiko Tinggi' : totalMst >= 2 ? 'Risiko Sedang' : 'Risiko Rendah'})
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="font-bold text-slate-800 block">1. Malnutrition Screening Tools (MST):</span>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Penurunan BB tidak direncanakan:</span>
                    <select value={mstTurunBb} onChange={e => setMstTurunBb(Number(e.target.value))} className="w-full p-1 border rounded mt-0.5 font-semibold">
                      <option value={0}>Tidak (Skor 0)</option>
                      <option value={1}>1 - 5 kg (Skor 1)</option>
                      <option value={2}>6 - 10 kg (Skor 2)</option>
                      <option value={3}>11 - 15 kg (Skor 3)</option>
                      <option value={4}>&gt; 15 kg (Skor 4)</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Nafsu makan berkurang:</span>
                    <select value={mstNafsuMakan} onChange={e => setMstNafsuMakan(Number(e.target.value))} className="w-full p-1 border rounded mt-0.5 font-semibold">
                      <option value={0}>Tidak (Skor 0)</option>
                      <option value={1}>Ya (Skor 1)</option>
                    </select>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-2">
                  <span className="font-bold text-emerald-950 block">2. Kebutuhan Energi Rumus Mifflin:</span>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold">BMR Mifflin:</span>
                      <div className="font-mono font-bold text-emerald-900 text-sm">{bmrMifflin} kkal/hari</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold">Level Aktivitas Fisik:</span>
                      <select value={levelAktivitas} onChange={e => setLevelAktivitas(Number(e.target.value))} className="w-full p-1 border rounded mt-0.5 font-bold">
                        <option value={1.2}>1.2 (Tirah Baring)</option>
                        <option value={1.375}>1.375 (Aktivitas Ringan)</option>
                        <option value={1.55}>1.55 (Aktif)</option>
                      </select>
                    </div>
                  </div>
                  <div className="p-2 bg-white rounded border border-emerald-300 font-bold text-emerald-900 flex justify-between">
                    <span>Total Energy Expenditure (TEE):</span>
                    <span className="font-mono text-sm">{teeMifflin} kkal/hari</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Skala Morse, Braden Scale, & Barthel Index */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 bg-white rounded-2xl border border-amber-200 space-y-2">
                <span className="font-black text-amber-950 uppercase text-[11px] block">Risiko Jatuh (Morse MPS):</span>
                <div className="font-mono font-black text-amber-900 text-lg">{morseScore}</div>
                <p className="text-[10px] text-slate-600">Intervensi jatuh standar rawat inap (Pasang gelang kuning, pengaman tempat tidur naik).</p>
              </div>

              <div className="p-3.5 bg-white rounded-2xl border border-blue-200 space-y-2">
                <span className="font-black text-blue-950 uppercase text-[11px] block">Pressure Ulcer (Braden):</span>
                <div className="font-mono font-black text-blue-900 text-lg">{bradenScore}</div>
                <p className="text-[10px] text-slate-600">Risiko rendah/berisiko ringan (Ubah posisi miring kanan/kiri berkala).</p>
              </div>

              <div className="p-3.5 bg-white rounded-2xl border border-purple-200 space-y-2">
                <span className="font-black text-purple-950 uppercase text-[11px] block">Fungsional (Barthel Indeks):</span>
                <div className="font-mono font-black text-purple-900 text-lg">{barthelScore} / 20</div>
                <p className="text-[10px] text-slate-600">Ketergantungan ringan (Skor 12-19). Didampingi keluarga saat ke toilet.</p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 5: PENUNJANG, TERAPI, EDUKASI & DISCHARGE PLANNING */}
        {/* ========================================================================= */}
        {activeRanapSubTab === 'penunjang_terapi' && (
          <div className="space-y-5 text-xs">
            {/* Tabel Penunjang 10 Baris Sesuai PDF Page 8 */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <FileSpreadsheet className="w-4 h-4 text-sky-700" />
                TABEL HASIL PEMERIKSAAN PENUNJANG RAWAT INAP
              </span>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                    <tr>
                      <th className="p-2 w-8">No</th>
                      <th className="p-2">Pemeriksaan</th>
                      <th className="p-2">Hasil</th>
                      <th className="p-2">Nilai Normal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {penunjangList.map(item => (
                      <tr key={item.no} className="hover:bg-slate-50">
                        <td className="p-1.5 font-bold font-mono">{item.no}</td>
                        <td className="p-1.5 font-medium">{item.pemeriksaan}</td>
                        <td className="p-1.5 font-bold font-mono text-blue-900">{item.hasil}</td>
                        <td className="p-1.5 text-slate-500 font-mono text-[10px]">{item.nilaiNormal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel Terapi / Obat Rawat Inap Sesuai PDF Page 8 */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <HeartPulse className="w-4 h-4 text-emerald-600" />
                TABEL TERAPI & OBAT-OBATAN SELAMA DIRAWAT INAP
              </span>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                    <tr>
                      <th className="p-2 w-8">No</th>
                      <th className="p-2">Terapi / Obat</th>
                      <th className="p-2">Dosis</th>
                      <th className="p-2">Cara Pemberian</th>
                      <th className="p-2">Indikasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {terapiList.map(item => (
                      <tr key={item.no} className="hover:bg-slate-50">
                        <td className="p-1.5 font-bold font-mono">{item.no}</td>
                        <td className="p-1.5 font-bold text-slate-900">{item.terapiObat}</td>
                        <td className="p-1.5 font-mono text-blue-700">{item.dosis}</td>
                        <td className="p-1.5">{item.caraPemberian}</td>
                        <td className="p-1.5 text-slate-600">{item.indikasi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Discharge Planning 12 Kriteria & Orientasi Pasien Baru (Page 9) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-black text-slate-900 uppercase text-[11px] block">
                  Perencanaan Pulang (Discharge Planning 12 Kriteria):
                </span>
                <div className="max-h-52 overflow-y-auto space-y-1 pr-1">
                  {dischargeList.map(dc => (
                    <div key={dc.no} className="p-1.5 bg-white rounded border border-slate-200 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-slate-800">{dc.no}. {dc.kriteria}</span>
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${dc.status === 'Ya' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                        {dc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-black text-slate-900 uppercase text-[11px] block">
                  Orientasi Pasien Baru (9 Poin Penjelasan):
                </span>
                <div className="space-y-1 text-[11px]">
                  {orientasiList.map((or, idx) => (
                    <label key={idx} className="p-1.5 bg-white rounded border border-slate-200 flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={or.dijelaskan} readOnly className="w-3.5 h-3.5 text-sky-600 rounded" />
                      <span className="font-medium text-slate-700">{or.item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 6: RENCANA & CATATAN ASUHAN KEPERAWATAN RAWAT INAP (DATA FOKUS, PES, SOAP) */}
        {/* ========================================================================= */}
        {activeRanapSubTab === 'askep_ranap' && (
          <div className="space-y-5 text-xs">
            {/* Data Fokus (Subyektif & Obyektif) */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <FileText className="w-4 h-4 text-purple-600" />
                DATA FOKUS KEPERAWATAN RAWAT INAP
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-200 space-y-1">
                  <span className="font-bold text-purple-950 uppercase text-[11px] block">Data Subyektif:</span>
                  <textarea rows={4} value={dataFokusSubyektif} onChange={e => setDataFokusSubyektif(e.target.value)} className="w-full p-2 bg-white rounded-lg border border-purple-200 font-medium text-[11px]" />
                </div>
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 space-y-1">
                  <span className="font-bold text-blue-950 uppercase text-[11px] block">Data Obyektif:</span>
                  <textarea rows={4} value={dataFokusObyektif} onChange={e => setDataFokusObyektif(e.target.value)} className="w-full p-2 bg-white rounded-lg border border-blue-200 font-medium text-[11px]" />
                </div>
              </div>
            </div>

            {/* Analisa Data & Diagnosa Keperawatan PES */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                ANALISA DATA & DIAGNOSA KEPERAWATAN (PES: PROBLEM - ETIOLOGY - SYMPTOM)
              </span>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                    <tr>
                      <th className="p-2 w-8">No</th>
                      <th className="p-2">Symptom</th>
                      <th className="p-2">Etiology</th>
                      <th className="p-2">Problem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analisaDataRanap.map(item => (
                      <tr key={item.no} className="hover:bg-slate-50">
                        <td className="p-2 font-bold font-mono">{item.no}</td>
                        <td className="p-2 font-medium">{item.symptom}</td>
                        <td className="p-2 text-slate-600">{item.etiology}</td>
                        <td className="p-2 font-bold text-purple-900">{item.problem}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Rumusan Diagnosa Keperawatan (PES Utama):</span>
                <textarea rows={2} value={diagnosaKeperawatanPes} onChange={e => setDiagnosaKeperawatanPes(e.target.value)} className="w-full p-2 bg-white rounded-lg border border-slate-300 font-semibold text-slate-900 text-[11px]" />
              </div>
            </div>

            {/* Intervensi & Implementasi (SOAP) */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                INTERVENSI & IMPLEMENTASI PERKEMBANGAN RAWAT INAP (SOAP)
              </span>

              <div className="space-y-3">
                {implementasiRanap.map((imp, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between text-[11px] border-b pb-1">
                      <span className="font-bold text-slate-900">
                        Tgl: {imp.tanggal} &bull; Jam: {imp.waktu} &bull; Diagnosa: {imp.diagnosa}
                      </span>
                      <span className="font-bold text-sky-800">Perawat: {imp.namaJelas}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Tindakan Keperawatan:</span>
                      <p className="font-medium text-slate-800 mt-0.5">{imp.tindakan}</p>
                    </div>
                    <div className="p-2.5 bg-white rounded-lg border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
                      <div><strong className="text-blue-700">S:</strong> <span className="text-slate-700">{imp.evaluasiSOAP.s}</span></div>
                      <div><strong className="text-emerald-700">O:</strong> <span className="text-slate-700">{imp.evaluasiSOAP.o}</span></div>
                      <div><strong className="text-amber-700">A:</strong> <span className="text-slate-700">{imp.evaluasiSOAP.a}</span></div>
                      <div><strong className="text-purple-700">P:</strong> <span className="text-slate-700">{imp.evaluasiSOAP.p}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BAGIAN V — PEMERIKSAAN SPESIALISTIK & CATATAN LONGITUDINAL (EXISTING) */}
      {/* ========================================================================= */}
      <div className="non-official-print-section bg-white border-2 border-sky-300 rounded-2xl p-5 space-y-4 shadow-xs print:shadow-none print:border print:border-slate-400">
        <div className="border-b border-sky-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-700 text-white flex items-center justify-center font-black text-sm">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                PENCATATAN BERULANG (LONGITUDINAL) SELAMA RAWAT INAP
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                Pencatatan perkembangan harian / shift tanpa menduplikasi data identitas pasien (Audit Trail Terintegrasi)
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">
            {longitudinalNotes.length} Catatan Longitudinal
          </span>
        </div>

        {/* Input New Longitudinal Note */}
        <div className="p-3 bg-sky-50/60 rounded-xl border border-sky-200 space-y-2 text-xs print:hidden">
          <label className="font-bold text-sky-950 block">
            + Tambah Catatan Perkembangan Harian / Catatan Visite DPJP / Catatan Perawat:
          </label>
          <textarea
            rows={2}
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
            placeholder="Tuliskan perkembangan klinis, respon terapi, tanda vital, atau instruksi shift baru..."
            className="w-full p-2 bg-white rounded-lg border border-sky-300 font-medium text-slate-800 focus:outline-none focus:border-sky-600"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAddLongitudinalNote}
              className="px-3.5 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Simpan Catatan Longitudinal</span>
            </button>
          </div>
        </div>

        {/* Longitudinal History List */}
        <div className="space-y-2.5">
          {longitudinalNotes.map(item => (
            <div key={item.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{item.petugas}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-sky-100 text-sky-800">{item.role}</span>
                  <span className="text-slate-400">&bull;</span>
                  <span className="text-slate-500 font-mono">{item.unit}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                  <span>{item.tanggal}</span> &bull; <span>{item.jam} WIB</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    {item.status}
                  </span>
                </div>
              </div>
              <p className="text-slate-800 font-medium pl-2 border-l-2 border-sky-500 leading-relaxed">
                {item.catatan}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
        <div className="text-xs text-slate-500 font-medium">
          DPJP Rawat Inap: <strong className="text-slate-800">{user?.name || 'dr. Sari Dewi, Sp.PD'}</strong>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSmartPrint(ranapViewMode === 'paper')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Form Rawat Inap</span>
          </button>
          {isReadOnly ? (
            <div className="px-3.5 py-2 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 font-extrabold text-xs flex items-center gap-1.5 shadow-2xs">
              <span>🔒 Mode Lihat Saja (Coder / Read-Only)</span>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSaveForm(false)}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Draft</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveForm(true)}
                className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verifikasi & TTE DPJP</span>
              </button>
            </>
          )}
        </div>
      </div>

      <PrintFormModal
        isOpen={printModalState.open}
        onClose={() => setPrintModalState(prev => ({ ...prev, open: false }))}
        sourceElement={formRootRef.current}
        documentTitle={`Format Pengkajian Individu & Rawat Inap — ${patient.name} (${patient.noRM})`}
        fileBaseName={`Pengkajian_Ranap_${patient.noRM}_${patient.name}`}
        supportsOfficialOnly={ranapViewMode === 'paper'}
        initialOfficialOnly={printModalState.officialOnly}
      />
    </div>
  );
};
