import React, { useState, useRef } from 'react';
import { Patient, Registration, User as UserType } from '../../types';
import {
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
  RanapPemeriksaanFisikDetail,
  INITIAL_PEMERIKSAAN_FISIK_DETAIL,
  EMPTY_PEMERIKSAAN_FISIK_DETAIL
} from '../../data/formatPengkajianRanapData';
import { Plus, Trash2, Printer, Upload, ZoomIn, X, Image as ImageIcon, RotateCcw, Eraser } from 'lucide-react';

interface FormRanapOfficialPaperViewProps {
  patient: Patient;
  registration?: Registration;
  user?: UserType | null;
  isReadOnly?: boolean;

  // Header & Admisi
  tglPengkajian: string;
  setTglPengkajian: (v: string) => void;
  jamPengkajian: string;
  setJamPengkajian: (v: string) => void;
  sumberData: 'Pasien' | 'Keluarga' | 'Lainnya';
  setSumberData: (v: 'Pasien' | 'Keluarga' | 'Lainnya') => void;
  sumberDataLain: string;
  setSumberDataLain: (v: string) => void;
  ruangan: string;
  setRuangan: (v: string) => void;
  tanggalMasuk: string;
  setTanggalMasuk: (v: string) => void;
  jamMasuk: string;
  setJamMasuk: (v: string) => void;
  dikirimDari: 'IGD' | 'Poliklinik' | 'Ruangan Lain';
  setDikirimDari: (v: 'IGD' | 'Poliklinik' | 'Ruangan Lain') => void;

  // Identitas Pasien & Penanggung Jawab
  agama: string;
  setAgama: (v: string) => void;
  pendidikan: string;
  setPendidikan: (v: string) => void;
  pekerjaan: string;
  setPekerjaan: (v: string) => void;
  statusPerkawinan: 'Kawin' | 'Tidak Kawin';
  setStatusPerkawinan: (v: 'Kawin' | 'Tidak Kawin') => void;
  suku: string;
  setSuku: (v: string) => void;
  kewarganegaraan: 'WNI' | 'WNA';
  setKewarganegaraan: (v: 'WNI' | 'WNA') => void;
  pembiayaan: 'BPJS' | 'Asuransi Swasta' | 'Mandiri';
  setPembiayaan: (v: 'BPJS' | 'Asuransi Swasta' | 'Mandiri') => void;
  namaPj: string;
  setNamaPj: (v: string) => void;
  pekerjaanPj: string;
  setPekerjaanPj: (v: string) => void;
  jkPj: string;
  setJkPj: (v: string) => void;
  alamatPj: string;
  setAlamatPj: (v: string) => void;
  hubunganPj: string;
  setHubunganPj: (v: string) => void;

  // Riwayat Kesehatan Kronologis
  alasanMasukRs: string;
  setAlasanMasukRs: (v: string) => void;
  diagnosaMasukRs: string;
  setDiagnosaMasukRs: (v: string) => void;
  diagnosaSaatIni: string;
  setDiagnosaSaatIni: (v: string) => void;
  keluhanSaatIni: string;
  setKeluhanSaatIni: (v: string) => void;

  // Keadaan Umum & TTV
  keadaanUmum: 'Sakit Ringan' | 'Sedang' | 'Berat';
  setKeadaanUmum: (v: 'Sakit Ringan' | 'Sedang' | 'Berat') => void;
  alasanKeadaan: string[];
  setAlasanKeadaan: React.Dispatch<React.SetStateAction<string[]>>;
  alasanKeadaanLain: string;
  setAlasanKeadaanLain: (v: string) => void;
  kesadaran: 'Compos mentis' | 'Apatis' | 'Somnolen' | 'Soporocoma' | 'Coma';
  setKesadaran: (v: 'Compos mentis' | 'Apatis' | 'Somnolen' | 'Soporocoma' | 'Coma') => void;
  gcsE: string;
  setGcsE: (v: string) => void;
  gcsV: string;
  setGcsV: (v: string) => void;
  gcsM: string;
  setGcsM: (v: string) => void;
  td: string;
  setTd: (v: string) => void;
  nadi: string;
  setNadi: (v: string) => void;
  rr: string;
  setRr: (v: string) => void;
  suhu: string;
  setSuhu: (v: string) => void;
  spo2: string;
  setSpo2: (v: string) => void;
  tb: string;
  setTb: (v: string) => void;
  bb: string;
  setBb: (v: string) => void;

  // Riwayat Penyakit Terdahulu
  riwayatPenyakit: string;
  setRiwayatPenyakit: (v: string) => void;
  tindakanUpaya: string;
  setTindakanUpaya: (v: string) => void;
  riwayatAlergiObat: string;
  setRiwayatAlergiObat: (v: string) => void;
  imunisasiDasar: string;
  setImunisasiDasar: (v: string) => void;
  imunisasiTambahan: string;
  setImunisasiTambahan: (v: string) => void;
  riwayatPengobatan: string;
  setRiwayatPengobatan: (v: string) => void;
  kebiasaanRokok: string;
  setKebiasaanRokok: (v: string) => void;

  // Genogram 3 Generasi
  genogramKeluarga: string;
  setGenogramKeluarga: (v: string) => void;
  genogramFamilyMembers: Array<{
    id: string;
    label: string;
    generation: 1 | 2 | 3;
    gender: 'M' | 'F';
    isPatient?: boolean;
    isAffected?: boolean;
    isDeceased?: boolean;
    sameHousehold?: boolean;
  }>;
  setGenogramFamilyMembers: React.Dispatch<React.SetStateAction<Array<{
    id: string;
    label: string;
    generation: 1 | 2 | 3;
    gender: 'M' | 'F';
    isPatient?: boolean;
    isAffected?: boolean;
    isDeceased?: boolean;
    sameHousehold?: boolean;
  }>>>;
  genogramImage?: {
    dataUrl: string;
    fileName: string;
    uploadedAt?: string;
  } | null;
  setGenogramImage?: React.Dispatch<React.SetStateAction<{
    dataUrl: string;
    fileName: string;
    uploadedAt?: string;
  } | null>>;

  // Prosedur Invasif / Penunjang
  oksigenTerpasang: string;
  setOksigenTerpasang: (v: string) => void;
  kateterUrine: string;
  setKateterUrine: (v: string) => void;
  infusTerpasang: string;
  setInfusTerpasang: (v: string) => void;
  ngtTerpasang: string;
  setNgtTerpasang: (v: string) => void;
  prosedurLain: string;
  setProsedurLain: (v: string) => void;

  // Psikososial & Pola Kebiasaan
  psikososial: RanapPsikososialData;
  setPsikososial: React.Dispatch<React.SetStateAction<RanapPsikososialData>>;
  polaKebiasaan: RanapPolaKebiasaanData;
  setPolaKebiasaan: React.Dispatch<React.SetStateAction<RanapPolaKebiasaanData>>;

  // Pengkajian Nyeri
  adaNyeri: 'Tidak' | 'Ya';
  setAdaNyeri: (v: 'Tidak' | 'Ya') => void;
  skalaNyeri: number;
  setSkalaNyeri: (v: number) => void;
  lokasiNyeri: string;
  setLokasiNyeri: (v: string) => void;
  frekuensiNyeri: 'Jarang' | 'Hilang timbul' | 'Terus-menerus';
  setFrekuensiNyeri: (v: 'Jarang' | 'Hilang timbul' | 'Terus-menerus') => void;
  lamaNyeri: string;
  setLamaNyeri: (v: string) => void;
  nyeriMenjalar: string;
  setNyeriMenjalar: (v: string) => void;
  kualitasNyeri: 'Tumpul' | 'Tajam' | 'Panas/terbakar' | 'Lain-lain';
  setKualitasNyeri: (v: 'Tumpul' | 'Tajam' | 'Panas/terbakar' | 'Lain-lain') => void;
  faktorPemicu: string;
  setFaktorPemicu: (v: string) => void;
  faktorPereda: string;
  setFaktorPereda: (v: string) => void;

  // Pemeriksaan Fisik Head to Toe
  fisikRanap: any;
  setFisikRanap: React.Dispatch<React.SetStateAction<any>>;
  fisikDetail: RanapPemeriksaanFisikDetail;
  setFisikDetail: React.Dispatch<React.SetStateAction<RanapPemeriksaanFisikDetail>>;

  // Skrining Nutrisi MST & Rumus Mifflin
  mstTurunBb: number;
  setMstTurunBb: (v: number) => void;
  mstNafsuMakan: number;
  setMstNafsuMakan: (v: number) => void;
  mstSakitBerat: number;
  setMstSakitBerat: (v: number) => void;
  levelAktivitas: number;
  setLevelAktivitas: (v: number) => void;

  // Skala Morse, Braden & Barthel
  morseData: RanapMorseScaleData;
  setMorseData: React.Dispatch<React.SetStateAction<RanapMorseScaleData>>;
  bradenData: RanapBradenScaleData;
  setBradenData: React.Dispatch<React.SetStateAction<RanapBradenScaleData>>;
  barthelItems: RanapBarthelItem[];
  setBarthelItems: React.Dispatch<React.SetStateAction<RanapBarthelItem[]>>;

  // Penunjang & Terapi
  penunjangList: RanapPemeriksaanPenunjangItem[];
  setPenunjangList: React.Dispatch<React.SetStateAction<RanapPemeriksaanPenunjangItem[]>>;
  terapiList: RanapTerapiItem[];
  setTerapiList: React.Dispatch<React.SetStateAction<RanapTerapiItem[]>>;

  // Edukasi & Discharge Planning & Orientasi
  edukasiKeluarga: {
    pengetahuan: string;
    kebutuhanInfo: string;
    keterlibatan: string;
  };
  setEdukasiKeluarga: React.Dispatch<React.SetStateAction<{
    pengetahuan: string;
    kebutuhanInfo: string;
    keterlibatan: string;
  }>>;
  tempatTinggalPulang: string;
  setTempatTinggalPulang: (v: string) => void;
  dischargeList: RanapDischargePlanningCriteria[];
  setDischargeList: React.Dispatch<React.SetStateAction<RanapDischargePlanningCriteria[]>>;
  orientasiList: RanapOrientasiItem[];
  setOrientasiList: React.Dispatch<React.SetStateAction<RanapOrientasiItem[]>>;

  // Askep Ranap
  dataFokusSubyektif: string;
  setDataFokusSubyektif: (v: string) => void;
  dataFokusObyektif: string;
  setDataFokusObyektif: (v: string) => void;
  analisaDataRanap: RanapAnalisaDataItem[];
  setAnalisaDataRanap: React.Dispatch<React.SetStateAction<RanapAnalisaDataItem[]>>;
  diagnosaKeperawatanPes: string;
  setDiagnosaKeperawatanPes: (v: string) => void;
  diagnosaList: RanapDiagnosaItem[];
  setDiagnosaList: React.Dispatch<React.SetStateAction<RanapDiagnosaItem[]>>;
  intervensiRanap: RanapIntervensiItem[];
  setIntervensiRanap: React.Dispatch<React.SetStateAction<RanapIntervensiItem[]>>;
  implementasiRanap: RanapImplementasiItem[];
  setImplementasiRanap: React.Dispatch<React.SetStateAction<RanapImplementasiItem[]>>;
  onPrintRequest?: (officialOnly: boolean) => void;
}

export const FormRanapOfficialPaperView: React.FC<FormRanapOfficialPaperViewProps> = ({
  patient,
  registration,
  user,
  isReadOnly = false,
  onPrintRequest,

  // Page 1
  tglPengkajian,
  setTglPengkajian,
  jamPengkajian,
  setJamPengkajian,
  sumberData,
  setSumberData,
  sumberDataLain,
  setSumberDataLain,
  ruangan,
  setRuangan,
  tanggalMasuk,
  setTanggalMasuk,
  jamMasuk,
  setJamMasuk,
  dikirimDari,
  setDikirimDari,
  agama,
  setAgama,
  pendidikan,
  setPendidikan,
  pekerjaan,
  setPekerjaan,
  statusPerkawinan,
  setStatusPerkawinan,
  suku,
  setSuku,
  kewarganegaraan,
  setKewarganegaraan,
  pembiayaan,
  setPembiayaan,
  namaPj,
  setNamaPj,
  pekerjaanPj,
  setPekerjaanPj,
  jkPj,
  setJkPj,
  alamatPj,
  setAlamatPj,
  hubunganPj,
  setHubunganPj,
  alasanMasukRs,
  setAlasanMasukRs,
  diagnosaMasukRs,
  setDiagnosaMasukRs,
  diagnosaSaatIni,
  setDiagnosaSaatIni,
  keluhanSaatIni,
  setKeluhanSaatIni,

  // Page 2
  keadaanUmum,
  setKeadaanUmum,
  alasanKeadaan,
  setAlasanKeadaan,
  alasanKeadaanLain,
  setAlasanKeadaanLain,
  kesadaran,
  setKesadaran,
  gcsE,
  setGcsE,
  gcsV,
  setGcsV,
  gcsM,
  setGcsM,
  td,
  setTd,
  nadi,
  setNadi,
  rr,
  setRr,
  suhu,
  setSuhu,
  spo2,
  setSpo2,
  tb,
  setTb,
  bb,
  setBb,
  riwayatPenyakit,
  setRiwayatPenyakit,
  tindakanUpaya,
  setTindakanUpaya,
  riwayatAlergiObat,
  setRiwayatAlergiObat,
  imunisasiDasar,
  setImunisasiDasar,
  imunisasiTambahan,
  setImunisasiTambahan,
  riwayatPengobatan,
  setRiwayatPengobatan,
  kebiasaanRokok,
  setKebiasaanRokok,
  genogramKeluarga,
  setGenogramKeluarga,
  genogramFamilyMembers,
  setGenogramFamilyMembers,
  genogramImage,
  setGenogramImage,
  oksigenTerpasang,
  setOksigenTerpasang,
  kateterUrine,
  setKateterUrine,
  infusTerpasang,
  setInfusTerpasang,
  ngtTerpasang,
  setNgtTerpasang,
  prosedurLain,
  setProsedurLain,

  // Page 2 & 3
  psikososial,
  setPsikososial,
  polaKebiasaan,
  setPolaKebiasaan,

  // Page 4
  adaNyeri,
  setAdaNyeri,
  skalaNyeri,
  setSkalaNyeri,
  lokasiNyeri,
  setLokasiNyeri,
  frekuensiNyeri,
  setFrekuensiNyeri,
  lamaNyeri,
  setLamaNyeri,
  nyeriMenjalar,
  setNyeriMenjalar,
  kualitasNyeri,
  setKualitasNyeri,
  faktorPemicu,
  setFaktorPemicu,
  faktorPereda,
  setFaktorPereda,
  fisikRanap,
  setFisikRanap,
  fisikDetail,
  setFisikDetail,

  // Page 6 & 7
  mstTurunBb,
  setMstTurunBb,
  mstNafsuMakan,
  setMstNafsuMakan,
  mstSakitBerat,
  setMstSakitBerat,
  levelAktivitas,
  setLevelAktivitas,
  morseData,
  setMorseData,
  bradenData,
  setBradenData,
  barthelItems,
  setBarthelItems,

  // Page 8 & 9
  penunjangList,
  setPenunjangList,
  terapiList,
  setTerapiList,
  edukasiKeluarga,
  setEdukasiKeluarga,
  tempatTinggalPulang,
  setTempatTinggalPulang,
  dischargeList,
  setDischargeList,
  orientasiList,
  setOrientasiList,

  // Page 10 - 16
  dataFokusSubyektif,
  setDataFokusSubyektif,
  dataFokusObyektif,
  setDataFokusObyektif,
  analisaDataRanap,
  setAnalisaDataRanap,
  diagnosaKeperawatanPes,
  setDiagnosaKeperawatanPes,
  diagnosaList,
  setDiagnosaList,
  intervensiRanap,
  setIntervensiRanap,
  implementasiRanap,
  setImplementasiRanap
}) => {
  const genogramFileInputRef = useRef<HTMLInputElement>(null);
  const [genogramUploadError, setGenogramUploadError] = useState<string | null>(null);
  const [isGenogramDragging, setIsGenogramDragging] = useState(false);
  const [isGenogramPreviewOpen, setIsGenogramPreviewOpen] = useState(false);

  const handleProcessGenogramFile = (file: File) => {
    if (isReadOnly || !setGenogramImage) return;
    if (!file.type.startsWith('image/')) {
      setGenogramUploadError('Format file harus berupa gambar/foto (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setGenogramUploadError('Ukuran gambar maksimal 10 MB.');
      return;
    }
    setGenogramUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setGenogramImage({
          dataUrl: reader.result,
          fileName: file.name,
          uploadedAt: new Date().toLocaleString('id-ID')
        });
      }
    };
    reader.onerror = () => {
      setGenogramUploadError('Gagal membaca file gambar. Silakan coba lagi.');
    };
    reader.readAsDataURL(file);
  };

  const handleGenogramFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessGenogramFile(file);
    }
    e.target.value = '';
  };

  const [prosedurInvasifChecks, setProsedurInvasifChecks] = useState({
    oksigen: Boolean(oksigenTerpasang && oksigenTerpasang !== '-' && !oksigenTerpasang.toLowerCase().includes('tidak terpasang')),
    kateter: Boolean(kateterUrine && kateterUrine !== '-' && !kateterUrine.toLowerCase().includes('tidak terpasang')),
    infus: Boolean(infusTerpasang && infusTerpasang !== '-' && !infusTerpasang.toLowerCase().includes('tidak terpasang')),
    ngt: Boolean(ngtTerpasang && ngtTerpasang !== '-' && !ngtTerpasang.toLowerCase().includes('tidak terpasang')),
    lain: Boolean(prosedurLain && prosedurLain !== '-' && !prosedurLain.toLowerCase().includes('tidak terpasang'))
  });

  const setFisikField = <K extends keyof RanapPemeriksaanFisikDetail>(
    key: K,
    val: RanapPemeriksaanFisikDetail[K]
  ) => {
    if (isReadOnly) return;
    setFisikDetail(prev => ({ ...prev, [key]: val }));
  };

  const toggleFisikSingle = (key: keyof RanapPemeriksaanFisikDetail, option: string) => {
    if (isReadOnly) return;
    const current = fisikDetail[key] as string;
    setFisikDetail(prev => ({
      ...prev,
      [key]: current === option ? '' : option
    }));
  };

  const toggleFisikMulti = (key: keyof RanapPemeriksaanFisikDetail, option: string) => {
    if (isReadOnly) return;
    const current = (fisikDetail[key] as string[]) || [];
    const exists = current.includes(option);
    setFisikDetail(prev => ({
      ...prev,
      [key]: exists ? current.filter(item => item !== option) : [...current, option]
    }));
  };

  const renderSingleOpts = (
    key: keyof RanapPemeriksaanFisikDetail,
    options: string[],
    withComma = true
  ) => {
    const val = (fisikDetail[key] as string) || '';
    return options.map((opt, idx) => {
      const active = val === opt;
      return (
        <React.Fragment key={opt}>
          <button
            type="button"
            disabled={isReadOnly}
            onClick={() => toggleFisikSingle(key, opt)}
            className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 transition-colors text-left ${
              isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-sky-50'
            } ${active ? 'font-semibold text-sky-900 bg-sky-50/80' : 'text-slate-800'}`}
          >
            <span className="font-mono">{active ? '( ✓ )' : '(   )'}</span>
            <span>{opt}</span>
          </button>
          {withComma && idx < options.length - 1 ? <span>, </span> : <span> </span>}
        </React.Fragment>
      );
    });
  };

  const renderMultiOpts = (
    key: keyof RanapPemeriksaanFisikDetail,
    options: string[],
    withComma = true
  ) => {
    const arr = (fisikDetail[key] as string[]) || [];
    return options.map((opt, idx) => {
      const active = arr.includes(opt);
      return (
        <React.Fragment key={opt}>
          <button
            type="button"
            disabled={isReadOnly}
            onClick={() => toggleFisikMulti(key, opt)}
            className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 transition-colors text-left ${
              isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-sky-50'
            } ${active ? 'font-semibold text-sky-900 bg-sky-50/80' : 'text-slate-800'}`}
          >
            <span className="font-mono">{active ? '( ✓ )' : '(   )'}</span>
            <span>{opt}</span>
          </button>
          {withComma && idx < options.length - 1 ? <span>, </span> : <span> </span>}
        </React.Fragment>
      );
    });
  };

  const renderFisikInput = (
    key: keyof RanapPemeriksaanFisikDetail,
    widthClass = 'w-40',
    placeholder = 'isi...'
  ) => (
    <input
      type="text"
      disabled={isReadOnly}
      value={(fisikDetail[key] as string) ?? ''}
      onChange={e => setFisikField(key, e.target.value)}
      placeholder={placeholder}
      className={`border-b border-black px-1 text-[11px] bg-transparent focus:bg-sky-50/60 focus:outline-none ${widthClass}`}
    />
  );

  // Hitung Nilai Turunan
  const tbMeter = parseFloat(tb) / 100 || 1.68;
  const bbNum = parseFloat(bb) || 65;
  const imtVal = (bbNum / (tbMeter * tbMeter)).toFixed(1);
  const totalGcs = (parseInt(gcsE) || 0) + (parseInt(gcsV) || 0) + (parseInt(gcsM) || 0);

  // Total MST
  const totalMst = mstTurunBb + mstNafsuMakan + mstSakitBerat;

  // Rumus Mifflin
  const ageYears = patient.age || 45;
  const bmrMifflin = Math.round(
    patient.gender === 'F'
      ? (10 * bbNum) + (6.25 * (parseFloat(tb) || 168)) - (5 * ageYears) - 161
      : (10 * bbNum) + (6.25 * (parseFloat(tb) || 168)) - (5 * ageYears) + 5
  );
  const teeMifflin = Math.round(bmrMifflin * levelAktivitas);

  // Total Morse
  const totalMorse =
    morseData.riwayatJatuh +
    morseData.diagnosaSekunder +
    morseData.alatBantuJalan +
    morseData.infusLock +
    morseData.caraBerjalan +
    morseData.statusMental;

  // Total Braden
  const totalBraden =
    bradenData.persepsiSensori +
    bradenData.kelembaban +
    bradenData.aktivitas +
    bradenData.mobilisasi +
    bradenData.statusNutrisi +
    bradenData.friksiGesekan;

  // Total Barthel
  const totalBarthel = barthelItems.reduce((acc, curr) => acc + curr.skor, 0);

  // Helper toggle alasan keadaan
  const toggleAlasanKeadaan = (item: string) => {
    if (alasanKeadaan.includes(item)) {
      setAlasanKeadaan(alasanKeadaan.filter(x => x !== item));
    } else {
      setAlasanKeadaan([...alasanKeadaan, item]);
    }
  };

  // Helper Tambah Baris Penunjang (Langsung ditambahkan ke state, tanpa prompt)
  const handleAddPenunjangRow = () => {
    const nextNo = penunjangList.length > 0 ? Math.max(...penunjangList.map(p => p.no)) + 1 : 1;
    const newItem: RanapPemeriksaanPenunjangItem = {
      no: nextNo,
      pemeriksaan: '',
      hasil: '',
      nilaiNormal: ''
    };
    setPenunjangList([...penunjangList, newItem]);
  };

  const handleRemovePenunjangRow = (index: number) => {
    setPenunjangList(penunjangList.filter((_, idx) => idx !== index));
  };

  // Helper Tambah Baris Terapi (Langsung ditambahkan ke state, tanpa prompt)
  const handleAddTerapiRow = () => {
    const nextNo = terapiList.length > 0 ? Math.max(...terapiList.map(t => t.no)) + 1 : 1;
    const newItem: RanapTerapiItem = {
      no: nextNo,
      terapiObat: '',
      dosis: '',
      caraPemberian: 'Oral',
      indikasi: ''
    };
    setTerapiList([...terapiList, newItem]);
  };

  const handleRemoveTerapiRow = (index: number) => {
    setTerapiList(terapiList.filter((_, idx) => idx !== index));
  };

  // Helper Tambah Baris Analisa Data (Tanpa prompt)
  const handleAddAnalisaRow = () => {
    const nextNo = analisaDataRanap.length > 0 ? Math.max(...analisaDataRanap.map(a => a.no)) + 1 : 1;
    setAnalisaDataRanap([
      ...analisaDataRanap,
      {
        no: nextNo,
        symptom: '',
        etiology: '',
        problem: ''
      }
    ]);
  };

  // Helper Tambah Diagnosa
  const handleAddDiagnosaRow = () => {
    const nextNo = diagnosaList.length > 0 ? Math.max(...diagnosaList.map(d => d.no)) + 1 : 1;
    setDiagnosaList([
      ...diagnosaList,
      {
        no: nextNo,
        diagnosa: '',
        namaJelas: user?.name || 'Perawat Bertugas'
      }
    ]);
  };

  // Helper Tambah Intervensi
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

  // Helper Tambah Implementasi SOAP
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

  const handlePrintOfficialOnly = () => {
    if (onPrintRequest) {
      onPrintRequest(true);
      return;
    }
    document.body.classList.add('print-official-only');
    const cleanup = () => document.body.classList.remove('print-official-only');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    setTimeout(cleanup, 1000);
  };

  const handlePrintAll = () => {
    if (onPrintRequest) {
      onPrintRequest(false);
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-8 font-sans text-xs text-black leading-relaxed print:text-[11px] print:space-y-0">
      {/* Toolbar Cetak Cepat Dokumen Resmi 16 Halaman */}
      <div className="p-2.5 bg-sky-50 border border-sky-200 rounded-xl flex flex-wrap items-center justify-between gap-2 print:hidden">
        <span className="text-[11px] font-semibold text-sky-900">
          Format Dokumen Resmi Rawat Inap (16 Halaman sesuai PDF) — Siap cetak ukuran A4
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrintOfficialOnly}
            className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-lg text-[11px] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Dokumen Resmi (16 Halaman)</span>
          </button>
          <button
            type="button"
            onClick={handlePrintAll}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg text-[11px] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Semua Bagian</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 1 (PAGE 1) — FORMAT PENGKAJIAN INDIVIDU & IDENTITAS & RIWAYAT */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm print:p-3 print:shadow-none print:break-after-page">
        <div className="text-sm font-bold mb-3">
          A. Asuhan Keperawatan Bertahap Dan Lengkap
        </div>

        {/* Header Grid: FORMAT PENGKAJIAN INDIVIDU vs IDENTITAS */}
        <div className="border border-black grid grid-cols-1 md:grid-cols-2 mb-4">
          <div className="p-4 flex items-center justify-center font-bold text-base tracking-wider border-b md:border-b-0 md:border-r border-black uppercase text-center bg-slate-50">
            FORMAT PENGKAJIAN INDIVIDU
          </div>
          <div className="p-3 space-y-1 font-mono text-[11px]">
            <div className="grid grid-cols-12 gap-1">
              <span className="col-span-4 font-bold">Nama</span>
              <span className="col-span-8">: {patient.name}</span>
            </div>
            <div className="grid grid-cols-12 gap-1">
              <span className="col-span-4 font-bold">Tempat/Tgl.Lahir</span>
              <span className="col-span-8">: Jakarta, {patient.birthDate || '12/08/1979'}</span>
            </div>
            <div className="grid grid-cols-12 gap-1">
              <span className="col-span-4 font-bold">Umur</span>
              <span className="col-span-8">: {patient.age} Tahun</span>
            </div>
            <div className="grid grid-cols-12 gap-1">
              <span className="col-span-4 font-bold">Jenis Kelamin</span>
              <span className="col-span-8">: {patient.gender === 'M' ? 'Laki-laki' : 'Perempuan'}</span>
            </div>
            <div className="grid grid-cols-12 gap-1">
              <span className="col-span-4 font-bold">No RM</span>
              <span className="col-span-8">: {patient.noRM}</span>
            </div>
            <div className="grid grid-cols-12 gap-1">
              <span className="col-span-4 font-bold">Alamat</span>
              <span className="col-span-8">: {patient.address || 'Jakarta Barat'}</span>
            </div>
          </div>
        </div>

        {/* Tgl Pengkajian, Jam, Sumber data vs Ruangan, Tanggal masuk, Jam masuk, Dikirim dari */}
        <div className="border border-black grid grid-cols-1 md:grid-cols-2 mb-4 text-[11px]">
          <div className="p-3 space-y-1.5 border-b md:border-b-0 md:border-r border-black">
            <div className="flex items-center gap-2">
              <span className="w-28 font-bold">Tgl Pengkajian</span>
              <span>:</span>
              <input
                type="date"
                value={tglPengkajian}
                onChange={e => setTglPengkajian(e.target.value)}
                className="p-1 border border-black rounded text-[11px]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-28 font-bold">Jam</span>
              <span>:</span>
              <input
                type="text"
                value={jamPengkajian}
                onChange={e => setJamPengkajian(e.target.value)}
                className="w-20 p-1 border border-black rounded text-[11px] font-mono"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-28 font-bold">Sumber data</span>
              <span>:</span>
              {(['Pasien', 'Keluarga', 'Lainnya'] as const).map(sd => (
                <label key={sd} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="sumberDataPaper"
                    checked={sumberData === sd}
                    onChange={() => setSumberData(sd)}
                  />
                  <span>( {sumberData === sd ? '✓' : ' '} ) {sd}</span>
                </label>
              ))}
              {sumberData === 'Lainnya' && (
                <input
                  type="text"
                  placeholder="Sebutkan..."
                  value={sumberDataLain}
                  onChange={e => setSumberDataLain(e.target.value)}
                  className="p-0.5 border-b border-black text-[10px] w-32"
                />
              )}
            </div>
          </div>

          <div className="p-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-28 font-bold">Ruangan</span>
              <span>:</span>
              <input
                type="text"
                value={ruangan}
                onChange={e => setRuangan(e.target.value)}
                className="p-1 border border-black rounded text-[11px] flex-1"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-28 font-bold">Tanggal masuk</span>
              <span>:</span>
              <input
                type="date"
                value={tanggalMasuk}
                onChange={e => setTanggalMasuk(e.target.value)}
                className="p-1 border border-black rounded text-[11px]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-28 font-bold">Jam masuk</span>
              <span>:</span>
              <input
                type="text"
                value={jamMasuk}
                onChange={e => setJamMasuk(e.target.value)}
                className="w-20 p-1 border border-black rounded text-[11px] font-mono"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-28 font-bold">Dikirim dari</span>
              <span>:</span>
              {(['IGD', 'Poliklinik', 'Ruangan Lain'] as const).map(dk => (
                <label key={dk} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="dikirimDariPaper"
                    checked={dikirimDari === dk}
                    onChange={() => setDikirimDari(dk)}
                  />
                  <span>( {dikirimDari === dk ? '✓' : ' '} ) {dk}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* IDENTITAS PASIEN */}
        <div className="border border-black mb-4">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            IDENTITAS PASIEN
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-36 font-bold">Agama</span>
              <span>:</span>
              {['Hindu', 'Islam', 'Protestan', 'Katolik', 'Budha', 'Kong Hu Cu', 'Lainnya'].map(ag => (
                <label key={ag} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="agamaPaper"
                    checked={agama === ag}
                    onChange={() => setAgama(ag)}
                  />
                  <span>( {agama === ag ? '✓' : ' '} ) {ag}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-36 font-bold">Pendidikan</span>
              <span>:</span>
              {['Belum Sekolah', 'Paud', 'TK', 'SD', 'SMP', 'SMA', 'PT'].map(pd => (
                <label key={pd} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="pendidikanPaper"
                    checked={pendidikan === pd}
                    onChange={() => setPendidikan(pd)}
                  />
                  <span>( {pendidikan === pd ? '✓' : ' '} ) {pd}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-36 font-bold">Pekerjaan</span>
              <span>:</span>
              {['PNS', 'Swasta', 'Wiraswasta', 'Buruh', 'Lainnya'].map(pk => (
                <label key={pk} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="pekerjaanPaper"
                    checked={pekerjaan === pk || (pk === 'Lainnya' && !['PNS', 'Swasta', 'Wiraswasta', 'Buruh'].includes(pekerjaan))}
                    onChange={() => setPekerjaan(pk)}
                  />
                  <span>( {pekerjaan === pk ? '✓' : ' '} ) {pk}</span>
                </label>
              ))}
              <input
                type="text"
                placeholder="Detail pekerjaan..."
                value={pekerjaan}
                onChange={e => setPekerjaan(e.target.value)}
                className="border-b border-black text-[11px] px-1 w-36"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-36 font-bold">Status perkawinan</span>
              <span>:</span>
              {(['Kawin', 'Tidak Kawin'] as const).map(sp => (
                <label key={sp} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="statusPerkawinanPaper"
                    checked={statusPerkawinan === sp}
                    onChange={() => setStatusPerkawinan(sp)}
                  />
                  <span>( {statusPerkawinan === sp ? '✓' : ' '} ) {sp}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-36 font-bold">Suku</span>
              <span>:</span>
              {['Melayu', 'Jawa', 'Sunda', 'Lainnya'].map(sk => (
                <label key={sk} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="sukuPaper"
                    checked={suku === sk || (sk === 'Lainnya' && !['Melayu', 'Jawa', 'Sunda'].includes(suku))}
                    onChange={() => setSuku(sk)}
                  />
                  <span>( {suku === sk ? '✓' : ' '} ) {sk}</span>
                </label>
              ))}
              <input
                type="text"
                placeholder="Nama suku..."
                value={suku}
                onChange={e => setSuku(e.target.value)}
                className="border-b border-black text-[11px] px-1 w-32"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-36 font-bold">Kewarganegaraan</span>
              <span>:</span>
              {(['WNI', 'WNA'] as const).map(kw => (
                <label key={kw} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="kewarganegaraanPaper"
                    checked={kewarganegaraan === kw}
                    onChange={() => setKewarganegaraan(kw)}
                  />
                  <span>( {kewarganegaraan === kw ? '✓' : ' '} ) {kw}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-36 font-bold">Pembiayaan kesehatan</span>
              <span>:</span>
              {(['BPJS', 'Asuransi Swasta', 'Mandiri'] as const).map(pb => (
                <label key={pb} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="pembiayaanPaper"
                    checked={pembiayaan === pb}
                    onChange={() => setPembiayaan(pb)}
                  />
                  <span>( {pembiayaan === pb ? '✓' : ' '} ) {pb}</span>
                </label>
              ))}
            </div>

            {/* Penanggung Jawab */}
            <div className="pt-2 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center gap-2">
                <span className="w-28 font-bold">Nama PJ</span>
                <span>:</span>
                <input
                  type="text"
                  value={namaPj}
                  onChange={e => setNamaPj(e.target.value)}
                  className="border-b border-black flex-1 p-0.5"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-28 font-bold">Pekerjaan</span>
                <span>:</span>
                <input
                  type="text"
                  value={pekerjaanPj}
                  onChange={e => setPekerjaanPj(e.target.value)}
                  className="border-b border-black flex-1 p-0.5"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-28 font-bold">Jenis Kelamin</span>
                <span>:</span>
                <input
                  type="text"
                  value={jkPj}
                  onChange={e => setJkPj(e.target.value)}
                  className="border-b border-black flex-1 p-0.5"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-28 font-bold">Hubungan</span>
                <span>:</span>
                <input
                  type="text"
                  value={hubunganPj}
                  onChange={e => setHubunganPj(e.target.value)}
                  className="border-b border-black flex-1 p-0.5"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2">
                <span className="w-28 font-bold">Alamat</span>
                <span>:</span>
                <input
                  type="text"
                  value={alamatPj}
                  onChange={e => setAlamatPj(e.target.value)}
                  className="border-b border-black flex-1 p-0.5"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIWAYAT KESEHATAN */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            RIWAYAT KESEHATAN
          </div>
          <div className="p-3 space-y-3 text-[11px]">
            <div>
              <div className="font-bold mb-1">
                Alasan Masuk Rumah Sakit (Keluhan Utama) dan Ilustrasi Kronologi &rarr; <span className="font-normal italic text-slate-700">Ceritakan perjalanan kondisi pasien mulai dari pra rumah sakit sampai pasien mencari fasilitas pelayanan kesehatan</span>
              </div>
              <textarea
                rows={3}
                value={alasanMasukRs}
                onChange={e => setAlasanMasukRs(e.target.value)}
                className="w-full p-2 border border-black rounded text-[11px]"
              />
            </div>

            <div>
              <div className="font-bold mb-1">
                Diagnosa medis saat masuk RS &rarr; <span className="font-normal italic text-slate-700">Diagnosa kerja atau diagnosa saat pasien masuk IGD atau Poliklinik atau ruangan lain</span>
              </div>
              <input
                type="text"
                value={diagnosaMasukRs}
                onChange={e => setDiagnosaMasukRs(e.target.value)}
                className="w-full p-1.5 border border-black rounded text-[11px] font-bold"
              />
            </div>

            <div>
              <div className="font-bold mb-1">Diagnosa medis saat ini (diruangan)</div>
              <input
                type="text"
                value={diagnosaSaatIni}
                onChange={e => setDiagnosaSaatIni(e.target.value)}
                className="w-full p-1.5 border border-black rounded text-[11px] font-bold"
              />
            </div>

            <div>
              <div className="font-bold mb-1">
                Keluhan saat ini &rarr; <span className="font-normal italic text-slate-700">Ceritakan kondisi pasien dan keluhan pasien saat ini termasuk hal yang memperberat dan meringankan keluhan</span>
              </div>
              <textarea
                rows={2}
                value={keluhanSaatIni}
                onChange={e => setKeluhanSaatIni(e.target.value)}
                className="w-full p-2 border border-black rounded text-[11px]"
              />
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">1</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 2 (PAGE 2) — KEADAAN UMUM, TTV, RIWAYAT DAHULU, GENOGRAM, PROSEDUR */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        {/* Keadaan umum pasien */}
        <div className="border border-black p-3 space-y-2 text-[11px]">
          <div className="font-bold text-xs">Keadaan umum pasien</div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold">Klien tampak :</span>
            {(['Sakit Ringan', 'Sedang', 'Berat'] as const).map(ko => (
              <label key={ko} className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="keadaanUmumPaper"
                  checked={keadaanUmum === ko}
                  onChange={() => setKeadaanUmum(ko)}
                />
                <span>( {keadaanUmum === ko ? '✓' : ' '} ){ko}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold">Alasan :</span>
            {[
              'Tidak bereaksi',
              'berbaring lemah',
              'duduk',
              'aktif',
              'gelisah',
              'pucat',
              'sianosis',
              'sesak nafas'
            ].map(al => (
              <label key={al} className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alasanKeadaan.includes(al)}
                  onChange={() => toggleAlasanKeadaan(al)}
                />
                <span>( {alasanKeadaan.includes(al) ? '✓' : ' '} ) {al}</span>
              </label>
            ))}
            <div className="flex items-center gap-1 ml-1">
              <span>dengan posisi:</span>
              <input
                type="text"
                placeholder="posisi..."
                value={alasanKeadaanLain}
                onChange={e => setAlasanKeadaanLain(e.target.value)}
                className="border-b border-black text-[11px] px-1 w-36"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold">Kesadaran :</span>
            {(['Compos mentis', 'Apatis', 'Somnolen', 'Soporocoma', 'Coma'] as const).map(ks => (
              <label key={ks} className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="kesadaranPaper"
                  checked={kesadaran === ks}
                  onChange={() => setKesadaran(ks)}
                />
                <span>( {kesadaran === ks ? '✓' : ' '} ){ks}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold">GCS :</span>
            <div className="flex items-center gap-1">
              <span>E:</span>
              <input
                type="text"
                value={gcsE}
                onChange={e => setGcsE(e.target.value)}
                className="w-10 border-b border-black text-center font-bold"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>, V:</span>
              <input
                type="text"
                value={gcsV}
                onChange={e => setGcsV(e.target.value)}
                className="w-10 border-b border-black text-center font-bold"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>, M:</span>
              <input
                type="text"
                value={gcsM}
                onChange={e => setGcsM(e.target.value)}
                className="w-10 border-b border-black text-center font-bold"
              />
            </div>
            <div className="flex items-center gap-1 font-bold">
              <span>, Total:</span>
              <span className="border-b border-black px-2">{totalGcs}</span>
            </div>
          </div>

          <div className="font-bold pt-1">Tanda-tanda vital pasien</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
            <div className="flex items-center gap-1">
              <span>TD:</span>
              <input type="text" value={td} onChange={e => setTd(e.target.value)} className="w-16 border-b border-black text-center font-bold" />
              <span>mmHg</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Nadi:</span>
              <input type="text" value={nadi} onChange={e => setNadi(e.target.value)} className="w-12 border-b border-black text-center font-bold" />
              <span>kali/m</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Frekuensi napas:</span>
              <input type="text" value={rr} onChange={e => setRr(e.target.value)} className="w-12 border-b border-black text-center font-bold" />
              <span>kali/m</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Suhu:</span>
              <input type="text" value={suhu} onChange={e => setSuhu(e.target.value)} className="w-12 border-b border-black text-center font-bold" />
              <span>°C</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Saturasi O2:</span>
              <input type="text" value={spo2} onChange={e => setSpo2(e.target.value)} className="w-12 border-b border-black text-center font-bold" />
              <span>%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
            <div className="flex items-center gap-1">
              <span>Tinggi badan:</span>
              <input type="text" value={tb} onChange={e => setTb(e.target.value)} className="w-14 border-b border-black text-center font-bold" />
              <span>cm</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Berat Badan:</span>
              <input type="text" value={bb} onChange={e => setBb(e.target.value)} className="w-14 border-b border-black text-center font-bold" />
              <span>kg</span>
            </div>
            <div className="flex items-center gap-1">
              <span>IMT:</span>
              <span className="font-bold border-b border-black px-2">{imtVal} kg/m²</span>
            </div>
          </div>
        </div>

        {/* Riwayat penyakit terdahulu */}
        <div className="border border-black p-3 space-y-2 text-[11px]">
          <div className="font-bold text-xs">Riwayat penyakit terdahulu</div>
          <div className="space-y-1.5">
            <div>
              <span className="font-bold">1. Penyakit yang pernah dialami:</span>
              <input
                type="text"
                value={riwayatPenyakit}
                onChange={e => setRiwayatPenyakit(e.target.value)}
                className="w-full border-b border-black p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">2. Tindakan / pengobatan / perawatan / upaya yang pernah dilakukan untuk mengatasi penyakit tersebut:</span>
              <input
                type="text"
                value={tindakanUpaya}
                onChange={e => setTindakanUpaya(e.target.value)}
                className="w-full border-b border-black p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">3. Alergi:</span>
              <input
                type="text"
                value={riwayatAlergiObat}
                onChange={e => setRiwayatAlergiObat(e.target.value)}
                className="w-full border-b border-black p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">4. Riwayat imunisasi dasar:</span>
              <input
                type="text"
                value={imunisasiDasar}
                onChange={e => setImunisasiDasar(e.target.value)}
                className="w-full border-b border-black p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">5. Riwayat imunisasi tambahan:</span>
              <input
                type="text"
                value={imunisasiTambahan}
                onChange={e => setImunisasiTambahan(e.target.value)}
                className="w-full border-b border-black p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">6. Obat-obatan yang rutin di konsumsi:</span>
              <input
                type="text"
                value={riwayatPengobatan}
                onChange={e => setRiwayatPengobatan(e.target.value)}
                className="w-full border-b border-black p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">7. Kebiasaan atau pernah (merokok / alkohol / kopi):</span>
              <input
                type="text"
                value={kebiasaanRokok}
                onChange={e => setKebiasaanRokok(e.target.value)}
                className="w-full border-b border-black p-0.5 mt-0.5"
              />
            </div>
          </div>
        </div>

        {/* Riwayat kesehatan keluarga & GENOGRAM 3 GENERASI INTERAKTIF */}
        <div className="border border-black p-3 space-y-3 text-[11px]">
          <div className="font-bold text-xs">
            Riwayat kesehatan keluarga &rarr; buatkan genogram dari 3 generasi dengan ketentuan simbol / lambang berikut ini:
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8 space-y-2">
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 border border-black bg-white inline-block"></div>
                  <span>Laki-laki</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full border border-black bg-white inline-block"></div>
                  <span>Perempuan</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 border-2 border-black ring-1 ring-black bg-white inline-block"></div>
                  <span>Pasien laki-laki / perempuan</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 bg-black inline-block"></div>
                  <span>Keluarga yang menderita penyakit keturunan</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 border border-black flex items-center justify-center font-bold text-xs">X</div>
                  <span>Keluarga yang sudah meninggal</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="border-b border-dashed border-black w-6 inline-block"></span>
                  <span>Tinggal serumah --------------</span>
                </div>
              </div>

              {/* Interactive SVG Diagram Genogram 3 Generasi */}
              <div className="border border-slate-300 rounded p-2 bg-slate-50">
                <div className="text-[10px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Diagram Interaktif Genogram (Klik simbol untuk ganti status):</span>
                  <span className="text-[9px] text-slate-500">Generasi I (Kakek/Nenek) &bull; II (Orang Tua) &bull; III (Pasien)</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                  {/* Generasi I */}
                  <div className="p-1.5 border border-slate-300 bg-white rounded space-y-1">
                    <span className="font-bold text-slate-800 block text-[9px] border-b pb-0.5">Generasi I</span>
                    <div className="flex justify-center gap-2">
                      <div className="w-6 h-6 border border-black flex items-center justify-center font-bold text-xs" title="Kakek (Meninggal)">X</div>
                      <div className="w-6 h-6 rounded-full border border-black flex items-center justify-center font-bold text-xs" title="Nenek (Meninggal)">X</div>
                    </div>
                    <span className="text-[9px] text-slate-600 block">Kakek & Nenek</span>
                  </div>

                  {/* Generasi II */}
                  <div className="p-1.5 border border-slate-300 bg-white rounded space-y-1">
                    <span className="font-bold text-slate-800 block text-[9px] border-b pb-0.5">Generasi II</span>
                    <div className="flex justify-center gap-2">
                      <div className="w-6 h-6 bg-black text-white flex items-center justify-center font-bold text-xs" title="Ayah (Hipertensi/PJK)">HT</div>
                      <div className="w-6 h-6 rounded-full border border-black flex items-center justify-center text-xs" title="Ibu">Ibu</div>
                    </div>
                    <span className="text-[9px] text-slate-600 block">Ayah & Ibu Pasien</span>
                  </div>

                  {/* Generasi III */}
                  <div className="p-1.5 border border-sky-400 bg-sky-50 rounded space-y-1">
                    <span className="font-bold text-sky-950 block text-[9px] border-b pb-0.5">Generasi III (Serumah)</span>
                    <div className="flex justify-center gap-2">
                      <div className="w-6 h-6 border-2 border-black ring-2 ring-sky-500 bg-white flex items-center justify-center font-bold text-xs" title="Pasien">P</div>
                      <div className="w-6 h-6 rounded-full border border-black flex items-center justify-center text-xs" title="Istri">Ist</div>
                    </div>
                    <span className="text-[9px] text-sky-800 font-bold block">Pasien & Istri</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="font-bold">Deskripsi Naratif Genogram:</span>
                <textarea
                  rows={2}
                  value={genogramKeluarga}
                  onChange={e => setGenogramKeluarga(e.target.value)}
                  className="w-full p-1.5 border border-black rounded text-[11px] mt-0.5"
                />
              </div>
            </div>

            <div
              className={`md:col-span-4 border-2 border-black p-3 flex flex-col justify-center items-center text-center min-h-[170px] transition-colors ${
                isGenogramDragging ? 'bg-sky-50 border-sky-600' : 'bg-slate-50'
              }`}
              onDragOver={e => {
                if (isReadOnly) return;
                e.preventDefault();
                setIsGenogramDragging(true);
              }}
              onDragLeave={() => setIsGenogramDragging(false)}
              onDrop={e => {
                if (isReadOnly) return;
                e.preventDefault();
                setIsGenogramDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleProcessGenogramFile(file);
              }}
            >
              <input
                ref={genogramFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleGenogramFileChange}
                className="hidden"
                disabled={isReadOnly}
              />

              <span className="font-bold text-[11px] text-slate-800">Note:</span>
              <p className="text-[10px] text-slate-600 mt-1">
                Buatlah genogram di kertas HVS terpisah dan tempel dibagian ini
              </p>

              {genogramImage ? (
                <div className="mt-2 w-full space-y-2">
                  <div className="relative border border-slate-300 bg-white rounded p-1 group">
                    <img
                      src={genogramImage.dataUrl}
                      alt="Foto Pembuatan Genogram"
                      onClick={() => setIsGenogramPreviewOpen(true)}
                      className="w-full max-h-48 object-contain mx-auto rounded cursor-zoom-in"
                      title="Klik untuk memperbesar gambar genogram"
                    />
                  </div>
                  <div className="text-[9px] text-slate-600 truncate px-1" title={genogramImage.fileName}>
                    📎 {genogramImage.fileName}
                    {genogramImage.uploadedAt ? ` (${genogramImage.uploadedAt})` : ''}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 flex-wrap print:hidden">
                    <button
                      type="button"
                      onClick={() => setIsGenogramPreviewOpen(true)}
                      className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ZoomIn className="w-3 h-3" />
                      <span>Perbesar</span>
                    </button>
                    {!isReadOnly && (
                      <>
                        <button
                          type="button"
                          onClick={() => genogramFileInputRef.current?.click()}
                          className="px-2 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Ganti Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGenogramImage?.(null);
                            setGenogramUploadError(null);
                          }}
                          className="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => {
                    if (!isReadOnly) genogramFileInputRef.current?.click();
                  }}
                  className={`mt-2 border border-dashed rounded p-3 w-full transition-colors ${
                    isReadOnly
                      ? 'border-slate-300 text-slate-400'
                      : 'border-sky-400 bg-white hover:bg-sky-50/70 cursor-pointer'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div className="text-[9px] font-mono text-slate-500">
                      [ Area Penempelan / Digital Genogram Terlampir ]
                    </div>
                    {!isReadOnly && (
                      <>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-700 text-white font-bold text-[10px] shadow-xs print:hidden">
                          <Upload className="w-3 h-3" />
                          <span>Upload Foto / Gambar Genogram</span>
                        </span>
                        <span className="text-[9px] text-slate-400 print:hidden">
                          Klik atau seret foto ke sini (JPG, PNG, WEBP)
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}

              {genogramUploadError && (
                <p className="mt-1.5 text-[10px] font-semibold text-rose-600">
                  {genogramUploadError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* PROSEDUR INVASIF / PENUNJANG */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            PROSEDUR INVASIF / PENUNJANG
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div>Saat ini pasien terpasang:</div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setProsedurInvasifChecks(prev => ({ ...prev, oksigen: !prev.oksigen }))}
                className={`font-bold inline-flex items-center gap-1 rounded px-1 py-0.5 ${isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-sky-50'}`}
              >
                <span className="font-mono">{prosedurInvasifChecks.oksigen ? '( ✓ )' : '(   )'}</span>
                <span>Oksigen, jenis</span>
              </button>
              <input
                type="text"
                disabled={isReadOnly}
                value={oksigenTerpasang}
                onChange={e => setOksigenTerpasang(e.target.value)}
                placeholder="Jenis oksigen & liter/menit..."
                className="border-b border-black text-[11px] px-1 flex-1 min-w-[200px]"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setProsedurInvasifChecks(prev => ({ ...prev, kateter: !prev.kateter }))}
                className={`font-bold inline-flex items-center gap-1 rounded px-1 py-0.5 ${isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-sky-50'}`}
              >
                <span className="font-mono">{prosedurInvasifChecks.kateter ? '( ✓ )' : '(   )'}</span>
                <span>Kateter urine</span>
              </button>
              <input
                type="text"
                disabled={isReadOnly}
                value={kateterUrine}
                onChange={e => setKateterUrine(e.target.value)}
                placeholder="Ukuran kateter & jumlah cc..."
                className="border-b border-black text-[11px] px-1 flex-1 min-w-[200px]"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setProsedurInvasifChecks(prev => ({ ...prev, infus: !prev.infus }))}
                className={`font-bold inline-flex items-center gap-1 rounded px-1 py-0.5 ${isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-sky-50'}`}
              >
                <span className="font-mono">{prosedurInvasifChecks.infus ? '( ✓ )' : '(   )'}</span>
                <span>Infus di</span>
              </button>
              <input
                type="text"
                disabled={isReadOnly}
                value={infusTerpasang}
                onChange={e => setInfusTerpasang(e.target.value)}
                placeholder="Lokasi, cairan, jumlah, kecepatan tts/menit..."
                className="border-b border-black text-[11px] px-1 flex-1 min-w-[240px]"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setProsedurInvasifChecks(prev => ({ ...prev, ngt: !prev.ngt }))}
                className={`font-bold inline-flex items-center gap-1 rounded px-1 py-0.5 ${isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-sky-50'}`}
              >
                <span className="font-mono">{prosedurInvasifChecks.ngt ? '( ✓ )' : '(   )'}</span>
                <span>NGT</span>
              </button>
              <input
                type="text"
                disabled={isReadOnly}
                value={ngtTerpasang}
                onChange={e => setNgtTerpasang(e.target.value)}
                placeholder="Terpasang / Tidak terpasang..."
                className="border-b border-black text-[11px] px-1 flex-1 min-w-[150px]"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setProsedurInvasifChecks(prev => ({ ...prev, lain: !prev.lain }))}
                className={`font-bold inline-flex items-center gap-1 rounded px-1 py-0.5 ${isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-sky-50'}`}
              >
                <span className="font-mono">{prosedurInvasifChecks.lain ? '( ✓ )' : '(   )'}</span>
                <span>Lain-lain:</span>
              </button>
              <input
                type="text"
                disabled={isReadOnly}
                value={prosedurLain}
                onChange={e => setProsedurLain(e.target.value)}
                placeholder="Prosedur invasif / penunjang lainnya..."
                className="border-b border-black text-[11px] px-1 flex-1 min-w-[240px]"
              />
            </div>
          </div>
        </div>

        {/* RIWAYAT / KEADAAN PSIKOSOSIAL DAN SPIRITUAL (1-4) */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            RIWAYAT / KEADAAN PSIKOSOSIAL DAN SPIRITUAL
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div>
              <span className="font-bold">1. Bahasa yang digunakan:</span>
              <input
                type="text"
                value={psikososial.bahasa}
                onChange={e => setPsikososial({ ...psikososial, bahasa: e.target.value })}
                className="border-b border-black w-full p-0.5 mt-0.5"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold">2. Bicara:</span>
              {(['Jelas', 'Relevan', 'Tidak sesuai'] as const).map(bc => (
                <label key={bc} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="bicaraPaper"
                    checked={psikososial.bicara === bc}
                    onChange={() => setPsikososial({ ...psikososial, bicara: bc })}
                  />
                  <span>( {psikososial.bicara === bc ? '✓' : ' '} ) {bc}</span>
                </label>
              ))}
            </div>
            <div>
              <span className="font-bold">3. Persepsi pasien tentang penyakitnya:</span>
              <input
                type="text"
                value={psikososial.persepsiPenyakit}
                onChange={e => setPsikososial({ ...psikososial, persepsiPenyakit: e.target.value })}
                className="border-b border-black w-full p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">4. Perubahan yang dirasa setelah sakit:</span>
              <input
                type="text"
                value={psikososial.perubahanDirasa}
                onChange={e => setPsikososial({ ...psikososial, perubahanDirasa: e.target.value })}
                className="border-b border-black w-full p-0.5 mt-0.5"
              />
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">2</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 3 (PAGE 3) — PSIKOSOSIAL (5-16) & POLA KEBIASAAN SAAT INI */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        {/* PSIKOSOSIAL 5 - 16 */}
        <div className="border border-black p-3 space-y-2 text-[11px]">
          <div>
            <span className="font-bold">5. Perhatian terhadap orang lain:</span>
            <input
              type="text"
              value={psikososial.perhatianOrangLain}
              onChange={e => setPsikososial({ ...psikososial, perhatianOrangLain: e.target.value })}
              className="border-b border-black w-full p-0.5 mt-0.5"
            />
          </div>
          <div>
            <span className="font-bold">6. Hubungan dengan keluarga:</span>
            <input
              type="text"
              value={psikososial.hubunganKeluarga}
              onChange={e => setPsikososial({ ...psikososial, hubunganKeluarga: e.target.value })}
              className="border-b border-black w-full p-0.5 mt-0.5"
            />
          </div>
          <div>
            <span className="font-bold">7. Kegemaran atau Hiburan:</span>
            <input
              type="text"
              value={psikososial.kegemaran}
              onChange={e => setPsikososial({ ...psikososial, kegemaran: e.target.value })}
              className="border-b border-black w-full p-0.5 mt-0.5"
            />
          </div>
          <div>
            <span className="font-bold">8. Hambatan dalam melaksanakan kegemaran atau hiburan:</span>
            <input
              type="text"
              value={psikososial.hambatanKegemaran}
              onChange={e => setPsikososial({ ...psikososial, hambatanKegemaran: e.target.value })}
              className="border-b border-black w-full p-0.5 mt-0.5"
            />
          </div>
          <div>
            <span className="font-bold">9. Ibadah yang dilakukan:</span>
            <input
              type="text"
              value={psikososial.ibadah}
              onChange={e => setPsikososial({ ...psikososial, ibadah: e.target.value })}
              className="border-b border-black w-full p-0.5 mt-0.5"
            />
          </div>
          <div>
            <span className="font-bold">10. Hambatan dalam melaksanakan ibadah:</span>
            <input
              type="text"
              value={psikososial.hambatanIbadah}
              onChange={e => setPsikososial({ ...psikososial, hambatanIbadah: e.target.value })}
              className="border-b border-black w-full p-0.5 mt-0.5"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200">
            <div className="flex items-center gap-2">
              <span className="font-bold">11. Masalah perkawinan:</span>
              {(['Tidak ada', 'Ada'] as const).map(mp => (
                <label key={mp} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="masalahPerkawinanPaper"
                    checked={psikososial.masalahPerkawinan === mp}
                    onChange={() => setPsikososial({ ...psikososial, masalahPerkawinan: mp })}
                  />
                  <span>( {psikososial.masalahPerkawinan === mp ? '✓' : ' '} ) {mp}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold">12. Mengalami kekerasan fisik:</span>
              {(['Tidak ada', 'Ada'] as const).map(kf => (
                <label key={kf} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="kekerasanFisikPaper"
                    checked={psikososial.kekerasanFisik === kf}
                    onChange={() => setPsikososial({ ...psikososial, kekerasanFisik: kf })}
                  />
                  <span>( {psikososial.kekerasanFisik === kf ? '✓' : ' '} ) {kf}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold">13. Trauma dalam kehidupan:</span>
              {(['Tidak ada', 'Ada'] as const).map(tk => (
                <label key={tk} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="traumaKehidupanPaper"
                    checked={psikososial.traumaKehidupan === tk}
                    onChange={() => setPsikososial({ ...psikososial, traumaKehidupan: tk })}
                  />
                  <span>( {psikososial.traumaKehidupan === tk ? '✓' : ' '} ) {tk}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold">14. Gangguan tidur:</span>
              {(['Tidak ada', 'Ada'] as const).map(gt => (
                <label key={gt} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="gangguanTidurPaper"
                    checked={psikososial.gangguanTidur === gt}
                    onChange={() => setPsikososial({ ...psikososial, gangguanTidur: gt })}
                  />
                  <span>( {psikososial.gangguanTidur === gt ? '✓' : ' '} ) {gt}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold">15. Konsultasi dengan psikologi / psikiater:</span>
              {(['Tidak ada', 'Ada'] as const).map(kp => (
                <label key={kp} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="konsultasiPsikologiPaper"
                    checked={psikososial.konsultasiPsikologi === kp}
                    onChange={() => setPsikososial({ ...psikososial, konsultasiPsikologi: kp })}
                  />
                  <span>( {psikososial.konsultasiPsikologi === kp ? '✓' : ' '} ) {kp}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold">16. Apakah perlu rohaniawan:</span>
              {(['Ya', 'Tidak'] as const).map(pr => (
                <label key={pr} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="perluRohaniawanPaper"
                    checked={psikososial.perluRohaniawan === pr}
                    onChange={() => setPsikososial({ ...psikososial, perluRohaniawan: pr })}
                  />
                  <span>( {psikososial.perluRohaniawan === pr ? '✓' : ' '} ) {pr}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* POLA KEBIASAAN SAAT INI */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            POLA KEBIASAAN SAAT INI
          </div>
          <div className="p-3 space-y-3 text-[11px]">
            {/* NUTRISI */}
            <div className="space-y-1">
              <div className="font-bold uppercase text-[11px] underline">NUTRISI</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="font-semibold">1. Nafsu makan:</span>
                  <input type="text" value={polaKebiasaan.nutrisi.nafsuMakan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, nafsuMakan: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">2. Frekuensi makan / hari:</span>
                  <input type="text" value={polaKebiasaan.nutrisi.frekuensiMakan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, frekuensiMakan: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2 flex-wrap">
                  <span className="font-semibold">3. Porsi makan yang dapat dihabiskan:</span>
                  {(['1 porsi', '1/2 porsi', '1/4 porsi'] as const).map(pm => (
                    <label key={pm} className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="porsiMakanPaper" checked={polaKebiasaan.nutrisi.porsiMakan === pm} onChange={() => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, porsiMakan: pm } })} />
                      <span>( {polaKebiasaan.nutrisi.porsiMakan === pm ? '✓' : ' '} ) {pm}</span>
                    </label>
                  ))}
                </div>
                <div>
                  <span className="font-semibold">4. Makanan yang disukai:</span>
                  <input type="text" value={polaKebiasaan.nutrisi.makananDisukai} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, makananDisukai: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">5. Makanan pantangan:</span>
                  <input type="text" value={polaKebiasaan.nutrisi.makananPantangan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, makananPantangan: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div className="sm:col-span-2">
                  <span className="font-semibold">6. Masalah saat makan (nyeri menelan/mual/muntah/dll):</span>
                  <input type="text" value={polaKebiasaan.nutrisi.masalahMakan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, nutrisi: { ...polaKebiasaan.nutrisi, masalahMakan: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
              </div>
            </div>

            {/* MINUM */}
            <div className="space-y-1 pt-2 border-t border-slate-300">
              <div className="font-bold uppercase text-[11px] underline">MINUM</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="font-semibold">1. Jenis minuman:</span>
                  <input type="text" value={polaKebiasaan.minum.jenisMinuman} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, minum: { ...polaKebiasaan.minum, jenisMinuman: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">2. Banyaknya (cc / gelas / botol per hari):</span>
                  <input type="text" value={polaKebiasaan.minum.banyaknya} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, minum: { ...polaKebiasaan.minum, banyaknya: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">3. Minuman kesukaan:</span>
                  <input type="text" value={polaKebiasaan.minum.minumanKesukaan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, minum: { ...polaKebiasaan.minum, minumanKesukaan: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">4. Masalah saat minum (nyeri menelan/mual/muntah/dll):</span>
                  <input type="text" value={polaKebiasaan.minum.masalahMinum} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, minum: { ...polaKebiasaan.minum, masalahMinum: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
              </div>
            </div>

            {/* ELIMINASI BAB & BAK */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-300">
              <div className="space-y-1">
                <div className="font-bold uppercase text-[11px] underline">ELIMINASI BAB</div>
                <div>
                  <span className="font-semibold">1. Frekuensi BAB / hari :</span>
                  <input type="text" value={polaKebiasaan.eliminasiBab.frekuensi} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBab: { ...polaKebiasaan.eliminasiBab, frekuensi: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">2. Bau :</span>
                  <input type="text" value={polaKebiasaan.eliminasiBab.bau} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBab: { ...polaKebiasaan.eliminasiBab, bau: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">3. Konsistensi :</span>
                  <input type="text" value={polaKebiasaan.eliminasiBab.konsistensi} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBab: { ...polaKebiasaan.eliminasiBab, konsistensi: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">4. Warna :</span>
                  <input type="text" value={polaKebiasaan.eliminasiBab.warna} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBab: { ...polaKebiasaan.eliminasiBab, warna: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">5. Kelainan :</span>
                  <input type="text" value={polaKebiasaan.eliminasiBab.kelainan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBab: { ...polaKebiasaan.eliminasiBab, kelainan: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-bold uppercase text-[11px] underline">ELIMINASI BAK</div>
                <div>
                  <span className="font-semibold">1. Frekuensi BAK / hari:</span>
                  <input type="text" value={polaKebiasaan.eliminasiBak.frekuensi} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBak: { ...polaKebiasaan.eliminasiBak, frekuensi: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">2. Jumlah urine / hari:</span>
                  <input type="text" value={polaKebiasaan.eliminasiBak.jumlahUrine} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBak: { ...polaKebiasaan.eliminasiBak, jumlahUrine: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">3. Warna:</span>
                  <input type="text" value={polaKebiasaan.eliminasiBak.warna} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBak: { ...polaKebiasaan.eliminasiBak, warna: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">4. Bau:</span>
                  <input type="text" value={polaKebiasaan.eliminasiBak.bau} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBak: { ...polaKebiasaan.eliminasiBak, bau: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">5. Kelainan:</span>
                  <input type="text" value={polaKebiasaan.eliminasiBak.kelainan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, eliminasiBak: { ...polaKebiasaan.eliminasiBak, kelainan: e.target.value } })} className="border-b border-black w-full p-0.5" />
                </div>
              </div>
            </div>

            {/* POLA ISTIRAHAT */}
            <div className="space-y-1 pt-2 border-t border-slate-300">
              <div className="font-bold uppercase text-[11px] underline">POLA ISTIRAHAT</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center gap-1">
                  <span className="font-semibold">1. Kebiasaan tidur siang:</span>
                  <input type="text" value={polaKebiasaan.polaIstirahat.tidurSiangJam} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, polaIstirahat: { ...polaKebiasaan.polaIstirahat, tidurSiangJam: e.target.value } })} className="border-b border-black w-14 text-center font-bold" />
                  <span>Jam/hari</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold">2. Kebiasaan tidur malam:</span>
                  <input type="text" value={polaKebiasaan.polaIstirahat.tidurMalamJam} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, polaIstirahat: { ...polaKebiasaan.polaIstirahat, tidurMalamJam: e.target.value } })} className="border-b border-black w-14 text-center font-bold" />
                  <span>Jam/hari</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">3</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 4 (PAGE 4) — AKTIVITAS, KEBERSIHAN, NYERI 0-10 & FISIK KEPALA-TELINGA */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        {/* Pola Istirahat Lanjutan */}
        <div className="border border-black p-3 space-y-1.5 text-[11px]">
          <div>
            <span className="font-semibold">3. Sulit tidur atau terbangun malam hari:</span>
            <input type="text" value={polaKebiasaan.polaIstirahat.sulitTidur} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, polaIstirahat: { ...polaKebiasaan.polaIstirahat, sulitTidur: e.target.value } })} className="border-b border-black w-full p-0.5" />
          </div>
          <div>
            <span className="font-semibold">4. Tindakan mengatasinya:</span>
            <input type="text" value={polaKebiasaan.polaIstirahat.tindakanMengatasi} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, polaIstirahat: { ...polaKebiasaan.polaIstirahat, tindakanMengatasi: e.target.value } })} className="border-b border-black w-full p-0.5" />
          </div>
          <div>
            <span className="font-semibold">5. Kebiasaan pengantar tidur:</span>
            <input type="text" value={polaKebiasaan.polaIstirahat.pengantarTidur} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, polaIstirahat: { ...polaKebiasaan.polaIstirahat, pengantarTidur: e.target.value } })} className="border-b border-black w-full p-0.5" />
          </div>
        </div>

        {/* AKTIVITAS */}
        <div className="border border-black p-3 space-y-1.5 text-[11px]">
          <div className="font-bold uppercase text-[11px] underline">AKTIVITAS</div>
          {[
            'dapat menolong diri sendiri',
            'ditolong dengan bantuan minimum (sebagian)',
            'ditolong dengan bantuan maksimum (keseluruhan)'
          ].map((ak, idx) => (
            <label key={idx} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="aktivitasPaper"
                checked={polaKebiasaan.aktivitas.includes(ak.split(' ')[0])}
                onChange={() => setPolaKebiasaan({ ...polaKebiasaan, aktivitas: ak as any })}
              />
              <span>{idx + 1}. ( {polaKebiasaan.aktivitas.includes(ak.split(' ')[0]) ? '✓' : ' '} ) {ak}</span>
            </label>
          ))}
        </div>

        {/* KEBERSIHAN PERORANGAN */}
        <div className="border border-black p-3 space-y-2 text-[11px]">
          <div className="font-bold uppercase text-[11px] underline">KEBERSIHAN PERORANGAN</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="flex items-center gap-1">
              <span>1. Mandi :</span>
              <input type="text" value={polaKebiasaan.kebersihan.mandiKaliHari} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, kebersihan: { ...polaKebiasaan.kebersihan, mandiKaliHari: e.target.value } })} className="border-b border-black w-10 text-center font-bold" />
              <span>kali/hari</span>
            </div>
            <div className="flex items-center gap-1">
              <span>2. Gosok gigi:</span>
              <input type="text" value={polaKebiasaan.kebersihan.gosokGigiKaliHari} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, kebersihan: { ...polaKebiasaan.kebersihan, gosokGigiKaliHari: e.target.value } })} className="border-b border-black w-10 text-center font-bold" />
              <span>kali/hari</span>
            </div>
            <div className="flex items-center gap-1">
              <span>3. Cuci rambut:</span>
              <input type="text" value={polaKebiasaan.kebersihan.cuciRambutKaliHari} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, kebersihan: { ...polaKebiasaan.kebersihan, cuciRambutKaliHari: e.target.value } })} className="border-b border-black w-10 text-center font-bold" />
              <span>kali/hari</span>
            </div>
          </div>
          <div>
            <span className="font-semibold">4. Kondisi kuku:</span>
            <input type="text" value={polaKebiasaan.kebersihan.kondisiKuku} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, kebersihan: { ...polaKebiasaan.kebersihan, kondisiKuku: e.target.value } })} className="border-b border-black w-full p-0.5" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold">5. Kesulitan dalam hal:</span>
            {[
              'pergerakan tubuh',
              'BAB/BAK',
              'Mandi',
              'Bersolek',
              'Menggunakan pakaian',
              'Sesak nafas setelah beraktivitas',
              'mudah lelah setelah beraktivitas'
            ].map(ks => (
              <label key={ks} className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={polaKebiasaan.kebersihan.kesulitan.includes(ks)}
                  onChange={() => {
                    const current = polaKebiasaan.kebersihan.kesulitan;
                    const next = current.includes(ks) ? current.filter(x => x !== ks) : [...current, ks];
                    setPolaKebiasaan({ ...polaKebiasaan, kebersihan: { ...polaKebiasaan.kebersihan, kesulitan: next } });
                  }}
                />
                <span>( {polaKebiasaan.kebersihan.kesulitan.includes(ks) ? '✓' : ' '} ) {ks}</span>
              </label>
            ))}
          </div>
          <div>
            <span className="font-semibold">6. Hambatan dalam personal hygiene:</span>
            <input type="text" value={polaKebiasaan.kebersihan.hambatan} onChange={e => setPolaKebiasaan({ ...polaKebiasaan, kebersihan: { ...polaKebiasaan.kebersihan, hambatan: e.target.value } })} className="border-b border-black w-full p-0.5" />
          </div>
        </div>

        {/* PENGKAJIAN NYERI LENGKAP NUMERIC 0-10 & WONG BAKER FACES */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            PENGKAJIAN NYERI
          </div>
          <div className="p-3 space-y-3 text-[11px]">
            {/* Visual Pain Scale 0 - 10 with clickable faces & numbers */}
            <div className="border border-black p-3 bg-slate-50">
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
                    className={`flex flex-col items-center cursor-pointer p-1 rounded transition-transform ${
                      skalaNyeri === face.score ? 'scale-110 bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-slate-200'
                    }`}
                  >
                    <span className="text-2xl">{face.emoji}</span>
                    <span className="text-[10px] whitespace-pre-line mt-1">{face.label}</span>
                  </button>
                ))}
              </div>

              {/* Number buttons 0 to 10 */}
              <div className="pt-2 border-t border-slate-300">
                <div className="flex items-center justify-between mb-1 text-[10px] font-bold">
                  <span>Pilih Skala Nyeri (0 - 10):</span>
                  <div className="flex items-center gap-1">
                    <span>Atau Ketik:</span>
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
                      className="w-12 text-center p-0.5 border border-black font-bold text-xs bg-white"
                    />
                    <span>/ 10</span>
                  </div>
                </div>
                <div className="grid grid-cols-11 gap-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setSkalaNyeri(n);
                        setAdaNyeri(n > 0 ? 'Ya' : 'Tidak');
                      }}
                      className={`py-1 text-center font-bold text-xs border cursor-pointer ${
                        skalaNyeri === n
                          ? 'bg-black text-white border-black ring-1 ring-black'
                          : 'bg-white hover:bg-slate-100 text-black border-slate-400'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Table Skor & Interpretasi vs Formulir Nyeri */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="border border-black">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black bg-slate-100">
                      <th className="p-1.5 border-r border-black font-bold w-20">Skor</th>
                      <th className="p-1.5 font-bold">Interpretasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black text-[11px]">
                    <tr className={skalaNyeri === 0 ? 'bg-amber-100 font-bold' : ''}>
                      <td className="p-1.5 border-r border-black font-mono">0</td>
                      <td className="p-1.5">Tidak Nyeri</td>
                    </tr>
                    <tr className={skalaNyeri >= 1 && skalaNyeri <= 3 ? 'bg-amber-100 font-bold' : ''}>
                      <td className="p-1.5 border-r border-black font-mono">1-3</td>
                      <td className="p-1.5">Nyeri Ringan</td>
                    </tr>
                    <tr className={skalaNyeri >= 4 && skalaNyeri <= 6 ? 'bg-amber-100 font-bold' : ''}>
                      <td className="p-1.5 border-r border-black font-mono">4-6</td>
                      <td className="p-1.5">Nyeri Sedang</td>
                    </tr>
                    <tr className={skalaNyeri >= 7 && skalaNyeri <= 10 ? 'bg-amber-100 font-bold' : ''}>
                      <td className="p-1.5 border-r border-black font-mono">7-10</td>
                      <td className="p-1.5">Nyeri Berat</td>
                    </tr>
                  </tbody>
                </table>
                <div className="p-2 border-t border-black font-bold">
                  Interpretasi: {skalaNyeri === 0 ? 'Tidak Nyeri' : skalaNyeri <= 3 ? 'Nyeri Ringan' : skalaNyeri <= 6 ? 'Nyeri Sedang' : 'Nyeri Berat'}
                </div>
              </div>

              <div className="border border-black p-2.5 space-y-1.5 text-[11px]">
                <div className="flex items-center gap-3">
                  <span className="font-bold">Nyeri :</span>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="adaNyeriPaper" checked={adaNyeri === 'Tidak'} onChange={() => { setAdaNyeri('Tidak'); setSkalaNyeri(0); }} />
                    <span>( {adaNyeri === 'Tidak' ? '✓' : ' '} ) Tidak</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="adaNyeriPaper" checked={adaNyeri === 'Ya'} onChange={() => { setAdaNyeri('Ya'); if (skalaNyeri === 0) setSkalaNyeri(3); }} />
                    <span>( {adaNyeri === 'Ya' ? '✓' : ' '} ) Ya, Skala : {skalaNyeri}</span>
                  </label>
                </div>
                <div>
                  <span className="font-semibold">Lokasi nyeri :</span>
                  <input type="text" value={lokasiNyeri} onChange={e => setLokasiNyeri(e.target.value)} className="border-b border-black w-full p-0.5" />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold">Frekuensi Nyeri :</span>
                  {(['Jarang', 'Hilang timbul', 'Terus-menerus'] as const).map(fr => (
                    <label key={fr} className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="frekNyPaper" checked={frekuensiNyeri === fr} onChange={() => setFrekuensiNyeri(fr)} />
                      <span>( {frekuensiNyeri === fr ? '✓' : ' '} ) {fr}</span>
                    </label>
                  ))}
                </div>
                <div>
                  <span className="font-semibold">Lama Nyeri :</span>
                  <input type="text" value={lamaNyeri} onChange={e => setLamaNyeri(e.target.value)} className="border-b border-black w-full p-0.5" />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold">Menjalar :</span>
                  <input type="text" value={nyeriMenjalar} onChange={e => setNyeriMenjalar(e.target.value)} className="border-b border-black flex-1 p-0.5" />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold">Kualitas Nyeri :</span>
                  {(['Tumpul', 'Tajam', 'Panas/terbakar', 'Lain-lain'] as const).map(kn => (
                    <label key={kn} className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="kualitasNyPaper" checked={kualitasNyeri === kn} onChange={() => setKualitasNyeri(kn)} />
                      <span>( {kualitasNyeri === kn ? '✓' : ' '} ) {kn}</span>
                    </label>
                  ))}
                </div>
                <div>
                  <span className="font-semibold">Faktor pemicu/yang memperberat :</span>
                  <input type="text" value={faktorPemicu} onChange={e => setFaktorPemicu(e.target.value)} className="border-b border-black w-full p-0.5" />
                </div>
                <div>
                  <span className="font-semibold">Faktor yang mengurangi/menghilangkan nyeri :</span>
                  <input type="text" value={faktorPereda} onChange={e => setFaktorPereda(e.target.value)} className="border-b border-black w-full p-0.5" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PEMERIKSAAN FISIK (Rambut, Mata, Hidung, Telinga) */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs flex flex-wrap items-center justify-between gap-2">
            <span>PEMERIKSAAN FISIK</span>
            {!isReadOnly && (
              <div className="flex items-center gap-1.5 print:hidden normal-case font-semibold text-[10px]">
                <button
                  type="button"
                  onClick={() => setFisikDetail(EMPTY_PEMERIKSAAN_FISIK_DETAIL)}
                  className="px-2 py-0.5 rounded bg-slate-700 hover:bg-rose-700 text-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                  title="Kosongkan semua centang dan teks pemeriksaan fisik agar bisa diisi dari awal"
                >
                  <Eraser className="w-3 h-3" />
                  <span>Kosongkan Isian</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFisikDetail(INITIAL_PEMERIKSAAN_FISIK_DETAIL)}
                  className="px-2 py-0.5 rounded bg-sky-700 hover:bg-sky-600 text-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                  title="Muat contoh isian standar pemeriksaan fisik"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Isi Contoh Default</span>
                </button>
              </div>
            )}
          </div>
          <div className="divide-y divide-black text-[11px]">
            {/* RAMBUT DAN KEBERSIHAN KEPALA */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
                RAMBUT DAN KEBERSIHAN KEPALA
              </div>
              <div className="md:col-span-9 p-2 space-y-1">
                <div>- Warna rambut: {renderFisikInput('warnaRambut', 'w-52', 'Warna rambut...')}</div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Keadaan rambut:</span>
                  {renderSingleOpts('keadaanRambut', ['tumbuh subur', 'rontok'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Kulit kepala :</span>
                  {renderMultiOpts('kulitKepala', ['Bersih', 'Ketombe', 'Kotor dan bau', 'Pediculosis', 'Ada lesi /luka'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Terdapat benjolan:</span>
                  {renderSingleOpts('benjolanKepala', ['Ya', 'Tidak'])}
                </div>
              </div>
            </div>

            {/* MATA */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
                MATA
              </div>
              <div className="md:col-span-9 p-2 space-y-1">
                <div>- Ketajaman penglihatan / visus: {renderFisikInput('visus', 'w-60', 'Ketajaman / visus...')}</div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Fungsi penglihatan:</span>
                  {renderSingleOpts('fungsiPenglihatan', ['Jelas', 'Tidak jelas/kabur', 'Penglihatan Ganda'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Sclera :</span>
                  {renderSingleOpts('sclera', ['Tidak ikterik', 'Ikterik', 'Merah (radang)'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Pupil:</span>
                  {renderSingleOpts('pupilBentuk', ['Isokor', 'Anisokor'])}
                  <span>, </span>
                  {renderSingleOpts('pupilReaksi', ['Bereaksi terhadap cahaya', 'Tidak bereaksi terhadap cahaya'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Konjungtiva:</span>
                  {renderSingleOpts('konjungtiva', ['Tidak anemis', 'Anemis', 'Merah'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Pemakaian kaca mata / lensa :</span>
                  {renderSingleOpts('kacamata', ['Tidak', 'Ya'])}
                  <span>, Ukuran:</span>
                  {renderFisikInput('kacamataUkuran', 'w-24', 'misal +1.50 D')}
                </div>
                <div>- Kelainan bentuk: {renderFisikInput('mataKelainanBentuk', 'w-56', 'Tidak ada / sebutkan...')}</div>
              </div>
            </div>

            {/* HIDUNG */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
                HIDUNG
              </div>
              <div className="md:col-span-9 p-2 space-y-1">
                <div>- Fungsi penciuman: {renderFisikInput('fungsiPenciuman', 'w-52', 'Normal / terganggu...')}</div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Polip:</span>
                  {renderSingleOpts('polip', ['Tidak ada', 'Ya'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Perdarahan:</span>
                  {renderSingleOpts('hidungPerdarahan', ['Tidak ada', 'Ya'])}
                  <span>, jumlah:</span>
                  {renderFisikInput('hidungPerdarahanJumlah', 'w-24', 'jumlah...')}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Peradangan:</span>
                  {renderSingleOpts('hidungPeradangan', ['Tidak ada', 'Ya'])}
                </div>
                <div>- Kelainan bentuk: {renderFisikInput('hidungKelainanBentuk', 'w-56', 'Septum di tengah simetris...')}</div>
              </div>
            </div>

            {/* TELINGA */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
                TELINGA
              </div>
              <div className="md:col-span-9 p-2 space-y-1">
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Serumen:</span>
                  {renderSingleOpts('serumen', ['Tidak ada', 'Ada'])}
                  <span>({renderFisikInput('serumenKet', 'w-24', 'keterangan...')})</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Cairan:</span>
                  {renderSingleOpts('telingaCairan', ['Tidak ada', 'Ada'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Peradangan:</span>
                  {renderSingleOpts('telingaPeradangan', ['Tidak ada', 'Ada'])}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Alat bantu dengar:</span>
                  {renderSingleOpts('alatBantuDengar', ['Tidak ada', 'Ada'])}
                </div>
                <div>- Fungsi pendengaran: {renderFisikInput('fungsiPendengaran', 'w-52', 'Baik bilateral...')}</div>
                <div>- Kelainan bentuk: {renderFisikInput('telingaKelainanBentuk', 'w-52', 'Tidak ada...')}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">4</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 5 (PAGE 5) — MULUT, LEHER, PERNAPASAN, KARDIO, GASTROINTESTINAL */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        <div className="border border-black divide-y divide-black text-[11px]">
          {/* MULUT DAN TENGGOROKAN */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              MULUT DAN TENGGOROKAN
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Rongga:</span>
                {renderMultiOpts('ronggaMulut', ['Bersih dan tidak ada kelainan', 'Bau', 'Sariawan', 'Stomatitis', 'Tumor / peradangan'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Lidah:</span>
                {renderMultiOpts('lidah', ['Bersih tidak ada kelainan', 'Kotor/bercak', 'Hiperemik', 'Radang'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Tonsil:</span>
                {renderSingleOpts('tonsil', ['Tidak bengkak', 'Pembengkakan'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Keadaan gigi:</span>
                {renderMultiOpts('keadaanGigi', ['Bersih', 'Sisa makanan', 'Caries', 'Karang gigi', 'Perdarahan', 'Abses', 'Gigi palsu'])}
              </div>
              <div>- Fungsi pengecapan: {renderFisikInput('fungsiPengecapan', 'w-48', 'Baik...')}</div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Gangguan menelan:</span>
                {renderSingleOpts('gangguanMenelan', ['Tidak ada', 'Ada'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Kesulitan bicara:</span>
                {renderSingleOpts('mulutKesulitanBicara', ['Tidak ada', 'Ada'])}
              </div>
            </div>
          </div>

          {/* LEHER */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              LEHER
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Kelenjar thyroid:</span>
                {renderMultiOpts('kelenjarThyroid', ['Tidak ada pembengkakan / nyeri tekan', 'Bengkak', 'Nyeri tekan'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Tekanan vena jugularis:</span>
                {renderSingleOpts('tvj', ['Normal', 'Meninggi'])}
              </div>
            </div>
          </div>

          {/* PERNAPASAN / THORAX */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              PERNAPASAN / THORAX
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Obstruksi jalan nafas :</span>
                {renderSingleOpts('obstruksiJalanNafas', ['Tidak', 'Ya'], false)}
                <span>, penyebab:</span>
                {renderFisikInput('obstruksiPenyebab', 'w-32', 'penyebab...')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Sesak nafas :</span>
                {renderSingleOpts('sesakNafas', ['Tidak', 'Ya', 'Apneu'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Pemakaian alat bantu nafas:</span>
                {renderSingleOpts('alatBantuNafas', ['Tidak', 'Ya'], false)}
                <span>({renderFisikInput('alatBantuNafasKet', 'w-40', 'jenis & lpm...')})</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Batuk :</span>
                {renderSingleOpts('batuk', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Slem :</span>
                {renderSingleOpts('slem', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Bentuk Dada :</span>
                {renderSingleOpts('bentukDada', ['Nomochest', 'Barrel Chest', 'Pigeon Chest', 'Funnel Chest'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Nafas Cuping Hidung:</span>
                {renderSingleOpts('nafasCupingHidung', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Retraksi dada :</span>
                {renderMultiOpts('retraksiDada', ['Tidak ada', 'Suprasternal', 'Substernal', 'Intercostal'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Krepitasi:</span>
                {renderSingleOpts('krepitasi', ['Tidak', 'Ya'], false)}
                <span>, area:</span>
                {renderFisikInput('krepitasiArea', 'w-32', 'area...')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Chest tube thoraks:</span>
                {renderSingleOpts('chestTube', ['Tidak', 'Ya'], false)}
                <span>, jumlah :</span>
                {renderFisikInput('chestTubeJumlah', 'w-16', '-')}
                <span>, Jenis cairan :</span>
                {renderFisikInput('chestTubeJenis', 'w-20', '-')}
                <span>, Warna:</span>
                {renderFisikInput('chestTubeWarna', 'w-20', '-')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Bunyi Nafas :</span>
                {renderSingleOpts('bunyiNafas', ['Normal', 'Abnormal'], false)}
                <span>({renderFisikInput('bunyiNafasKet', 'w-44', 'Wheezing/rales/ronchi...')})</span>
              </div>
            </div>
          </div>

          {/* KARDIOVASKULER / THORAX */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              KARDIOVASKULER / THORAX
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Riw. pemakaian alat :</span>
                {renderSingleOpts('kardioRiwAlat', ['Tidak', 'Ya'], false)}
                <span>:</span>
                {renderFisikInput('kardioRiwAlatKet', 'w-36', 'sebutkan...')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Kulit :</span>
                {renderMultiOpts('kardioKulit', ['Pucat', 'Sianosis', 'Tidak ada masalah'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Temperatur :</span>
                {renderMultiOpts('kardioTemperatur', ['Hangat', 'Dingin', 'Diaporesis'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Iktus Cordis :</span>
                {renderMultiOpts('iktusCordis', ['Terlihat', 'Tidak', 'Iktus Kordis Teraba di ICS V LMCS'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Batas Jantung :</span>
                {renderSingleOpts('batasJantung', ['Normal', 'Pembesaran'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Bunyi jantung :</span>
                {renderSingleOpts('bunyiJantung', ['Normal', 'Abnormal'], false)}
                <span>({renderFisikInput('bunyiJantungKet', 'w-40', 'Murmur/Galop S3 / S4...')})*</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Irama jantung :</span>
                {renderSingleOpts('iramaJantung', ['Reguler', 'Irreguler'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Ekstremitas (CRT) :</span>
                {renderSingleOpts('crt', ['<2 dtk', '>2dtk'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Akral :</span>
                {renderSingleOpts('akral', ['Hangat', 'Dingin'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Edema :</span>
                {renderSingleOpts('kardioEdema', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Nyeri dada :</span>
                {renderSingleOpts('nyeriDada', ['Tidak', 'Ya'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Sianosis:</span>
                {renderSingleOpts('kardioSianosis', ['Tidak', 'Ya'])}
              </div>
            </div>
          </div>

          {/* SISTEM GASTROINTESTINAL */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              SISTEM GASTROINTESTINAL
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Makan :</span>
                {renderMultiOpts('makanCara', ['Oral', 'Enteral (NGT/OGT)', 'Parenteral'], false)}
                <span>Frekuensi:</span>
                {renderFisikInput('makanFrekuensi', 'w-28', 'misal 3x sehari')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Refleks menelan :</span>
                {renderSingleOpts('refleksMenelan', ['Baik', 'Tidak'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Refleks mengunyah :</span>
                {renderSingleOpts('refleksMengunyah', ['Baik', 'Tidak'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Abdomen :</span>
                {renderMultiOpts('abdomenBentuk', ['Bentuk', 'Cembung', 'Datar', 'Cekung'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Nyeri :</span>
                {renderSingleOpts('abdomenNyeri', ['Tidak', 'Ya'], false)}
                <span>, area:</span>
                {renderFisikInput('abdomenNyeriArea', 'w-36', 'area nyeri...')}
                <span>, Bising usus:</span>
                {renderFisikInput('bisingUsus', 'w-24', '... x/mnt')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Massa abdomen :</span>
                {renderSingleOpts('massaAbdomen', ['Tidak', 'Ya'], false)}
                <span>, area:</span>
                {renderFisikInput('massaAbdomenArea', 'w-28', 'area...')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Stoma :</span>
                {renderSingleOpts('abdomenStoma', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Drain :</span>
                {renderSingleOpts('drain', ['Tidak', 'Ya'], false)}
                <span>, Jumlah cairan:</span>
                {renderFisikInput('drainJumlah', 'w-16', '-')}
                <span>cc, Warna:</span>
                {renderFisikInput('drainWarna', 'w-20', '-')}
              </div>
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">5</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 6 (PAGE 6) — MUSKULOSKELETAL, NEUROLOGI, UROGENITAL, INTEGUMEN & MST */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        <div className="border border-black divide-y divide-black text-[11px]">
          {/* SISTEM MUSKULOSKELETAL */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              SISTEM MUSKULOSKELETAL
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Fraktur :</span>
                  {renderSingleOpts('fraktur', ['Tidak', 'Ya'], false)}
                  <span>, area:</span>
                  {renderFisikInput('frakturArea', 'w-20', '-')}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Mobilitas :</span>
                  {renderSingleOpts('mobilitas', ['Mandiri', 'Dibantu'], false)}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Edema :</span>
                  {renderSingleOpts('muskuloEdema', ['Tidak', 'Ya'], false)}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Laserasi :</span>
                  {renderSingleOpts('laserasi', ['Tidak', 'Ya'], false)}
                  <span>, area:</span>
                  {renderFisikInput('laserasiArea', 'w-20', '-')}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Abrasi :</span>
                  {renderSingleOpts('abrasi', ['Tidak', 'Ya'], false)}
                  <span>, area:</span>
                  {renderFisikInput('abrasiArea', 'w-20', '-')}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Dekubitus :</span>
                  {renderSingleOpts('dekubitus', ['Tidak', 'Ya'], false)}
                  <span>, area:</span>
                  {renderFisikInput('dekubitusArea', 'w-20', '-')}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Luka bakar :</span>
                  {renderSingleOpts('lukaBakar', ['Tidak', 'Ya'], false)}
                  <span>, area:</span>
                  {renderFisikInput('lukaBakarArea', 'w-20', '-')}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Sindrom kompartemen/DVT:</span>
                  {renderSingleOpts('dvt', ['Tidak', 'Ya'], false)}
                  <span>, area:</span>
                  {renderFisikInput('dvtArea', 'w-20', '-')}
                </div>
                <div className="flex flex-wrap items-center gap-x-1">
                  <span>- Drop foot :</span>
                  {renderSingleOpts('dropFoot', ['Tidak', 'Ya'], false)}
                  <span>, area:</span>
                  {renderFisikInput('dropFootArea', 'w-20', '-')}
                </div>
              </div>

              {/* Kekuatan Otot Bagan Palang Cross */}
              <div className="pt-2 border-t border-slate-300 flex flex-wrap items-center gap-6">
                <div>
                  <span className="font-bold block mb-1">- Kekuatan otot:</span>
                  <div className="grid grid-cols-2 w-28 text-center font-mono font-bold border border-black bg-slate-50 p-1">
                    <input
                      type="text"
                      maxLength={2}
                      disabled={isReadOnly}
                      value={fisikDetail.kekuatanOtotKananAtas}
                      onChange={e => setFisikField('kekuatanOtotKananAtas', e.target.value)}
                      placeholder="5"
                      title="Ekstremitas Atas Kanan (0-5)"
                      className="w-full text-center border-r border-b border-black bg-transparent focus:bg-sky-50 focus:outline-none py-0.5"
                    />
                    <input
                      type="text"
                      maxLength={2}
                      disabled={isReadOnly}
                      value={fisikDetail.kekuatanOtotKiriAtas}
                      onChange={e => setFisikField('kekuatanOtotKiriAtas', e.target.value)}
                      placeholder="5"
                      title="Ekstremitas Atas Kiri (0-5)"
                      className="w-full text-center border-b border-black bg-transparent focus:bg-sky-50 focus:outline-none py-0.5"
                    />
                    <input
                      type="text"
                      maxLength={2}
                      disabled={isReadOnly}
                      value={fisikDetail.kekuatanOtotKananBawah}
                      onChange={e => setFisikField('kekuatanOtotKananBawah', e.target.value)}
                      placeholder="5"
                      title="Ekstremitas Bawah Kanan (0-5)"
                      className="w-full text-center border-r border-black bg-transparent focus:bg-sky-50 focus:outline-none py-0.5"
                    />
                    <input
                      type="text"
                      maxLength={2}
                      disabled={isReadOnly}
                      value={fisikDetail.kekuatanOtotKiriBawah}
                      onChange={e => setFisikField('kekuatanOtotKiriBawah', e.target.value)}
                      placeholder="5"
                      title="Ekstremitas Bawah Kiri (0-5)"
                      className="w-full text-center bg-transparent focus:bg-sky-50 focus:outline-none py-0.5"
                    />
                  </div>
                </div>

                <div className="text-[10px] space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-1">
                    <span>- Refleks: Bisep :</span>
                    {renderSingleOpts('refleksBisep', ['Tidak ada', 'Ada'], false)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1">
                    <span>Trisep :</span>
                    {renderSingleOpts('refleksTrisep', ['Tidak ada', 'Ada'], false)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1">
                    <span>Brakioradialis :</span>
                    {renderSingleOpts('refleksBrakioradialis', ['Tidak ada', 'Ada'], false)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1">
                    <span>Patella :</span>
                    {renderSingleOpts('refleksPatella', ['Tidak ada', 'Ada'], false)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1">
                    <span>Achiles :</span>
                    {renderSingleOpts('refleksAchiles', ['Tidak ada', 'Ada'], false)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1">
                    <span>Babinski :</span>
                    {renderSingleOpts('refleksBabinski', ['Negatif', 'Positif'], false)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SISTEM NEUROLOGI */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              SISTEM NEUROLOGI
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Kesulitan bicara :</span>
                {renderSingleOpts('neuroKesulitanBicara', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Kelemahan alat gerak :</span>
                {renderSingleOpts('kelemahanAlatGerak', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Terpasang EVD :</span>
                {renderSingleOpts('terpasangEvd', ['Tidak', 'Ya'], false)}
                <span>, area:</span>
                {renderFisikInput('evdArea', 'w-20', '-')}
                <span>, Jumlah cairan:</span>
                {renderFisikInput('evdJumlah', 'w-14', '-')}
                <span>cc, Warna:</span>
                {renderFisikInput('evdWarna', 'w-20', '-')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Tremor:</span>
                {renderSingleOpts('tremor', ['Ya', 'Tidak'])}
              </div>
            </div>
          </div>

          {/* SISTEM UROGENITAL */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              SISTEM UROGENITAL
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Perubahan pola BAK :</span>
                {renderSingleOpts('perubahanPolaBak', ['Tidak', 'Ya'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Ginjal:</span>
                {renderMultiOpts('ginjal', ['Teraba', 'Nyeri', 'Tidak teraba', 'Tidak nyeri'])}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Terpasang alat bantu :</span>
                {renderSingleOpts('uroAlatBantu', ['Tidak', 'Ya'], false)}
                <span>, Jelaskan:</span>
                {renderFisikInput('uroAlatBantuKet', 'w-48', 'jelaskan...')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Stoma :</span>
                {renderSingleOpts('uroStoma', ['Tidak', 'Ya'], false)}
              </div>
            </div>
          </div>

          {/* SISTEM INTEGUMEN */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 p-2 font-bold uppercase bg-slate-100 border-b md:border-b-0 md:border-r border-black flex items-center">
              SISTEM INTEGUMEN
            </div>
            <div className="md:col-span-9 p-2 space-y-1">
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Warna kulit :</span>
                {renderMultiOpts('integumenWarna', ['Pucat', 'Sianosis', 'Tidak ada masalah'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Luka :</span>
                {renderSingleOpts('integumenLuka', ['Tidak', 'Ya'], false)}
                <span>, area:</span>
                {renderFisikInput('integumenLukaArea', 'w-28', '-')}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Benjolan :</span>
                {renderSingleOpts('integumenBenjolan', ['Tidak', 'Ya'], false)}
                <span>, area:</span>
                {renderFisikInput('integumenBenjolanArea', 'w-24', '-')}
                <span>, Ukuran:</span>
                {renderFisikInput('integumenBenjolanUkuran', 'w-16', '-')}
                <span>cm</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Suhu :</span>
                {renderSingleOpts('integumenSuhu', ['Hangat', 'Dingin'], false)}
              </div>
              <div className="flex flex-wrap items-center gap-x-1">
                <span>- Turgor kulit:</span>
                {renderSingleOpts('turgorKulit', ['Elastis', 'Tidak elastik/jelek', 'Keriput'])}
              </div>
              <div>- Kelembaban: {renderFisikInput('kelembaban', 'w-44', 'Lembab normal...')}</div>
              <div>- Sensasi: {renderFisikInput('sensasi', 'w-44', 'Baik bilateral...')}</div>
            </div>
          </div>
        </div>

        {/* SKRINING NUTRISI DENGAN MST */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            SKRINING NUTRISI DENGAN MST (Malnutrisi Screening Tools)
          </div>
          <div className="p-3 grid grid-cols-1 md:grid-cols-12 gap-3 text-[11px]">
            <div className="md:col-span-7 space-y-2">
              <div>
                <span className="font-bold">1. Apakah berat badan (BB) anda menurun akhir-akhir ini tanpa direncanakan?</span>
                <div className="space-y-0.5 ml-3 mt-1">
                  {[
                    { label: 'Tidak', score: 0 },
                    { label: 'Ya, 1 – 5 kg', score: 1 },
                    { label: 'Ya, 6 – 10 kg', score: 2 },
                    { label: 'Ya, 11 – 15 kg', score: 3 },
                    { label: 'Ya, > 15 kg', score: 4 },
                    { label: 'Tidak yakin', score: 2 }
                  ].map(opt => (
                    <label key={opt.label} className="flex items-center justify-between cursor-pointer">
                      <span className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name="mstTurunBbPaper"
                          checked={mstTurunBb === opt.score}
                          onChange={() => setMstTurunBb(opt.score)}
                        />
                        <span>( {mstTurunBb === opt.score ? '✓' : ' '} ) {opt.label}</span>
                      </span>
                      <span className="font-mono font-bold">{opt.score}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-bold">2. Apakah nafsu makan anda berkurang?</span>
                <div className="space-y-0.5 ml-3 mt-1">
                  {[
                    { label: 'Tidak', score: 0 },
                    { label: 'Ya', score: 1 }
                  ].map(opt => (
                    <label key={opt.label} className="flex items-center justify-between cursor-pointer">
                      <span className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name="mstNafsuPaper"
                          checked={mstNafsuMakan === opt.score}
                          onChange={() => setMstNafsuMakan(opt.score)}
                        />
                        <span>( {mstNafsuMakan === opt.score ? '✓' : ' '} ) {opt.label}</span>
                      </span>
                      <span className="font-mono font-bold">{opt.score}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-bold">3. Sakit Berat:</span>
                <div className="space-y-0.5 ml-3 mt-1">
                  {[
                    { label: 'Tidak', score: 0 },
                    { label: 'Ya', score: 1 }
                  ].map(opt => (
                    <label key={opt.label} className="flex items-center justify-between cursor-pointer">
                      <span className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name="mstSakitPaper"
                          checked={mstSakitBerat === opt.score}
                          onChange={() => setMstSakitBerat(opt.score)}
                        />
                        <span>( {mstSakitBerat === opt.score ? '✓' : ' '} ) {opt.label}</span>
                      </span>
                      <span className="font-mono font-bold">{opt.score}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-5 border border-black p-3 space-y-2 bg-slate-50">
              <div className="font-bold flex justify-between items-center border-b border-black pb-1">
                <span>Total Skor MST:</span>
                <span className="font-mono text-sm">{totalMst}</span>
              </div>
              <div className="space-y-1">
                <span className="font-bold block">Catatan / Nilai MST:</span>
                <div className={`p-1 rounded ${totalMst <= 1 ? 'bg-emerald-100 font-bold' : ''}`}>
                  ( {totalMst <= 1 ? '✓' : ' '} ) Risiko Rendah (MST = 0 – 1)
                </div>
                <div className={`p-1 rounded ${totalMst >= 2 && totalMst <= 3 ? 'bg-amber-100 font-bold' : ''}`}>
                  ( {totalMst >= 2 && totalMst <= 3 ? '✓' : ' '} ) Risiko Sedang (MST = 2 – 3)
                </div>
                <div className={`p-1 rounded ${totalMst >= 4 ? 'bg-rose-100 font-bold' : ''}`}>
                  ( {totalMst >= 4 ? '✓' : ' '} ) Risiko Tinggi (MST = 4 – 5)
                </div>
              </div>
              <p className="text-[10px] text-slate-600 leading-tight pt-1">
                Monitoring lebih lanjut dilakukan oleh Ahli Gizi.<br />
                *Bila resiko rendah dilakukan skrinning ulang setiap 7 hari<br />
                *Bila resiko sedang dan tinggi dilakukan pengkajian gizi lebih lanjut oleh ahli gizi
              </p>
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">6</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 7 (PAGE 7) — RUMUS MIFFLIN, SKALA MORSE & BRADEN SCALE */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        {/* PERHITUNGAN KALORI MENGGUNAKAN RUMUS MIFFLIN */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            PERHITUNGAN KALORI MENGGUNAKAN RUMUS MIFFLIN
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div className="font-bold">Basal Metabolic rate (BMR):</div>
            <div className="font-mono text-[10px] space-y-0.5 bg-slate-50 p-2 border border-slate-300 rounded">
              <div>Laki-laki = (10x BB (kg)) + (6.25 x TB (cm)) – (5x umur tahun) + 5 = <strong className="text-blue-900">{bmrMifflin} kkal</strong></div>
              <div>Perempuan = (10x BB (kg)) + (6.25 x TB (cm)) – (5x umur tahun) – 161 = <strong className="text-purple-900">{patient.gender === 'F' ? bmrMifflin : '-'} kkal</strong></div>
            </div>

            <table className="w-full text-left border border-black border-collapse mt-2">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold">Level Aktivitas Fisik</th>
                  <th className="p-1.5 border-r border-black font-bold w-40">Nilai Level Aktivitas Fisik</th>
                  <th className="p-1.5 font-bold w-20">Pilih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black text-[11px]">
                {[
                  { level: 'Tidak aktif (tidak berolahraga sama sekali)', val: 1.2 },
                  { level: 'Cukup aktif (berolahraga 1-3x seminggu)', val: 1.375 },
                  { level: 'Aktif (berolahraga atau 3-5x seminggu)', val: 1.55 },
                  { level: 'Sangat aktif (berolahraga atau 6-7x seminggu)', val: 1.725 }
                ].map(item => (
                  <tr key={item.val} className={levelAktivitas === item.val ? 'bg-amber-100 font-bold' : ''}>
                    <td className="p-1.5 border-r border-black">{item.level}</td>
                    <td className="p-1.5 border-r border-black font-mono">{item.val}</td>
                    <td className="p-1.5 text-center">
                      <input
                        type="radio"
                        name="levelAktivitasPaper"
                        checked={levelAktivitas === item.val}
                        onChange={() => setLevelAktivitas(item.val)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="p-2 border border-black bg-slate-50 font-bold flex justify-between items-center text-xs">
              <span>Total Energy Expenditure (TEE) = BMR x (level aktivitas fisik):</span>
              <span className="font-mono text-sm text-emerald-900">{teeMifflin} kkal / hari</span>
            </div>
          </div>
        </div>

        {/* PENILAIAN RESIKO JATUH SKALA MORSE */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            PENILAIAN RESIKO JATUH — SKALA MORSE
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <table className="w-full text-left border border-black border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold">Faktor resiko</th>
                  <th className="p-1.5 border-r border-black font-bold">Keterangan</th>
                  <th className="p-1.5 border-r border-black font-bold w-16 text-center">Nilai</th>
                  <th className="p-1.5 font-bold w-16 text-center">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black text-[11px]">
                <tr>
                  <td rowSpan={2} className="p-1.5 border-r border-black font-medium">Riwayat jatuh yang baru atau dalam satu bulan terakhir</td>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, riwayatJatuh: 0 })}>
                    <input type="radio" checked={morseData.riwayatJatuh === 0} readOnly /> Tidak
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">0</td>
                  <td rowSpan={2} className="p-1.5 text-center font-bold font-mono bg-slate-50">{morseData.riwayatJatuh}</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, riwayatJatuh: 25 })}>
                    <input type="radio" checked={morseData.riwayatJatuh === 25} readOnly /> Ya
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">25</td>
                </tr>

                <tr>
                  <td rowSpan={2} className="p-1.5 border-r border-black font-medium">Diagnosa Medis sekunder &gt;1</td>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, diagnosaSekunder: 0 })}>
                    <input type="radio" checked={morseData.diagnosaSekunder === 0} readOnly /> Tidak
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">0</td>
                  <td rowSpan={2} className="p-1.5 text-center font-bold font-mono bg-slate-50">{morseData.diagnosaSekunder}</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, diagnosaSekunder: 15 })}>
                    <input type="radio" checked={morseData.diagnosaSekunder === 15} readOnly /> Ya
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">15</td>
                </tr>

                <tr>
                  <td rowSpan={3} className="p-1.5 border-r border-black font-medium">Alat bantu jalan</td>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, alatBantuJalan: 0 })}>
                    <input type="radio" checked={morseData.alatBantuJalan === 0} readOnly /> Bed Rest atau dibantu perawat
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">0</td>
                  <td rowSpan={3} className="p-1.5 text-center font-bold font-mono bg-slate-50">{morseData.alatBantuJalan}</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, alatBantuJalan: 15 })}>
                    <input type="radio" checked={morseData.alatBantuJalan === 15} readOnly /> Penopang tongkat/ walker
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">15</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, alatBantuJalan: 30 })}>
                    <input type="radio" checked={morseData.alatBantuJalan === 30} readOnly /> Berpegangan pada Furniture
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">30</td>
                </tr>

                <tr>
                  <td rowSpan={2} className="p-1.5 border-r border-black font-medium">Terapi Intravena infus / Lock Heparin</td>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, infusLock: 0 })}>
                    <input type="radio" checked={morseData.infusLock === 0} readOnly /> Tidak
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">0</td>
                  <td rowSpan={2} className="p-1.5 text-center font-bold font-mono bg-slate-50">{morseData.infusLock}</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, infusLock: 20 })}>
                    <input type="radio" checked={morseData.infusLock === 20} readOnly /> Ya
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">20</td>
                </tr>

                <tr>
                  <td rowSpan={3} className="p-1.5 border-r border-black font-medium">Cara berjalan dan berpindah</td>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, caraBerjalan: 0 })}>
                    <input type="radio" checked={morseData.caraBerjalan === 0} readOnly /> Normal / Bedrest / Immobilisasi
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">0</td>
                  <td rowSpan={3} className="p-1.5 text-center font-bold font-mono bg-slate-50">{morseData.caraBerjalan}</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, caraBerjalan: 10 })}>
                    <input type="radio" checked={morseData.caraBerjalan === 10} readOnly /> Lemah
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">10</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, caraBerjalan: 20 })}>
                    <input type="radio" checked={morseData.caraBerjalan === 20} readOnly /> Terganggu
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">20</td>
                </tr>

                <tr>
                  <td rowSpan={2} className="p-1.5 border-r border-black font-medium">Status Mental</td>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, statusMental: 0 })}>
                    <input type="radio" checked={morseData.statusMental === 0} readOnly /> Orientasi sesuai kemampuan diri
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">0</td>
                  <td rowSpan={2} className="p-1.5 text-center font-bold font-mono bg-slate-50">{morseData.statusMental}</td>
                </tr>
                <tr>
                  <td className="p-1.5 border-r border-black cursor-pointer" onClick={() => setMorseData({ ...morseData, statusMental: 15 })}>
                    <input type="radio" checked={morseData.statusMental === 15} readOnly /> Lupa / keterbatasan diri
                  </td>
                  <td className="p-1.5 border-r border-black text-center font-mono">15</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-black font-bold">
                  <td colSpan={3} className="p-1.5 border-r border-black text-right">Jumlah Skor Skala Morse:</td>
                  <td className="p-1.5 text-center font-mono text-sm">{totalMorse}</td>
                </tr>
              </tfoot>
            </table>

            {/* Kriteria Skala Morse */}
            <div className="border border-black p-2 bg-slate-50 space-y-1">
              <div className="font-bold">Hasil Interpretasi Skala Morse:</div>
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className={`p-1.5 border ${totalMorse < 25 ? 'bg-emerald-100 border-emerald-600 font-bold' : 'border-slate-300'}`}>
                  Tidak beresiko (0 – 24): Perawatan dasar
                </div>
                <div className={`p-1.5 border ${totalMorse >= 25 && totalMorse <= 50 ? 'bg-amber-100 border-amber-600 font-bold' : 'border-slate-300'}`}>
                  Resiko Rendah (25 – 50): Intervensi jatuh standar
                </div>
                <div className={`p-1.5 border ${totalMorse > 50 ? 'bg-rose-100 border-rose-600 font-bold' : 'border-slate-300'}`}>
                  Resiko tinggi (≥ 50): Intervensi jatuh Resiko tinggi
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PENGKAJIAN PRESSURE ULCER BRADEN SCALE */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            PENGKAJIAN PRESSURE ULCER — BRADEN SCALE
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <table className="w-full text-left border border-black border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold w-24">Parameter</th>
                  <th className="p-1.5 border-r border-black font-bold text-center">1</th>
                  <th className="p-1.5 border-r border-black font-bold text-center">2</th>
                  <th className="p-1.5 border-r border-black font-bold text-center">3</th>
                  <th className="p-1.5 border-r border-black font-bold text-center">4</th>
                  <th className="p-1.5 font-bold text-center w-12">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                <tr>
                  <td className="p-1.5 border-r border-black font-bold">Persepsi Sensori</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.persepsiSensori === 1 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, persepsiSensori: 1 })}>Keterbatasan Penuh</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.persepsiSensori === 2 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, persepsiSensori: 2 })}>Sangat terbatas</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.persepsiSensori === 3 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, persepsiSensori: 3 })}>Keterbatasan ringan</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.persepsiSensori === 4 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, persepsiSensori: 4 })}>Tidak ada keterbatasan</td>
                  <td className="p-1 text-center font-bold font-mono">{bradenData.persepsiSensori}</td>
                </tr>

                <tr>
                  <td className="p-1.5 border-r border-black font-bold">Kelembaban</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.kelembaban === 1 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, kelembaban: 1 })}>Lembab terus menerus</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.kelembaban === 2 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, kelembaban: 2 })}>Sangat lembab</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.kelembaban === 3 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, kelembaban: 3 })}>Kadang-kadang lembab</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.kelembaban === 4 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, kelembaban: 4 })}>Tidak ada lembab</td>
                  <td className="p-1 text-center font-bold font-mono">{bradenData.kelembaban}</td>
                </tr>

                <tr>
                  <td className="p-1.5 border-r border-black font-bold">Aktivitas</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.aktivitas === 1 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, aktivitas: 1 })}>Ditempat tidur</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.aktivitas === 2 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, aktivitas: 2 })}>Diatas kursi</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.aktivitas === 3 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, aktivitas: 3 })}>Kadang-kadang berjalan</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.aktivitas === 4 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, aktivitas: 4 })}>Sering berjalan</td>
                  <td className="p-1 text-center font-bold font-mono">{bradenData.aktivitas}</td>
                </tr>

                <tr>
                  <td className="p-1.5 border-r border-black font-bold">Mobilisasi</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.mobilisasi === 1 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, mobilisasi: 1 })}>Tidak Dapat bergerak</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.mobilisasi === 2 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, mobilisasi: 2 })}>Pergerakan sangat terbatas</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.mobilisasi === 3 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, mobilisasi: 3 })}>Keterbatasan ringan</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.mobilisasi === 4 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, mobilisasi: 4 })}>Tidak ada keterbatasan</td>
                  <td className="p-1 text-center font-bold font-mono">{bradenData.mobilisasi}</td>
                </tr>

                <tr>
                  <td className="p-1.5 border-r border-black font-bold">Status Nutrisi</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.statusNutrisi === 1 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, statusNutrisi: 1 })}>Sangat Buruk</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.statusNutrisi === 2 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, statusNutrisi: 2 })}>Tidak adekuat</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.statusNutrisi === 3 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, statusNutrisi: 3 })}>Adekuat</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.statusNutrisi === 4 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, statusNutrisi: 4 })}>Baik sekali</td>
                  <td className="p-1 text-center font-bold font-mono">{bradenData.statusNutrisi}</td>
                </tr>

                <tr>
                  <td className="p-1.5 border-r border-black font-bold">Friksi/ Gesekan</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.friksiGesekan === 1 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, friksiGesekan: 1 })}>Bermasalah</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.friksiGesekan === 2 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, friksiGesekan: 2 })}>Potensi bermasalah</td>
                  <td className={`p-1 border-r border-black cursor-pointer ${bradenData.friksiGesekan === 3 ? 'bg-amber-200 font-bold' : ''}`} onClick={() => setBradenData({ ...bradenData, friksiGesekan: 3 })}>Tidak ada masalah</td>
                  <td className="p-1 border-r border-black text-center text-slate-400 bg-slate-100">-</td>
                  <td className="p-1 text-center font-bold font-mono">{bradenData.friksiGesekan}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-black font-bold">
                  <td colSpan={5} className="p-1.5 border-r border-black text-right">Total Skor Braden Scale:</td>
                  <td className="p-1.5 text-center font-mono text-sm">{totalBraden}</td>
                </tr>
              </tfoot>
            </table>

            <div className="p-2 border border-black bg-slate-50 text-[10px]">
              <strong>Kategori Braden Scale:</strong> &lt; 10 = risiko sangat tinggi, 10 – 12 = risiko tinggi, 13 – 14 = resiko sedang, 15 – 18 = Berisiko, &gt; 19 = risiko rendah/ tidak berisiko.<br />
              <strong className="text-black">Hasil Interpretasi Saat Ini: </strong>
              <span className="font-bold underline">
                {totalBraden < 10 ? 'Risiko Sangat Tinggi' : totalBraden <= 12 ? 'Risiko Tinggi' : totalBraden <= 14 ? 'Risiko Sedang' : totalBraden <= 18 ? 'Berisiko' : 'Risiko Rendah / Tidak Berisiko'}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">7</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 8 (PAGE 8) — BARTHEL INDEKS, PENUNJANG & TERAPI */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        {/* ASESSMEN FUNGSIONAL BARTHEL INDEKS 10 FUNGSI */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            ASESSMEN FUNGSIONAL (BARTHEL INDEKS 10 FUNGSI)
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <table className="w-full text-left border border-black border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1 border-r border-black font-bold w-6 text-center">No</th>
                  <th className="p-1 border-r border-black font-bold">FUNGSI</th>
                  <th className="p-1 border-r border-black font-bold">KETERANGAN</th>
                  <th className="p-1 border-r border-black font-bold w-12 text-center">SKOR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {barthelItems.map((item, idx) => (
                  <tr key={item.no} className="hover:bg-slate-50">
                    <td className="p-1 border-r border-black text-center font-bold">{item.no}</td>
                    <td className="p-1 border-r border-black font-semibold">{item.fungsi}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.keterangan}
                        onChange={e => {
                          const updated = [...barthelItems];
                          updated[idx].keterangan = e.target.value;
                          setBarthelItems(updated);
                        }}
                        className="w-full p-0.5 border-b border-transparent hover:border-black focus:border-black"
                      />
                    </td>
                    <td className="p-1 text-center font-mono font-bold">
                      <input
                        type="number"
                        min={0}
                        max={3}
                        value={item.skor}
                        onChange={e => {
                          const updated = [...barthelItems];
                          updated[idx].skor = parseInt(e.target.value) || 0;
                          setBarthelItems(updated);
                        }}
                        className="w-10 text-center border border-slate-300 p-0.5 rounded font-bold"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-black font-bold">
                  <td colSpan={3} className="p-1.5 border-r border-black text-right uppercase">TOTAL SKOR BARTHEL:</td>
                  <td className="p-1.5 text-center font-mono text-sm">{totalBarthel} / 20</td>
                </tr>
              </tfoot>
            </table>

            <div className="p-2 border border-black bg-slate-50 text-[10px]">
              Mandiri: 20, Ketergantungan ringan: 12-19, Ketergantungan sedang: 9-11, Ketergantungan berat: 5-8, Ketergantungan total: 0-4<br />
              <strong className="text-black">Hasil Interpretasi : </strong>
              <span className="font-bold underline">
                {totalBarthel === 20 ? 'Mandiri' : totalBarthel >= 12 ? 'Ketergantungan Ringan' : totalBarthel >= 9 ? 'Ketergantungan Sedang' : totalBarthel >= 5 ? 'Ketergantungan Berat' : 'Ketergantungan Total'}
              </span>
            </div>
          </div>
        </div>

        {/* PEMERIKSAAN PENUNJANG (Dapat Diketik Langsung & + Tambah Baris Tanpa Prompt) */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs flex justify-between items-center">
            <span>PEMERIKSAAN PENUNJANG</span>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddPenunjangRow}
                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer print:hidden"
              >
                <Plus className="w-3 h-3" />
                <span>+ Tambah Baris</span>
              </button>
            )}
          </div>
          <div className="p-3 text-[11px]">
            <table className="w-full text-left border border-black border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold w-10 text-center">NO</th>
                  <th className="p-1.5 border-r border-black font-bold">PEMERIKSAAN</th>
                  <th className="p-1.5 border-r border-black font-bold w-48">HASIL</th>
                  <th className="p-1.5 border-r border-black print:border-r-0 font-bold w-48">NILAI NORMAL</th>
                  {!isReadOnly && <th className="p-1.5 font-bold w-10 text-center print:hidden">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-black text-[11px]">
                {penunjangList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-1 border-r border-black text-center font-bold">{item.no}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.pemeriksaan}
                        onChange={e => {
                          const updated = [...penunjangList];
                          updated[idx].pemeriksaan = e.target.value;
                          setPenunjangList(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 focus:border-black rounded"
                      />
                    </td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.hasil}
                        onChange={e => {
                          const updated = [...penunjangList];
                          updated[idx].hasil = e.target.value;
                          setPenunjangList(updated);
                        }}
                        className="w-full p-0.5 font-mono font-bold text-blue-900 border border-transparent hover:border-slate-300 focus:border-black rounded"
                      />
                    </td>
                    <td className="p-1 border-r border-black print:border-r-0">
                      <input
                        type="text"
                        value={item.nilaiNormal}
                        onChange={e => {
                          const updated = [...penunjangList];
                          updated[idx].nilaiNormal = e.target.value;
                          setPenunjangList(updated);
                        }}
                        className="w-full p-0.5 font-mono text-slate-600 border border-transparent hover:border-slate-300 focus:border-black rounded"
                      />
                    </td>
                    {!isReadOnly && (
                      <td className="p-1 text-center print:hidden">
                        <button
                          type="button"
                          onClick={() => handleRemovePenunjangRow(idx)}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* TERAPI (Dapat Diketik Langsung & + Tambah Baris Tanpa Prompt) */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs flex justify-between items-center">
            <span>TERAPI</span>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddTerapiRow}
                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer print:hidden"
              >
                <Plus className="w-3 h-3" />
                <span>+ Tambah Baris</span>
              </button>
            )}
          </div>
          <div className="p-3 text-[11px]">
            <table className="w-full text-left border border-black border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold w-10 text-center">NO</th>
                  <th className="p-1.5 border-r border-black font-bold">TERAPI / OBAT</th>
                  <th className="p-1.5 border-r border-black font-bold w-36">DOSIS</th>
                  <th className="p-1.5 border-r border-black font-bold w-36">CARA PEMBERIAN</th>
                  <th className="p-1.5 border-r border-black print:border-r-0 font-bold">INDIKASI</th>
                  {!isReadOnly && <th className="p-1.5 font-bold w-10 text-center print:hidden">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-black text-[11px]">
                {terapiList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-1 border-r border-black text-center font-bold">{item.no}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.terapiObat}
                        onChange={e => {
                          const updated = [...terapiList];
                          updated[idx].terapiObat = e.target.value;
                          setTerapiList(updated);
                        }}
                        className="w-full p-0.5 font-bold border border-transparent hover:border-slate-300 focus:border-black rounded"
                      />
                    </td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.dosis}
                        onChange={e => {
                          const updated = [...terapiList];
                          updated[idx].dosis = e.target.value;
                          setTerapiList(updated);
                        }}
                        className="w-full p-0.5 font-mono text-blue-900 border border-transparent hover:border-slate-300 focus:border-black rounded"
                      />
                    </td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.caraPemberian}
                        onChange={e => {
                          const updated = [...terapiList];
                          updated[idx].caraPemberian = e.target.value;
                          setTerapiList(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 focus:border-black rounded"
                      />
                    </td>
                    <td className="p-1 border-r border-black print:border-r-0">
                      <input
                        type="text"
                        value={item.indikasi}
                        onChange={e => {
                          const updated = [...terapiList];
                          updated[idx].indikasi = e.target.value;
                          setTerapiList(updated);
                        }}
                        className="w-full p-0.5 text-slate-700 border border-transparent hover:border-slate-300 focus:border-black rounded"
                      />
                    </td>
                    {!isReadOnly && (
                      <td className="p-1 text-center print:hidden">
                        <button
                          type="button"
                          onClick={() => handleRemoveTerapiRow(idx)}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">8</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 9 (PAGE 9) — KEBUTUHAN EDUKASI, DISCHARGE PLANNING, ORIENTASI */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        {/* KEBUTUHAN EDUKASI */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            KEBUTUHAN EDUKASI
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div>
              <span className="font-bold">1. Apa yang keluarga ketahui tentang penyakit pasien :</span>
              <input
                type="text"
                value={edukasiKeluarga.pengetahuan}
                onChange={e => setEdukasiKeluarga({ ...edukasiKeluarga, pengetahuan: e.target.value })}
                className="border-b border-black w-full p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">2. Informasi apa yang ingin diketahui/ diperlukan oleh keluarga :</span>
              <input
                type="text"
                value={edukasiKeluarga.kebutuhanInfo}
                onChange={e => setEdukasiKeluarga({ ...edukasiKeluarga, kebutuhanInfo: e.target.value })}
                className="border-b border-black w-full p-0.5 mt-0.5"
              />
            </div>
            <div>
              <span className="font-bold">3. Siapa dari keluarga yang akan ikut terlibat dalam perawatan Pasien selanjutnya :</span>
              <input
                type="text"
                value={edukasiKeluarga.keterlibatan}
                onChange={e => setEdukasiKeluarga({ ...edukasiKeluarga, keterlibatan: e.target.value })}
                className="border-b border-black w-full p-0.5 mt-0.5"
              />
            </div>
          </div>
        </div>

        {/* PERENCANAAN PULANG (DISCHARGE PLANNING) */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            PERENCANAAN PULANG (DISCHARGE PLANNING)
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="font-bold">Tempat tinggal Pasien setelah pulang :</span>
              <input
                type="text"
                value={tempatTinggalPulang}
                onChange={e => setTempatTinggalPulang(e.target.value)}
                className="border-b border-black flex-1 p-0.5 font-semibold"
              />
            </div>

            <table className="w-full text-left border border-black border-collapse text-[11px] mt-2">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold w-10 text-center">No</th>
                  <th className="p-1.5 border-r border-black font-bold">Kriteria Pasien</th>
                  <th className="p-1.5 border-r border-black font-bold w-12 text-center">Ya</th>
                  <th className="p-1.5 border-r border-black font-bold w-12 text-center">Tidak</th>
                  <th className="p-1.5 font-bold w-64">Ket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {dischargeList.map((dc, idx) => (
                  <tr key={dc.no} className="hover:bg-slate-50">
                    <td className="p-1 border-r border-black text-center font-bold">{dc.no}</td>
                    <td className="p-1 border-r border-black">{dc.kriteria}</td>
                    <td className="p-1 border-r border-black text-center cursor-pointer" onClick={() => {
                      const updated = [...dischargeList];
                      updated[idx].status = 'Ya';
                      setDischargeList(updated);
                    }}>
                      <input type="radio" checked={dc.status === 'Ya'} readOnly />
                    </td>
                    <td className="p-1 border-r border-black text-center cursor-pointer" onClick={() => {
                      const updated = [...dischargeList];
                      updated[idx].status = 'Tidak';
                      setDischargeList(updated);
                    }}>
                      <input type="radio" checked={dc.status === 'Tidak'} readOnly />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={dc.keterangan}
                        onChange={e => {
                          const updated = [...dischargeList];
                          updated[idx].keterangan = e.target.value;
                          setDischargeList(updated);
                        }}
                        className="w-full p-0.5 border-b border-transparent hover:border-slate-400 focus:border-black text-[10px]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ORIENTASI PASIEN BARU */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs">
            ORIENTASI PASIEN BARU (diberikan penjelasan mengenai)
          </div>
          <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
            {orientasiList.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between border-b border-slate-200 pb-1">
                <span>{item.item} :</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name={`orientasi_${idx}`}
                      checked={item.dijelaskan}
                      onChange={() => {
                        const updated = [...orientasiList];
                        updated[idx].dijelaskan = true;
                        setOrientasiList(updated);
                      }}
                    />
                    <span>( {item.dijelaskan ? '✓' : ' '} ) Ya</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name={`orientasi_${idx}`}
                      checked={!item.dijelaskan}
                      onChange={() => {
                        const updated = [...orientasiList];
                        updated[idx].dijelaskan = false;
                        setOrientasiList(updated);
                      }}
                    />
                    <span>( {!item.dijelaskan ? '✓' : ' '} ) Tidak</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">9</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 10 & 11 (PAGE 10 - 11) — DATA FOKUS & ANALISA DATA */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        {/* DATA FOKUS */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs text-center">
            DATA FOKUS
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-black">
            <div className="p-3 space-y-1">
              <div className="font-bold border-b border-black pb-1 uppercase text-center bg-slate-50">Subyektif</div>
              <textarea
                rows={8}
                value={dataFokusSubyektif}
                onChange={e => setDataFokusSubyektif(e.target.value)}
                className="w-full p-2 border border-transparent hover:border-slate-300 rounded font-mono text-[11px] bg-transparent print:border-0 print:p-0 print:bg-transparent"
              />
            </div>
            <div className="p-3 space-y-1">
              <div className="font-bold border-b border-black pb-1 uppercase text-center bg-slate-50">Obyektif</div>
              <textarea
                rows={8}
                value={dataFokusObyektif}
                onChange={e => setDataFokusObyektif(e.target.value)}
                className="w-full p-2 border border-transparent hover:border-slate-300 rounded font-mono text-[11px] bg-transparent print:border-0 print:p-0 print:bg-transparent"
              />
            </div>
          </div>
        </div>

        {/* ANALISA DATA */}
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs flex justify-between items-center">
            <span>ANALISA DATA</span>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddAnalisaRow}
                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer print:hidden"
              >
                <Plus className="w-3 h-3" />
                <span>+ Tambah Baris Analisa Data</span>
              </button>
            )}
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-black pb-2 text-[11px]">
              <div><strong>Nama Klien :</strong> {patient.name}</div>
              <div><strong>Ruangan / No. Bed :</strong> {ruangan}</div>
              <div><strong>Umur :</strong> {patient.age} Tahun</div>
              <div><strong>Diagnosa Medis :</strong> {diagnosaSaatIni}</div>
            </div>

            <table className="w-full text-left border border-black border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold w-10 text-center">NO</th>
                  <th className="p-1.5 border-r border-black font-bold w-1/3">SYMPTOM (DATA SUBYEKTIF & OBYEKTIF)</th>
                  <th className="p-1.5 border-r border-black font-bold w-1/3">ETIOLOGY (PENYEBAB)</th>
                  <th className="p-1.5 border-r border-black print:border-r-0 font-bold">PROBLEM (MASALAH)</th>
                  {!isReadOnly && <th className="p-1.5 font-bold w-10 text-center print:hidden">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {analisaDataRanap.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-1.5 border-r border-black text-center font-bold align-top">{item.no}</td>
                    <td className="p-1.5 border-r border-black align-top">
                      <textarea
                        rows={4}
                        value={item.symptom}
                        onChange={e => {
                          const updated = [...analisaDataRanap];
                          updated[idx].symptom = e.target.value;
                          setAnalisaDataRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-mono text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1.5 border-r border-black align-top">
                      <textarea
                        rows={4}
                        value={item.etiology}
                        onChange={e => {
                          const updated = [...analisaDataRanap];
                          updated[idx].etiology = e.target.value;
                          setAnalisaDataRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1.5 border-r border-black print:border-r-0 align-top">
                      <textarea
                        rows={4}
                        value={item.problem}
                        onChange={e => {
                          const updated = [...analisaDataRanap];
                          updated[idx].problem = e.target.value;
                          setAnalisaDataRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-bold text-purple-900 text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    {!isReadOnly && (
                      <td className="p-1.5 text-center align-top print:hidden">
                        <button
                          type="button"
                          onClick={() => setAnalisaDataRanap(analisaDataRanap.filter((_, i) => i !== idx))}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">10-11</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 12 (PAGE 12) — DIAGNOSA KEPERAWATAN */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs flex justify-between items-center">
            <span>DIAGNOSA KEPERAWATAN</span>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddDiagnosaRow}
                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer print:hidden"
              >
                <Plus className="w-3 h-3" />
                <span>+ Tambah Diagnosa</span>
              </button>
            )}
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-black pb-2 text-[11px]">
              <div><strong>Nama Klien :</strong> {patient.name}</div>
              <div><strong>Ruangan / No. Bed :</strong> {ruangan}</div>
              <div><strong>Umur :</strong> {patient.age} Tahun</div>
              <div><strong>Diagnosa Medis :</strong> {diagnosaSaatIni}</div>
            </div>

            <table className="w-full text-left border border-black border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1.5 border-r border-black font-bold w-10 text-center">NO</th>
                  <th className="p-1.5 border-r border-black font-bold">DIAGNOSA KEPERAWATAN (PES - Problem etiologi symtom)</th>
                  <th className="p-1.5 border-r border-black print:border-r-0 font-bold w-48">NAMA JELAS</th>
                  {!isReadOnly && <th className="p-1.5 font-bold w-10 text-center print:hidden">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {diagnosaList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-1.5 border-r border-black text-center font-bold align-top">{item.no}</td>
                    <td className="p-1.5 border-r border-black align-top">
                      <textarea
                        rows={3}
                        value={item.diagnosa}
                        onChange={e => {
                          const updated = [...diagnosaList];
                          updated[idx].diagnosa = e.target.value;
                          setDiagnosaList(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-[11px] font-medium bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1.5 border-r border-black print:border-r-0 align-top">
                      <input
                        type="text"
                        value={item.namaJelas}
                        onChange={e => {
                          const updated = [...diagnosaList];
                          updated[idx].namaJelas = e.target.value;
                          setDiagnosaList(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-bold text-sky-950 text-[11px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    {!isReadOnly && (
                      <td className="p-1.5 text-center align-top print:hidden">
                        <button
                          type="button"
                          onClick={() => setDiagnosaList(diagnosaList.filter((_, i) => i !== idx))}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">12</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 13 & 14 (PAGE 13 - 14) — INTERVENSI KEPERAWATAN */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none print:break-after-page">
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs flex justify-between items-center">
            <span>INTERVENSI KEPERAWATAN</span>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddIntervensiRow}
                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer print:hidden"
              >
                <Plus className="w-3 h-3" />
                <span>+ Tambah Intervensi</span>
              </button>
            )}
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-black pb-2 text-[11px]">
              <div><strong>Nama Klien :</strong> {patient.name}</div>
              <div><strong>Ruangan / No. Bed :</strong> {ruangan}</div>
              <div><strong>Umur :</strong> {patient.age} Tahun</div>
              <div><strong>Diagnosa Medis :</strong> {diagnosaSaatIni}</div>
            </div>

            <table className="w-full text-left border border-black border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1 border-r border-black font-bold w-16 text-center">TGL</th>
                  <th className="p-1 border-r border-black font-bold w-1/5">DIAGNOSA KEPERAWATAN (DATA SUBYEKTIF & OBYEKTIF)</th>
                  <th className="p-1 border-r border-black font-bold w-1/5">TUJUAN (HASIL YANG DIHARAPKAN & KRITERIA EVALUASI)</th>
                  <th className="p-1 border-r border-black font-bold w-1/4">INTERVENSI TINDAKAN KEPERAWATAN (Observatif, Mandiri, Edukasi, Kolaborasi)</th>
                  <th className="p-1 border-r border-black font-bold">RASIONAL TINDAKAN</th>
                  <th className="p-1 border-r border-black print:border-r-0 font-bold w-24 text-center">TANDATANGAN & NAMA JELAS</th>
                  {!isReadOnly && <th className="p-1 font-bold w-8 text-center print:hidden">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {intervensiRanap.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-1 border-r border-black align-top font-mono">
                      <input
                        type="date"
                        value={item.tgl}
                        onChange={e => {
                          const updated = [...intervensiRanap];
                          updated[idx].tgl = e.target.value;
                          setIntervensiRanap(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[9px] bg-transparent print:border-0 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top">
                      <textarea
                        rows={6}
                        value={item.diagnosa}
                        onChange={e => {
                          const updated = [...intervensiRanap];
                          updated[idx].diagnosa = e.target.value;
                          setIntervensiRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-medium text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top">
                      <textarea
                        rows={6}
                        value={item.tujuanKriteria}
                        onChange={e => {
                          const updated = [...intervensiRanap];
                          updated[idx].tujuanKriteria = e.target.value;
                          setIntervensiRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top">
                      <textarea
                        rows={6}
                        value={item.intervensi}
                        onChange={e => {
                          const updated = [...intervensiRanap];
                          updated[idx].intervensi = e.target.value;
                          setIntervensiRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top">
                      <textarea
                        rows={6}
                        value={item.rasional}
                        onChange={e => {
                          const updated = [...intervensiRanap];
                          updated[idx].rasional = e.target.value;
                          setIntervensiRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black print:border-r-0 align-top text-center font-bold">
                      <input
                        type="text"
                        value={item.ttdNama}
                        onChange={e => {
                          const updated = [...intervensiRanap];
                          updated[idx].ttdNama = e.target.value;
                          setIntervensiRanap(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] text-center font-bold bg-transparent print:border-0 print:bg-transparent"
                      />
                    </td>
                    {!isReadOnly && (
                      <td className="p-1 text-center align-top print:hidden">
                        <button
                          type="button"
                          onClick={() => setIntervensiRanap(intervensiRanap.filter((_, i) => i !== idx))}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">13-14</div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 15 & 16 (PAGE 15 - 16) — IMPLEMENTASI & CATATAN PERKEMBANGAN (SOAP) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-6 shadow-sm space-y-4 print:p-3 print:shadow-none">
        <div className="border border-black">
          <div className="bg-black text-white font-bold p-1 px-3 uppercase text-xs flex justify-between items-center">
            <span>IMPLEMENTASI KEPERAWATAN DAN CATATAN PERKEMBANGAN (SOAP)</span>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddImplementasiRow}
                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer print:hidden"
              >
                <Plus className="w-3 h-3" />
                <span>+ Tambah Catatan SOAP</span>
              </button>
            )}
          </div>
          <div className="p-3 space-y-2 text-[11px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-black pb-2 text-[11px]">
              <div><strong>Nama Klien :</strong> {patient.name}</div>
              <div><strong>Ruangan / No. Bed :</strong> {ruangan}</div>
              <div><strong>Umur :</strong> {patient.age} Tahun</div>
              <div><strong>Diagnosa Medis :</strong> {diagnosaSaatIni}</div>
            </div>

            <table className="w-full text-left border border-black border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-100 border-b border-black">
                  <th className="p-1 border-r border-black font-bold w-16 text-center">TANGGAL</th>
                  <th className="p-1 border-r border-black font-bold w-1/5">DIAGNOSA KEPERAWATAN</th>
                  <th className="p-1 border-r border-black font-bold w-12 text-center">WAKTU</th>
                  <th className="p-1 border-r border-black font-bold w-1/4">TINDAKAN KEPERAWATAN</th>
                  <th className="p-1 border-r border-black font-bold w-20 text-center">NAMA JELAS</th>
                  <th className="p-1 border-r border-black print:border-r-0 font-bold">EVALUASI Akhir / evaluasi sumatif (SOAP)</th>
                  {!isReadOnly && <th className="p-1 font-bold w-8 text-center print:hidden">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {implementasiRanap.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-1 border-r border-black align-top font-mono">
                      <input
                        type="date"
                        value={item.tanggal}
                        onChange={e => {
                          const updated = [...implementasiRanap];
                          updated[idx].tanggal = e.target.value;
                          setImplementasiRanap(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[9px] bg-transparent print:border-0 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top font-medium">
                      <input
                        type="text"
                        value={item.diagnosa}
                        onChange={e => {
                          const updated = [...implementasiRanap];
                          updated[idx].diagnosa = e.target.value;
                          setImplementasiRanap(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top text-center font-mono font-bold">
                      <input
                        type="text"
                        value={item.waktu}
                        onChange={e => {
                          const updated = [...implementasiRanap];
                          updated[idx].waktu = e.target.value;
                          setImplementasiRanap(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-center text-[10px] bg-transparent print:border-0 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top">
                      <textarea
                        rows={5}
                        value={item.tindakan}
                        onChange={e => {
                          const updated = [...implementasiRanap];
                          updated[idx].tindakan = e.target.value;
                          setImplementasiRanap(updated);
                        }}
                        className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:p-0.5 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black align-top text-center font-bold">
                      <input
                        type="text"
                        value={item.namaJelas}
                        onChange={e => {
                          const updated = [...implementasiRanap];
                          updated[idx].namaJelas = e.target.value;
                          setImplementasiRanap(updated);
                        }}
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] text-center font-bold bg-transparent print:border-0 print:bg-transparent"
                      />
                    </td>
                    <td className="p-1 border-r border-black print:border-r-0 align-top space-y-1">
                      <div className="flex items-center gap-1">
                        <strong className="text-blue-800 w-4">S:</strong>
                        <input
                          type="text"
                          value={item.evaluasiSOAP.s}
                          onChange={e => {
                            const updated = [...implementasiRanap];
                            updated[idx].evaluasiSOAP.s = e.target.value;
                            setImplementasiRanap(updated);
                          }}
                          className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:bg-transparent"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <strong className="text-emerald-800 w-4">O:</strong>
                        <input
                          type="text"
                          value={item.evaluasiSOAP.o}
                          onChange={e => {
                            const updated = [...implementasiRanap];
                            updated[idx].evaluasiSOAP.o = e.target.value;
                            setImplementasiRanap(updated);
                          }}
                          className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:bg-transparent"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <strong className="text-amber-800 w-4">A:</strong>
                        <input
                          type="text"
                          value={item.evaluasiSOAP.a}
                          onChange={e => {
                            const updated = [...implementasiRanap];
                            updated[idx].evaluasiSOAP.a = e.target.value;
                            setImplementasiRanap(updated);
                          }}
                          className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:bg-transparent"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <strong className="text-purple-800 w-4">P:</strong>
                        <input
                          type="text"
                          value={item.evaluasiSOAP.p}
                          onChange={e => {
                            const updated = [...implementasiRanap];
                            updated[idx].evaluasiSOAP.p = e.target.value;
                            setImplementasiRanap(updated);
                          }}
                          className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent print:border-0 print:bg-transparent"
                        />
                      </div>
                    </td>
                    {!isReadOnly && (
                      <td className="p-1 text-center align-top print:hidden">
                        <button
                          type="button"
                          onClick={() => setImplementasiRanap(implementasiRanap.filter((_, i) => i !== idx))}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="text-right text-[10px] font-bold mt-2 text-slate-400">15-16</div>
      </div>

      {/* Modal Preview Gambar Genogram Fullscreen */}
      {isGenogramPreviewOpen && genogramImage && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 print:hidden"
          onClick={() => setIsGenogramPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-300"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-4 h-4 text-sky-700 shrink-0" />
                <span className="font-bold text-xs text-slate-900 truncate">
                  Lampiran Foto Pembuatan Genogram — {genogramImage.fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsGenogramPreviewOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
                title="Tutup Pratinjau"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-slate-100 flex items-center justify-center">
              <img
                src={genogramImage.dataUrl}
                alt="Pratinjau Foto Genogram"
                className="max-w-full max-h-[75vh] object-contain rounded shadow-sm bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
