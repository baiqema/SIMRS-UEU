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
  ShieldAlert, Stethoscope, Activity, HeartPulse, ShieldCheck, Printer,
  Save, CheckCircle2, AlertTriangle, Plus, Trash2, FileText,
  Ambulance, Thermometer, UserCheck, Flame, Scale, CheckSquare,
  Clock, Eye, Sparkles, ChevronDown, ChevronRight, Layers, FileSpreadsheet,
  AlertCircle, Shield, Droplets, Wind, Zap, ClipboardList
} from 'lucide-react';
import Swal from 'sweetalert2';
import { SequentialHospitalLogos } from '../Logos';
import {
  PrimarySurveyData,
  SampleHistoryData,
  INITIAL_PRIMARY_SURVEY,
  INITIAL_SAMPLE,
  INITIAL_LAB_DARAH_RUTIN,
  INITIAL_AGD,
  INITIAL_ANALISA_DATA_IGD,
  INITIAL_INTERVENSI_IGD,
  INITIAL_IMPLEMENTASI_IGD,
  LabDarahRutinItem,
  AgdItem,
  AnalisaDataItem,
  IntervensiKeperawatanItem,
  ImplementasiKeperawatanItem,
  HitungJenisItem,
  IndexEritrositItem,
  KimiaKlinikItem,
  KondisiPsikologisIgd,
  SosialEkonomiSpiritualIgd,
  SkalaNortonIgd,
  HeadToToeDetailsIgd,
  INITIAL_HITUNG_JENIS_IGD,
  INITIAL_INDEX_ERITROSIT_IGD,
  INITIAL_KIMIA_KLINIK_IGD,
  INITIAL_KONDISI_PSIKOLOGIS_IGD,
  INITIAL_SOSIAL_EKONOMI_SPIRITUAL_IGD,
  INITIAL_SKALA_NORTON_IGD,
  INITIAL_HEAD_TO_TOE_DETAILS_IGD
} from '../../data/formatAskepIgdData';
import { FormIgdOfficialPaperView } from './FormIgdOfficialPaperView';
import { PrintFormModal } from './PrintFormModal';
import { tryNativePrint } from '../../utils/formPrintHelper';

interface FormIgdProps {
  patient: Patient;
  registration?: Registration;
  user?: UserType | null;
  onSaveSuccess?: (payload?: ExaminationSavePayload) => void;
  isReadOnly?: boolean;
}

export const FormIgd: React.FC<FormIgdProps> = ({
  patient,
  registration,
  user,
  onSaveSuccess,
  isReadOnly = false
}) => {
  const [caraBayar, setCaraBayar] = useState<'JKN' | 'Mandiri' | 'Asuransi lainnya'>('JKN');
  const [gcState, setGcState] = useState<GeneralConsentState>(initialGeneralConsentState);

  // VIEW MODE: 'paper' (Persis Format Dokumen PDF 12 Halaman) vs 'tab' (Mode Tabulasi Interaktif)
  const [igdViewMode, setIgdViewMode] = useState<'paper' | 'tab'>('paper');

  // SECTION SWITCHER / COLLAPSIBLE TABS IN FORM IGD (5 SUB-TABS)
  const [activeIgdSubTab, setActiveIgdSubTab] = useState<
    'triase_primary' | 'skala_klinis_fisik' | 'psikososial_fungsional' | 'penunjang_terapi' | 'askep_igd'
  >('triase_primary');

  // TRIASE PMK 47/2018 & INFO KEDATANGAN (FORMAT_ASKEP_IGD_bac30862.pdf Page 1)
  const [tanggalMasuk, setTanggalMasuk] = useState(new Date().toISOString().substring(0, 10));
  const [jamMasuk, setJamMasuk] = useState(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
  const [waktuPengkajian, setWaktuPengkajian] = useState(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
  const [caraDatang, setCaraDatang] = useState<'jalan sendiri' | 'Kursi roda' | 'Brankar' | 'Ambulans' | 'Rujukan' | 'Polisi' | 'lainnya'>('Ambulans');
  const [rsPerujuk, setRsPerujuk] = useState('');
  const [transportasi, setTransportasi] = useState<'Ambulans' | 'Mobil' | 'Motor' | 'Lain-lain'>('Ambulans');
  const [suratRujukan, setSuratRujukan] = useState<'Ada' | 'Tidak Ada'>('Tidak Ada');
  const [kondisiTiba, setKondisiTiba] = useState<
    'Resusitasi' | 'Emergency' | 'Urgent' | 'Less Urgent' | 'Non Urgent' | 'Death on Arrival'
  >('Emergency');
  const [waktuTiba, setWaktuTiba] = useState(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
  const [waktuTriage, setWaktuTriage] = useState(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
  const [kategoriTriaseIgd, setKategoriTriaseIgd] = useState<'Resusitasi (Merah)' | 'Emergensi (Kuning)' | 'Non Urgensi (Hijau)' | 'Meninggal Datang (DOA) (Hitam)'>('Emergensi (Kuning)');
  const [namaPengantar, setNamaPengantar] = useState('Bambang S.');
  const [noTelpPengantar, setNoTelpPengantar] = useState('081398765432');
  const [hubunganPengantar, setHubunganPengantar] = useState('Anak Kandung');
  const [keluhanSaatMrs, setKeluhanSaatMrs] = useState('Nyeri dada kiri menjalar ke punggung dan sesak napas mendadak sejak 1 jam SMRS saat beraktivitas.');
  const [mekanismeKejadian, setMekanismeKejadian] = useState<string>('Lainnya');
  const [mekanismeLain, setMekanismeLain] = useState('Serangan tiba-tiba saat aktivitas fisik di rumah');

  // ANAMNESIS & SAMPLE (FORMAT_ASKEP_IGD_bac30862.pdf Page 1 & 2)
  const [keluhanUtama, setKeluhanUtama] = useState('Nyeri dada kiri menjalar ke punggung dan sesak napas mendadak sejak 1 jam SMRS saat beraktivitas.');
  const [riwayatPenyakit, setRiwayatPenyakit] = useState('Hipertensi tidak terkontrol sejak 3 tahun lalu. Perokok aktif.');
  const [sample, setSample] = useState<SampleHistoryData>(INITIAL_SAMPLE);
  const [riwayatKeluarga, setRiwayatKeluarga] = useState('Ayah menderita hipertensi dan penyakit jantung koroner (meninggal usia 65 tahun).');

  // RIWAYAT ALERGI (A, M, P, L, E)
  const [riwayatAlergiDetail, setRiwayatAlergiDetail] = useState({
    allergy: 'Tidak ada alergi obat maupun makanan (disangkal)',
    medication: 'Amlodipine 10mg 1x1 diminum tidak teratur',
    pastIllness: 'Hipertensi sejak 3 tahun lalu',
    lastMeal: 'Makan siang pkl 12.30 WIB (nasi + lauk ayam)',
    environment: 'Paparan asap rokok dan polusi'
  });

  // ALERGI LAMA
  const [alergiObat, setAlergiObat] = useState('Tidak Ada (Disangkal)');
  const [alergiMakanan, setAlergiMakanan] = useState('Tidak Ada');
  const [alergiUdara, setAlergiUdara] = useState('Tidak Ada');
  const [alergiLain, setAlergiLain] = useState('Tidak Ada');
  const [riwayatPengobatan, setRiwayatPengobatan] = useState('Amlodipine 10mg diminum tidak teratur.');

  // PRIMARY SURVEY ABCDE (FORMAT_ASKEP_IGD_bac30862.pdf Page 1)
  const [primarySurvey, setPrimarySurvey] = useState<PrimarySurveyData>(INITIAL_PRIMARY_SURVEY);

  // ASESMEN AWAL IGD - NYERI (NRS, BPS, CPOT)
  const [adaNyeri, setAdaNyeri] = useState<'Ada' | 'Tidak Ada'>('Ada');
  const [skalaNyeri, setSkalaNyeri] = useState(7);
  const [lokasiNyeri, setLokasiNyeri] = useState('Dada substernal kiri menjalar ke lengan & punggung');
  const [penyebabNyeri, setPenyebabNyeri] = useState('Iskemia Miokard / Oksigenasi jaringan turun');
  const [durasiNyeri, setDurasiNyeri] = useState('> 30 menit menetap');
  const [frekuensiNyeri, setFrekuensiNyeri] = useState('Terus menerus / Menekan');
  const [metodeNyeri, setMetodeNyeri] = useState<'NRS' | 'BPS' | 'CPOT' | 'WBS' | 'FLACC'>('NRS');
  const [kualitasNyeri, setKualitasNyeri] = useState<'Tumpul' | 'Tajam' | 'Panas/terbakar' | 'lain-lain'>('Tumpul');
  const [pemicuNyeri, setPemicuNyeri] = useState('Aktivitas fisik');
  const [peredanNyeri, setPeredanNyeri] = useState('Istirahat & obat nitrat');
  const [menjalar, setMenjalar] = useState<'Tidak' | 'Ya'>('Ya');
  const [menjalarKe, setMenjalarKe] = useState('Bahu kiri dan leher');

  // BEHAVIOUR PAIN SCALE (BPS) FOR INTUBATED / ICU
  const [bpsWajah, setBpsWajah] = useState<number>(2); // 1-4
  const [bpsEkstremitas, setBpsEkstremitas] = useState<number>(2); // 1-4
  const [bpsVentilasi, setBpsVentilasi] = useState<number>(1); // 1-4
  const totalBps = bpsWajah + bpsEkstremitas + bpsVentilasi;

  // CPOT INSTRUMENT (0-8)
  const [cpotWajah, setCpotWajah] = useState<number>(1);
  const [cpotGerakan, setCpotGerakan] = useState<number>(1);
  const [cpotVentilator, setCpotVentilator] = useState<number>(0);
  const [cpotOtot, setCpotOtot] = useState<number>(1);
  const totalCpot = cpotWajah + cpotGerakan + cpotVentilator + cpotOtot;

  // KONDISI PSIKOLOGIS & SOSIAL EKONOMI SPIRITUAL
  const [kondisiPsikologis, setKondisiPsikologis] = useState<KondisiPsikologisIgd>(INITIAL_KONDISI_PSIKOLOGIS_IGD);
  const [sosialEkonomiSpiritual, setSosialEkonomiSpiritual] = useState<SosialEkonomiSpiritualIgd>(INITIAL_SOSIAL_EKONOMI_SPIRITUAL_IGD);

  // PENAPISAN KULIT SKALA NORTON
  const [nortonFisik, setNortonFisik] = useState(3);
  const [nortonMental, setNortonMental] = useState(4);
  const [nortonAktifitas, setNortonAktifitas] = useState(3);
  const [nortonMobilisasi, setNortonMobilisasi] = useState(3);
  const [nortonPerkemihan, setNortonPerkemihan] = useState(4);
  const totalNorton = nortonFisik + nortonMental + nortonAktifitas + nortonMobilisasi + nortonPerkemihan;

  // BARTHEL INDEKS IGD (10 FUNGSI)
  const [barthelBab, setBarthelBab] = useState(2);
  const [barthelBak, setBarthelBak] = useState(2);
  const [barthelDiri, setBarthelDiri] = useState(1);
  const [barthelToilet, setBarthelToilet] = useState(1);
  const [barthelMakan, setBarthelMakan] = useState(2);
  const [barthelPindah, setBarthelPindah] = useState(2);
  const [barthelMobil, setBarthelMobil] = useState(2);
  const [barthelBaju, setBarthelBaju] = useState(1);
  const [barthelTangga, setBarthelTangga] = useState(1);
  const [barthelMandi, setBarthelMandi] = useState(1);
  const totalBarthelIgd = barthelBab + barthelBak + barthelDiri + barthelToilet + barthelMakan + barthelPindah + barthelMobil + barthelBaju + barthelTangga + barthelMandi;

  // ASESMEN RISIKO JATUH
  const [metodeRisikoJatuh, setMetodeRisikoJatuh] = useState<'Morse Fall Scale' | 'Humpty Dumpty Scale' | 'Edmonson Psychiatric Fall Risk Assessment'>('Morse Fall Scale');
  const [skorJatuh, setSkorJatuh] = useState('Tinggi (Skor: 55)');
  const [risikoDecubitus, setRisikoDecubitus] = useState<'Tidak' | 'Ya'>('Tidak');

  // EARLY WARNING SCORE (EWS) IGD (Page 5)
  const [ewsUsia, setEwsUsia] = useState<number>(0); // <65 = 0, >65 = 3
  const [ewsRr, setEwsRr] = useState<number>(1); // 21-24 = 2, >25 = 3
  const [ewsO2Sat, setEwsO2Sat] = useState<number>(0);
  const [ewsO2Suplemen, setEwsO2Suplemen] = useState<number>(0); // Ya = 2
  const [ewsTd, setEwsTd] = useState<number>(0);
  const [ewsHr, setEwsHr] = useState<number>(1);
  const [ewsKesadaran, setEwsKesadaran] = useState<number>(0);
  const [ewsTemp, setEwsTemp] = useState<number>(0);
  const totalEws = ewsUsia + ewsRr + ewsO2Sat + ewsO2Suplemen + ewsTd + ewsHr + ewsKesadaran + ewsTemp;

  // SKRINING NUTRISI MST IGD (Page 5)
  const [mstBbSekarang, setMstBbSekarang] = useState('65');
  const [mstBbBiasanya, setMstBbBiasanya] = useState('68');
  const [mstTb, setMstTb] = useState('168');
  const [mstTurunBb, setMstTurunBb] = useState<number>(0);
  const [mstNafsuMakan, setMstNafsuMakan] = useState<number>(1);
  const totalMstIgd = mstTurunBb + mstNafsuMakan;

  // DATA PENUNJANG
  const [hitungJenis, setHitungJenis] = useState<HitungJenisItem[]>(INITIAL_HITUNG_JENIS_IGD);
  const [indexEritrosit, setIndexEritrosit] = useState<IndexEritrositItem[]>(INITIAL_INDEX_ERITROSIT_IGD);
  const [kimiaKlinik, setKimiaKlinik] = useState<KimiaKlinikItem[]>(INITIAL_KIMIA_KLINIK_IGD);

  // DESKRIPSI PEMERIKSAAN FISIK LENGKAP
  const [headToeDetails, setHeadToeDetails] = useState<HeadToToeDetailsIgd>(INITIAL_HEAD_TO_TOE_DETAILS_IGD);

  // PEMERIKSAAN FISIK HEAD TO TOE IGD (Page 3 & 6)
  const [headToeIgd, setHeadToeIgd] = useState({
    kepala: 'Tidak ada luka, hematoma (-), jejas (-), fraktur (-)',
    mata: 'Pupil isokor kanan/kiri 3mm/3mm, reflek cahaya +/+, sklera tidak ikterik, konjungtiva tidak anemis',
    telinga: 'Normal, otorrhea (-), perdarahan (-)',
    hidung: 'Normal, rhinorrhea (-), epistaksis (-)',
    mulut: 'Mukosa agak kering, sianosis perioral (-), jalan napas bebas',
    leher: 'JVP 5+2 cmH2O, deviasi trakea (-), pembesaran KGB (-)',
    thoraksInspeksi: 'Simetris kanan dan kiri',
    thoraksPalpasi: 'Nyeri tekan dada substernal (+), krepitasi (-)',
    thoraksPerkusi: 'Sonor seluruh lapang paru',
    thoraksAuskultasi: 'Vesikuler (+/+), wheezing (-), ronki (-), S1-S2 normal murni',
    abdomenInspeksi: 'Datar, supel',
    abdomenPalpasi: 'Lunak, nyeri tekan epigastrium (+), defans muskular (-)',
    abdomenPerkusi: 'Timpani',
    abdomenAuskultasi: 'Bising usus (+) 10x/menit',
    pelvis: 'Stabil, nyeri tekan (-)',
    genitalia: 'Tidak ada kelainan, perdarahan (-)',
    ekstremitas: 'Akral hangat, CRT < 2 detik, kekuatan otot 5/5/5/5, edema perifer (-)',
    kulit: 'Utuh, turgor baik, tidak ada lesi / dekubitus'
  });

  // PEMERIKSAAN PENUNJANG & TERAPI
  const [labDarahRutin, setLabDarahRutin] = useState<LabDarahRutinItem[]>(INITIAL_LAB_DARAH_RUTIN);
  const [analisaGasDarah, setAnalisaGasDarah] = useState<AgdItem[]>(INITIAL_AGD);
  const [hasilEkg, setHasilEkg] = useState('Sinus Rhythm 98 bpm, ST Elevasi V1-V4 (STEMI Anterior Ekstensif), Q wave patologis (-)');
  const [interpretasiEkg, setInterpretasiEkg] = useState('Elevasi segmen ST di Lead V1-V4 menunjukkan infark miokard akut dinding anterior ekstensif.');
  const [obatList, setObatList] = useState<{ nama: string; dosis: string; waktu: string }[]>([
    { nama: 'Oksigen Nasal Kanul', dosis: '3-4 Liter/menit', waktu: 'Segera di Triase (Menit 0)' },
    { nama: 'ISDN (Isosorbide Dinitrate)', dosis: '5 mg Sublingual', waktu: 'Menit ke-5 di IGD' },
    { nama: 'Aspilet (Asam Asetilsalisilat)', dosis: '160 mg Kunyah (Loading)', waktu: 'Loading dose IGD' },
    { nama: 'Clopidogrel', dosis: '300 mg Oral (Loading)', waktu: 'Loading dose IGD' },
    { nama: 'Inj. Enoxaparin', dosis: '60 mg SC', waktu: 'Setelah konfirmasi DPJP' }
  ]);

  // ASUHAN KEPERAWATAN IGD (Data Fokus, Analisa Data, Diagnosa PES, Intervensi, Implementasi)
  const [dataFokusSubyektif, setDataFokusSubyektif] = useState(
    '- Pasien mengeluh nyeri dada sebelah kiri tembus ke belakang\n- Pasien mengeluh sesak napas dan keringat dingin\n- Pasien mengatakan merasa cemas dan tegang'
  );
  const [dataFokusObyektif, setDataFokusObyektif] = useState(
    '- Pasien tampak meringis dan memegangi dada kiri\n- Tekanan Darah: 140/90 mmHg, Nadi: 98 x/menit, RR: 24 x/menit, Suhu: 36.8 °C, SpO2: 96%\n- EKG menunjukkan elevasi segmen ST di Lead V1-V4\n- Enzim jantung Troponin T positif (0.85 ng/mL)'
  );
  const [analisaDataList, setAnalisaDataList] = useState<AnalisaDataItem[]>(INITIAL_ANALISA_DATA_IGD);
  const [diagnosaKeperawatanPes, setDiagnosaKeperawatanPes] = useState(
    'Nyeri Akut berhubungan dengan iskemia jaringan miokard ditandai dengan pasien mengeluh nyeri dada skala 7, tampak meringis, TD 140/90 mmHg, HR 98 x/menit, EKG ST Elevasi.'
  );
  const [diagnosaKeperawatanList, setDiagnosaKeperawatanList] = useState<{ no: number; diagnosa: string; namaJelas: string }[]>([
    {
      no: 1,
      diagnosa: 'Nyeri Akut b.d Agen Pencedera Fisiologis (Iskemia Jaringan Miokard) d.d mengeluh nyeri dada substernal menjalar, meringis, TD 140/90 mmHg, HR 98 x/m, ST Elevasi V1-V4',
      namaJelas: 'Ns. Ratna Dewi, S.Kep'
    },
    {
      no: 2,
      diagnosa: 'Pola Napas Tidak Efektif b.d Hambatan Upaya Napas d.d dipsnea, takipnea (RR 24 x/m), retraksi dada ringan, SpO2 96%',
      namaJelas: 'Ns. Ratna Dewi, S.Kep'
    }
  ]);
  const [intervensiList, setIntervensiList] = useState<IntervensiKeperawatanItem[]>(INITIAL_INTERVENSI_IGD);
  const [implementasiList, setImplementasiList] = useState<ImplementasiKeperawatanItem[]>(INITIAL_IMPLEMENTASI_IGD);

  // DIAGNOSIS DOKTER & INFORMED CONSENT (Existing)
  const [diagnosisMasuk, setDiagnosisMasuk] = useState('Sindrom Koroner Akut (STEMI Anterior Ekstensif) Killip I-II');
  const [diagnosisBanding, setDiagnosisBanding] = useState('NSTEMI / Diseksi Aorta Akut');
  const [icd10, setIcd10] = useState('I21.0 - Acute transmural myocardial infarction of anterior wall');
  const [icd9, setIcd9] = useState('89.52 - Electrocardiogram (EKG 12-Lead)');

  const [informedConsent, setInformedConsent] = useState({
    namaDokter: 'dr. Hendra Setiawan, Sp.JP / dr. Jaga IGD',
    namaPetugas: 'Ns. Ratna Dewi, S.Kep',
    namaKeluarga: 'Bambang S. (Anak Kandung)',
    tindakan: 'Pemasangan Akses Vena Sentral / Terapi Trombolitik & Penanganan Kegawatdaruratan Jantung',
    konsekuensi: 'Telah dijelaskan indikasi, risiko perdarahan, aritmia, serta manfaat penyelamatan miokard.',
    status: 'Setuju' as 'Setuju' | 'Menolak'
  });

  const handleSaveForm = (isFinal = false) => {
    if (isReadOnly) {
      Swal.fire({
        icon: 'warning',
        title: 'Akses Terbatas (Mode Lihat)',
        text: 'Akun Coder/Koding hanya memiliki hak akses melihat data klinis IGD (View-Only). Anda tidak dapat mengubah data rekam medis dokter.',
        confirmButtonColor: '#d97706'
      });
      return;
    }

    const medsPlan = obatList
      .filter(o => o.nama.trim())
      .map(o => `${o.nama} ${o.dosis} (${o.waktu})`.trim())
      .join(', ');

    Swal.fire({
      icon: 'success',
      title: isFinal ? 'Formulir Asuhan Keperawatan IGD Terverifikasi!' : 'Draft Asuhan Keperawatan IGD Tersimpan',
      html: `
        <div class="text-left text-xs space-y-1 text-slate-600">
          <p><strong>Pasien:</strong> ${patient.name} (${patient.noRM})</p>
          <p><strong>Triase:</strong> <span class="text-rose-700 font-bold">${kategoriTriaseIgd} (${kondisiTiba})</span></p>
          <p><strong>Primary Survey:</strong> Airway: ${primarySurvey.airway.jalanNapas}, Breathing: ${primarySurvey.breathing.polaNapas}, GCS: E${primarySurvey.disability.gcsE}M${primarySurvey.disability.gcsM}V${primarySurvey.disability.gcsV}</p>
          <p><strong>Diagnosis Masuk:</strong> ${diagnosisMasuk}</p>
          <p><strong>Status:</strong> ${isFinal ? 'Final Tervalidasi DPJP & Perawat IGD' : 'Draft Tersimpan'}</p>
        </div>
      `,
      confirmButtonText: 'Tutup',
      confirmButtonColor: '#dc2626'
    });
    if (onSaveSuccess) {
      onSaveSuccess({
        diagnosis: icd10 || diagnosisMasuk,
        anamnesis: dataFokusSubyektif,
        physicalExam: dataFokusObyektif,
        plan: medsPlan ? `Terapi IGD: ${medsPlan}` : '',
        medicines: obatList
          .filter(o => o.nama.trim())
          .map(o => ({ name: o.nama, dose: o.dosis, timing: o.waktu }))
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
                Anda dapat melihat seluruh data Triase IGD, Primary Survey ABCDE, Secondary Survey, dan Asuhan Keperawatan untuk koding ICD-10 & ICD-9-CM. Pengubahan berkas dinonaktifkan.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HEADER KOP RESMI FORMULIR TRIASE & IGD */}
      <div className="non-official-print-section bg-white border-2 border-rose-300 rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:shadow-none print:border print:border-slate-400">
        <SequentialHospitalLogos size="md" showSubtitle={true} />
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="text-right">
            <div className="inline-block px-3 py-1 bg-rose-600 text-white font-mono font-black text-xs rounded-xl uppercase tracking-wider">
              ASUHAN KEPERAWATAN GAWAT DARURAT (IGD)
            </div>
            <div className="text-xs font-bold text-rose-700 mt-1">
              Standar PMK 47/2018 & FORMAT_ASKEP_IGD Resmi
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end print:hidden">
            {igdViewMode === 'paper' && (
              <button
                type="button"
                onClick={() => handleSmartPrint(true)}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title="Cetak hanya Format Dokumen Resmi IGD 12 Halaman sesuai PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Dokumen Resmi (12 Hal)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSmartPrint(false)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Cetak seluruh berkas IGD (Bagian I - IV)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Semua Bagian</span>
            </button>
          </div>
        </div>
      </div>

      {/* BAGIAN I - III (Disembunyikan saat mode cetak Dokumen Resmi 12 Halaman saja) */}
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
      {/* BAGIAN IV — ASUHAN KEPERAWATAN GAWAT DARURAT SESUAI FORMAT RESMI PDF */}
      {/* ========================================================================= */}
      <div className="bg-white border-2 border-rose-200 rounded-2xl p-5 space-y-6 shadow-xs print:border-none print:p-0 print:shadow-none print:rounded-none">
        <div className="border-b border-rose-200 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center font-black text-sm">
              IV
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                BAGIAN IV — FORMULIR ASUHAN KEPERAWATAN GAWAT DARURAT (IGD)
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                Triase, SAMPLE, Primary Survey ABCDE, Secondary Survey, EWS, Penunjang, Terapi, dan Asuhan Keperawatan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* VIEW MODE SWITCHER */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-300 print:hidden">
              <button
                type="button"
                onClick={() => setIgdViewMode('paper')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  igdViewMode === 'paper'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>📄 Format Dokumen Resmi (Persis PDF 12 Halaman)</span>
              </button>
              <button
                type="button"
                onClick={() => setIgdViewMode('tab')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  igdViewMode === 'tab'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>📑 Mode Tabulasi Interaktif</span>
              </button>
            </div>

            <span className="text-[10px] font-bold px-2 py-1 rounded bg-rose-100 text-rose-800 border border-rose-200">
              Kategori: {kategoriTriaseIgd}
            </span>
          </div>
        </div>

        {igdViewMode === 'paper' ? (
          <FormIgdOfficialPaperView
            patient={patient}
            registration={registration}
            user={user}
            isReadOnly={isReadOnly}
            onPrintRequest={handleSmartPrint}
            tanggalMasuk={tanggalMasuk}
            setTanggalMasuk={setTanggalMasuk}
            jamMasuk={jamMasuk}
            setJamMasuk={setJamMasuk}
            waktuPengkajian={waktuPengkajian}
            setWaktuPengkajian={setWaktuPengkajian}
            caraDatang={caraDatang}
            setCaraDatang={setCaraDatang}
            rsPerujuk={rsPerujuk}
            setRsPerujuk={setRsPerujuk}
            waktuTiba={waktuTiba}
            setWaktuTiba={setWaktuTiba}
            waktuTriage={waktuTriage}
            setWaktuTriage={setWaktuTriage}
            kategoriTriaseIgd={kategoriTriaseIgd}
            setKategoriTriaseIgd={setKategoriTriaseIgd}
            keluhanSaatMrs={keluhanSaatMrs}
            setKeluhanSaatMrs={setKeluhanSaatMrs}
            mekanismeKejadian={mekanismeKejadian}
            setMekanismeKejadian={setMekanismeKejadian}
            mekanismeLain={mekanismeLain}
            setMekanismeLain={setMekanismeLain}
            riwayatAlergiDetail={riwayatAlergiDetail}
            setRiwayatAlergiDetail={setRiwayatAlergiDetail}
            primarySurvey={primarySurvey}
            setPrimarySurvey={setPrimarySurvey}
            sample={sample}
            setSample={setSample}
            riwayatKeluarga={riwayatKeluarga}
            setRiwayatKeluarga={setRiwayatKeluarga}
            bpsWajah={bpsWajah}
            setBpsWajah={setBpsWajah}
            bpsEkstremitas={bpsEkstremitas}
            setBpsEkstremitas={setBpsEkstremitas}
            bpsVentilasi={bpsVentilasi}
            setBpsVentilasi={setBpsVentilasi}
            totalBps={totalBps}
            adaNyeri={adaNyeri}
            setAdaNyeri={setAdaNyeri}
            skalaNyeri={skalaNyeri}
            setSkalaNyeri={setSkalaNyeri}
            lokasiNyeri={lokasiNyeri}
            setLokasiNyeri={setLokasiNyeri}
            frekuensiNyeri={frekuensiNyeri}
            setFrekuensiNyeri={setFrekuensiNyeri}
            durasiNyeri={durasiNyeri}
            setDurasiNyeri={setDurasiNyeri}
            menjalar={menjalar}
            setMenjalar={setMenjalar}
            menjalarKe={menjalarKe}
            setMenjalarKe={setMenjalarKe}
            kualitasNyeri={kualitasNyeri}
            setKualitasNyeri={setKualitasNyeri}
            pemicuNyeri={pemicuNyeri}
            setPemicuNyeri={setPemicuNyeri}
            peredanNyeri={peredanNyeri}
            setPeredanNyeri={setPeredanNyeri}
            cpotWajah={cpotWajah}
            setCpotWajah={setCpotWajah}
            cpotGerakan={cpotGerakan}
            setCpotGerakan={setCpotGerakan}
            cpotVentilator={cpotVentilator}
            setCpotVentilator={setCpotVentilator}
            cpotOtot={cpotOtot}
            setCpotOtot={setCpotOtot}
            totalCpot={totalCpot}
            headToeIgd={headToeIgd}
            setHeadToeIgd={setHeadToeIgd}
            kondisiPsikologis={kondisiPsikologis}
            setKondisiPsikologis={setKondisiPsikologis}
            sosialEkonomiSpiritual={sosialEkonomiSpiritual}
            setSosialEkonomiSpiritual={setSosialEkonomiSpiritual}
            barthelBab={barthelBab}
            setBarthelBab={setBarthelBab}
            barthelBak={barthelBak}
            setBarthelBak={setBarthelBak}
            barthelDiri={barthelDiri}
            setBarthelDiri={setBarthelDiri}
            barthelToilet={barthelToilet}
            setBarthelToilet={setBarthelToilet}
            barthelMakan={barthelMakan}
            setBarthelMakan={setBarthelMakan}
            barthelPindah={barthelPindah}
            setBarthelPindah={setBarthelPindah}
            barthelMobil={barthelMobil}
            setBarthelMobil={setBarthelMobil}
            barthelBaju={barthelBaju}
            setBarthelBaju={setBarthelBaju}
            barthelTangga={barthelTangga}
            setBarthelTangga={setBarthelTangga}
            barthelMandi={barthelMandi}
            setBarthelMandi={setBarthelMandi}
            totalBarthelIgd={totalBarthelIgd}
            nortonFisik={nortonFisik}
            setNortonFisik={setNortonFisik}
            nortonMental={nortonMental}
            setNortonMental={setNortonMental}
            nortonAktifitas={nortonAktifitas}
            setNortonAktifitas={setNortonAktifitas}
            nortonMobilisasi={nortonMobilisasi}
            setNortonMobilisasi={setNortonMobilisasi}
            nortonPerkemihan={nortonPerkemihan}
            setNortonPerkemihan={setNortonPerkemihan}
            totalNorton={totalNorton}
            ewsUsia={ewsUsia}
            setEwsUsia={setEwsUsia}
            ewsRr={ewsRr}
            setEwsRr={setEwsRr}
            ewsO2Sat={ewsO2Sat}
            setEwsO2Sat={setEwsO2Sat}
            ewsO2Suplemen={ewsO2Suplemen}
            setEwsO2Suplemen={setEwsO2Suplemen}
            ewsTd={ewsTd}
            setEwsTd={setEwsTd}
            ewsHr={ewsHr}
            setEwsHr={setEwsHr}
            ewsKesadaran={ewsKesadaran}
            setEwsKesadaran={setEwsKesadaran}
            ewsTemp={ewsTemp}
            setEwsTemp={setEwsTemp}
            totalEws={totalEws}
            mstBbSekarang={mstBbSekarang}
            setMstBbSekarang={setMstBbSekarang}
            mstBbBiasanya={mstBbBiasanya}
            setMstBbBiasanya={setMstBbBiasanya}
            mstTb={mstTb}
            setMstTb={setMstTb}
            mstTurunBb={mstTurunBb}
            setMstTurunBb={setMstTurunBb}
            mstNafsuMakan={mstNafsuMakan}
            setMstNafsuMakan={setMstNafsuMakan}
            totalMstIgd={totalMstIgd}
            headToeDetails={headToeDetails}
            setHeadToeDetails={setHeadToeDetails}
            labDarahRutin={labDarahRutin}
            setLabDarahRutin={setLabDarahRutin}
            hitungJenis={hitungJenis}
            setHitungJenis={setHitungJenis}
            indexEritrosit={indexEritrosit}
            setIndexEritrosit={setIndexEritrosit}
            kimiaKlinik={kimiaKlinik}
            setKimiaKlinik={setKimiaKlinik}
            analisaGasDarah={analisaGasDarah}
            setAnalisaGasDarah={setAnalisaGasDarah}
            hasilEkg={hasilEkg}
            setHasilEkg={setHasilEkg}
            interpretasiEkg={interpretasiEkg}
            setInterpretasiEkg={setInterpretasiEkg}
            obatList={obatList}
            setObatList={setObatList}
            dataFokusSubyektif={dataFokusSubyektif}
            setDataFokusSubyektif={setDataFokusSubyektif}
            dataFokusObyektif={dataFokusObyektif}
            setDataFokusObyektif={setDataFokusObyektif}
            diagnosisMasuk={diagnosisMasuk}
            setDiagnosisMasuk={setDiagnosisMasuk}
            analisaDataList={analisaDataList}
            setAnalisaDataList={setAnalisaDataList}
            diagnosaKeperawatanList={diagnosaKeperawatanList}
            setDiagnosaKeperawatanList={setDiagnosaKeperawatanList}
            intervensiList={intervensiList}
            setIntervensiList={setIntervensiList}
            implementasiList={implementasiList}
            setImplementasiList={setImplementasiList}
          />
        ) : (
          <>
            {/* SUB-TABS NAVIGATION UNTUK NAVIGASI MUDAH TANPA MENUMPUK */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 text-xs font-bold text-slate-700 print:hidden">
              <button
                type="button"
                onClick={() => setActiveIgdSubTab('triase_primary')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeIgdSubTab === 'triase_primary'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>1. Triase, SAMPLE & ABCDE</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveIgdSubTab('skala_klinis_fisik')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeIgdSubTab === 'skala_klinis_fisik'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>2. Nyeri (BPS/CPOT/NRS) & Fisik Lengkap</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveIgdSubTab('psikososial_fungsional')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeIgdSubTab === 'psikososial_fungsional'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>3. Psikologis, Sosial & Fungsional (Barthel/Norton/MST/EWS)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveIgdSubTab('penunjang_terapi')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeIgdSubTab === 'penunjang_terapi'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>4. Penunjang (Darah, Hitung Jenis, AGD), Terapi & Consent</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveIgdSubTab('askep_igd')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeIgdSubTab === 'askep_igd'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>5. Rencana & Catatan Askep IGD (SOAP)</span>
              </button>
            </div>

        {/* ========================================================================= */}
        {/* SUB-TAB 1: TRIASE, SAMPLE, & PRIMARY SURVEY ABCDE */}
        {/* ========================================================================= */}
        {activeIgdSubTab === 'triase_primary' && (
          <div className="space-y-5 text-xs">
            {/* 1.1 KONDISI KEDATANGAN, CARA DATANG & TRIASE */}
            <div className="p-4 bg-rose-50/60 rounded-2xl border border-rose-200 space-y-4">
              <div className="flex items-center justify-between border-b border-rose-200 pb-2 text-rose-950 font-black uppercase">
                <span className="flex items-center gap-1.5">
                  <Ambulance className="w-4 h-4 text-rose-600" />
                  KONDISI KEDATANGAN & TRIASE GAWAT DARURAT
                </span>
                <span className="font-mono text-[10px] text-rose-800">PMK No. 47 Tahun 2018</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Tanggal & Waktu Masuk:</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <input
                      type="date"
                      value={tanggalMasuk}
                      onChange={e => setTanggalMasuk(e.target.value)}
                      className="w-full p-1.5 bg-white rounded-lg border border-slate-300 font-semibold"
                    />
                    <input
                      type="text"
                      value={jamMasuk}
                      onChange={e => setJamMasuk(e.target.value)}
                      className="w-20 p-1.5 bg-white rounded-lg border border-slate-300 font-mono font-bold text-center"
                    />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Waktu Pengkajian:</span>
                  <input
                    type="text"
                    value={waktuPengkajian}
                    onChange={e => setWaktuPengkajian(e.target.value)}
                    className="w-full p-1.5 bg-white rounded-lg border border-slate-300 font-mono font-bold mt-0.5"
                  />
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Cara Datang Pasien:</span>
                  <select
                    value={caraDatang}
                    onChange={e => setCaraDatang(e.target.value as any)}
                    className="w-full p-1.5 bg-white rounded-lg border border-slate-300 font-bold mt-0.5"
                  >
                    <option value="jalan sendiri">Jalan Sendiri</option>
                    <option value="Kursi roda">Kursi Roda</option>
                    <option value="Brankar">Brankar</option>
                    <option value="Ambulans">Ambulans</option>
                    <option value="Rujukan">Rujukan Faskes Lain</option>
                    <option value="Polisi">Diantar Polisi</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Rumah Sakit Perujuk:</span>
                  <input
                    type="text"
                    placeholder="Kosong jika datang sendiri"
                    value={rsPerujuk}
                    onChange={e => setRsPerujuk(e.target.value)}
                    className="w-full p-1.5 bg-white rounded-lg border border-slate-300 font-medium mt-0.5"
                  />
                </div>
              </div>

              {/* Kategori Triase 4 Level (Merah, Kuning, Hijau, Hitam) Sesuai PDF */}
              <div>
                <span className="text-[11px] font-black uppercase text-slate-800 block mb-1.5">
                  Kategori Triase Gawat Darurat (Waktu Tiba: {waktuTiba} &bull; Waktu Triase: {waktuTriage}):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'Resusitasi (Merah)', label: 'Resusitasi (Merah)', desc: 'Ancaman henti napas/jantung (0 menit)', color: 'bg-red-600 text-white' },
                    { id: 'Emergensi (Kuning)', label: 'Emergensi (Kuning)', desc: 'Gawat Darurat berisiko tinggi (< 15 menit)', color: 'bg-amber-500 text-white' },
                    { id: 'Non Urgensi (Hijau)', label: 'Non Urgensi (Hijau)', desc: 'Semi Darurat / Ringan (< 60 menit)', color: 'bg-emerald-600 text-white' },
                    { id: 'Meninggal Datang (DOA) (Hitam)', label: 'Meninggal (DOA) (Hitam)', desc: 'Death on Arrival / Tanda kematian jelas', color: 'bg-slate-900 text-white' }
                  ].map(item => {
                    const isSelected = kategoriTriaseIgd === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setKategoriTriaseIgd(item.id as any);
                          setKondisiTiba(item.id.includes('Resusitasi') ? 'Resusitasi' : item.id.includes('Emergensi') ? 'Emergency' : item.id.includes('Non') ? 'Non Urgent' : 'Death on Arrival');
                        }}
                        className={`p-2.5 rounded-xl text-left transition-all border cursor-pointer ${
                          isSelected ? `${item.color} ring-2 ring-rose-400 font-bold scale-[1.02] shadow-sm` : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-[11px] font-black">{item.label}</div>
                        <div className="text-[9px] opacity-85 mt-0.5 leading-tight">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Keluhan MRS & Mekanisme Kejadian */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-rose-200">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Keluhan Saat MRS:</span>
                  <textarea
                    rows={2}
                    value={keluhanSaatMrs}
                    onChange={e => setKeluhanSaatMrs(e.target.value)}
                    className="w-full p-2 bg-white rounded-lg border border-slate-300 font-medium"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Mekanisme Kejadian:</span>
                  <div className="grid grid-cols-2 gap-1.5 mt-1">
                    {['Kecelakaan lalu lintas', 'Jatuh', 'Luka tusuk', 'Terbakar', 'Tenggelam', 'Keracunan', 'Kekerasan', 'Lainnya'].map(mek => (
                      <label key={mek} className="flex items-center gap-1.5 p-1 bg-white rounded border border-slate-200 cursor-pointer text-[11px]">
                        <input
                          type="radio"
                          name="mekanismeKejadian"
                          value={mek}
                          checked={mekanismeKejadian === mek}
                          onChange={() => setMekanismeKejadian(mek)}
                        />
                        <span>{mek}</span>
                      </label>
                    ))}
                  </div>
                  {mekanismeKejadian === 'Lainnya' && (
                    <input
                      type="text"
                      placeholder="Jelaskan mekanisme..."
                      value={mekanismeLain}
                      onChange={e => setMekanismeLain(e.target.value)}
                      className="w-full p-1.5 bg-white rounded border border-slate-300 mt-1 font-medium text-[11px]"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* 1.2 RIWAYAT KESEHATAN (SAMPLE) */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600" />
                RIWAYAT KESEHATAN (METODE SAMPLE)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-700 block">S (Signs & Symptoms)</span>
                  <textarea
                    rows={2}
                    value={sample.signsSymptoms}
                    onChange={e => setSample({ ...sample, signsSymptoms: e.target.value })}
                    className="w-full p-1 border-0 bg-transparent text-xs font-medium focus:ring-0"
                  />
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-700 block">A (Allergies)</span>
                  <textarea
                    rows={2}
                    value={sample.allergies}
                    onChange={e => setSample({ ...sample, allergies: e.target.value })}
                    className="w-full p-1 border-0 bg-transparent text-xs font-medium focus:ring-0"
                  />
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-700 block">M (Medications)</span>
                  <textarea
                    rows={2}
                    value={sample.medications}
                    onChange={e => setSample({ ...sample, medications: e.target.value })}
                    className="w-full p-1 border-0 bg-transparent text-xs font-medium focus:ring-0"
                  />
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-700 block">P (Past Illness / Medical History)</span>
                  <textarea
                    rows={2}
                    value={sample.pastMedicalHistory}
                    onChange={e => setSample({ ...sample, pastMedicalHistory: e.target.value })}
                    className="w-full p-1 border-0 bg-transparent text-xs font-medium focus:ring-0"
                  />
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-700 block">L (Last Meal)</span>
                  <textarea
                    rows={2}
                    value={sample.lastMeal}
                    onChange={e => setSample({ ...sample, lastMeal: e.target.value })}
                    className="w-full p-1 border-0 bg-transparent text-xs font-medium focus:ring-0"
                  />
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-700 block">E (Environment / Events)</span>
                  <textarea
                    rows={2}
                    value={sample.events}
                    onChange={e => setSample({ ...sample, events: e.target.value })}
                    className="w-full p-1 border-0 bg-transparent text-xs font-medium focus:ring-0"
                  />
                </div>
              </div>
            </div>

            {/* 1.3 PRIMARY SURVEY ABCDE SESUAI TABEL RESMI PDF PAGE 1 */}
            <div className="p-4 bg-white rounded-2xl border-2 border-rose-300 space-y-4">
              <div className="flex items-center justify-between border-b border-rose-200 pb-2">
                <span className="font-black text-rose-950 uppercase text-xs flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-rose-600" />
                  PRIMARY SURVEY (AIRWAY, BREATHING, CIRCULATION, DISABILITY, EXPOSURE)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-800 rounded">Kedaruratan Segera</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* AIRWAY */}
                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 space-y-2">
                  <span className="font-black text-amber-950 text-[11px] block border-b border-amber-200 pb-1">
                    A - AIRWAY
                  </span>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Jalan Napas:</span>
                    {(['Bebas', 'Parsial obstruksi', 'Total obstruksi'] as const).map(opt => (
                      <label key={opt} className="flex items-center gap-1.5 mt-0.5 cursor-pointer">
                        <input
                          type="radio"
                          name="jalanNapas"
                          checked={primarySurvey.airway.jalanNapas === opt}
                          onChange={() => setPrimarySurvey({
                            ...primarySurvey,
                            airway: { ...primarySurvey.airway, jalanNapas: opt }
                          })}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block mt-1">Suara Napas:</span>
                    <select
                      value={primarySurvey.airway.suaraNapas}
                      onChange={e => setPrimarySurvey({
                        ...primarySurvey,
                        airway: { ...primarySurvey.airway, suaraNapas: e.target.value as any }
                      })}
                      className="w-full p-1 bg-white rounded border border-slate-300 mt-0.5 font-bold"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Gargling">Gargling</option>
                      <option value="Stridor">Stridor</option>
                      <option value="Wheezing">Wheezing</option>
                      <option value="Ronchi">Ronchi</option>
                      <option value="Snoring">Snoring</option>
                    </select>
                  </div>
                  <div className="pt-1">
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Risiko Cedera Servikal:</span>
                    <div className="flex items-center gap-3 mt-0.5">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="risikoServikal"
                          checked={primarySurvey.airway.risikoCederaServikal === 'Ya'}
                          onChange={() => setPrimarySurvey({
                            ...primarySurvey,
                            airway: { ...primarySurvey.airway, risikoCederaServikal: 'Ya' }
                          })}
                        />
                        <span>Ya</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="risikoServikal"
                          checked={primarySurvey.airway.risikoCederaServikal === 'Tidak'}
                          onChange={() => setPrimarySurvey({
                            ...primarySurvey,
                            airway: { ...primarySurvey.airway, risikoCederaServikal: 'Tidak' }
                          })}
                        />
                        <span>Tidak</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* BREATHING */}
                <div className="p-3 bg-sky-50/70 rounded-xl border border-sky-200 space-y-2">
                  <span className="font-black text-sky-950 text-[11px] block border-b border-sky-200 pb-1">
                    B - BREATHING
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">RR (x/mnt):</span>
                      <input
                        type="text"
                        value={primarySurvey.breathing.frekuensiNapas}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          breathing: { ...primarySurvey.breathing, frekuensiNapas: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center mt-0.5"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">SpO2 (%):</span>
                      <input
                        type="text"
                        value={primarySurvey.breathing.saturasiO2}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          breathing: { ...primarySurvey.breathing, saturasiO2: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center mt-0.5 text-blue-700"
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Pola Napas:</span>
                    <select
                      value={primarySurvey.breathing.polaNapas}
                      onChange={e => setPrimarySurvey({
                        ...primarySurvey,
                        breathing: { ...primarySurvey.breathing, polaNapas: e.target.value as any }
                      })}
                      className="w-full p-1 bg-white rounded border border-slate-300 mt-0.5 font-bold"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Takipnea">Takipnea</option>
                      <option value="Bradipnea">Bradipnea</option>
                      <option value="Apnea">Apnea</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Ekspansi Dada:</span>
                    <div className="flex items-center gap-3 mt-0.5">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="ekspansiDada"
                          checked={primarySurvey.breathing.ekspansiDada === 'Simetris'}
                          onChange={() => setPrimarySurvey({
                            ...primarySurvey,
                            breathing: { ...primarySurvey.breathing, ekspansiDada: 'Simetris' }
                          })}
                        />
                        <span>Simetris</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="ekspansiDada"
                          checked={primarySurvey.breathing.ekspansiDada === 'Tidak simetris'}
                          onChange={() => setPrimarySurvey({
                            ...primarySurvey,
                            breathing: { ...primarySurvey.breathing, ekspansiDada: 'Tidak simetris' }
                          })}
                        />
                        <span>Asimetris</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* CIRCULATION */}
                <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-200 space-y-2">
                  <span className="font-black text-rose-950 text-[11px] block border-b border-rose-200 pb-1">
                    C - CIRCULATION
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Nadi (x/mnt):</span>
                      <input
                        type="text"
                        value={primarySurvey.circulation.nadi}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          circulation: { ...primarySurvey.circulation, nadi: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center mt-0.5"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">TD (mmHg):</span>
                      <input
                        type="text"
                        value={primarySurvey.circulation.tekananDarah}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          circulation: { ...primarySurvey.circulation, tekananDarah: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center mt-0.5"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Irama:</span>
                      <select
                        value={primarySurvey.circulation.irama}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          circulation: { ...primarySurvey.circulation, irama: e.target.value as any }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 mt-0.5 font-bold"
                      >
                        <option value="Reguler">Reguler</option>
                        <option value="Ireguler">Ireguler</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">CRT:</span>
                      <select
                        value={primarySurvey.circulation.crt}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          circulation: { ...primarySurvey.circulation, crt: e.target.value as any }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 mt-0.5 font-bold"
                      >
                        <option value="<2'">&lt; 2 detik</option>
                        <option value=">2'">&gt; 2 detik</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Perdarahan:</span>
                    <select
                      value={primarySurvey.circulation.perdarahan}
                      onChange={e => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, perdarahan: e.target.value as any }
                      })}
                      className="w-full p-1 bg-white rounded border border-slate-300 mt-0.5 font-medium"
                    >
                      <option value="Tidak ada">Tidak ada</option>
                      <option value="Terkontrol">Terkontrol</option>
                      <option value="Tidak terkontrol">Tidak terkontrol</option>
                    </select>
                  </div>
                </div>

                {/* DISABILITY & EXPOSURE */}
                <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-200 space-y-2">
                  <span className="font-black text-purple-950 text-[11px] block border-b border-purple-200 pb-1">
                    D & E - DISABILITY / EXPOSURE
                  </span>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Respon:</span>
                    <div className="grid grid-cols-2 gap-1 mt-0.5">
                      {(['Alert', 'Pain', 'Verbal', 'Unrespons'] as const).map(av => (
                        <label key={av} className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="avpu"
                            checked={primarySurvey.disability.respon === av}
                            onChange={() => setPrimarySurvey({
                              ...primarySurvey,
                              disability: { ...primarySurvey.disability, respon: av }
                            })}
                          />
                          <span>{av}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Pupil & Reflek Cahaya:</span>
                    <div className="grid grid-cols-2 gap-1 mt-0.5">
                      <select
                        value={primarySurvey.disability.pupil}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, pupil: e.target.value as any }
                        })}
                        className="p-1 bg-white rounded border border-slate-300 font-bold text-[10px]"
                      >
                        <option value="Isokor 3/3">Isokor 3/3</option>
                        <option value="Anisokor">Anisokor</option>
                        <option value="Pin Point">Pin Point</option>
                        <option value="Medriasis">Midriasis</option>
                      </select>
                      <select
                        value={primarySurvey.disability.reflekCahaya}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, reflekCahaya: e.target.value as any }
                        })}
                        className="p-1 bg-white rounded border border-slate-300 font-bold text-[10px]"
                      >
                        <option value="+/+/+">Reflek +/+</option>
                        <option value="+/-">Reflek +/-</option>
                        <option value="-/-">Reflek -/-</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[9px] text-slate-500">Kanan:</span>
                      <input
                        type="text"
                        value={primarySurvey.disability.pupilKanan}
                        onChange={e => setPrimarySurvey({ ...primarySurvey, disability: { ...primarySurvey.disability, pupilKanan: e.target.value } })}
                        className="w-10 p-0.5 border rounded text-center text-[10px] font-bold"
                      />
                      <span className="text-[9px]">mm</span>
                      <span className="text-[9px] text-slate-500 ml-1">Kiri:</span>
                      <input
                        type="text"
                        value={primarySurvey.disability.pupilKiri}
                        onChange={e => setPrimarySurvey({ ...primarySurvey, disability: { ...primarySurvey.disability, pupilKiri: e.target.value } })}
                        className="w-10 p-0.5 border rounded text-center text-[10px] font-bold"
                      />
                      <span className="text-[9px]">mm</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">GCS (E / M / V) & Total:</span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <input
                        type="text"
                        placeholder="E"
                        value={primarySurvey.disability.gcsE}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, gcsE: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center"
                      />
                      <input
                        type="text"
                        placeholder="M"
                        value={primarySurvey.disability.gcsM}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, gcsM: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center"
                      />
                      <input
                        type="text"
                        placeholder="V"
                        value={primarySurvey.disability.gcsV}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, gcsV: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center"
                      />
                      <span className="px-1.5 py-1 bg-purple-200 text-purple-900 rounded font-black text-[10px]">
                        Tot: {parseInt(primarySurvey.disability.gcsE || '4') + parseInt(primarySurvey.disability.gcsM || '6') + parseInt(primarySurvey.disability.gcsV || '5')}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Motorik & Kejang:</span>
                    <div className="grid grid-cols-2 gap-1 mt-0.5">
                      <select
                        value={primarySurvey.disability.motorik}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, motorik: e.target.value as any }
                        })}
                        className="p-1 bg-white rounded border border-slate-300 font-bold text-[10px]"
                      >
                        <option value="Normal">Normal</option>
                        <option value="Lemah kanan">Lemah kanan</option>
                        <option value="Lemah kiri">Lemah kiri</option>
                        <option value="Paralisis">Paralisis</option>
                      </select>
                      <select
                        value={primarySurvey.disability.kejang}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, kejang: e.target.value as any }
                        })}
                        className="p-1 bg-white rounded border border-slate-300 font-bold text-[10px]"
                      >
                        <option value="Tidak">Kejang: Tidak</option>
                        <option value="Ya">Kejang: Ya</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Suhu (°C):</span>
                      <input
                        type="text"
                        value={primarySurvey.exposure.suhu}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          exposure: { ...primarySurvey.exposure, suhu: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center mt-0.5"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">GDS (mg/dL):</span>
                      <input
                        type="text"
                        value={primarySurvey.disability.gulaDarahSewaktu}
                        onChange={e => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, gulaDarahSewaktu: e.target.value }
                        })}
                        className="w-full p-1 bg-white rounded border border-slate-300 font-bold text-center mt-0.5"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* EXPOSURE DETAIL CHECKLIST */}
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-200 space-y-2 mt-3">
                <span className="font-bold text-purple-950 uppercase text-[11px] block">
                  DETAIL PENGKAJIAN EXPOSURE & TRAUMA:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Lokasi Cedera / Jejas:</span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {['Kepala', 'Leher', 'Thoraks', 'Abdomen', 'Pelvis', 'Ekstremitas'].map(ced => (
                        <span key={ced} className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-medium">
                          {ced}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Ruam Kulit:</span>
                    <div className="flex items-center gap-3 mt-1">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="ruam" checked={primarySurvey.exposure.ruam === 'Ya'} onChange={() => setPrimarySurvey({ ...primarySurvey, exposure: { ...primarySurvey.exposure, ruam: 'Ya' } })} />
                        <span>Ya</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="ruam" checked={primarySurvey.exposure.ruam === 'Tidak'} onChange={() => setPrimarySurvey({ ...primarySurvey, exposure: { ...primarySurvey.exposure, ruam: 'Tidak' } })} />
                        <span>Tidak</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Luka Bakar (TBSA %):</span>
                    <input
                      type="text"
                      value={primarySurvey.exposure.lukaBakarTBSA}
                      onChange={e => setPrimarySurvey({ ...primarySurvey, exposure: { ...primarySurvey.exposure, lukaBakarTBSA: e.target.value } })}
                      className="w-24 p-1 bg-white border rounded font-mono font-bold mt-0.5 text-center"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Hipotermia:</span>
                    <div className="flex items-center gap-3 mt-1">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="hipotermia" checked={primarySurvey.exposure.hipotermia === 'Ya'} onChange={() => setPrimarySurvey({ ...primarySurvey, exposure: { ...primarySurvey.exposure, hipotermia: 'Ya' } })} />
                        <span>Ya</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="hipotermia" checked={primarySurvey.exposure.hipotermia === 'Tidak'} onChange={() => setPrimarySurvey({ ...primarySurvey, exposure: { ...primarySurvey.exposure, hipotermia: 'Tidak' } })} />
                        <span>Tidak</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* STRIP TANDA-TANDA VITAL LENGKAP DENGAN MAP SESUAI SPESIFIKASI */}
            <div className="p-3 bg-gradient-to-r from-slate-900 to-rose-950 text-white rounded-2xl shadow-sm flex flex-wrap items-center justify-around gap-2 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">TD</span>
                <strong className="text-white font-mono text-sm">{primarySurvey.circulation.tekananDarah}</strong> <span className="text-[10px] text-slate-300">mmHg</span>
              </div>
              <div className="h-6 w-px bg-slate-700 hidden sm:block" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">MAP</span>
                <strong className="text-amber-400 font-mono text-sm">
                  {Math.round((parseInt(primarySurvey.circulation.tekananDarah.split('/')[0] || '120') + 2 * parseInt(primarySurvey.circulation.tekananDarah.split('/')[1] || '80')) / 3)}
                </strong> <span className="text-[10px] text-slate-300">mmHg</span>
              </div>
              <div className="h-6 w-px bg-slate-700 hidden sm:block" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Nadi (N)</span>
                <strong className="text-emerald-400 font-mono text-sm">{primarySurvey.circulation.nadi}</strong> <span className="text-[10px] text-slate-300">x/m</span>
              </div>
              <div className="h-6 w-px bg-slate-700 hidden sm:block" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">RR (Pernapasan)</span>
                <strong className="text-cyan-400 font-mono text-sm">{primarySurvey.breathing.frekuensiNapas}</strong> <span className="text-[10px] text-slate-300">x/m</span>
              </div>
              <div className="h-6 w-px bg-slate-700 hidden sm:block" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Temp (Suhu)</span>
                <strong className="text-rose-400 font-mono text-sm">{primarySurvey.exposure.suhu}</strong> <span className="text-[10px] text-slate-300">°C</span>
              </div>
              <div className="h-6 w-px bg-slate-700 hidden sm:block" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">SaO2 (Saturasi)</span>
                <strong className="text-blue-400 font-mono text-sm">{primarySurvey.breathing.saturasiO2}</strong> <span className="text-[10px] text-slate-300">%</span>
              </div>
            </div>

            {/* RIWAYAT KESEHATAN (SAMPLE) LENGKAP & RIWAYAT KELUARGA */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b border-slate-200 pb-2">
                <FileText className="w-4 h-4 text-blue-600" />
                RIWAYAT KESEHATAN (METODE SAMPLE) & RIWAYAT KELUARGA
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 block uppercase">S (Signs & Symptoms)</span>
                  <textarea
                    rows={2}
                    value={sample.signsSymptoms}
                    onChange={e => setSample({ ...sample, signsSymptoms: e.target.value })}
                    className="w-full p-1.5 bg-white border rounded text-[11px] font-medium mt-1"
                  />
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 block uppercase">A (Allergy / Riwayat Alergi)</span>
                  <textarea
                    rows={2}
                    value={riwayatAlergiDetail.allergy}
                    onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, allergy: e.target.value })}
                    className="w-full p-1.5 bg-white border rounded text-[11px] font-medium mt-1"
                  />
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 block uppercase">M (Medication / Obat Rutin)</span>
                  <textarea
                    rows={2}
                    value={riwayatAlergiDetail.medication}
                    onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, medication: e.target.value })}
                    className="w-full p-1.5 bg-white border rounded text-[11px] font-medium mt-1"
                  />
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 block uppercase">P (Past Illness / Penyakit Lalu)</span>
                  <textarea
                    rows={2}
                    value={riwayatAlergiDetail.pastIllness}
                    onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, pastIllness: e.target.value })}
                    className="w-full p-1.5 bg-white border rounded text-[11px] font-medium mt-1"
                  />
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 block uppercase">L (Last Meal / Makan Terakhir)</span>
                  <textarea
                    rows={2}
                    value={riwayatAlergiDetail.lastMeal}
                    onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, lastMeal: e.target.value })}
                    className="w-full p-1.5 bg-white border rounded text-[11px] font-medium mt-1"
                  />
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 block uppercase">E (Environment / Events Kejadian)</span>
                  <textarea
                    rows={2}
                    value={riwayatAlergiDetail.environment}
                    onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, environment: e.target.value })}
                    className="w-full p-1.5 bg-white border rounded text-[11px] font-medium mt-1"
                  />
                </div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-700 block uppercase">RIWAYAT KELUARGA:</span>
                <textarea
                  rows={2}
                  value={riwayatKeluarga}
                  onChange={e => setRiwayatKeluarga(e.target.value)}
                  className="w-full p-1.5 bg-white border rounded text-[11px] font-medium mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 2: NYERI (BPS / CPOT / NRS) & PEMERIKSAAN FISIK HEAD TO TOE */}
        {/* ========================================================================= */}
        {activeIgdSubTab === 'skala_klinis_fisik' && (
          <div className="space-y-5 text-xs">
            {/* 2.1 BEHAVIOUR PAIN SCALE (BPS) & INSTRUMEN NYERI SESUAI FORMAT */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-rose-600" />
                  BEHAVIOUR PAIN SCALE (BPS) & PENGKAJIAN NYERI
                </span>
                <span className="font-mono text-[10px] font-bold text-rose-800">
                  Total Skor BPS: {totalBps} ({totalBps > 5 ? 'Pasien Nyeri Perlu Diterapi' : 'Pasien Tidak Nyeri'})
                </span>
              </div>

              {/* Tabel BPS */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                    <tr>
                      <th className="p-2">Penilaian</th>
                      <th className="p-2">Deskripsi Pilihan</th>
                      <th className="p-2 w-28 text-center">Skor Terpilih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Ekspresi Wajah</td>
                      <td className="p-2 text-slate-600">Rileks (1), Tegang partial (2), Tegang (3), Meringis (4)</td>
                      <td className="p-2 text-center">
                        <select
                          value={bpsWajah}
                          onChange={e => setBpsWajah(Number(e.target.value))}
                          className="w-full p-1 bg-slate-50 border rounded font-bold text-center"
                        >
                          <option value={1}>1 - Rileks</option>
                          <option value={2}>2 - Tegang partial</option>
                          <option value={3}>3 - Tegang</option>
                          <option value={4}>4 - Meringis</option>
                        </select>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Ekstremitas Atas</td>
                      <td className="p-2 text-slate-600">Tidak bergerak (1), Menekuk partial (2), Menekuk dgn fleksi jari (3), Retraksi permanen (4)</td>
                      <td className="p-2 text-center">
                        <select
                          value={bpsEkstremitas}
                          onChange={e => setBpsEkstremitas(Number(e.target.value))}
                          className="w-full p-1 bg-slate-50 border rounded font-bold text-center"
                        >
                          <option value={1}>1 - Tidak bergerak</option>
                          <option value={2}>2 - Menekuk partial</option>
                          <option value={3}>3 - Menekuk dgn fleksi jari</option>
                          <option value={4}>4 - Retraksi permanen</option>
                        </select>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Kepatuhan Ventilasi</td>
                      <td className="p-2 text-slate-600">Toleransi baik (1), Batuk tapi sebagian besar toleransi (2), Fighting dgn ventilator (3), Tidak dapat mengontrol (4)</td>
                      <td className="p-2 text-center">
                        <select
                          value={bpsVentilasi}
                          onChange={e => setBpsVentilasi(Number(e.target.value))}
                          className="w-full p-1 bg-slate-50 border rounded font-bold text-center"
                        >
                          <option value={1}>1 - Toleransi baik</option>
                          <option value={2}>2 - Batuk tapi toleransi</option>
                          <option value={3}>3 - Fighting ventilator</option>
                          <option value={4}>4 - Tidak dapat kontrol</option>
                        </select>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Panduan Instrumen Berdasarkan Usia */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-950 space-y-1">
                <span className="font-black uppercase text-[10px] block text-amber-900">
                  PANDUAN SKALA NYERI BERDASARKAN USIA PASIEN:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1 font-medium">
                  <div>&bull; <strong>NPAT:</strong> Usia 0 - 28 hari</div>
                  <div>&bull; <strong>FLACC:</strong> Usia 1 bulan s/d 3 tahun</div>
                  <div>&bull; <strong>WBS (Skala Wajah):</strong> Usia &gt; 3 - 7 tahun / non-kooperatif</div>
                  <div>&bull; <strong>NRS (Skala Angka):</strong> Usia &gt; 7 tahun</div>
                </div>
                <div className="pt-1 text-[10px] font-bold text-amber-800">
                  Kategori NRS: 0 : Tidak Nyeri &bull; 1 - 4 : Nyeri Ringan &bull; 5 - 6 : Nyeri Sedang &bull; 7 - 10 : Nyeri Berat
                </div>
              </div>

              {/* Karakteristik Nyeri Detail & Skala 0-10 */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between border-b pb-1.5 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold">Nyeri:</span>
                    <label className="flex items-center gap-1 cursor-pointer font-bold">
                      <input type="radio" name="nyeriAda" checked={adaNyeri === 'Tidak Ada'} onChange={() => { setAdaNyeri('Tidak Ada'); setSkalaNyeri(0); }} />
                      <span>Tidak</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer font-bold text-rose-700">
                      <input type="radio" name="nyeriAda" checked={adaNyeri === 'Ada'} onChange={() => { setAdaNyeri('Ada'); if (skalaNyeri === 0) setSkalaNyeri(3); }} />
                      <span>Ya, Skala: NRS</span>
                    </label>
                    <div className="flex items-center gap-1.5 ml-2">
                      <span className="text-xs text-slate-500 font-semibold">Ketik (0-10):</span>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={skalaNyeri}
                        onChange={e => {
                          const val = Math.min(10, Math.max(0, parseInt(e.target.value) || 0));
                          setSkalaNyeri(val);
                          setAdaNyeri(val > 0 ? 'Ada' : 'Tidak Ada');
                        }}
                        className="w-14 p-1 text-center font-bold text-sm border-2 border-rose-500 rounded bg-rose-50/50"
                      />
                      <span className="text-xs font-bold text-slate-600">/ 10</span>
                    </div>
                  </div>
                  <span className="font-bold text-rose-700 font-mono text-xs px-2 py-0.5 rounded bg-rose-50 border border-rose-200">
                    {skalaNyeri === 0 ? '0 (Tidak Nyeri)' : skalaNyeri <= 4 ? `${skalaNyeri} (Nyeri Ringan)` : skalaNyeri <= 6 ? `${skalaNyeri} (Nyeri Sedang)` : `${skalaNyeri} (Nyeri Berat)`}
                  </span>
                </div>

                {/* Grid Button 0 - 10 */}
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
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
                          setAdaNyeri(num > 0 ? 'Ada' : 'Tidak Ada');
                        }}
                        className={`py-1.5 text-center text-xs font-black rounded border cursor-pointer transition-all ${
                          skalaNyeri === num
                            ? num === 0
                              ? 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-300'
                              : num <= 4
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Lokasi Nyeri:</span>
                    <input type="text" value={lokasiNyeri} onChange={e => setLokasiNyeri(e.target.value)} className="w-full p-1 border rounded text-[11px] font-medium" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Frekuensi Nyeri:</span>
                    <div className="flex items-center gap-2 mt-1">
                      {['Jarang', 'Hilang timbul', 'Terus'].map(fr => (
                        <label key={fr} className="flex items-center gap-1 cursor-pointer text-[10px]">
                          <input type="radio" name="frekNy" checked={frekuensiNyeri === fr} onChange={() => setFrekuensiNyeri(fr)} />
                          <span>{fr}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Lama Nyeri:</span>
                    <input type="text" value={durasiNyeri} onChange={e => setDurasiNyeri(e.target.value)} className="w-full p-1 border rounded text-[11px] font-medium" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Menjalar:</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="menjalarNy" checked={lokasiNyeri.includes('menjalar')} onChange={() => {}} />
                        <span>Ya, Ke:</span>
                      </label>
                      <input type="text" defaultValue="Lengan kiri & punggung" className="w-full p-0.5 border rounded text-[10px]" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Kualitas Nyeri:</span>
                    <select value={kualitasNyeri} onChange={e => setKualitasNyeri(e.target.value as any)} className="w-full p-1 border rounded text-[11px] font-bold">
                      <option value="Tumpul">Tumpul</option>
                      <option value="Tajam">Tajam</option>
                      <option value="Panas/terbakar">Panas / Terbakar</option>
                      <option value="lain-lain">Lain-lain</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Faktor Pemicu / Memperberat:</span>
                    <input type="text" value={pemicuNyeri} onChange={e => setPemicuNyeri(e.target.value)} className="w-full p-1 border rounded text-[11px] font-medium" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Faktor Pengurang Nyeri:</span>
                    <input type="text" value={peredanNyeri} onChange={e => setPeredanNyeri(e.target.value)} className="w-full p-1 border rounded text-[11px] font-medium" />
                  </div>
                </div>
              </div>
            </div>

            {/* 2.2 CPOT INSTRUMENT (CRITICAL-CARE PAIN OBSERVATION TOOL) */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  CPOT INSTRUMENT (CRITICAL-CARE PAIN OBSERVATION TOOL)
                </span>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 border border-indigo-200">
                  Total Skor CPOT: {totalCpot} (
                  {totalCpot === 0 ? 'Tidak Nyeri' : totalCpot <= 2 ? 'Nyeri Ringan' : totalCpot <= 4 ? 'Nyeri Sedang' : totalCpot <= 6 ? 'Nyeri Berat' : 'Nyeri Sangat Hebat'}
                  )
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">1. Ekspresi Wajah:</span>
                  <select value={cpotWajah} onChange={e => setCpotWajah(Number(e.target.value))} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value={0}>0 - Rileks, netral (Tidak terlihat ketegangan otot)</option>
                    <option value={1}>1 - Tegang (Merengut, menurunkan alis)</option>
                    <option value={2}>2 - Meringis (Mata tertutup rapat, menggigit ETT)</option>
                  </select>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">2. Gerakan Tubuh:</span>
                  <select value={cpotGerakan} onChange={e => setCpotGerakan(Number(e.target.value))} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value={0}>0 - Posisi normal / tidak bergerak</option>
                    <option value={1}>1 - Gerakan perlindungan (Hati-hati menyentuh area nyeri)</option>
                    <option value={2}>2 - Gelisah (Menarik tabung, meronta-ronta)</option>
                  </select>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">3. Kepatuhan Ventilator (Intubasi) / Vokalisasi (Ekstubasi):</span>
                  <select value={cpotVentilator} onChange={e => setCpotVentilator(Number(e.target.value))} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value={0}>0 - Toleran thd ventilator / Berbicara nada normal / tidak ada suara</option>
                    <option value={1}>1 - Batuk tapi toleran / Mendesah, mengerang</option>
                    <option value={2}>2 - Melawan ventilator / Menangis terisak-isak</option>
                  </select>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">4. Ketegangan Otot:</span>
                  <select value={cpotOtot} onChange={e => setCpotOtot(Number(e.target.value))} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value={0}>0 - Rileks (Tidak resisten thd gerakan pasif)</option>
                    <option value={1}>1 - Tegang (Resisten thd gerakan pasif)</option>
                    <option value={2}>2 - Sangat tegang (Resisten kuat thd gerakan pasif)</option>
                  </select>
                </div>
              </div>

              <div className="p-2 bg-indigo-50/50 rounded-lg text-[10px] text-indigo-900 border border-indigo-200 flex flex-wrap gap-3 font-semibold">
                <span>Interpretasi Skor:</span>
                <span>0: Tidak Nyeri</span>
                <span>1-2: Nyeri Ringan</span>
                <span>3-4: Nyeri Sedang</span>
                <span>5-6: Nyeri Berat</span>
                <span>7-8: Nyeri Sangat Hebat</span>
              </div>
            </div>

            {/* 2.3 HEAD TO TOE CHECKLIST ORGAN LENGKAP */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <Stethoscope className="w-4 h-4 text-blue-600" />
                PEMERIKSAAN FISIK HEAD TO TOE (CHECKLIST LENGKAP)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-[11px]">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Kepala:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {['Normal', 'Luka', 'Hematoma', 'Fraktur'].map(opt => (
                      <label key={opt} className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" defaultChecked={opt === 'Normal'} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  <input type="text" placeholder="Catatan kepala..." className="w-full p-1 border rounded text-[10px] mt-1" defaultValue="Tidak ada luka/fraktur" />
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Mata:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {['Pupil isokor', 'Anisokor', 'Perdarahan', 'Gangguan Penglihatan'].map(opt => (
                      <label key={opt} className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" defaultChecked={opt === 'Pupil isokor'} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Telinga & Hidung:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {['Telinga Normal', 'Otorrhea', 'Hidung Normal', 'Rhinorrhea', 'Epistaksis'].map(opt => (
                      <label key={opt} className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" defaultChecked={opt.includes('Normal')} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Mulut & Leher:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {['Mulut Normal', 'Trauma', 'Gigi patah', 'Leher Normal', 'JVP Meningkat', 'Deviasi Trakea'].map(opt => (
                      <label key={opt} className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" defaultChecked={opt.includes('Normal')} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Thoraks:</span>
                  <div className="text-[10px] space-y-0.5 mt-1">
                    <div>Inspeksi: &bull; Simetris &bull; Asimetris</div>
                    <div>Palpasi: &bull; Nyeri &bull; Krepitasi</div>
                    <div>Perkusi: &bull; Sonor &bull; Pekak</div>
                    <div>Auskultasi: &bull; Normal &bull; Wheezing &bull; Ronki</div>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Abdomen:</span>
                  <div className="text-[10px] space-y-0.5 mt-1">
                    <div>Inspeksi: &bull; Datar &bull; Distensi</div>
                    <div>Palpasi: &bull; Lunak &bull; Defans &bull; Nyeri tekan</div>
                    <div>Perkusi: &bull; Timpani &bull; Pekak</div>
                    <div>Auskultasi: &bull; Normal &bull; Hipoaktif</div>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Pelvis & Genitalia:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {['Pelvis Stabil', 'Tidak stabil', 'Genitalia Normal', 'Perdarahan', 'Trauma'].map(opt => (
                      <label key={opt} className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" defaultChecked={opt.includes('Stabil') || opt.includes('Normal')} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Ekstremitas:</span>
                  <div className="text-[10px] space-y-0.5 mt-1">
                    <div>Kekuatan Otot: Kanan 5/5, Kiri 5/5</div>
                    <div>Fraktur: Tidak &bull; Deformitas: Tidak</div>
                    <div>Edema: Tidak &bull; Nadi Perifer: Teraba</div>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700 block">Kulit / Integumen:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {['Utuh', 'Luka', 'Laserasi', 'Abrasi', 'Dekubitus'].map(opt => (
                      <label key={opt} className="flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" defaultChecked={opt === 'Utuh'} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 2.4 DESKRIPSI PEMERIKSAAN FISIK LENGKAP CONTOH FORMAT */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                DESKRIPSI PEMERIKSAAN FISIK TERINCI (CONTOH FORMAT LENGKAP)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[11px]">
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 uppercase block">Kepala:</span>
                  <textarea rows={3} value={headToeDetails.kepala} onChange={e => setHeadToeDetails({ ...headToeDetails, kepala: e.target.value })} className="w-full p-1 border rounded text-[10px] mt-1" />
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 uppercase block">Wajah & Leher:</span>
                  <textarea rows={3} value={`${headToeDetails.wajah}\n${headToeDetails.leher}`} onChange={e => setHeadToeDetails({ ...headToeDetails, wajah: e.target.value })} className="w-full p-1 border rounded text-[10px] mt-1" />
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 uppercase block">Thorax (Jantung):</span>
                  <textarea rows={3} value={`Inspeksi: ${headToeDetails.thoraxJantungInspeksi}\nPalpasi: ${headToeDetails.thoraxJantungPalpasi}\nPerkusi: ${headToeDetails.thoraxJantungPerkusi}\nAuskultasi: ${headToeDetails.thoraxJantungAuskultasi}`} onChange={() => {}} className="w-full p-1 border rounded text-[10px] mt-1" />
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 uppercase block">Thorax (Pulmonal):</span>
                  <textarea rows={3} value={`Inspeksi: ${headToeDetails.thoraxPulmonalInspeksi}\nPalpasi: ${headToeDetails.thoraxPulmonalPalpasi}\nPerkusi: ${headToeDetails.thoraxPulmonalPerkusi}\nAuskultasi: ${headToeDetails.thoraxPulmonalAuskultasi}`} onChange={() => {}} className="w-full p-1 border rounded text-[10px] mt-1" />
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 uppercase block">Abdomen:</span>
                  <textarea rows={3} value={`Inspeksi: ${headToeDetails.abdomenInspeksi}\nAuskultasi: ${headToeDetails.abdomenAuskultasi}\nPerkusi: ${headToeDetails.abdomenPerkusi}\nPalpasi: ${headToeDetails.abdomenPalpasi}`} onChange={() => {}} className="w-full p-1 border rounded text-[10px] mt-1" />
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-blue-800 uppercase block">Ekstremitas & Urogenital:</span>
                  <textarea rows={3} value={`Ekstremitas: ${headToeDetails.ekstremitas}\nUrogenital: ${headToeDetails.urogenital}`} onChange={() => {}} className="w-full p-1 border rounded text-[10px] mt-1" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 3: PSIKOLOGIS, SOSIAL, EKONOMI, SPIRITUAL & FUNGSIONAL */}
        {/* ========================================================================= */}
        {activeIgdSubTab === 'psikososial_fungsional' && (
          <div className="space-y-5 text-xs">
            {/* 3.1 KONDISI PSIKOLOGIS */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <HeartPulse className="w-4 h-4 text-rose-600" />
                PENGKAJIAN KONDISI PSIKOLOGIS PASIEN
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[11px]">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">Masalah Perkawinan:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="masPerk" checked={kondisiPsikologis.masalahPerkawinan === 'Tidak ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, masalahPerkawinan: 'Tidak ada' })} />
                      <span>Tidak ada</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="masPerk" checked={kondisiPsikologis.masalahPerkawinan === 'Ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, masalahPerkawinan: 'Ada' })} />
                      <span>Ada</span>
                    </label>
                  </div>
                  {kondisiPsikologis.masalahPerkawinan === 'Ada' && (
                    <input type="text" placeholder="Cerai/istri baru/lainnya..." value={kondisiPsikologis.masalahPerkawinanKet} onChange={e => setKondisiPsikologis({ ...kondisiPsikologis, masalahPerkawinanKet: e.target.value })} className="w-full p-1 border rounded text-[10px] mt-1" />
                  )}
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">Mengalami Kekerasan Fisik:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="kekFis" checked={kondisiPsikologis.mengalamiKekerasanFisik === 'Tidak ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, mengalamiKekerasanFisik: 'Tidak ada' })} />
                      <span>Tidak ada</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="kekFis" checked={kondisiPsikologis.mengalamiKekerasanFisik === 'Ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, mengalamiKekerasanFisik: 'Ada' })} />
                      <span>Ada</span>
                    </label>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">Mencederai Diri / Orang Lain:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="cideraDiri" checked={kondisiPsikologis.mencederaiDiri === 'Tidak pernah'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, mencederaiDiri: 'Tidak pernah' })} />
                      <span>Tidak pernah</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="cideraDiri" checked={kondisiPsikologis.mencederaiDiri === 'Pernah'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, mencederaiDiri: 'Pernah' })} />
                      <span>Pernah</span>
                    </label>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">Trauma Dalam Kehidupan:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="traumaHdp" checked={kondisiPsikologis.traumaKehidupan === 'Tidak ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, traumaKehidupan: 'Tidak ada' })} />
                      <span>Tidak ada</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="traumaHdp" checked={kondisiPsikologis.traumaKehidupan === 'Ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, traumaKehidupan: 'Ada' })} />
                      <span>Ada</span>
                    </label>
                  </div>
                  {kondisiPsikologis.traumaKehidupan === 'Ada' && (
                    <input type="text" placeholder="Jelaskan trauma..." value={kondisiPsikologis.traumaKehidupanKet} onChange={e => setKondisiPsikologis({ ...kondisiPsikologis, traumaKehidupanKet: e.target.value })} className="w-full p-1 border rounded text-[10px] mt-1" />
                  )}
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">Gangguan Tidur:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="gangTidur" checked={kondisiPsikologis.gangguanTidur === 'Tidak ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, gangguanTidur: 'Tidak ada' })} />
                      <span>Tidak ada</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="gangTidur" checked={kondisiPsikologis.gangguanTidur === 'Ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, gangguanTidur: 'Ada' })} />
                      <span>Ada</span>
                    </label>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block">Konsultasi Psikologi / Psikiater:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="konsulPsikolog" checked={kondisiPsikologis.konsultasiPsikologi === 'Tidak ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, konsultasiPsikologi: 'Tidak ada' })} />
                      <span>Tidak ada</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="konsulPsikolog" checked={kondisiPsikologis.konsultasiPsikologi === 'Ada'} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, konsultasiPsikologi: 'Ada' })} />
                      <span>Ada</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* 3.2 SOSIAL, EKONOMI DAN SPIRITUAL */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b pb-2">
                <UserCheck className="w-4 h-4 text-blue-600" />
                SOSIAL, EKONOMI DAN SPIRITUAL
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Status Pernikahan:</span>
                  <select value={sosialEkonomiSpiritual.statusPernikahan} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, statusPernikahan: e.target.value as any })} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value="Single">Single</option>
                    <option value="Menikah">Menikah</option>
                    <option value="Bercerai">Bercerai</option>
                    <option value="Janda/duda">Janda / Duda</option>
                  </select>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Anak:</span>
                  <div className="flex items-center gap-1 mt-1">
                    <select value={sosialEkonomiSpiritual.anak} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, anak: e.target.value as any })} className="p-1 bg-white border rounded font-semibold">
                      <option value="Tidak ada">Tidak ada</option>
                      <option value="Ada">Ada</option>
                    </select>
                    {sosialEkonomiSpiritual.anak === 'Ada' && (
                      <input type="text" placeholder="Jumlah anak..." value={sosialEkonomiSpiritual.jumlahAnak} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, jumlahAnak: e.target.value })} className="w-full p-1 bg-white border rounded" />
                    )}
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Pendidikan Terakhir:</span>
                  <select value={sosialEkonomiSpiritual.pendidikanTerakhir} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, pendidikanTerakhir: e.target.value as any })} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                    <option value="Akademi">Akademi</option>
                    <option value="Sarjana">Sarjana</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Warganegara:</span>
                  <div className="flex items-center gap-3 mt-1.5 font-bold">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="wn" checked={sosialEkonomiSpiritual.warganegara === 'WNI'} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, warganegara: 'WNI' })} />
                      <span>WNI</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="wn" checked={sosialEkonomiSpiritual.warganegara === 'WNA'} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, warganegara: 'WNA' })} />
                      <span>WNA</span>
                    </label>
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Pekerjaan:</span>
                  <select value={sosialEkonomiSpiritual.pekerjaan} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, pekerjaan: e.target.value as any })} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value="PNS">PNS</option>
                    <option value="Swasta">Swasta</option>
                    <option value="TNI/Polri">TNI / Polri</option>
                    <option value="Tidak Bekerja">Tidak Bekerja</option>
                  </select>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Pembiayaan Kesehatan:</span>
                  <select value={sosialEkonomiSpiritual.pembiayaanKesehatan} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, pembiayaanKesehatan: e.target.value as any })} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value="Biaya sendiri">Biaya Sendiri</option>
                    <option value="Asuransi">Asuransi (BPJS / Swasta)</option>
                    <option value="Perusahaan">Perusahaan</option>
                  </select>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Tinggal Bersama:</span>
                  <select value={sosialEkonomiSpiritual.tinggalBersama} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, tinggalBersama: e.target.value as any })} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value="Suami/istri">Suami / Istri</option>
                    <option value="Anak">Anak</option>
                    <option value="Orang tua">Orang Tua</option>
                    <option value="Sendiri">Sendiri</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Agama:</span>
                  <select value={sosialEkonomiSpiritual.agama} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, agama: e.target.value as any })} className="w-full p-1 bg-white border rounded font-semibold mt-1">
                    <option value="Islam">Islam</option>
                    <option value="Kristen">Kristen</option>
                    <option value="Katolik">Katolik</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Budha">Budha</option>
                    <option value="Kong Hu Cu">Kong Hu Cu</option>
                    <option value="Lain">Lain-lain</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Kebiasaan:</span>
                  <input type="text" value={sosialEkonomiSpiritual.kebiasaanKet} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, kebiasaanKet: e.target.value })} className="w-full p-1 bg-white border rounded text-[10px] mt-1" />
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Perlu Rohaniawan:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <select value={sosialEkonomiSpiritual.perluRohaniawan} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, perluRohaniawan: e.target.value as any })} className="p-1 bg-white border rounded font-semibold">
                      <option value="Tidak">Tidak</option>
                      <option value="Ya">Ya</option>
                    </select>
                    <input type="text" placeholder="Jelaskan..." value={sosialEkonomiSpiritual.perluRohaniawanKet} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, perluRohaniawanKet: e.target.value })} className="w-full p-1 bg-white border rounded text-[10px]" />
                  </div>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Suku:</span>
                  <input type="text" value={sosialEkonomiSpiritual.suku} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, suku: e.target.value })} className="w-full p-1 bg-white border rounded text-[10px] mt-1" />
                </div>
              </div>
            </div>

            {/* 3.3 ASSESSMENT FUNGSIONAL (BARTHEL INDEKS - 10 FUNGSI) */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-emerald-600" />
                  ASSESSMENT FUNGSIONAL (BARTHEL INDEKS)
                </span>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Total Skor: {totalBarthelIgd} (
                  {totalBarthelIgd === 20 ? 'Mandiri' : totalBarthelIgd >= 12 ? 'Ketergantungan Ringan' : totalBarthelIgd >= 9 ? 'Ketergantungan Sedang' : totalBarthelIgd >= 5 ? 'Ketergantungan Berat' : 'Ketergantungan Total'}
                  )
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div className="space-y-2">
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>1. Mengontrol BAB:</span>
                    <select value={barthelBab} onChange={e => setBarthelBab(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Inkontinen / tidak teratur</option>
                      <option value={1}>1 - Kadang inkontinen (1x/minggu)</option>
                      <option value={2}>2 - Kontinen teratur</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>2. Mengontrol BAK:</span>
                    <select value={barthelBak} onChange={e => setBarthelBak(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Inkontinen / pakai kateter</option>
                      <option value={1}>1 - Kadang inkontinen (max 1x24 jam)</option>
                      <option value={2}>2 - Mandiri</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>3. Membersihkan Diri:</span>
                    <select value={barthelDiri} onChange={e => setBarthelDiri(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Butuh pertolongan orang lain</option>
                      <option value={1}>1 - Mandiri</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>4. Penggunaan Toilet:</span>
                    <select value={barthelToilet} onChange={e => setBarthelToilet(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Tergantung pertolongan orang</option>
                      <option value={1}>1 - Perlu pertolongan sebagian</option>
                      <option value={2}>2 - Mandiri</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>5. Makan:</span>
                    <select value={barthelMakan} onChange={e => setBarthelMakan(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Tidak mampu</option>
                      <option value={1}>1 - Perlu bantuan memotong</option>
                      <option value={2}>2 - Mandiri</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>6. Berpindah Tempat (Tidur ke Duduk):</span>
                    <select value={barthelPindah} onChange={e => setBarthelPindah(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Tidak mampu</option>
                      <option value={1}>1 - Perlu bantuan 2 orang</option>
                      <option value={2}>2 - Bantuan minimal 1 orang</option>
                      <option value={3}>3 - Mandiri</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>7. Mobilisasi / Berjalan:</span>
                    <select value={barthelMobil} onChange={e => setBarthelMobil(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Tidak mampu</option>
                      <option value={1}>1 - Kursi roda</option>
                      <option value={2}>2 - Bantuan 1 orang</option>
                      <option value={3}>3 - Mandiri</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>8. Berpakaian:</span>
                    <select value={barthelBaju} onChange={e => setBarthelBaju(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Tergantung orang lain</option>
                      <option value={1}>1 - Sebagian dibantu</option>
                      <option value={2}>2 - Mandiri</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>9. Naik Turun Tangga:</span>
                    <select value={barthelTangga} onChange={e => setBarthelTangga(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Tidak mampu</option>
                      <option value={1}>1 - Butuh pertolongan</option>
                      <option value={2}>2 - Mandiri</option>
                    </select>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border flex items-center justify-between">
                    <span>10. Mandi:</span>
                    <select value={barthelMandi} onChange={e => setBarthelMandi(Number(e.target.value))} className="p-1 bg-white border rounded font-semibold text-[10px]">
                      <option value={0}>0 - Tergantung orang lain</option>
                      <option value={1}>1 - Mandiri</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* 3.4 PENAPISAN KULIT (SKALA NORTON) & EWS & SKRINING NUTRISI MST */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* SKALA NORTON */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between border-b pb-1.5">
                  <span className="font-bold text-slate-900 uppercase text-[11px]">PENAPISAN KULIT (SKALA NORTON):</span>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                    Skor: {totalNorton} ({totalNorton < 10 ? 'Risiko Sangat Tinggi' : totalNorton <= 14 ? 'Risiko Tinggi' : totalNorton <= 18 ? 'Risiko Sedang' : 'Risiko Rendah'})
                  </span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between items-center">
                    <span>Kondisi Fisik:</span>
                    <select value={nortonFisik} onChange={e => setNortonFisik(Number(e.target.value))} className="p-0.5 border rounded font-semibold">
                      <option value={4}>4 - Bagus</option>
                      <option value={3}>3 - Kurang</option>
                      <option value={2}>2 - Jelek</option>
                      <option value={1}>1 - Sangat Jelek</option>
                    </select>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Kondisi Mental:</span>
                    <select value={nortonMental} onChange={e => setNortonMental(Number(e.target.value))} className="p-0.5 border rounded font-semibold">
                      <option value={4}>4 - Sadar</option>
                      <option value={3}>3 - Apatis</option>
                      <option value={2}>2 - Bingung</option>
                      <option value={1}>1 - Stupor</option>
                    </select>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Aktifitas:</span>
                    <select value={nortonAktifitas} onChange={e => setNortonAktifitas(Number(e.target.value))} className="p-0.5 border rounded font-semibold">
                      <option value={4}>4 - Mobilisasi baik</option>
                      <option value={3}>3 - Berpindah dgn bantuan</option>
                      <option value={2}>2 - Kursi roda</option>
                      <option value={1}>1 - Brankar</option>
                    </select>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Mobilisasi:</span>
                    <select value={nortonMobilisasi} onChange={e => setNortonMobilisasi(Number(e.target.value))} className="p-0.5 border rounded font-semibold">
                      <option value={4}>4 - Bebas</option>
                      <option value={3}>3 - Ada keterbatasan</option>
                      <option value={2}>2 - Sangat terbatas</option>
                      <option value={1}>1 - Tidak bisa bergerak</option>
                    </select>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Gangguan Perkemihan:</span>
                    <select value={nortonPerkemihan} onChange={e => setNortonPerkemihan(Number(e.target.value))} className="p-0.5 border rounded font-semibold">
                      <option value={4}>4 - Tidak ada gangguan</option>
                      <option value={3}>3 - Hilang timbul</option>
                      <option value={2}>2 - Frekuensi urin</option>
                      <option value={1}>1 - Besar</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SKRINING NUTRISI MST */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between border-b pb-1.5">
                  <span className="font-bold text-slate-900 uppercase text-[11px]">SKRINING NUTRISI DENGAN MST:</span>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                    MST: {totalMstIgd} ({totalMstIgd <= 1 ? 'Risiko Rendah' : totalMstIgd <= 3 ? 'Risiko Sedang' : 'Risiko Tinggi'})
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div>
                    <span className="text-slate-500 font-bold block">BB Sekarang (kg):</span>
                    <input type="text" value={mstBbSekarang} onChange={e => setMstBbSekarang(e.target.value)} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold block">BB Biasanya (kg):</span>
                    <input type="text" value={mstBbBiasanya} onChange={e => setMstBbBiasanya(e.target.value)} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold block">Tinggi Badan (cm):</span>
                    <input type="text" value={mstTb} onChange={e => setMstTb(e.target.value)} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div>
                    <span className="text-slate-700 block font-semibold">1. Penurunan BB tanpa direncanakan?</span>
                    <select value={mstTurunBb} onChange={e => setMstTurunBb(Number(e.target.value))} className="w-full p-1 border rounded text-[10px] mt-0.5">
                      <option value={0}>Tidak (0)</option>
                      <option value={1}>Ya, 1 - 5 kg (1)</option>
                      <option value={2}>Ya, 6 - 10 kg (2)</option>
                      <option value={3}>Ya, 11 - 15 kg (3)</option>
                      <option value={4}>Ya, &gt; 15 kg (4)</option>
                      <option value={2}>Tidak yakin (2)</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-700 block font-semibold">2. Nafsu makan berkurang?</span>
                    <select value={mstNafsuMakan} onChange={e => setMstNafsuMakan(Number(e.target.value))} className="w-full p-1 border rounded text-[10px] mt-0.5">
                      <option value={0}>Tidak (0)</option>
                      <option value={1}>Ya (1)</option>
                    </select>
                  </div>
                </div>
                <div className="p-2 bg-blue-50 rounded text-[10px] text-blue-900 border border-blue-200">
                  * Catatan: Pasien berisiko tinggi (MST 4-5) dengan penyakit kronis dirujuk ke ahli gizi.
                </div>
              </div>
            </div>

            {/* EARLY WARNING SCORE (EWS) KEDARURATAN */}
            <div className="p-4 bg-white rounded-2xl border-2 border-amber-300 space-y-3">
              <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                <span className="font-black text-amber-950 uppercase text-xs flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-amber-600" />
                  EARLY WARNING SYSTEM (EWS) KEDARURATAN
                </span>
                <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                  Total Skor EWS: {totalEws} ({totalEws >= 7 ? 'Risiko Tinggi (Merah/Hitam)' : totalEws >= 5 ? 'Medium (Orange)' : totalEws >= 1 ? 'Rendah (Kuning)' : 'Stabil (0)'})
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-[10px]">
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">Usia</span>
                  <div className="font-bold text-slate-800 mt-1">{ewsUsia === 3 ? '> 65 th (+3)' : '< 65 th (0)'}</div>
                </div>
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">RR</span>
                  <div className="font-bold text-blue-700 mt-1">{primarySurvey.breathing.frekuensiNapas} x/mnt</div>
                </div>
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">SaO2</span>
                  <div className="font-bold text-blue-700 mt-1">{primarySurvey.breathing.saturasiO2}%</div>
                </div>
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">O2 Suplemen</span>
                  <div className="font-bold text-slate-800 mt-1">Nasal Kanul</div>
                </div>
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">TD Sistolik</span>
                  <div className="font-bold text-slate-800 mt-1">{primarySurvey.circulation.tekananDarah.split('/')[0]} mmHg</div>
                </div>
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">Nadi</span>
                  <div className="font-bold text-slate-800 mt-1">{primarySurvey.circulation.nadi} x/mnt</div>
                </div>
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">Kesadaran</span>
                  <div className="font-bold text-emerald-700 mt-1">{primarySurvey.disability.respon}</div>
                </div>
                <div className="p-2 bg-slate-50 rounded border text-center">
                  <span className="text-slate-500 font-bold block">Suhu</span>
                  <div className="font-bold text-slate-800 mt-1">{primarySurvey.exposure.suhu}°C</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 4: PENUNJANG, TERAPI & INFORMED CONSENT */}
        {/* ========================================================================= */}
        {activeIgdSubTab === 'penunjang_terapi' && (
          <div className="space-y-5 text-xs">
            {/* 4.1 DATA PENUNJANG LABORATORIUM DARAH RUTIN, HITUNG JENIS, INDEX ERITROSIT & KIMIA KLINIK */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  DATA PENUNJANG: LABORATORIUM HEMATOLOGI, HITUNG JENIS, INDEX & KIMIA KLINIK
                </span>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                  Laboratorium IGD Cito
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* 1. Darah Rutin */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                  <div className="bg-slate-100 p-2 font-bold text-slate-800 text-[11px] border-b border-slate-200 flex items-center justify-between">
                    <span>1. Darah Rutin & Biomarker Jantung</span>
                    <span className="text-[10px] text-slate-500 font-normal">Normal Range</span>
                  </div>
                  <div className="overflow-x-auto max-h-56">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-white text-slate-600 uppercase text-[10px] border-b border-slate-200 sticky top-0">
                        <tr>
                          <th className="p-1.5">Pemeriksaan</th>
                          <th className="p-1.5">Nilai Normal</th>
                          <th className="p-1.5">Hasil</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {labDarahRutin.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-1.5 font-medium">{item.pemeriksaan}</td>
                            <td className="p-1.5 text-slate-500 font-mono text-[10px]">{item.hasilNormal}</td>
                            <td className="p-1.5 font-bold font-mono text-blue-900">{item.hasil}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. Hitung Jenis & Index Eritrosit */}
                <div className="space-y-3">
                  {/* Hitung Jenis */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <div className="bg-slate-100 p-2 font-bold text-slate-800 text-[11px] border-b border-slate-200 flex items-center justify-between">
                      <span>2. Hitung Jenis (Diff Count)</span>
                      <span className="text-[10px] text-slate-500 font-normal">Eosinofil, Basofil, Batang, Segmen, Limfosit, Monosit</span>
                    </div>
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                        <tr>
                          <th className="p-1.5">Pemeriksaan</th>
                          <th className="p-1.5">Nilai Normal</th>
                          <th className="p-1.5">Hasil</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {hitungJenis.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-1.5 font-medium">{item.pemeriksaan}</td>
                            <td className="p-1.5 text-slate-500 font-mono text-[10px]">{item.hasilNormal}</td>
                            <td className="p-1.5 font-bold font-mono text-emerald-800">{item.hasil}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Index Eritrosit */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <div className="bg-slate-100 p-2 font-bold text-slate-800 text-[11px] border-b border-slate-200">
                      <span>3. Index Eritrosit (MCV, MCH, MCHC)</span>
                    </div>
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                        <tr>
                          <th className="p-1.5">Pemeriksaan</th>
                          <th className="p-1.5">Nilai Normal</th>
                          <th className="p-1.5">Hasil</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {indexEritrosit.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-1.5 font-medium">{item.pemeriksaan}</td>
                            <td className="p-1.5 text-slate-500 font-mono text-[10px]">{item.hasilNormal}</td>
                            <td className="p-1.5 font-bold font-mono text-purple-800">{item.hasil}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* 4. Kimia Klinik & AGD */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
                {/* Kimia Klinik */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  <div className="bg-slate-100 p-2 font-bold text-slate-800 text-[11px] border-b border-slate-200">
                    <span>4. Kimia Klinik (Elektrolit: Na, K, Ca++, Mg)</span>
                  </div>
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="p-1.5">Pemeriksaan</th>
                        <th className="p-1.5">Nilai Normal</th>
                        <th className="p-1.5">Hasil</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {kimiaKlinik.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-1.5 font-medium">{item.pemeriksaan}</td>
                          <td className="p-1.5 text-slate-500 font-mono text-[10px]">{item.hasilNormal}</td>
                          <td className="p-1.5 font-bold font-mono text-blue-900">{item.hasil}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Analisa Gas Darah (AGD) */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  <div className="bg-slate-100 p-2 font-bold text-slate-800 text-[11px] border-b border-slate-200 flex items-center justify-between">
                    <span>5. Analisa Gas Darah (AGD)</span>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Status: Terkompensasi</span>
                  </div>
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="p-1.5">Parameter</th>
                        <th className="p-1.5">Hasil</th>
                        <th className="p-1.5">Nilai Normal</th>
                        <th className="p-1.5">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analisaGasDarah.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-1.5 font-medium">{item.parameter}</td>
                          <td className="p-1.5 font-bold font-mono text-emerald-800">{item.hasil}</td>
                          <td className="p-1.5 text-slate-500 font-mono text-[10px]">{item.hasilNormal}</td>
                          <td className="p-1.5 font-bold text-[10px] text-slate-700">{item.keterangan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pemeriksaan EKG 12 Lead */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <span className="text-[11px] font-bold text-slate-800 uppercase flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-rose-600" />
                  Hasil Pemeriksaan & Interpretasi EKG 12 Lead Cito:
                </span>
                <textarea
                  rows={2}
                  value={hasilEkg}
                  onChange={e => setHasilEkg(e.target.value)}
                  className="w-full p-2 bg-white rounded-lg border border-slate-300 font-mono text-[11px] font-bold text-rose-900"
                />
              </div>
            </div>

            {/* 4.2 TERAPI & PENATALAKSANAAN YANG SUDAH DILAKUKAN DI IGD */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4 text-rose-600" />
                  TERAPI YANG SUDAH DILAKUKAN DI IGD (OBAT, CAIRAN & TINDAKAN)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setObatList([
                      ...obatList,
                      {
                        nama: '',
                        dosis: '',
                        waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                      }
                    ]);
                  }}
                  className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-sm print:hidden"
                >
                  <Plus className="w-3 h-3" />
                  + Tambah Terapi
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-2 w-8">No</th>
                      <th className="p-2">Nama Obat / Terapi</th>
                      <th className="p-2">Dosis & Cara Pemberian</th>
                      <th className="p-2">Waktu Pemberian di IGD</th>
                      <th className="p-2 w-12 text-center print:hidden">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {obatList.map((ob, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-mono font-bold text-slate-400">{idx + 1}</td>
                        <td className="p-2 font-bold text-slate-900">{ob.nama}</td>
                        <td className="p-2 text-slate-600 font-medium">{ob.dosis}</td>
                        <td className="p-2 font-mono text-blue-700 font-semibold">{ob.waktu}</td>
                        <td className="p-2 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => setObatList(obatList.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                            title="Hapus Terapi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4.3 DIAGNOSIS DOKTER DPJP & INFORMED CONSENT TINDAKAN */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900 uppercase text-[11px] block">Diagnosis Dokter DPJP & Koding Medis:</span>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Diagnosis Masuk / Kerja:</span>
                  <input
                    type="text"
                    value={diagnosisMasuk}
                    onChange={e => setDiagnosisMasuk(e.target.value)}
                    className="w-full p-1.5 bg-white rounded border border-slate-300 font-bold text-blue-900"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Koding ICD-10 Utama:</span>
                  <input
                    type="text"
                    value={icd10}
                    onChange={e => setIcd10(e.target.value)}
                    className="w-full p-1.5 bg-white rounded border border-slate-300 font-mono font-bold text-emerald-800"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Koding Prosedur ICD-9-CM:</span>
                  <input
                    type="text"
                    value={icd9}
                    onChange={e => setIcd9(e.target.value)}
                    className="w-full p-1.5 bg-white rounded border border-slate-300 font-mono font-bold text-cyan-800"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900 uppercase text-[11px] block">Persetujuan Tindakan Gawat Darurat (Informed Consent):</span>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Tindakan Medik:</span>
                  <input
                    type="text"
                    value={informedConsent.tindakan}
                    onChange={e => setInformedConsent({ ...informedConsent, tindakan: e.target.value })}
                    className="w-full p-1.5 bg-white rounded border border-slate-300 font-medium"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Pemberi Persetujuan:</span>
                    <input
                      type="text"
                      value={informedConsent.namaKeluarga}
                      onChange={e => setInformedConsent({ ...informedConsent, namaKeluarga: e.target.value })}
                      className="w-full p-1.5 bg-white rounded border border-slate-300 font-medium"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Status Pernyataan:</span>
                    <select
                      value={informedConsent.status}
                      onChange={e => setInformedConsent({ ...informedConsent, status: e.target.value as any })}
                      className="w-full p-1.5 bg-white rounded border border-slate-300 font-bold text-emerald-700"
                    >
                      <option value="Setuju">SETUJU DILAKUKAN TINDAKAN</option>
                      <option value="Menolak">MENOLAK TINDAKAN</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-TAB 5: RENCANA & CATATAN ASUHAN KEPERAWATAN IGD (DATA FOKUS, PES, INTERVENSI, SOAP) */}
        {/* ========================================================================= */}
        {activeIgdSubTab === 'askep_igd' && (
          <div className="space-y-6 text-xs">
            {/* 5.1 DATA FOKUS (SUBYEKTIF & OBYEKTIF) */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5 border-b border-slate-200 pb-2">
                <FileText className="w-4 h-4 text-purple-600" />
                DATA FOKUS KEPERAWATAN GAWAT DARURAT
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-200 space-y-1">
                  <span className="font-bold text-purple-950 uppercase text-[11px] block">Data Subyektif:</span>
                  <textarea
                    rows={4}
                    value={dataFokusSubyektif}
                    onChange={e => setDataFokusSubyektif(e.target.value)}
                    className="w-full p-2 bg-white rounded-lg border border-purple-200 font-medium text-[11px]"
                  />
                </div>
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 space-y-1">
                  <span className="font-bold text-blue-950 uppercase text-[11px] block">Data Obyektif:</span>
                  <textarea
                    rows={4}
                    value={dataFokusObyektif}
                    onChange={e => setDataFokusObyektif(e.target.value)}
                    className="w-full p-2 bg-white rounded-lg border border-blue-200 font-medium text-[11px]"
                  />
                </div>
              </div>
            </div>

            {/* 5.2 ANALISA DATA KEPERAWATAN SESUAI FORMAT RESMI */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  ANALISA DATA KEPERAWATAN GAWAT DARURAT
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAnalisaDataList([
                      ...analisaDataList,
                      {
                        no: analisaDataList.length + 1,
                        symptom: '',
                        etiology: '',
                        problem: ''
                      }
                    ]);
                  }}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-sm print:hidden"
                >
                  <Plus className="w-3 h-3" />
                  + Tambah Analisa Data
                </button>
              </div>

              {/* Client Header Info Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Nama Klien:</span>
                  <span className="font-bold text-slate-900">{patient.name}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Ruangan / No. Bed:</span>
                  <span className="font-bold text-slate-800">IGD / Bed 01</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Umur:</span>
                  <span className="font-bold text-slate-800">{patient.age || '48'} Tahun</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Diagnosa Medis:</span>
                  <span className="font-bold text-blue-900 truncate block">{diagnosisMasuk}</span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-2 w-8">NO</th>
                      <th className="p-2">SYMPTOM (DATA SUBYEKTIF & OBYEKTIF)</th>
                      <th className="p-2">ETIOLOGY (PENYEBAB)</th>
                      <th className="p-2">PROBLEM (MASALAH)</th>
                      <th className="p-2 w-10 text-center print:hidden">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {analisaDataList.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-bold font-mono">{idx + 1}</td>
                        <td className="p-2 font-medium">{item.symptom}</td>
                        <td className="p-2 text-slate-600">{item.etiology}</td>
                        <td className="p-2 font-bold text-purple-900">{item.problem}</td>
                        <td className="p-2 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => setAnalisaDataList(analisaDataList.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5.3 DIAGNOSA KEPERAWATAN SESUAI FORMAT RESMI */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-purple-600" />
                  DIAGNOSA KEPERAWATAN
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDiagnosaKeperawatanList([
                      ...diagnosaKeperawatanList,
                      {
                        no: diagnosaKeperawatanList.length + 1,
                        diagnosa: '',
                        namaJelas: user?.name || 'Ns. Ratna Dewi, S.Kep'
                      }
                    ]);
                  }}
                  className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-sm print:hidden"
                >
                  <Plus className="w-3 h-3" />
                  + Tambah Diagnosa
                </button>
              </div>

              {/* Client Header Info Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Nama Klien:</span>
                  <span className="font-bold text-slate-900">{patient.name}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Ruangan / No. Bed:</span>
                  <span className="font-bold text-slate-800">IGD / Bed 01</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Umur:</span>
                  <span className="font-bold text-slate-800">{patient.age || '48'} Tahun</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Diagnosa Medis:</span>
                  <span className="font-bold text-blue-900 truncate block">{diagnosisMasuk}</span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-2 w-8">NO</th>
                      <th className="p-2">DIAGNOSA KEPERAWATAN</th>
                      <th className="p-2 w-48">NAMA JELAS</th>
                      <th className="p-2 w-10 text-center print:hidden">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {diagnosaKeperawatanList.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-bold font-mono">{idx + 1}</td>
                        <td className="p-2 font-semibold text-slate-900">{item.diagnosa}</td>
                        <td className="p-2 font-bold text-purple-900">{item.namaJelas}</td>
                        <td className="p-2 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => setDiagnosaKeperawatanList(diagnosaKeperawatanList.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Rumusan Diagnosa Keperawatan Utama (PES):</span>
                <textarea
                  rows={2}
                  value={diagnosaKeperawatanPes}
                  onChange={e => setDiagnosaKeperawatanPes(e.target.value)}
                  className="w-full p-2 bg-white rounded-lg border border-slate-300 font-semibold text-slate-900 text-[11px]"
                />
              </div>
            </div>

            {/* 5.4 INTERVENSI KEPERAWATAN SESUAI FORMAT RESMI */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-blue-600" />
                  INTERVENSI KEPERAWATAN GAWAT DARURAT
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIntervensiList([
                      ...intervensiList,
                      {
                        tgl: new Date().toISOString().substring(0, 10),
                        diagnosa: '',
                        tujuanKriteria: '',
                        intervensi: '',
                        rasional: '',
                        ttdNama: user?.name || 'Ns. Ratna Dewi, S.Kep'
                      }
                    ]);
                  }}
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-sm print:hidden"
                >
                  <Plus className="w-3 h-3" />
                  + Tambah Intervensi
                </button>
              </div>

              {/* Client Header Info Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Nama Klien:</span>
                  <span className="font-bold text-slate-900">{patient.name}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Ruangan / No. Bed:</span>
                  <span className="font-bold text-slate-800">IGD / Bed 01</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Umur:</span>
                  <span className="font-bold text-slate-800">{patient.age || '48'} Tahun</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Diagnosa Medis:</span>
                  <span className="font-bold text-blue-900 truncate block">{diagnosisMasuk}</span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-2 w-20">TGL</th>
                      <th className="p-2">DIAGNOSA KEPERAWATAN</th>
                      <th className="p-2">TUJUAN & KRITERIA HASIL</th>
                      <th className="p-2">INTERVENSI TINDAKAN KEPERAWATAN (OBSERVATIF, MANDIRI, EDUKASI, KOLABORASI)</th>
                      <th className="p-2">RASIONAL TINDAKAN</th>
                      <th className="p-2 w-32">TANDATANGAN & NAMA JELAS</th>
                      <th className="p-2 w-10 text-center print:hidden">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {intervensiList.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-mono text-slate-600">{item.tgl}</td>
                        <td className="p-2 font-bold text-slate-900">{item.diagnosa}</td>
                        <td className="p-2 text-slate-700">{item.tujuanKriteria}</td>
                        <td className="p-2 whitespace-pre-line text-blue-950 font-medium">{item.intervensi}</td>
                        <td className="p-2 text-slate-600 italic">{item.rasional}</td>
                        <td className="p-2 font-bold text-emerald-800">{item.ttdNama}</td>
                        <td className="p-2 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => setIntervensiList(intervensiList.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5.5 IMPLEMENTASI KEPERAWATAN DAN CATATAN PERKEMBANGAN (SOAP) SESUAI FORMAT RESMI */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900 uppercase text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  IMPLEMENTASI KEPERAWATAN DAN CATATAN PERKEMBANGAN (EVALUASI SOAP)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setImplementasiList([
                      ...implementasiList,
                      {
                        tanggal: new Date().toISOString().substring(0, 10),
                        diagnosa: '',
                        waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                        tindakan: '',
                        namaJelas: user?.name || 'Ns. Ratna Dewi, S.Kep',
                        evaluasiSOAP: {
                          s: '',
                          o: '',
                          a: '',
                          p: ''
                        }
                      }
                    ]);
                  }}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-sm print:hidden"
                >
                  <Plus className="w-3 h-3" />
                  + Tambah Catatan Perkembangan (SOAP)
                </button>
              </div>

              {/* Client Header Info Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Nama Klien:</span>
                  <span className="font-bold text-slate-900">{patient.name}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Ruangan / No. Bed:</span>
                  <span className="font-bold text-slate-800">IGD / Bed 01</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Umur:</span>
                  <span className="font-bold text-slate-800">{patient.age || '48'} Tahun</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Diagnosa Medis:</span>
                  <span className="font-bold text-blue-900 truncate block">{diagnosisMasuk}</span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-2 w-20">TANGGAL</th>
                      <th className="p-2">DIAGNOSA KEPERAWATAN</th>
                      <th className="p-2 w-16">WAKTU</th>
                      <th className="p-2">TINDAKAN KEPERAWATAN</th>
                      <th className="p-2 w-28">NAMA JELAS</th>
                      <th className="p-2 min-w-[280px]">EVALUASI (SOAP)</th>
                      <th className="p-2 w-10 text-center print:hidden">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {implementasiList.map((imp, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-mono text-slate-600">{imp.tanggal}</td>
                        <td className="p-2 font-bold text-slate-900">{imp.diagnosa}</td>
                        <td className="p-2 font-mono text-blue-700 font-bold">{imp.waktu}</td>
                        <td className="p-2 text-slate-800 font-medium">{imp.tindakan}</td>
                        <td className="p-2 font-bold text-purple-900">{imp.namaJelas}</td>
                        <td className="p-2">
                          <div className="space-y-1 bg-slate-50 p-2 rounded-lg border border-slate-200 text-[10.5px]">
                            <div><strong className="text-blue-700">S:</strong> {imp.evaluasiSOAP.s}</div>
                            <div><strong className="text-emerald-700">O:</strong> {imp.evaluasiSOAP.o}</div>
                            <div><strong className="text-amber-700">A:</strong> {imp.evaluasiSOAP.a}</div>
                            <div><strong className="text-purple-700">P:</strong> {imp.evaluasiSOAP.p}</div>
                          </div>
                        </td>
                        <td className="p-2 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => setImplementasiList(implementasiList.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
          </>
        )}

        {/* BOTTOM ACTION BAR */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <div className="text-xs text-slate-500 font-medium">
            Dokter DPJP / Jaga IGD: <strong className="text-slate-800">{user?.name || 'dr. Hendra Setiawan, Sp.JP'}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSmartPrint(igdViewMode === 'paper')}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Form IGD</span>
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
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verifikasi & TTE IGD</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <PrintFormModal
        isOpen={printModalState.open}
        onClose={() => setPrintModalState(prev => ({ ...prev, open: false }))}
        sourceElement={formRootRef.current}
        documentTitle={`Asuhan Keperawatan Gawat Darurat (IGD) — ${patient.name} (${patient.noRM})`}
        fileBaseName={`ASKEP_IGD_${patient.noRM}_${patient.name}`}
        supportsOfficialOnly={igdViewMode === 'paper'}
        initialOfficialOnly={printModalState.officialOnly}
      />
    </div>
  );
};
