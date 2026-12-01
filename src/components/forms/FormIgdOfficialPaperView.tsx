import React from 'react';
import { Patient, Registration, User as UserType } from '../../types';
import {
  PrimarySurveyData,
  SampleHistoryData,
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
  HeadToToeDetailsIgd
} from '../../data/formatAskepIgdData';
import { Plus, Trash2, Printer } from 'lucide-react';

interface FormIgdOfficialPaperViewProps {
  patient: Patient;
  registration?: Registration;
  user?: UserType | null;
  isReadOnly?: boolean;
  onPrintRequest?: (officialOnly: boolean) => void;

  // Page 1
  tanggalMasuk: string;
  setTanggalMasuk: (v: string) => void;
  jamMasuk: string;
  setJamMasuk: (v: string) => void;
  waktuPengkajian: string;
  setWaktuPengkajian: (v: string) => void;
  caraDatang: 'jalan sendiri' | 'Kursi roda' | 'Brankar' | 'Ambulans' | 'Rujukan' | 'Polisi' | 'lainnya';
  setCaraDatang: (v: 'jalan sendiri' | 'Kursi roda' | 'Brankar' | 'Ambulans' | 'Rujukan' | 'Polisi' | 'lainnya') => void;
  rsPerujuk: string;
  setRsPerujuk: (v: string) => void;
  waktuTiba: string;
  setWaktuTiba: (v: string) => void;
  waktuTriage: string;
  setWaktuTriage: (v: string) => void;
  kategoriTriaseIgd: 'Resusitasi (Merah)' | 'Emergensi (Kuning)' | 'Non Urgensi (Hijau)' | 'Meninggal Datang (DOA) (Hitam)';
  setKategoriTriaseIgd: (v: 'Resusitasi (Merah)' | 'Emergensi (Kuning)' | 'Non Urgensi (Hijau)' | 'Meninggal Datang (DOA) (Hitam)') => void;
  keluhanSaatMrs: string;
  setKeluhanSaatMrs: (v: string) => void;
  mekanismeKejadian: string;
  setMekanismeKejadian: (v: string) => void;
  mekanismeLain: string;
  setMekanismeLain: (v: string) => void;
  riwayatAlergiDetail: {
    allergy: string;
    medication: string;
    pastIllness: string;
    lastMeal: string;
    environment: string;
  };
  setRiwayatAlergiDetail: React.Dispatch<React.SetStateAction<{
    allergy: string;
    medication: string;
    pastIllness: string;
    lastMeal: string;
    environment: string;
  }>>;
  primarySurvey: PrimarySurveyData;
  setPrimarySurvey: React.Dispatch<React.SetStateAction<PrimarySurveyData>>;
  sample: SampleHistoryData;
  setSample: React.Dispatch<React.SetStateAction<SampleHistoryData>>;
  riwayatKeluarga: string;
  setRiwayatKeluarga: (v: string) => void;

  // Page 2 & 3 - Pain & Secondary
  bpsWajah: number;
  setBpsWajah: (v: number) => void;
  bpsEkstremitas: number;
  setBpsEkstremitas: (v: number) => void;
  bpsVentilasi: number;
  setBpsVentilasi: (v: number) => void;
  totalBps: number;
  adaNyeri: 'Ada' | 'Tidak Ada';
  setAdaNyeri: (v: 'Ada' | 'Tidak Ada') => void;
  skalaNyeri: number;
  setSkalaNyeri: (v: number) => void;
  lokasiNyeri: string;
  setLokasiNyeri: (v: string) => void;
  frekuensiNyeri: string;
  setFrekuensiNyeri: (v: string) => void;
  durasiNyeri: string;
  setDurasiNyeri: (v: string) => void;
  menjalar: 'Tidak' | 'Ya';
  setMenjalar: (v: 'Tidak' | 'Ya') => void;
  menjalarKe: string;
  setMenjalarKe: (v: string) => void;
  kualitasNyeri: 'Tumpul' | 'Tajam' | 'Panas/terbakar' | 'lain-lain';
  setKualitasNyeri: (v: 'Tumpul' | 'Tajam' | 'Panas/terbakar' | 'lain-lain') => void;
  pemicuNyeri: string;
  setPemicuNyeri: (v: string) => void;
  peredanNyeri: string;
  setPeredanNyeri: (v: string) => void;

  // CPOT
  cpotWajah: number;
  setCpotWajah: (v: number) => void;
  cpotGerakan: number;
  setCpotGerakan: (v: number) => void;
  cpotVentilator: number;
  setCpotVentilator: (v: number) => void;
  cpotVokalisasi?: number;
  setCpotVokalisasi?: (v: number) => void;
  cpotOtot: number;
  setCpotOtot: (v: number) => void;
  totalCpot: number;

  // Head to Toe checklist
  headToeIgd: any;
  setHeadToeIgd: React.Dispatch<React.SetStateAction<any>>;

  // Psikologis & Sosial Spiritual
  kondisiPsikologis: KondisiPsikologisIgd;
  setKondisiPsikologis: React.Dispatch<React.SetStateAction<KondisiPsikologisIgd>>;
  sosialEkonomiSpiritual: SosialEkonomiSpiritualIgd;
  setSosialEkonomiSpiritual: React.Dispatch<React.SetStateAction<SosialEkonomiSpiritualIgd>>;

  // Barthel
  barthelBab: number;
  setBarthelBab: (v: number) => void;
  barthelBak: number;
  setBarthelBak: (v: number) => void;
  barthelDiri: number;
  setBarthelDiri: (v: number) => void;
  barthelToilet: number;
  setBarthelToilet: (v: number) => void;
  barthelMakan: number;
  setBarthelMakan: (v: number) => void;
  barthelPindah: number;
  setBarthelPindah: (v: number) => void;
  barthelMobil: number;
  setBarthelMobil: (v: number) => void;
  barthelBaju: number;
  setBarthelBaju: (v: number) => void;
  barthelTangga: number;
  setBarthelTangga: (v: number) => void;
  barthelMandi: number;
  setBarthelMandi: (v: number) => void;
  totalBarthelIgd: number;

  // Norton
  nortonFisik: number;
  setNortonFisik: (v: number) => void;
  nortonMental: number;
  setNortonMental: (v: number) => void;
  nortonAktifitas: number;
  setNortonAktifitas: (v: number) => void;
  nortonMobilisasi: number;
  setNortonMobilisasi: (v: number) => void;
  nortonPerkemihan: number;
  setNortonPerkemihan: (v: number) => void;
  totalNorton: number;

  // EWS
  ewsUsia: number;
  setEwsUsia: (v: number) => void;
  ewsRr: number;
  setEwsRr: (v: number) => void;
  ewsO2Sat: number;
  setEwsO2Sat: (v: number) => void;
  ewsO2Suplemen: number;
  setEwsO2Suplemen: (v: number) => void;
  ewsTd: number;
  setEwsTd: (v: number) => void;
  ewsHr: number;
  setEwsHr: (v: number) => void;
  ewsKesadaran: number;
  setEwsKesadaran: (v: number) => void;
  ewsTemp: number;
  setEwsTemp: (v: number) => void;
  totalEws: number;

  // MST
  mstBbSekarang: string;
  setMstBbSekarang: (v: string) => void;
  mstBbBiasanya: string;
  setMstBbBiasanya: (v: string) => void;
  mstTb: string;
  setMstTb: (v: string) => void;
  mstTurunBb: number;
  setMstTurunBb: (v: number) => void;
  mstNafsuMakan: number;
  setMstNafsuMakan: (v: number) => void;
  totalMstIgd: number;

  // Page 6 & 7: Physical Details, Penunjang & Terapi
  headToeDetails: HeadToToeDetailsIgd;
  setHeadToeDetails: React.Dispatch<React.SetStateAction<HeadToToeDetailsIgd>>;
  labDarahRutin: LabDarahRutinItem[];
  setLabDarahRutin: React.Dispatch<React.SetStateAction<LabDarahRutinItem[]>>;
  hitungJenis: HitungJenisItem[];
  setHitungJenis: React.Dispatch<React.SetStateAction<HitungJenisItem[]>>;
  indexEritrosit: IndexEritrositItem[];
  setIndexEritrosit: React.Dispatch<React.SetStateAction<IndexEritrositItem[]>>;
  kimiaKlinik: KimiaKlinikItem[];
  setKimiaKlinik: React.Dispatch<React.SetStateAction<KimiaKlinikItem[]>>;
  analisaGasDarah: AgdItem[];
  setAnalisaGasDarah: React.Dispatch<React.SetStateAction<AgdItem[]>>;
  hasilEkg: string;
  setHasilEkg: (v: string) => void;
  interpretasiEkg: string;
  setInterpretasiEkg: (v: string) => void;
  obatList: { nama: string; dosis: string; waktu: string }[];
  setObatList: React.Dispatch<React.SetStateAction<{ nama: string; dosis: string; waktu: string }[]>>;

  // Page 8 to 12: Askep Tables
  dataFokusSubyektif: string;
  setDataFokusSubyektif: (v: string) => void;
  dataFokusObyektif: string;
  setDataFokusObyektif: (v: string) => void;
  diagnosisMasuk: string;
  setDiagnosisMasuk: (v: string) => void;
  analisaDataList: AnalisaDataItem[];
  setAnalisaDataList: React.Dispatch<React.SetStateAction<AnalisaDataItem[]>>;
  diagnosaKeperawatanList: { no: number; diagnosa: string; namaJelas: string }[];
  setDiagnosaKeperawatanList: React.Dispatch<React.SetStateAction<{ no: number; diagnosa: string; namaJelas: string }[]>>;
  intervensiList: IntervensiKeperawatanItem[];
  setIntervensiList: React.Dispatch<React.SetStateAction<IntervensiKeperawatanItem[]>>;
  implementasiList: ImplementasiKeperawatanItem[];
  setImplementasiList: React.Dispatch<React.SetStateAction<ImplementasiKeperawatanItem[]>>;
}

export const FormIgdOfficialPaperView: React.FC<FormIgdOfficialPaperViewProps> = ({
  patient,
  user,
  isReadOnly = false,
  onPrintRequest,
  tanggalMasuk,
  setTanggalMasuk,
  jamMasuk,
  setJamMasuk,
  waktuPengkajian,
  setWaktuPengkajian,
  caraDatang,
  setCaraDatang,
  rsPerujuk,
  setRsPerujuk,
  waktuTiba,
  setWaktuTiba,
  waktuTriage,
  setWaktuTriage,
  kategoriTriaseIgd,
  setKategoriTriaseIgd,
  keluhanSaatMrs,
  setKeluhanSaatMrs,
  mekanismeKejadian,
  setMekanismeKejadian,
  mekanismeLain,
  setMekanismeLain,
  riwayatAlergiDetail,
  setRiwayatAlergiDetail,
  primarySurvey,
  setPrimarySurvey,
  sample,
  setSample,
  riwayatKeluarga,
  setRiwayatKeluarga,
  bpsWajah,
  setBpsWajah,
  bpsEkstremitas,
  setBpsEkstremitas,
  bpsVentilasi,
  setBpsVentilasi,
  totalBps,
  adaNyeri,
  setAdaNyeri,
  skalaNyeri,
  setSkalaNyeri,
  lokasiNyeri,
  setLokasiNyeri,
  frekuensiNyeri,
  setFrekuensiNyeri,
  durasiNyeri,
  setDurasiNyeri,
  menjalar,
  setMenjalar,
  menjalarKe,
  setMenjalarKe,
  kualitasNyeri,
  setKualitasNyeri,
  pemicuNyeri,
  setPemicuNyeri,
  peredanNyeri,
  setPeredanNyeri,
  cpotWajah,
  setCpotWajah,
  cpotGerakan,
  setCpotGerakan,
  cpotVentilator,
  setCpotVentilator,
  cpotOtot,
  setCpotOtot,
  totalCpot,
  headToeIgd,
  setHeadToeIgd,
  kondisiPsikologis,
  setKondisiPsikologis,
  sosialEkonomiSpiritual,
  setSosialEkonomiSpiritual,
  barthelBab,
  setBarthelBab,
  barthelBak,
  setBarthelBak,
  barthelDiri,
  setBarthelDiri,
  barthelToilet,
  setBarthelToilet,
  barthelMakan,
  setBarthelMakan,
  barthelPindah,
  setBarthelPindah,
  barthelMobil,
  setBarthelMobil,
  barthelBaju,
  setBarthelBaju,
  barthelTangga,
  setBarthelTangga,
  barthelMandi,
  setBarthelMandi,
  totalBarthelIgd,
  nortonFisik,
  setNortonFisik,
  nortonMental,
  setNortonMental,
  nortonAktifitas,
  setNortonAktifitas,
  nortonMobilisasi,
  setNortonMobilisasi,
  nortonPerkemihan,
  setNortonPerkemihan,
  totalNorton,
  ewsUsia,
  setEwsUsia,
  ewsRr,
  setEwsRr,
  ewsO2Sat,
  setEwsO2Sat,
  ewsO2Suplemen,
  setEwsO2Suplemen,
  ewsTd,
  setEwsTd,
  ewsHr,
  setEwsHr,
  ewsKesadaran,
  setEwsKesadaran,
  ewsTemp,
  setEwsTemp,
  totalEws,
  mstBbSekarang,
  setMstBbSekarang,
  mstBbBiasanya,
  setMstBbBiasanya,
  mstTb,
  setMstTb,
  mstTurunBb,
  setMstTurunBb,
  mstNafsuMakan,
  setMstNafsuMakan,
  totalMstIgd,
  headToeDetails,
  setHeadToeDetails,
  labDarahRutin,
  setLabDarahRutin,
  hitungJenis,
  setHitungJenis,
  indexEritrosit,
  setIndexEritrosit,
  kimiaKlinik,
  setKimiaKlinik,
  analisaGasDarah,
  setAnalisaGasDarah,
  hasilEkg,
  setHasilEkg,
  interpretasiEkg,
  setInterpretasiEkg,
  obatList,
  setObatList,
  dataFokusSubyektif,
  setDataFokusSubyektif,
  dataFokusObyektif,
  setDataFokusObyektif,
  diagnosisMasuk,
  setDiagnosisMasuk,
  analisaDataList,
  setAnalisaDataList,
  diagnosaKeperawatanList,
  setDiagnosaKeperawatanList,
  intervensiList,
  setIntervensiList,
  implementasiList,
  setImplementasiList
}) => {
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
    <div className="space-y-8 font-sans text-[11px] leading-relaxed text-black print:text-black print:space-y-0">
      {/* Toolbar Cetak Cepat Dokumen Resmi IGD 12 Halaman */}
      <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex flex-wrap items-center justify-between gap-2 print:hidden">
        <span className="text-[11px] font-semibold text-rose-900">
          Format Dokumen Resmi IGD (12 Halaman sesuai PDF) — Siap cetak ukuran A4
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrintOfficialOnly}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[11px] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Dokumen Resmi IGD (12 Halaman)</span>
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
      {/* HALAMAN 1 (Sesuai PDF Page 1) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-3 print:border-black print:p-2 print:shadow-none print:break-after-page">
        <h2 className="text-center font-bold text-sm tracking-wide uppercase">
          ASUHAN KEPERAWATAN GAWAT DARURAT
        </h2>

        {/* Header Grid: Judul Kiri & Kotak Pasien Kanan */}
        <div className="border border-black grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-8 p-3 flex items-center justify-center font-bold text-xs uppercase border-b md:border-b-0 md:border-r border-black">
            ASUHAN KEPERAWATAN GAWAT DARURAT
          </div>
          <div className="md:col-span-4 p-2.5 bg-sky-50 text-[10.5px] space-y-1">
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Nama</span>
              <span className="col-span-2 font-bold">: {patient.name}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Tgl Lahir</span>
              <span className="col-span-2">: {patient.birthDate || '12/04/1978'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Jenis Kelamin</span>
              <span className="col-span-2">: {patient.gender === 'male' || patient.gender === 'Laki-laki' ? 'Laki-laki' : 'Perempuan'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">No. RM</span>
              <span className="col-span-2 font-mono font-bold">: {patient.mrn}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Agama</span>
              <span className="col-span-2">: {patient.religion || 'Islam'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Suku / Bangsa</span>
              <span className="col-span-2">: {sosialEkonomiSpiritual.suku || 'Jawa'} / Indonesia</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Pendidikan</span>
              <span className="col-span-2">: {sosialEkonomiSpiritual.pendidikanTerakhir || 'SMA'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Pekerjaan</span>
              <span className="col-span-2">: {patient.job || sosialEkonomiSpiritual.pekerjaan || 'Swasta'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Alamat</span>
              <span className="col-span-2 text-[10px]">: {patient.address || 'Jakarta Barat'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">No. Tlp</span>
              <span className="col-span-2 font-mono">: {patient.phone || '081234567890'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Penanggung jawab</span>
              <span className="col-span-2">: Bambang S.</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="font-semibold">Hubungan</span>
              <span className="col-span-2">: Anak Kandung</span>
            </div>
          </div>
        </div>

        {/* Baris Tanggal & Waktu Masuk */}
        <div className="border border-black p-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="font-semibold">Tanggal Masuk:</span>
            <input
              type="date"
              value={tanggalMasuk}
              onChange={e => setTanggalMasuk(e.target.value)}
              className="p-1 border border-black rounded text-[11px]"
              disabled={isReadOnly}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Waktu Masuk:</span>
            <input
              type="text"
              value={jamMasuk}
              onChange={e => setJamMasuk(e.target.value)}
              className="w-16 p-1 border border-black rounded text-center text-[11px]"
              disabled={isReadOnly}
            />
            <span className="font-semibold">Waktu Pengkajian:</span>
            <input
              type="text"
              value={waktuPengkajian}
              onChange={e => setWaktuPengkajian(e.target.value)}
              className="w-16 p-1 border border-black rounded text-center text-[11px]"
              disabled={isReadOnly}
            />
          </div>
        </div>

        {/* Baris Cara Datang & RS Perujuk */}
        <div className="border border-black p-2 space-y-1.5 text-[11px]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold">Cara Datang:</span>
            {(['jalan sendiri', 'Kursi roda', 'Brankar', 'Ambulans', 'Rujukan', 'Polisi', 'lainnya'] as const).map(cd => (
              <label key={cd} className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="paper_caraDatang"
                  checked={caraDatang === cd}
                  onChange={() => setCaraDatang(cd)}
                  disabled={isReadOnly}
                />
                <span>{cd === 'jalan sendiri' ? 'jalan sendiri' : cd === 'Kursi roda' ? 'Kursi roda' : cd === 'Brankar' ? 'Brankar' : cd === 'Ambulans' ? 'Ambulans' : cd === 'Rujukan' ? 'Rujukan' : cd === 'Polisi' ? 'Polisi' : 'lainnya.............'}</span>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1 border-t border-dotted border-black">
            <span className="font-semibold">Rumah Sakit Perujuk:</span>
            <input
              type="text"
              value={rsPerujuk}
              placeholder="............................................................"
              onChange={e => setRsPerujuk(e.target.value)}
              className="flex-1 p-0.5 border-b border-black outline-hidden bg-transparent"
              disabled={isReadOnly}
            />
          </div>
        </div>

        {/* Section Triase */}
        <div className="border border-black p-2 space-y-1.5 text-[11px]">
          <div className="font-bold uppercase">Triase</div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1">
              <span>Waktu tiba:</span>
              <input
                type="text"
                value={waktuTiba}
                onChange={e => setWaktuTiba(e.target.value)}
                className="w-20 p-0.5 border-b border-black text-center"
                disabled={isReadOnly}
              />
            </div>
            <div className="flex items-center gap-1">
              <span>Waktu Triage:</span>
              <input
                type="text"
                value={waktuTriage}
                onChange={e => setWaktuTriage(e.target.value)}
                className="w-20 p-0.5 border-b border-black text-center"
                disabled={isReadOnly}
              />
            </div>
          </div>
          <div className="pt-1">
            <span className="font-semibold block mb-1">Kategori:</span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { id: 'Resusitasi (Merah)', label: 'Resusitasi (Merah)' },
                { id: 'Emergensi (Kuning)', label: 'Emergensi (Kuning)' },
                { id: 'Non Urgensi (Hijau)', label: 'Non Urgensi (Hijau)' },
                { id: 'Meninggal Datang (DOA) (Hitam)', label: 'Meninggal Datang (DOA) (Hitam)' }
              ].map(kat => (
                <label key={kat.id} className="flex items-center gap-1.5 cursor-pointer font-medium">
                  <input
                    type="radio"
                    name="paper_kategoriTriase"
                    checked={kategoriTriaseIgd === kat.id}
                    onChange={() => setKategoriTriaseIgd(kat.id as any)}
                    disabled={isReadOnly}
                  />
                  <span>{kat.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Keluhan saat MRS */}
        <div className="border border-black p-2 space-y-1 text-[11px]">
          <span className="font-semibold block">Keluhan saat MRS:</span>
          <textarea
            rows={2}
            value={keluhanSaatMrs}
            onChange={e => setKeluhanSaatMrs(e.target.value)}
            className="w-full p-1.5 border border-black rounded text-[11px]"
            disabled={isReadOnly}
          />
        </div>

        {/* Mekanisme Kejadian */}
        <div className="border border-black p-2 space-y-1 text-[11px]">
          <span className="font-semibold block">Mekanisme kejadian :</span>
          <div className="flex items-center gap-3 flex-wrap">
            {['Kecelakaan lalu lintas', 'Jatuh', 'Luka tusuk', 'Terbakar', 'Tenggelam', 'Keracunan', 'Kekerasan', 'Lainnya'].map(mek => (
              <label key={mek} className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="paper_mekanismeKejadian"
                  value={mek}
                  checked={mekanismeKejadian === mek}
                  onChange={() => setMekanismeKejadian(mek)}
                  disabled={isReadOnly}
                />
                <span>{mek === 'Lainnya' ? 'Lainnya………' : mek}</span>
              </label>
            ))}
          </div>
          {mekanismeKejadian === 'Lainnya' && (
            <input
              type="text"
              value={mekanismeLain}
              onChange={e => setMekanismeLain(e.target.value)}
              placeholder="Sebutkan mekanisme..."
              className="w-full p-1 border border-black rounded mt-1 text-[11px]"
              disabled={isReadOnly}
            />
          )}
        </div>

        {/* Riwayat Alergi (A, M, P, L, E) */}
        <div className="border border-black p-2 space-y-1 text-[11px]">
          <span className="font-bold">Riwayat Alergi :</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
            <div className="flex items-center gap-1">
              <span className="w-28 font-semibold">A (Allergy) :</span>
              <input
                type="text"
                value={riwayatAlergiDetail.allergy}
                onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, allergy: e.target.value })}
                className="flex-1 p-0.5 border-b border-black outline-hidden bg-transparent"
                disabled={isReadOnly}
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="w-28 font-semibold">M (Medication) :</span>
              <input
                type="text"
                value={riwayatAlergiDetail.medication}
                onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, medication: e.target.value })}
                className="flex-1 p-0.5 border-b border-black outline-hidden bg-transparent"
                disabled={isReadOnly}
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="w-28 font-semibold">P (Past illness) :</span>
              <input
                type="text"
                value={riwayatAlergiDetail.pastIllness}
                onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, pastIllness: e.target.value })}
                className="flex-1 p-0.5 border-b border-black outline-hidden bg-transparent"
                disabled={isReadOnly}
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="w-28 font-semibold">L (Last Meal) :</span>
              <input
                type="text"
                value={riwayatAlergiDetail.lastMeal}
                onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, lastMeal: e.target.value })}
                className="flex-1 p-0.5 border-b border-black outline-hidden bg-transparent"
                disabled={isReadOnly}
              />
            </div>
            <div className="flex items-center gap-1 md:col-span-2">
              <span className="w-28 font-semibold">E (Environment) :</span>
              <input
                type="text"
                value={riwayatAlergiDetail.environment}
                onChange={e => setRiwayatAlergiDetail({ ...riwayatAlergiDetail, environment: e.target.value })}
                className="flex-1 p-0.5 border-b border-black outline-hidden bg-transparent"
                disabled={isReadOnly}
              />
            </div>
          </div>
        </div>

        {/* TABEL PRIMARY SURVEY 4 KOLOM DENGAN LABEL VERTIKAL KUNING */}
        <div className="border-2 border-black flex">
          <div className="bg-amber-400 text-black font-black uppercase flex items-center justify-center p-2 text-center text-xs tracking-widest writing-vertical select-none border-r-2 border-black">
            PRIMARY SURVEY
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x-2 divide-black text-[10.5px]">
            {/* AIRWAY */}
            <div className="p-2 space-y-2">
              <div className="bg-amber-300 font-bold p-1 text-center border-b border-black uppercase">
                AIRWAY
              </div>
              <div>
                <span className="font-semibold block">Jalan napas</span>
                {(['Bebas', 'Parsial obstruksi', 'Total obstruksi'] as const).map(jn => (
                  <label key={jn} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_jalanNapas"
                      checked={primarySurvey.airway.jalanNapas === jn}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        airway: { ...primarySurvey.airway, jalanNapas: jn }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {jn}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Suara napas</span>
                {(['Normal', 'Gargling', 'Stridor', 'Wheezing', 'Ronchi', 'Snoring'] as const).map(sn => (
                  <label key={sn} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_suaraNapas"
                      checked={primarySurvey.airway.suaraNapas === sn}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        airway: { ...primarySurvey.airway, suaraNapas: sn }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {sn}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Kondisi</span>
                {(['Terintubasi', 'Benda asing', 'Darah', 'Sputum'] as const).map(kd => (
                  <label key={kd} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={primarySurvey.airway.kondisi.includes(kd)}
                      onChange={e => {
                        const cur = primarySurvey.airway.kondisi;
                        setPrimarySurvey({
                          ...primarySurvey,
                          airway: {
                            ...primarySurvey.airway,
                            kondisi: e.target.checked ? [...cur, kd] : cur.filter(x => x !== kd)
                          }
                        });
                      }}
                      disabled={isReadOnly}
                    />
                    <span>( ) {kd}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Risiko cedera servikal</span>
                {(['Ya', 'Tidak'] as const).map(rcs => (
                  <label key={rcs} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_risikoServikal"
                      checked={primarySurvey.airway.risikoCederaServikal === rcs}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        airway: { ...primarySurvey.airway, risikoCederaServikal: rcs }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {rcs}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* BREATHING */}
            <div className="p-2 space-y-2">
              <div className="bg-amber-300 font-bold p-1 text-center border-b border-black uppercase">
                BREATHING
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">Frekuensi napas:</span>
                <input
                  type="text"
                  value={primarySurvey.breathing.frekuensiNapas}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    breathing: { ...primarySurvey.breathing, frekuensiNapas: e.target.value }
                  })}
                  className="w-12 p-0.5 border-b border-black text-center font-bold"
                  disabled={isReadOnly}
                />
                <span>x/mnt</span>
              </div>
              <div>
                <span className="font-semibold block">Pola napas</span>
                {(['Normal', 'Takipnea', 'Bradipnea', 'Apnea'] as const).map(pn => (
                  <label key={pn} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_polaNapas"
                      checked={primarySurvey.breathing.polaNapas === pn}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        breathing: { ...primarySurvey.breathing, polaNapas: pn }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {pn}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Ekspansi Dada</span>
                {(['Simetris', 'Tidak simetris'] as const).map(ed => (
                  <label key={ed} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_ekspansiDada"
                      checked={primarySurvey.breathing.ekspansiDada === ed}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        breathing: { ...primarySurvey.breathing, ekspansiDada: ed }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {ed}</span>
                  </label>
                ))}
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={primarySurvey.breathing.retraksiDada}
                    onChange={e => setPrimarySurvey({
                      ...primarySurvey,
                      breathing: { ...primarySurvey.breathing, retraksiDada: e.target.checked }
                    })}
                    disabled={isReadOnly}
                  />
                  <span>( ) Retraksi dada</span>
                </label>
              </div>
              <div>
                <span className="font-semibold block">Penggunaan otot bantu</span>
                {(['Ya', 'Tidak'] as const).map(pob => (
                  <label key={pob} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_ototBantu"
                      checked={primarySurvey.breathing.penggunaanOtotBantu === pob}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        breathing: { ...primarySurvey.breathing, penggunaanOtotBantu: pob }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {pob}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Cuping hidung</span>
                {(['Ya', 'Tidak'] as const).map(ch => (
                  <label key={ch} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_cupingHidung"
                      checked={primarySurvey.breathing.cupingHidung === ch}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        breathing: { ...primarySurvey.breathing, cupingHidung: ch }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {ch}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">Saturasi O2:</span>
                <input
                  type="text"
                  value={primarySurvey.breathing.saturasiO2}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    breathing: { ...primarySurvey.breathing, saturasiO2: e.target.value }
                  })}
                  className="w-12 p-0.5 border-b border-black text-center font-bold"
                  disabled={isReadOnly}
                />
                <span>%</span>
              </div>
            </div>

            {/* CIRCULATION */}
            <div className="p-2 space-y-2">
              <div className="bg-amber-300 font-bold p-1 text-center border-b border-black uppercase">
                CIRCULATION
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">Nadi:</span>
                <input
                  type="text"
                  value={primarySurvey.circulation.nadi}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    circulation: { ...primarySurvey.circulation, nadi: e.target.value }
                  })}
                  className="w-12 p-0.5 border-b border-black text-center font-bold"
                  disabled={isReadOnly}
                />
                <span>x/menit</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">Irama:</span>
                {(['Reguler', 'Ireguler'] as const).map(ir => (
                  <label key={ir} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_iramaNadi"
                      checked={primarySurvey.circulation.irama === ir}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, irama: ir }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {ir}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Nadi Radial :</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_nadiRadial"
                      checked={primarySurvey.circulation.nadiRadial === 'Kuat'}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, nadiRadial: 'Kuat' }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>() Kuat</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_nadiRadial"
                      checked={primarySurvey.circulation.nadiRadial === 'Lemah'}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, nadiRadial: 'Lemah' }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>() Lemah, regular, cepat</span>
                  </label>
                </div>
              </div>
              <div>
                <span className="font-semibold block">Nadi Karotis :</span>
                <div className="flex items-center gap-2">
                  {(['Kuat', 'Lemah'] as const).map(nk => (
                    <label key={nk} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="paper_nadiKarotis"
                        checked={primarySurvey.circulation.nadiKarotis === nk}
                        onChange={() => setPrimarySurvey({
                          ...primarySurvey,
                          circulation: { ...primarySurvey.circulation, nadiKarotis: nk }
                        })}
                        disabled={isReadOnly}
                      />
                      <span>() {nk}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">Tekanan Darah:</span>
                <input
                  type="text"
                  value={primarySurvey.circulation.tekananDarah}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    circulation: { ...primarySurvey.circulation, tekananDarah: e.target.value }
                  })}
                  className="w-20 p-0.5 border-b border-black text-center font-bold"
                  disabled={isReadOnly}
                />
                <span>mmHg</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">CRT :</span>
                {(['<2\'', '>2\''] as const).map(c => (
                  <label key={c} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_crt"
                      checked={primarySurvey.circulation.crt === c}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, crt: c }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>() {c}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Kulit :</span>
                <div className="grid grid-cols-2 gap-0.5">
                  {(['Normal', 'Pucat', 'Kuning', 'Dingin', 'Sianosis', 'Berkeringat', 'Hangat', 'Lembab', 'Kering'] as const).map(klt => (
                    <label key={klt} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={primarySurvey.circulation.kulit.includes(klt)}
                        onChange={e => {
                          const cur = primarySurvey.circulation.kulit;
                          setPrimarySurvey({
                            ...primarySurvey,
                            circulation: {
                              ...primarySurvey.circulation,
                              kulit: e.target.checked ? [...cur, klt] : cur.filter(x => x !== klt)
                            }
                          });
                        }}
                        disabled={isReadOnly}
                      />
                      <span>{klt === 'Normal' ? '□ Normal' : `() ${klt}`}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <span className="font-semibold block">Warna Dasar kuku:</span>
                {(['Normal', 'Pucat'] as const).map(wdk => (
                  <label key={wdk} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_warnaKuku"
                      checked={primarySurvey.circulation.warnaDasarKuku === wdk}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, warnaDasarKuku: wdk }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {wdk}</span>
                  </label>
                ))}
              </div>
              <div>
                <span className="font-semibold block">Perdarahan :</span>
                {(['Tidak ada', 'Terkontrol', 'Tidak terkontrol'] as const).map(pd => (
                  <label key={pd} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_perdarahan"
                      checked={primarySurvey.circulation.perdarahan === pd}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, perdarahan: pd }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {pd}</span>
                  </label>
                ))}
                {primarySurvey.circulation.perdarahan === 'Tidak terkontrol' && (
                  <input
                    type="text"
                    value={primarySurvey.circulation.perdarahanLokasi}
                    onChange={e => setPrimarySurvey({
                      ...primarySurvey,
                      circulation: { ...primarySurvey.circulation, perdarahanLokasi: e.target.value }
                    })}
                    placeholder="Lokasi perdarahan..."
                    className="w-full p-0.5 border-b border-black text-[10px] mt-0.5"
                    disabled={isReadOnly}
                  />
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">Turgor kulit :</span>
                {(['Baik', 'Buruk'] as const).map(tg => (
                  <label key={tg} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_turgor"
                      checked={primarySurvey.circulation.turgorKulit === tg}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        circulation: { ...primarySurvey.circulation, turgorKulit: tg }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {tg}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* DISABILITY & EXPOSURE */}
            <div className="p-2 space-y-2">
              <div className="bg-amber-300 font-bold p-1 text-center border-b border-black uppercase">
                DISABILITY & EXPOSURE
              </div>
              <div>
                <span className="font-semibold block">Respon :</span>
                <div className="grid grid-cols-2 gap-1">
                  {(['Alert', 'Pain', 'Verbal', 'Unrespons'] as const).map(rsp => (
                    <label key={rsp} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="paper_responAvpu"
                        checked={primarySurvey.disability.respon === rsp}
                        onChange={() => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, respon: rsp }
                        })}
                        disabled={isReadOnly}
                      />
                      <span>( ) {rsp}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <span className="font-semibold block">Pupil :</span>
                <div className="grid grid-cols-2 gap-1">
                  {(['Isokor 3/3', 'Anisokor', 'Pin Point', 'Medriasis'] as const).map(ppl => (
                    <label key={ppl} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="paper_pupil"
                        checked={primarySurvey.disability.pupil === ppl}
                        onChange={() => setPrimarySurvey({
                          ...primarySurvey,
                          disability: { ...primarySurvey.disability, pupil: ppl }
                        })}
                        disabled={isReadOnly}
                      />
                      <span>( ) {ppl}</span>
                    </label>
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span>Reflek cahaya: +/+</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span>Kanan:</span>
                  <input
                    type="text"
                    value={primarySurvey.disability.pupilKanan}
                    onChange={e => setPrimarySurvey({
                      ...primarySurvey,
                      disability: { ...primarySurvey.disability, pupilKanan: e.target.value }
                    })}
                    className="w-10 p-0.5 border-b border-black text-center"
                    disabled={isReadOnly}
                  />
                  <span>mm</span>
                  <span>Kiri:</span>
                  <input
                    type="text"
                    value={primarySurvey.disability.pupilKiri}
                    onChange={e => setPrimarySurvey({
                      ...primarySurvey,
                      disability: { ...primarySurvey.disability, pupilKiri: e.target.value }
                    })}
                    className="w-10 p-0.5 border-b border-black text-center"
                    disabled={isReadOnly}
                  />
                  <span>mm</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">GCS :</span>
                <span>E(</span>
                <input
                  type="text"
                  value={primarySurvey.disability.gcsE}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    disability: { ...primarySurvey.disability, gcsE: e.target.value }
                  })}
                  className="w-6 p-0.5 border-b border-black text-center"
                  disabled={isReadOnly}
                />
                <span>) M (</span>
                <input
                  type="text"
                  value={primarySurvey.disability.gcsM}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    disability: { ...primarySurvey.disability, gcsM: e.target.value }
                  })}
                  className="w-6 p-0.5 border-b border-black text-center"
                  disabled={isReadOnly}
                />
                <span>) V(</span>
                <input
                  type="text"
                  value={primarySurvey.disability.gcsV}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    disability: { ...primarySurvey.disability, gcsV: e.target.value }
                  })}
                  className="w-6 p-0.5 border-b border-black text-center"
                  disabled={isReadOnly}
                />
                <span>), Total: {parseInt(primarySurvey.disability.gcsE || '0') + parseInt(primarySurvey.disability.gcsM || '0') + parseInt(primarySurvey.disability.gcsV || '0')}</span>
              </div>
              <div>
                <span className="font-semibold block">Motorik:</span>
                {(['Normal', 'Lemah kanan', 'Lemah kiri', 'Paralisis'] as const).map(mot => (
                  <label key={mot} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_motorik"
                      checked={primarySurvey.disability.motorik === mot}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        disability: { ...primarySurvey.disability, motorik: mot }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {mot}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">Gula darah sewaktu:</span>
                <input
                  type="text"
                  value={primarySurvey.disability.gulaDarahSewaktu}
                  onChange={e => setPrimarySurvey({
                    ...primarySurvey,
                    disability: { ...primarySurvey.disability, gulaDarahSewaktu: e.target.value }
                  })}
                  className="w-12 p-0.5 border-b border-black text-center font-bold"
                  disabled={isReadOnly}
                />
                <span>mg/dL</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">Kejang:</span>
                {(['Tidak', 'Ya'] as const).map(kj => (
                  <label key={kj} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paper_kejang"
                      checked={primarySurvey.disability.kejang === kj}
                      onChange={() => setPrimarySurvey({
                        ...primarySurvey,
                        disability: { ...primarySurvey.disability, kejang: kj }
                      })}
                      disabled={isReadOnly}
                    />
                    <span>( ) {kj}</span>
                  </label>
                ))}
              </div>

              {/* EXPOSURE */}
              <div className="pt-2 border-t border-black space-y-1">
                <span className="font-bold block uppercase">EXPOSURE</span>
                <div className="flex items-center gap-1">
                  <span>S :</span>
                  <input
                    type="text"
                    value={primarySurvey.exposure.suhu}
                    onChange={e => setPrimarySurvey({
                      ...primarySurvey,
                      exposure: { ...primarySurvey.exposure, suhu: e.target.value }
                    })}
                    className="w-12 p-0.5 border-b border-black text-center font-bold"
                    disabled={isReadOnly}
                  />
                  <span>°C</span>
                </div>
                <div>
                  <span className="font-semibold block">Cedera:</span>
                  <div className="grid grid-cols-2 gap-1">
                    {(['Kepala', 'Leher', 'Thoraks', 'Abdomen', 'Pelvis', 'Ekstremitas'] as const).map(cdr => (
                      <label key={cdr} className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={primarySurvey.exposure.cedera.includes(cdr)}
                          onChange={e => {
                            const cur = primarySurvey.exposure.cedera;
                            setPrimarySurvey({
                              ...primarySurvey,
                              exposure: {
                                ...primarySurvey.exposure,
                                cedera: e.target.checked ? [...cur, cdr] : cur.filter(x => x !== cdr)
                              }
                            });
                          }}
                          disabled={isReadOnly}
                        />
                        <span>( ) {cdr}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Ruam:</span>
                  {(['Ya', 'Tidak'] as const).map(rm => (
                    <label key={rm} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="paper_ruam"
                        checked={primarySurvey.exposure.ruam === rm}
                        onChange={() => setPrimarySurvey({
                          ...primarySurvey,
                          exposure: { ...primarySurvey.exposure, ruam: rm }
                        })}
                        disabled={isReadOnly}
                      />
                      <span>( ) {rm}</span>
                    </label>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span>Luka Bakar, TBSA:</span>
                  <input
                    type="text"
                    value={primarySurvey.exposure.lukaBakarTBSA}
                    onChange={e => setPrimarySurvey({
                      ...primarySurvey,
                      exposure: { ...primarySurvey.exposure, lukaBakarTBSA: e.target.value }
                    })}
                    className="w-10 p-0.5 border-b border-black text-center"
                    disabled={isReadOnly}
                  />
                  <span>%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Hipotermia:</span>
                  {(['Ya', 'Tidak'] as const).map(hp => (
                    <label key={hp} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="paper_hipotermia"
                        checked={primarySurvey.exposure.hipotermia === hp}
                        onChange={() => setPrimarySurvey({
                          ...primarySurvey,
                          exposure: { ...primarySurvey.exposure, hipotermia: hp }
                        })}
                        disabled={isReadOnly}
                      />
                      <span>( ) {hp}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STRIP TTV UNGU */}
        <div className="bg-purple-200 border-2 border-purple-400 p-2 font-bold text-center text-xs tracking-wide">
          TD: {primarySurvey.circulation.tekananDarah || '120/80'} mmHg, MAP: 93 mmHG, N: {primarySurvey.circulation.nadi || '80'} x/m, RR: {primarySurvey.breathing.frekuensiNapas || '20'} x/m, Temp: {primarySurvey.exposure.suhu || '36.5'} °C, SaO2: {primarySurvey.breathing.saturasiO2 || '98'} %
        </div>

        {/* RIWAYAT KESEHATAN (SAMPLE) - S (Signs & Symptoms) */}
        <div className="border border-black p-2 space-y-1 text-[11px]">
          <span className="font-bold uppercase">RIWAYAT KESEHATAN (SAMPLE)</span>
          <div>
            <span className="font-semibold block">S (Signs & Symptoms)</span>
            <textarea
              rows={2}
              value={sample.signsSymptoms}
              onChange={e => setSample({ ...sample, signsSymptoms: e.target.value })}
              className="w-full p-1 border border-black rounded text-[11px]"
              disabled={isReadOnly}
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 2 (Sesuai PDF Page 2) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-3 print:border-black print:p-2 print:shadow-none print:break-after-page">
        {/* Lanjutan SAMPLE: A, M, P, L, E */}
        <div className="border border-black p-3 space-y-2 text-[11px]">
          <div className="grid grid-cols-1 gap-2">
            <div>
              <span className="font-semibold block">A (Allergy)</span>
              <input
                type="text"
                value={sample.allergies}
                onChange={e => setSample({ ...sample, allergies: e.target.value })}
                className="w-full p-1 border border-black rounded text-[11px]"
                disabled={isReadOnly}
              />
            </div>
            <div>
              <span className="font-semibold block">M (Medication)</span>
              <input
                type="text"
                value={sample.medications}
                onChange={e => setSample({ ...sample, medications: e.target.value })}
                className="w-full p-1 border border-black rounded text-[11px]"
                disabled={isReadOnly}
              />
            </div>
            <div>
              <span className="font-semibold block">P (Past Medical History)</span>
              <input
                type="text"
                value={sample.pastMedicalHistory}
                onChange={e => setSample({ ...sample, pastMedicalHistory: e.target.value })}
                className="w-full p-1 border border-black rounded text-[11px]"
                disabled={isReadOnly}
              />
            </div>
            <div>
              <span className="font-semibold block">L (Last Meal)</span>
              <input
                type="text"
                value={sample.lastMeal}
                onChange={e => setSample({ ...sample, lastMeal: e.target.value })}
                className="w-full p-1 border border-black rounded text-[11px]"
                disabled={isReadOnly}
              />
            </div>
            <div>
              <span className="font-semibold block">E (Events)</span>
              <input
                type="text"
                value={sample.events}
                onChange={e => setSample({ ...sample, events: e.target.value })}
                className="w-full p-1 border border-black rounded text-[11px]"
                disabled={isReadOnly}
              />
            </div>
          </div>
        </div>

        {/* RIWAYAT KELUARGA */}
        <div className="border border-black p-2 space-y-1 text-[11px]">
          <span className="font-bold uppercase">RIWAYAT KELUARGA:</span>
          <textarea
            rows={2}
            value={riwayatKeluarga}
            onChange={e => setRiwayatKeluarga(e.target.value)}
            className="w-full p-1 border border-black rounded text-[11px]"
            disabled={isReadOnly}
          />
        </div>

        {/* SECONDARY SURVEY DENGAN LABEL KUNING */}
        <div className="border-2 border-black flex">
          <div className="bg-amber-400 text-black font-black uppercase flex items-center justify-center p-2 text-center text-xs tracking-widest writing-vertical select-none border-r-2 border-black">
            SECONDARY SURVEY
          </div>

          <div className="flex-1 p-3 space-y-4">
            {/* Behaviour Pain Scale */}
            <div>
              <span className="font-bold uppercase block mb-1">Behaviour Pain Scale</span>
              <div className="overflow-x-auto border border-black">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead className="bg-slate-100 border-b border-black font-bold">
                    <tr>
                      <th className="p-1.5 border-r border-black w-36">Penilaian</th>
                      <th className="p-1.5 border-r border-black">Deskripsi</th>
                      <th className="p-1.5 w-16 text-center">Skor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black">
                    <tr>
                      <td className="p-1.5 border-r border-black font-semibold" rowSpan={4}>Ekspresi wajah</td>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsWajah" checked={bpsWajah === 1} onChange={() => setBpsWajah(1)} disabled={isReadOnly} />
                          <span>Rileks</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">1</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsWajah" checked={bpsWajah === 2} onChange={() => setBpsWajah(2)} disabled={isReadOnly} />
                          <span>Tegang partial</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">2</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsWajah" checked={bpsWajah === 3} onChange={() => setBpsWajah(3)} disabled={isReadOnly} />
                          <span>Tegang</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">3</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsWajah" checked={bpsWajah === 4} onChange={() => setBpsWajah(4)} disabled={isReadOnly} />
                          <span>Meringis</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">4</td>
                    </tr>

                    <tr>
                      <td className="p-1.5 border-r border-black font-semibold" rowSpan={4}>Ekstremitas atas</td>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsEkstremitas" checked={bpsEkstremitas === 1} onChange={() => setBpsEkstremitas(1)} disabled={isReadOnly} />
                          <span>Tidak bergerak</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">1</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsEkstremitas" checked={bpsEkstremitas === 2} onChange={() => setBpsEkstremitas(2)} disabled={isReadOnly} />
                          <span>Menekuk partial</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">2</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsEkstremitas" checked={bpsEkstremitas === 3} onChange={() => setBpsEkstremitas(3)} disabled={isReadOnly} />
                          <span>Menekuk dgn flesi jari</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">3</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsEkstremitas" checked={bpsEkstremitas === 4} onChange={() => setBpsEkstremitas(4)} disabled={isReadOnly} />
                          <span>Retraksi permanen</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">4</td>
                    </tr>

                    <tr>
                      <td className="p-1.5 border-r border-black font-semibold" rowSpan={4}>Kepatuhan dengan ventilasi</td>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsVentilasi" checked={bpsVentilasi === 1} onChange={() => setBpsVentilasi(1)} disabled={isReadOnly} />
                          <span>Toleransi baik</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">1</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsVentilasi" checked={bpsVentilasi === 2} onChange={() => setBpsVentilasi(2)} disabled={isReadOnly} />
                          <span>Batuk tapi sebagian besar toleransi dgn ventilasi</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">2</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsVentilasi" checked={bpsVentilasi === 3} onChange={() => setBpsVentilasi(3)} disabled={isReadOnly} />
                          <span>Fighting dgn ventilator</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">3</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_bpsVentilasi" checked={bpsVentilasi === 4} onChange={() => setBpsVentilasi(4)} disabled={isReadOnly} />
                          <span>Tidak dapat mengontrol ventilator</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold">4</td>
                    </tr>
                    <tr className="bg-slate-100 font-bold">
                      <td colSpan={2} className="p-1.5 text-right border-r border-black uppercase">Total Skor</td>
                      <td className="p-1.5 text-center text-sm">{totalBps}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-1 text-[10.5px] font-semibold space-y-0.5">
                <div>Skor BPS: &lt;5 : Pasien tidak nyeri</div>
                <div>&gt;5 : Pasien nyeri perlu diterapi ({totalBps > 5 ? 'Perlu Terapi' : 'Tidak Nyeri'})</div>
              </div>
            </div>

            {/* Skala Visual Wajah & Umur - INTERAKTIF & DAPAT DIKETIK / DIPILIH 0-10 */}
            <div className="border border-black p-2.5 space-y-2.5 bg-slate-50/50">
              <div className="flex items-center justify-between border-b border-black pb-1.5">
                <span className="font-bold text-xs uppercase text-slate-800">
                  Wong-Baker FACES & Skala Nyeri 0-10 (Klik untuk memilih atau ketik langsung angka 0-10):
                </span>
                <span className="text-[10px] text-slate-500 italic">Interaktif & Dua Arah (Klik & Ketik)</span>
              </div>

              {/* 6 WBS Face Cards - Clickable */}
              <div className="grid grid-cols-6 gap-1.5 text-center font-mono text-[9px]">
                {[
                  { val: 0, emoji: '😊', label: 'NO HURT' },
                  { val: 2, emoji: '🙂', label: 'HURTS LITTLE BIT' },
                  { val: 4, emoji: '😐', label: 'HURTS LITTLE MORE' },
                  { val: 6, emoji: '🙁', label: 'HURTS EVEN MORE' },
                  { val: 8, emoji: '😢', label: 'HURTS WHOLE LOT' },
                  { val: 10, emoji: '😭', label: 'HURTS WORST' }
                ].map(face => {
                  const isExact = skalaNyeri === face.val;
                  const isNear = !isExact && Math.abs(skalaNyeri - face.val) <= 1;
                  return (
                    <button
                      key={face.val}
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => {
                        setSkalaNyeri(face.val);
                        setAdaNyeri(face.val > 0 ? 'Ada' : 'Tidak Ada');
                      }}
                      className={`p-1.5 rounded border transition-all cursor-pointer flex flex-col items-center justify-between ${
                        isExact
                          ? 'border-2 border-rose-600 bg-rose-100 shadow-md ring-2 ring-rose-400 font-bold scale-[1.03]'
                          : isNear
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-2xl leading-none">{face.emoji}</div>
                      <div className={`font-black text-xs mt-1 ${isExact ? 'text-rose-700' : 'text-slate-800'}`}>
                        {face.val}
                      </div>
                      <div className="text-[8px] leading-tight text-slate-600 mt-0.5">{face.label}</div>
                      {isExact && (
                        <span className="mt-1 px-1 py-0.2 bg-rose-600 text-white text-[7.5px] rounded font-bold uppercase">
                          Aktif
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* BAR PEMILIH SKALA 0 - 10 (BUTTON STRIP INTERAKTIF) */}
              <div className="bg-white p-2 border border-black/40 rounded space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-slate-700">Pilih Skala Nyeri (0 - 10):</span>
                  <span className="text-slate-500">Klik salah satu angka di bawah:</span>
                </div>
                <div className="grid grid-cols-11 gap-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => {
                    const isSelected = skalaNyeri === num;
                    let colorBg = 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300';
                    let activeBg = 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-400 shadow';
                    if (num === 0) activeBg = 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-400 shadow';
                    else if (num <= 4) activeBg = 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300 shadow';
                    else if (num <= 6) activeBg = 'bg-orange-500 text-white border-orange-600 ring-2 ring-orange-300 shadow';

                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={isReadOnly}
                        onClick={() => {
                          setSkalaNyeri(num);
                          setAdaNyeri(num > 0 ? 'Ada' : 'Tidak Ada');
                        }}
                        className={`py-1.5 px-0.5 text-center text-xs font-black rounded border cursor-pointer transition-all ${
                          isSelected ? activeBg : colorBg
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* KETIK SKALA NYERI LANGSUNG & INTERPRETASI */}
              <div className="bg-white p-2 border border-black/40 rounded flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <label htmlFor="input_skala_nyeri_manual" className="font-bold text-slate-800">
                    Ketik Skala Nyeri (0-10):
                  </label>
                  <input
                    id="input_skala_nyeri_manual"
                    type="number"
                    min={0}
                    max={10}
                    value={skalaNyeri}
                    onChange={e => {
                      const val = Math.min(10, Math.max(0, parseInt(e.target.value) || 0));
                      setSkalaNyeri(val);
                      setAdaNyeri(val > 0 ? 'Ada' : 'Tidak Ada');
                    }}
                    disabled={isReadOnly}
                    className="w-16 p-1 border-2 border-rose-500 rounded text-center font-black text-sm bg-rose-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <span className="font-bold text-slate-600">/ 10</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] font-semibold text-slate-600">Kategori:</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-black tracking-wide ${
                      skalaNyeri === 0
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : skalaNyeri <= 4
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : skalaNyeri <= 6
                        ? 'bg-orange-100 text-orange-800 border border-orange-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {skalaNyeri === 0
                      ? '0: Tidak Nyeri'
                      : skalaNyeri <= 4
                      ? `${skalaNyeri}: Nyeri Ringan (1-4)`
                      : skalaNyeri <= 6
                      ? `${skalaNyeri}: Nyeri Sedang (5-6)`
                      : `${skalaNyeri}: Nyeri Berat (7-10)`}
                  </span>
                </div>
              </div>

              <div className="font-semibold text-[10.5px]">
                0 : Tidak Nyeri, 1-4 : Nyeri ringan, 5-6: Nyeri sedang, 7-10: Nyeri Berat
              </div>

              <div className="text-[10px] space-y-0.5 text-slate-700 bg-slate-50 p-1.5 border border-black/50">
                <div>NPAT untuk anak usia 0-28 hari</div>
                <div>FLACC untuk usia 1 bulan s/d 3 tahun</div>
                <div>WBS (Skala Wajah) untuk usia &gt;3 tahun s/d 7 tahun atau pasien yang tidak koperatif</div>
                <div>NRS (Skala Angka) untuk usia &gt;7 tahun</div>
              </div>

              {/* NRS Detail Form */}
              <div className="space-y-1 pt-1 text-[11px]">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">Nyeri :</span>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_adaNyeri" checked={adaNyeri === 'Tidak Ada'} onChange={() => { setAdaNyeri('Tidak Ada'); setSkalaNyeri(0); }} disabled={isReadOnly} />
                    <span>( ) Tidak</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_adaNyeri" checked={adaNyeri === 'Ada'} onChange={() => { setAdaNyeri('Ada'); if (skalaNyeri === 0) setSkalaNyeri(3); }} disabled={isReadOnly} />
                    <span>( ) Ya, Skala: NRS</span>
                  </label>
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
                    className="w-12 p-0.5 border border-black rounded text-center font-bold"
                    disabled={isReadOnly}
                  />
                  <span>/ 10</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold w-24">Lokasi nyeri:</span>
                  <input type="text" value={lokasiNyeri} onChange={e => setLokasiNyeri(e.target.value)} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">Frekuensi Nyeri:</span>
                  {(['Jarang', 'Hilang timbul', 'Terus'] as const).map(fn => (
                    <label key={fn} className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="paper_frekNyeri" checked={frekuensiNyeri === fn} onChange={() => setFrekuensiNyeri(fn)} disabled={isReadOnly} />
                      <span>( ) {fn}</span>
                    </label>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold w-24">Lama Nyeri :</span>
                  <input type="text" value={durasiNyeri} onChange={e => setDurasiNyeri(e.target.value)} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">Menjalar :</span>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_menjalar" checked={menjalar === 'Tidak'} onChange={() => setMenjalar('Tidak')} disabled={isReadOnly} />
                    <span>( ) Tidak</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_menjalar" checked={menjalar === 'Ya'} onChange={() => setMenjalar('Ya')} disabled={isReadOnly} />
                    <span>( ) Ya, Ke:</span>
                  </label>
                  <input type="text" value={menjalarKe} onChange={e => setMenjalarKe(e.target.value)} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-semibold">Kualitas Nyeri :</span>
                  {(['Tumpul', 'Tajam', 'Panas/terbakar', 'lain-lain'] as const).map(kn => (
                    <label key={kn} className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" name="paper_kualitasNyeri" checked={kualitasNyeri === kn} onChange={() => setKualitasNyeri(kn)} disabled={isReadOnly} />
                      <span>( ) {kn}</span>
                    </label>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold">Faktor pemicu/yang memperberat:</span>
                  <input type="text" value={pemicuNyeri} onChange={e => setPemicuNyeri(e.target.value)} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold">Faktor yang mengurangi/menghilangkan nyeri:</span>
                  <input type="text" value={peredanNyeri} onChange={e => setPeredanNyeri(e.target.value)} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
                </div>
              </div>
            </div>

            {/* CPOT Instrument (Bagian 1 di Halaman 2) */}
            <div>
              <span className="font-bold uppercase block mb-1">CPOT Instrument</span>
              <div className="overflow-x-auto border border-black">
                <table className="w-full text-left text-[10.5px] border-collapse">
                  <thead className="bg-slate-100 border-b border-black font-bold">
                    <tr>
                      <th className="p-1.5 border-r border-black w-36">Indikator</th>
                      <th className="p-1.5 border-r border-black">Skor & Keterangan</th>
                      <th className="p-1.5 w-12 text-center border-r border-black">Skor</th>
                      <th className="p-1.5">Deskripsi Klinis</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black">
                    <tr>
                      <td className="p-1.5 border-r border-black font-semibold" rowSpan={3}>Ekspresi wajah</td>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_cpotWajah" checked={cpotWajah === 0} onChange={() => setCpotWajah(0)} disabled={isReadOnly} />
                          <span>Rileks, netral</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold border-r border-black">0</td>
                      <td className="p-1.5 text-slate-700">Tidak terlihat adanya ketegangan otot</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_cpotWajah" checked={cpotWajah === 1} onChange={() => setCpotWajah(1)} disabled={isReadOnly} />
                          <span>Tegang</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold border-r border-black">1</td>
                      <td className="p-1.5 text-slate-700">Merengut, menurunkan alis</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_cpotWajah" checked={cpotWajah === 2} onChange={() => setCpotWajah(2)} disabled={isReadOnly} />
                          <span>Meringis</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold border-r border-black">2</td>
                      <td className="p-1.5 text-slate-700">Semua Gerakan wajah sebelumnya ditambah kelopak mata tertutup rapat (pasien bisa juga dengan mulut terbuka / menggigit tabung endotrakeal)</td>
                    </tr>

                    <tr>
                      <td className="p-1.5 border-r border-black font-semibold" rowSpan={3}>Gerakan tubuh</td>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_cpotGerakan" checked={cpotGerakan === 0} onChange={() => setCpotGerakan(0)} disabled={isReadOnly} />
                          <span>Adanya Gerakan atau posisi normal</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold border-r border-black">0</td>
                      <td className="p-1.5 text-slate-700">Tidak bergerak sama sekali (tidak selalu berarti tidak adanya rasa sakit) atau posisi normal (Gerakan tidak ditujukan terhadap adanya lokasi nyeri atau tidak dibuat untuk tujuan perlindungan)</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_cpotGerakan" checked={cpotGerakan === 1} onChange={() => setCpotGerakan(1)} disabled={isReadOnly} />
                          <span>Gerakan perlindungan</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold border-r border-black">1</td>
                      <td className="p-1.5 text-slate-700">Lambat, Gerakan hati-hati, menyentuh lokasi nyeri, mencari perhatian melalui Gerakan</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-black">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" name="paper_cpotGerakan" checked={cpotGerakan === 2} onChange={() => setCpotGerakan(2)} disabled={isReadOnly} />
                          <span>Gelisah</span>
                        </label>
                      </td>
                      <td className="p-1.5 text-center font-bold border-r border-black">2</td>
                      <td className="p-1.5 text-slate-700">Menarik tabung, mencoba untuk duduk, bergerak badan atau meronta-ronta, tidak mengikuti perintah, mencoba untuk bangun dari tempat tidur</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 3 (Sesuai PDF Page 3) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-4 print:border-black print:p-2 print:shadow-none print:break-after-page">
        {/* Lanjutan CPOT Instrument */}
        <div className="border border-black overflow-x-auto">
          <table className="w-full text-left text-[10.5px] border-collapse">
            <tbody className="divide-y divide-black">
              <tr>
                <td className="p-1.5 border-r border-black font-semibold w-36" rowSpan={3}>Kepatuhan dengan ventilator (pasien diintubasi)</td>
                <td className="p-1.5 border-r border-black">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_cpotVentilator" checked={cpotVentilator === 0} onChange={() => setCpotVentilator(0)} disabled={isReadOnly} />
                    <span>Toleran terhadap ventilator dan Gerakan</span>
                  </label>
                </td>
                <td className="p-1.5 text-center font-bold border-r border-black w-12">0</td>
                <td className="p-1.5 text-slate-700">Alarm tidak aktif, ventilasi mudah</td>
              </tr>
              <tr>
                <td className="p-1.5 border-r border-black">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_cpotVentilator" checked={cpotVentilator === 1} onChange={() => setCpotVentilator(1)} disabled={isReadOnly} />
                    <span>Batuk tapi masih toleran</span>
                  </label>
                </td>
                <td className="p-1.5 text-center font-bold border-r border-black">1</td>
                <td className="p-1.5 text-slate-700">Batuk, alarm mungkin aktif tapi berhenti secara spontan</td>
              </tr>
              <tr>
                <td className="p-1.5 border-r border-black">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_cpotVentilator" checked={cpotVentilator === 2} onChange={() => setCpotVentilator(2)} disabled={isReadOnly} />
                    <span>Melawan ventilator</span>
                  </label>
                </td>
                <td className="p-1.5 text-center font-bold border-r border-black">2</td>
                <td className="p-1.5 text-slate-700">Tidak sinkron: blocking ventilasi, alarm aktif secara terus menerus</td>
              </tr>

              <tr>
                <td className="p-1.5 border-r border-black font-semibold" rowSpan={3}>Vokalisasi (pasien diekstubasi)</td>
                <td className="p-1.5 border-r border-black">Berbicara dengan nada normal atau tidak ada suara</td>
                <td className="p-1.5 text-center font-bold border-r border-black">0</td>
                <td className="p-1.5 text-slate-700">Berbicara dengan nada normal atau tidak ada suara</td>
              </tr>
              <tr>
                <td className="p-1.5 border-r border-black">Mendesah, mengerang</td>
                <td className="p-1.5 text-center font-bold border-r border-black">1</td>
                <td className="p-1.5 text-slate-700">Mendesah, mengerang</td>
              </tr>
              <tr>
                <td className="p-1.5 border-r border-black">Menangis terisak-isak</td>
                <td className="p-1.5 text-center font-bold border-r border-black">2</td>
                <td className="p-1.5 text-slate-700">Menangis terisak-isak</td>
              </tr>

              <tr>
                <td className="p-1.5 border-r border-black font-semibold" rowSpan={3}>Ketegangan otot</td>
                <td className="p-1.5 border-r border-black">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_cpotOtot" checked={cpotOtot === 0} onChange={() => setCpotOtot(0)} disabled={isReadOnly} />
                    <span>Rileks</span>
                  </label>
                </td>
                <td className="p-1.5 text-center font-bold border-r border-black">0</td>
                <td className="p-1.5 text-slate-700">Tidak resisten terhadap Gerakan pasif</td>
              </tr>
              <tr>
                <td className="p-1.5 border-r border-black">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_cpotOtot" checked={cpotOtot === 1} onChange={() => setCpotOtot(1)} disabled={isReadOnly} />
                    <span>Tegang</span>
                  </label>
                </td>
                <td className="p-1.5 text-center font-bold border-r border-black">1</td>
                <td className="p-1.5 text-slate-700">Resisten terhadap Gerakan pasif</td>
              </tr>
              <tr>
                <td className="p-1.5 border-r border-black">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="paper_cpotOtot" checked={cpotOtot === 2} onChange={() => setCpotOtot(2)} disabled={isReadOnly} />
                    <span>Sangat tegang</span>
                  </label>
                </td>
                <td className="p-1.5 text-center font-bold border-r border-black">2</td>
                <td className="p-1.5 text-slate-700">Resisten kuat terhadap Gerakan pasif</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tabel Interpretasi Skor CPOT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="border border-black overflow-hidden">
            <div className="bg-slate-100 p-1 font-bold border-b border-black">Interpretasi CPOT</div>
            <table className="w-full text-[10.5px]">
              <thead className="bg-slate-50 border-b border-black">
                <tr><th className="p-1 border-r border-black w-16 text-center">Skor</th><th className="p-1">Interpretasi</th></tr>
              </thead>
              <tbody className="divide-y divide-black">
                <tr className={totalCpot === 0 ? 'bg-emerald-100 font-bold' : ''}><td className="p-1 text-center border-r border-black">0</td><td className="p-1">Tidak nyeri</td></tr>
                <tr className={totalCpot >= 1 && totalCpot <= 2 ? 'bg-amber-100 font-bold' : ''}><td className="p-1 text-center border-r border-black">1-2</td><td className="p-1">Nyeri ringan</td></tr>
                <tr className={totalCpot >= 3 && totalCpot <= 4 ? 'bg-amber-100 font-bold' : ''}><td className="p-1 text-center border-r border-black">3-4</td><td className="p-1">Nyeri sedang</td></tr>
                <tr className={totalCpot >= 5 && totalCpot <= 6 ? 'bg-rose-100 font-bold' : ''}><td className="p-1 text-center border-r border-black">5-6</td><td className="p-1">Nyeri berat</td></tr>
                <tr className={totalCpot >= 7 ? 'bg-rose-200 font-bold' : ''}><td className="p-1 text-center border-r border-black">7-8</td><td className="p-1">Nyeri sangat hebat</td></tr>
              </tbody>
            </table>
          </div>
          <div className="border border-black p-2 flex flex-col justify-center items-center bg-slate-50">
            <span className="text-xs font-bold text-slate-600">Total Skor CPOT Pasien:</span>
            <span className="text-3xl font-black text-rose-700 mt-1">{totalCpot} / 8</span>
            <span className="text-xs font-bold mt-1 text-slate-800">
              {totalCpot === 0 ? 'Tidak nyeri' : totalCpot <= 2 ? 'Nyeri ringan' : totalCpot <= 4 ? 'Nyeri sedang' : totalCpot <= 6 ? 'Nyeri berat' : 'Nyeri sangat hebat'}
            </span>
          </div>
        </div>

        {/* Head to Toe Sesuai PDF Page 3 */}
        <div className="border border-black p-3 space-y-2 text-[11px]">
          <span className="font-bold uppercase block border-b border-black pb-1">Head to Toe</span>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-24">Kepala:</span>
              {(['Normal', 'Luka', 'Hematoma', 'Fraktur'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="paper_htKepala" checked={headToeIgd.kepala.includes(opt)} onChange={() => setHeadToeIgd({ ...headToeIgd, kepala: `${opt}, ${headToeIgd.kepala}` })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
              <span>Catatan:</span>
              <input type="text" value={headToeIgd.kepala} onChange={e => setHeadToeIgd({ ...headToeIgd, kepala: e.target.value })} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-24">Mata:</span>
              {(['Pupil isokor', 'Anisokor', 'Perdarahan', 'Gangguang Penglihatan'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={headToeIgd.mata.includes(opt)} onChange={e => setHeadToeIgd({ ...headToeIgd, mata: e.target.checked ? `${headToeIgd.mata}; ${opt}` : headToeIgd.mata.replace(opt, '') })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-24">Telinga:</span>
              {(['Normal', 'Otorreha', 'Perdarahan'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={headToeIgd.telinga.includes(opt)} onChange={e => setHeadToeIgd({ ...headToeIgd, telinga: e.target.checked ? `${headToeIgd.telinga}; ${opt}` : headToeIgd.telinga.replace(opt, '') })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-24">Hidung:</span>
              {(['Normal', 'Rhinorrhea', 'Epistaksis'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={headToeIgd.hidung.includes(opt)} onChange={e => setHeadToeIgd({ ...headToeIgd, hidung: e.target.checked ? `${headToeIgd.hidung}; ${opt}` : headToeIgd.hidung.replace(opt, '') })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-24">Mulut:</span>
              {(['Normal', 'Trauma', 'Gigi patah', 'Jalan napas terganggu'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={headToeIgd.mulut.includes(opt)} onChange={e => setHeadToeIgd({ ...headToeIgd, mulut: e.target.checked ? `${headToeIgd.mulut}; ${opt}` : headToeIgd.mulut.replace(opt, '') })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-24">Leher:</span>
              {(['Normal', 'Distensi vena jugularis', 'Deviasi trakea', 'Nyeri tekan'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={headToeIgd.leher.includes(opt)} onChange={e => setHeadToeIgd({ ...headToeIgd, leher: e.target.checked ? `${headToeIgd.leher}; ${opt}` : headToeIgd.leher.replace(opt, '') })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>

            <div className="pt-1 border-t border-dotted border-black space-y-1">
              <span className="font-bold">Thoraks</span>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <div className="flex items-center gap-1"><span>Inspeksi:</span><span>□ Simetris</span><span>□ Asimetris</span></div>
                <div className="flex items-center gap-1"><span>Palpasi:</span><span>□ Nyeri</span><span>□ Krepitasi</span></div>
                <div className="flex items-center gap-1"><span>Perkusi:</span><span>□ Sonor</span><span>□ Pekak</span><span>□ Hipersonor</span></div>
                <div className="flex items-center gap-1"><span>Auskultasi:</span><span>□ Normal</span><span>□ Wheezing</span><span>□ Ronki</span></div>
              </div>
            </div>

            <div className="pt-1 border-t border-dotted border-black space-y-1">
              <span className="font-bold">Abdomen</span>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <div className="flex items-center gap-1"><span>Inspeksi:</span><span>□ Datar</span><span>□ Distensi</span></div>
                <div className="flex items-center gap-1"><span>Palpasi:</span><span>□ Lunak</span><span>□ Defans</span><span>□ Nyeri tekan</span></div>
                <div className="flex items-center gap-1"><span>Perkusi:</span><span>□ Timpani</span><span>□ Pekak</span></div>
                <div className="flex items-center gap-1"><span>Auskultasi:</span><span>□ Normal</span><span>□ Hipoaktif</span><span>□ Hiperaktif</span></div>
              </div>
            </div>

            <div className="pt-1 border-t border-dotted border-black flex items-center gap-3">
              <span className="font-bold">Pelvis:</span>
              <span>□ Stabil</span><span>□ Tidak stabil</span><span>□ Nyeri</span>
            </div>

            <div className="pt-1 border-t border-dotted border-black flex items-center gap-3">
              <span className="font-bold">Genitalia:</span>
              <span>□ Tidak dikaji</span><span>□ Normal</span><span>□ Perdarahan</span><span>□ Trauma</span>
            </div>

            <div className="pt-1 border-t border-dotted border-black space-y-1">
              <span className="font-bold">Ekstremitas</span>
              <div className="flex items-center gap-3 flex-wrap">
                <span>Kekuatan Otot: Kanan <span className="font-bold">5</span>/5, Kiri <span className="font-bold">5</span>/5</span>
                <span>Fraktur: □ Ya □ Tidak</span>
                <span>Deformitas: □ Ya □ Tidak</span>
                <span>Edema: □ Ya □ Tidak</span>
                <span>Nadi Perifer: □ Teraba □ Tidak</span>
              </div>
            </div>

            <div className="pt-1 border-t border-dotted border-black flex items-center gap-2 flex-wrap">
              <span className="font-bold">Kulit:</span>
              <span>□ Utuh</span><span>□ Luka</span><span>□ Laserasi</span><span>□ Abrasi</span><span>□ Dekubitus</span>
            </div>
          </div>
        </div>

        {/* KONDISI PSIKOLOGIS - KOTAK KUNING RESMI */}
        <div className="border border-black overflow-hidden">
          <div className="bg-amber-400 font-bold p-1.5 text-black uppercase border-b border-black">
            KONDISI PSIKOLOGIS
          </div>
          <div className="p-2.5 space-y-2 text-[11px] bg-white">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-48">Masalah perkawinan :</span>
              {(['Tidak ada', 'Ada'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="paper_masalahKawin" checked={kondisiPsikologis.masalahPerkawinan === opt} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, masalahPerkawinan: opt })} disabled={isReadOnly} />
                  <span>( ) {opt === 'Ada' ? 'Ada: Cerai/istri baru/ simpanan/ lain-lain:' : opt}</span>
                </label>
              ))}
              {kondisiPsikologis.masalahPerkawinan === 'Ada' && (
                <input type="text" value={kondisiPsikologis.masalahPerkawinanKet} onChange={e => setKondisiPsikologis({ ...kondisiPsikologis, masalahPerkawinanKet: e.target.value })} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-48">Mengalami kekerasan fisik :</span>
              {(['Tidak ada', 'Ada'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="paper_kekerasanFisik" checked={kondisiPsikologis.mengalamiKekerasanFisik === opt} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, mengalamiKekerasanFisik: opt })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
              <span className="font-semibold ml-2">Mencederai diri/ orang lain:</span>
              {(['Pernah', 'Tidak pernah'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="paper_cederaiDiri" checked={kondisiPsikologis.mencederaiDiri === opt} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, mencederaiDiri: opt })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold w-48">Trauma dalam kehidupan :</span>
              {(['Tidak ada', 'Ada'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="paper_trauma" checked={kondisiPsikologis.traumaKehidupan === opt} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, traumaKehidupan: opt })} disabled={isReadOnly} />
                  <span>( ) {opt === 'Ada' ? 'Ada jelaskan :' : opt}</span>
                </label>
              ))}
              {kondisiPsikologis.traumaKehidupan === 'Ada' && (
                <input type="text" value={kondisiPsikologis.traumaKehidupanKet} onChange={e => setKondisiPsikologis({ ...kondisiPsikologis, traumaKehidupanKet: e.target.value })} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold w-48">Gangguan tidur :</span>
              {(['Tidak ada', 'Ada'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="paper_gangguanTidur" checked={kondisiPsikologis.gangguanTidur === opt} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, gangguanTidur: opt })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold w-48">Konsultasi dengan psikologi/psikiater :</span>
              {(['Tidak ada', 'Ada'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="paper_konsulPsikolog" checked={kondisiPsikologis.konsultasiPsikologi === opt} onChange={() => setKondisiPsikologis({ ...kondisiPsikologis, konsultasiPsikologi: opt })} disabled={isReadOnly} />
                  <span>( ) {opt}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* SOSIAL, EKONOMI DAN SPIRITUAL HEADER DI HALAMAN 3 */}
        <div className="bg-amber-400 font-bold p-1.5 text-black uppercase border border-black">
          SOSIAL, EKONOMI DAN SPIRITUAL
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 4 (Sesuai PDF Page 4) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-4 print:border-black print:p-2 print:shadow-none print:break-after-page">
        {/* Lanjutan SOSIAL, EKONOMI DAN SPIRITUAL */}
        <div className="border border-black p-3 space-y-2 text-[11px]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Status pernikahan :</span>
            {(['Single', 'Menikah', 'Bercerai', 'Janda/duda'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_statusNikah" checked={sosialEkonomiSpiritual.statusPernikahan === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, statusPernikahan: opt })} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Anak :</span>
            {(['Tidak ada', 'Ada'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_anak" checked={sosialEkonomiSpiritual.anak === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, anak: opt })} disabled={isReadOnly} />
                <span>( ) {opt === 'Ada' ? 'Ada, Jumlah anak:-' : opt}</span>
              </label>
            ))}
            {sosialEkonomiSpiritual.anak === 'Ada' && (
              <input type="text" value={sosialEkonomiSpiritual.jumlahAnak} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, jumlahAnak: e.target.value })} className="w-24 p-0.5 border-b border-black" disabled={isReadOnly} />
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Pendidikan terakhir :</span>
            {(['SD', 'SMP', 'SMA', 'Akademi', 'Sarjana', 'Lainnya'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_pendidikan" checked={sosialEkonomiSpiritual.pendidikanTerakhir === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, pendidikanTerakhir: opt })} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold w-44">Warganegara :</span>
            {(['WNI', 'WNA'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_warganegara" checked={sosialEkonomiSpiritual.warganegara === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, warganegara: opt })} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Pekerjaan :</span>
            {(['PNS', 'Swasta', 'TNI/Polri', 'Tidak Bekerja'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_pekerjaan" checked={sosialEkonomiSpiritual.pekerjaan === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, pekerjaan: opt })} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Pembiayaan kesehatan :</span>
            {(['Biaya sendiri', 'Asuransi', 'Perusahaan'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_pembiayaan" checked={sosialEkonomiSpiritual.pembiayaanKesehatan === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, pembiayaanKesehatan: opt })} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Tinggal Bersama :</span>
            {(['Suami/istri', 'Anak', 'Orang tua', 'Sendiri', 'Lainnya'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_tinggal" checked={sosialEkonomiSpiritual.tinggalBersama === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, tinggalBersama: opt })} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Kebiasaan :</span>
            {(['Merokok', 'Alkohol', 'Lainnya'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={sosialEkonomiSpiritual.kebiasaan.includes(opt as any)} onChange={e => {
                  const cur = sosialEkonomiSpiritual.kebiasaan;
                  setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, kebiasaan: e.target.checked ? [...cur, opt as any] : cur.filter(x => x !== opt) });
                }} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
            <span>Jenis dan Jumlah per hari……</span>
            <input type="text" value={sosialEkonomiSpiritual.kebiasaanKet} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, kebiasaanKet: e.target.value })} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Agama :</span>
            {(['Hindu', 'Islam', 'Budha', 'Kristen', 'Katolik', 'Kong Hu Cu', 'Lain'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_agama" checked={sosialEkonomiSpiritual.agama === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, agama: opt })} disabled={isReadOnly} />
                <span>( ) {opt}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold w-44">Perlu Rohaniawan :</span>
            {(['Ya', 'Tidak'] as const).map(opt => (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="paper_rohaniawan" checked={sosialEkonomiSpiritual.perluRohaniawan === opt} onChange={() => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, perluRohaniawan: opt })} disabled={isReadOnly} />
                <span>( ) {opt === 'Tidak' ? 'Tidak, jelaskan' : opt}</span>
              </label>
            ))}
            <input type="text" value={sosialEkonomiSpiritual.perluRohaniawanKet} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, perluRohaniawanKet: e.target.value })} className="flex-1 p-0.5 border-b border-black" disabled={isReadOnly} />
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold w-44">Suku :</span>
            <input type="text" value={sosialEkonomiSpiritual.suku} onChange={e => setSosialEkonomiSpiritual({ ...sosialEkonomiSpiritual, suku: e.target.value })} className="w-48 p-0.5 border-b border-black" disabled={isReadOnly} />
          </div>
        </div>

        {/* ASSESSMENT FUNGSIONAL (Bartel Indeks) */}
        <div className="border border-black overflow-hidden">
          <div className="bg-amber-400 font-bold p-1.5 text-black uppercase border-b border-black">
            ASSESSMENT FUNGSIONAL (Bartel Indeks)
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px] border-collapse">
              <thead className="bg-slate-100 border-b border-black font-bold">
                <tr>
                  <th className="p-1 border-r border-black w-6 text-center">NO</th>
                  <th className="p-1 border-r border-black w-32">FUNGSI</th>
                  <th className="p-1 border-r border-black">KETERANGAN</th>
                  <th className="p-1 border-r border-black w-10 text-center">SKOR</th>
                  <th className="p-1 border-r border-black w-6 text-center">NO</th>
                  <th className="p-1 border-r border-black w-32">FUNGSI</th>
                  <th className="p-1 border-r border-black">KETERANGAN</th>
                  <th className="p-1 w-10 text-center">SKOR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {/* Row 1 & 6 */}
                <tr>
                  <td className="p-1 text-center border-r border-black font-bold">1</td>
                  <td className="p-1 border-r border-black font-semibold">Mengontrol BAB</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBab" checked={barthelBab === 0} onChange={() => setBarthelBab(0)} disabled={isReadOnly} /><span>Inkontinen/tidak teratur (perlu enema) [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBab" checked={barthelBab === 1} onChange={() => setBarthelBab(1)} disabled={isReadOnly} /><span>Kadang-kadang inkontinen (1x seminggu) [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBab" checked={barthelBab === 2} onChange={() => setBarthelBab(2)} disabled={isReadOnly} /><span>Kontinen teratur [2]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold border-r border-black">{barthelBab}</td>

                  <td className="p-1 text-center border-r border-black font-bold">6</td>
                  <td className="p-1 border-r border-black font-semibold">Berpindah tempat dari tidur ke duduk</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bPindah" checked={barthelPindah === 0} onChange={() => setBarthelPindah(0)} disabled={isReadOnly} /><span>Tidak mampu [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bPindah" checked={barthelPindah === 1} onChange={() => setBarthelPindah(1)} disabled={isReadOnly} /><span>Perlu banyak bantuan untuk bisa duduk (2 orang) [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bPindah" checked={barthelPindah === 2} onChange={() => setBarthelPindah(2)} disabled={isReadOnly} /><span>Bantuan minimal 1 orang [2]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bPindah" checked={barthelPindah === 3} onChange={() => setBarthelPindah(3)} disabled={isReadOnly} /><span>Mandiri [3]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold">{barthelPindah}</td>
                </tr>

                {/* Row 2 & 7 */}
                <tr>
                  <td className="p-1 text-center border-r border-black font-bold">2</td>
                  <td className="p-1 border-r border-black font-semibold">Mengontrol BAK</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBak" checked={barthelBak === 0} onChange={() => setBarthelBak(0)} disabled={isReadOnly} /><span>Inkontinen atau pakai kateter [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBak" checked={barthelBak === 1} onChange={() => setBarthelBak(1)} disabled={isReadOnly} /><span>Kadang-kadang inkontinen (max 1x24 jam) [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBak" checked={barthelBak === 2} onChange={() => setBarthelBak(2)} disabled={isReadOnly} /><span>Mandiri [2]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold border-r border-black">{barthelBak}</td>

                  <td className="p-1 text-center border-r border-black font-bold">7</td>
                  <td className="p-1 border-r border-black font-semibold">Mobilisasi / Berjalan</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMobil" checked={barthelMobil === 0} onChange={() => setBarthelMobil(0)} disabled={isReadOnly} /><span>Tidak mampu [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMobil" checked={barthelMobil === 1} onChange={() => setBarthelMobil(1)} disabled={isReadOnly} /><span>Bisa berjalan dengan kursi roda [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMobil" checked={barthelMobil === 2} onChange={() => setBarthelMobil(2)} disabled={isReadOnly} /><span>Berjalan dengan bantuan satu [2]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMobil" checked={barthelMobil === 3} onChange={() => setBarthelMobil(3)} disabled={isReadOnly} /><span>Mandiri [3]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold">{barthelMobil}</td>
                </tr>

                {/* Row 3 & 8 */}
                <tr>
                  <td className="p-1 text-center border-r border-black font-bold">3</td>
                  <td className="p-1 border-r border-black font-semibold">Membersihkan diri (Lap muka, sisir rambut, sikat gigi)</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bDiri" checked={barthelDiri === 0} onChange={() => setBarthelDiri(0)} disabled={isReadOnly} /><span>Butuh pertolongan orang lain [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bDiri" checked={barthelDiri === 1} onChange={() => setBarthelDiri(1)} disabled={isReadOnly} /><span>Mandiri [1]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold border-r border-black">{barthelDiri}</td>

                  <td className="p-1 text-center border-r border-black font-bold">8</td>
                  <td className="p-1 border-r border-black font-semibold">Berpakaian (Memakai baju)</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBaju" checked={barthelBaju === 0} onChange={() => setBarthelBaju(0)} disabled={isReadOnly} /><span>Tergantung orang lain [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBaju" checked={barthelBaju === 1} onChange={() => setBarthelBaju(1)} disabled={isReadOnly} /><span>Sebagian dibantu (mis: mengancing baju) [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bBaju" checked={barthelBaju === 2} onChange={() => setBarthelBaju(2)} disabled={isReadOnly} /><span>Mandiri [2]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold">{barthelBaju}</td>
                </tr>

                {/* Row 4 & 9 */}
                <tr>
                  <td className="p-1 text-center border-r border-black font-bold">4</td>
                  <td className="p-1 border-r border-black font-semibold">Penggunaan toilet, pegi ke dalam dari WC (melepas, memakai celana, menyeka, menyiram)</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bToilet" checked={barthelToilet === 0} onChange={() => setBarthelToilet(0)} disabled={isReadOnly} /><span>Tergantung pertolongan orang lain [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bToilet" checked={barthelToilet === 1} onChange={() => setBarthelToilet(1)} disabled={isReadOnly} /><span>Perlu pertolongan pada beberapa aktivitas terapi, dapat mengerjakan senediri beberapa aktivitas yang lain [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bToilet" checked={barthelToilet === 2} onChange={() => setBarthelToilet(2)} disabled={isReadOnly} /><span>Mandiri [2]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold border-r border-black">{barthelToilet}</td>

                  <td className="p-1 text-center border-r border-black font-bold">9</td>
                  <td className="p-1 border-r border-black font-semibold">Naik turun tangga</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bTangga" checked={barthelTangga === 0} onChange={() => setBarthelTangga(0)} disabled={isReadOnly} /><span>Tidak mampu [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bTangga" checked={barthelTangga === 1} onChange={() => setBarthelTangga(1)} disabled={isReadOnly} /><span>Butuh pertolongan [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bTangga" checked={barthelTangga === 2} onChange={() => setBarthelTangga(2)} disabled={isReadOnly} /><span>Mandiri [2]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold">{barthelTangga}</td>
                </tr>

                {/* Row 5 & 10 */}
                <tr>
                  <td className="p-1 text-center border-r border-black font-bold">5</td>
                  <td className="p-1 border-r border-black font-semibold">Makan</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMakan" checked={barthelMakan === 0} onChange={() => setBarthelMakan(0)} disabled={isReadOnly} /><span>Tidak mampu [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMakan" checked={barthelMakan === 1} onChange={() => setBarthelMakan(1)} disabled={isReadOnly} /><span>Perlu seseorang menolong memotong makanan [1]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMakan" checked={barthelMakan === 2} onChange={() => setBarthelMakan(2)} disabled={isReadOnly} /><span>Mandiri [2]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold border-r border-black">{barthelMakan}</td>

                  <td className="p-1 text-center border-r border-black font-bold">10</td>
                  <td className="p-1 border-r border-black font-semibold">Mandi</td>
                  <td className="p-1 border-r border-black space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMandi" checked={barthelMandi === 0} onChange={() => setBarthelMandi(0)} disabled={isReadOnly} /><span>Tergantung orang lain [0]</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_bMandi" checked={barthelMandi === 1} onChange={() => setBarthelMandi(1)} disabled={isReadOnly} /><span>Mandiri [1]</span></label>
                  </td>
                  <td className="p-1 text-center font-bold">{barthelMandi}</td>
                </tr>

                {/* TOTAL */}
                <tr className="bg-slate-100 font-bold">
                  <td colSpan={7} className="p-1 text-right border-r border-black uppercase">TOTAL</td>
                  <td className="p-1 text-center text-sm">{totalBarthelIgd}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-2 bg-slate-50 border-t border-black font-semibold text-[10.5px]">
            SKOR TOTAL :
            <span className={totalBarthelIgd === 20 ? 'font-bold text-emerald-800 ml-2' : 'ml-2'}>( {totalBarthelIgd === 20 ? '✓' : ' '} ) Mandiri (20),</span>
            <span className={totalBarthelIgd >= 12 && totalBarthelIgd <= 19 ? 'font-bold text-blue-800 ml-2' : 'ml-2'}>( {totalBarthelIgd >= 12 && totalBarthelIgd <= 19 ? '✓' : ' '} ) Ketergantungan ringan (12-19),</span>
            <span className={totalBarthelIgd >= 9 && totalBarthelIgd <= 11 ? 'font-bold text-amber-800 ml-2' : 'ml-2'}>( {totalBarthelIgd >= 9 && totalBarthelIgd <= 11 ? '✓' : ' '} ) Ketergantungan sedang (9-11),</span>
            <span className={totalBarthelIgd >= 5 && totalBarthelIgd <= 8 ? 'font-bold text-rose-800 ml-2' : 'ml-2'}>( {totalBarthelIgd >= 5 && totalBarthelIgd <= 8 ? '✓' : ' '} ) Ketergantungan Berat (5-8),</span>
            <span className={totalBarthelIgd >= 0 && totalBarthelIgd <= 4 ? 'font-bold text-red-800 ml-2' : 'ml-2'}>( {totalBarthelIgd >= 0 && totalBarthelIgd <= 4 ? '✓' : ' '} ) Ketergantungan Total (0-4)</span>
          </div>
        </div>

        {/* PENAPISAN KULIT (SKALA NORTON) */}
        <div className="border border-black overflow-hidden">
          <div className="bg-amber-400 font-bold p-1.5 text-black uppercase border-b border-black">
            PENAPISAN KULIT (SKALA NORTON)
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10.5px] border-collapse">
              <thead className="bg-slate-100 border-b border-black font-bold">
                <tr>
                  <th className="p-1.5 border-r border-black">Kondisi fisik</th>
                  <th className="p-1.5 border-r border-black">Kondisi mental</th>
                  <th className="p-1.5 border-r border-black">Aktifitas</th>
                  <th className="p-1.5 border-r border-black">Mobilisasi</th>
                  <th className="p-1.5">Gangguan perkemihan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black align-top">
                <tr>
                  <td className="p-1.5 border-r border-black space-y-1">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonFisik" checked={nortonFisik === 4} onChange={() => setNortonFisik(4)} disabled={isReadOnly} /><span>Bagus (4)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonFisik" checked={nortonFisik === 3} onChange={() => setNortonFisik(3)} disabled={isReadOnly} /><span>Kurang (3)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonFisik" checked={nortonFisik === 2} onChange={() => setNortonFisik(2)} disabled={isReadOnly} /><span>Jelek (2)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonFisik" checked={nortonFisik === 1} onChange={() => setNortonFisik(1)} disabled={isReadOnly} /><span>Sangat Jelek (1)</span></label>
                  </td>
                  <td className="p-1.5 border-r border-black space-y-1">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMental" checked={nortonMental === 4} onChange={() => setNortonMental(4)} disabled={isReadOnly} /><span>Sadar (4)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMental" checked={nortonMental === 3} onChange={() => setNortonMental(3)} disabled={isReadOnly} /><span>Apatis (3)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMental" checked={nortonMental === 2} onChange={() => setNortonMental(2)} disabled={isReadOnly} /><span>Bingung (2)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMental" checked={nortonMental === 1} onChange={() => setNortonMental(1)} disabled={isReadOnly} /><span>Stupor (1)</span></label>
                  </td>
                  <td className="p-1.5 border-r border-black space-y-1">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonAktifitas" checked={nortonAktifitas === 4} onChange={() => setNortonAktifitas(4)} disabled={isReadOnly} /><span>Mobilisasi baik (4)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonAktifitas" checked={nortonAktifitas === 3} onChange={() => setNortonAktifitas(3)} disabled={isReadOnly} /><span>Berpindah dengan bantuan (3)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonAktifitas" checked={nortonAktifitas === 2} onChange={() => setNortonAktifitas(2)} disabled={isReadOnly} /><span>Menggunakan kursi roda (2)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonAktifitas" checked={nortonAktifitas === 1} onChange={() => setNortonAktifitas(1)} disabled={isReadOnly} /><span>Menggunakan brankar (1)</span></label>
                  </td>
                  <td className="p-1.5 border-r border-black space-y-1">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMobilisasi" checked={nortonMobilisasi === 4} onChange={() => setNortonMobilisasi(4)} disabled={isReadOnly} /><span>Bebas (4)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMobilisasi" checked={nortonMobilisasi === 3} onChange={() => setNortonMobilisasi(3)} disabled={isReadOnly} /><span>Ada keterbatasan (3)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMobilisasi" checked={nortonMobilisasi === 2} onChange={() => setNortonMobilisasi(2)} disabled={isReadOnly} /><span>Sangat terbatas (2)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonMobilisasi" checked={nortonMobilisasi === 1} onChange={() => setNortonMobilisasi(1)} disabled={isReadOnly} /><span>Tidak bisa bergerak (1)</span></label>
                  </td>
                  <td className="p-1.5 space-y-1">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonPerkemihan" checked={nortonPerkemihan === 4} onChange={() => setNortonPerkemihan(4)} disabled={isReadOnly} /><span>Tidak ada gangguan (4)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonPerkemihan" checked={nortonPerkemihan === 3} onChange={() => setNortonPerkemihan(3)} disabled={isReadOnly} /><span>Hilang timbul (3)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonPerkemihan" checked={nortonPerkemihan === 2} onChange={() => setNortonPerkemihan(2)} disabled={isReadOnly} /><span>Frekuensi urin (2)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_nortonPerkemihan" checked={nortonPerkemihan === 1} onChange={() => setNortonPerkemihan(1)} disabled={isReadOnly} /><span>Besar (1)</span></label>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 5 (Sesuai PDF Page 5) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-4 print:border-black print:p-2 print:shadow-none print:break-after-page">
        {/* Interpretasi Nilai Skala Norton */}
        <div className="border border-black p-2 font-semibold text-[11px] bg-slate-50">
          Nilai:
          <span className={totalNorton < 10 ? 'font-bold text-red-800 ml-2' : 'ml-2'}>( {totalNorton < 10 ? '✓' : ' '} ) Resiko Sangat tinggi &lt;10,</span>
          <span className={totalNorton >= 10 && totalNorton <= 14 ? 'font-bold text-rose-800 ml-2' : 'ml-2'}>( {totalNorton >= 10 && totalNorton <= 14 ? '✓' : ' '} ) Resiko Tinggi (10-14),</span>
          <span className={totalNorton >= 15 && totalNorton <= 18 ? 'font-bold text-amber-800 ml-2' : 'ml-2'}>( {totalNorton >= 15 && totalNorton <= 18 ? '✓' : ' '} ) Resiko sedang (15-18),</span>
          <span className={totalNorton > 18 ? 'font-bold text-emerald-800 ml-2' : 'ml-2'}>( {totalNorton > 18 ? '✓' : ' '} ) Resiko rendah (&gt;18)</span>
          <span className="font-mono font-bold text-blue-900 ml-3">[Total Skor: {totalNorton}]</span>
        </div>

        {/* EWS (Early Warning Score) - INTERAKTIF & DAPAT DIKETIK / DIPILIH */}
        <div className="border border-black overflow-hidden bg-white">
          <div className="bg-amber-400 font-bold p-1.5 text-black uppercase border-b border-black flex items-center justify-between flex-wrap gap-2">
            <span>EWS (Early Warning Score) - Klik Sel Tabel atau Ketik Nilai Parameter</span>
            <div className="flex items-center gap-2 bg-white px-2 py-0.5 rounded border border-black text-xs">
              <span className="font-bold text-slate-800">TOTAL EWS:</span>
              <span className={`font-mono font-black text-sm px-2 py-0.2 rounded ${
                totalEws === 0
                  ? 'bg-emerald-600 text-white'
                  : totalEws <= 4
                  ? 'bg-amber-500 text-white'
                  : totalEws <= 6
                  ? 'bg-orange-500 text-white'
                  : 'bg-rose-600 text-white'
              }`}>
                {totalEws}
              </span>
              <span className="text-[10px] font-semibold text-slate-600">
                ({totalEws === 0 ? 'Hijau / Rutin' : totalEws <= 4 ? 'Kuning / Rendah' : totalEws <= 6 ? 'Orange / Medium' : 'Merah / Tinggi'})
              </span>
            </div>
          </div>

          {/* Quick Input Bar untuk Ketik Parameter EWS Langsung */}
          <div className="bg-slate-50 p-2 border-b border-black flex flex-wrap items-center gap-3 text-[10.5px]">
            <span className="font-bold text-slate-700">Ketik Skor / Parameter EWS:</span>
            <div className="flex items-center gap-1">
              <span>Usia (0/3):</span>
              <input
                type="number"
                min={0}
                max={3}
                value={ewsUsia}
                onChange={e => setEwsUsia(Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>Napas/RR (0-3):</span>
              <input
                type="number"
                min={0}
                max={3}
                value={ewsRr}
                onChange={e => setEwsRr(Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>SpO2 (0-3):</span>
              <input
                type="number"
                min={0}
                max={3}
                value={ewsO2Sat}
                onChange={e => setEwsO2Sat(Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>O2 Suplemen (0/2):</span>
              <input
                type="number"
                min={0}
                max={2}
                value={ewsO2Suplemen}
                onChange={e => setEwsO2Suplemen(Math.min(2, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>TD Sistolik (0-3):</span>
              <input
                type="number"
                min={0}
                max={3}
                value={ewsTd}
                onChange={e => setEwsTd(Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>Nadi/HR (0-3):</span>
              <input
                type="number"
                min={0}
                max={3}
                value={ewsHr}
                onChange={e => setEwsHr(Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>Kesadaran (0/3):</span>
              <input
                type="number"
                min={0}
                max={3}
                value={ewsKesadaran}
                onChange={e => setEwsKesadaran(Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              <span>Suhu (0-3):</span>
              <input
                type="number"
                min={0}
                max={3}
                value={ewsTemp}
                onChange={e => setEwsTemp(Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                disabled={isReadOnly}
                className="w-10 p-0.5 border border-black rounded text-center font-bold bg-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-[10px] border-collapse font-sans">
              <thead>
                <tr className="bg-blue-600 text-white font-bold border-b border-black">
                  <th className="p-1.5 text-left border-r border-black w-40">Parameter (Klik untuk memilih)</th>
                  <th className="p-1.5 border-r border-black w-10">3</th>
                  <th className="p-1.5 border-r border-black w-10">2</th>
                  <th className="p-1.5 border-r border-black w-10">1</th>
                  <th className="p-1.5 border-r border-black w-12 bg-blue-700">0</th>
                  <th className="p-1.5 border-r border-black w-10">1</th>
                  <th className="p-1.5 border-r border-black w-10">2</th>
                  <th className="p-1.5 w-10">3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {/* 1. Usia */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Usia (Skor: {ewsUsia})
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsUsia(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsUsia === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    &lt;65 {ewsUsia === 0 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsUsia(3)}
                    className={`p-1 cursor-pointer transition-colors ${
                      ewsUsia === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &gt;65 {ewsUsia === 3 ? '✓' : ''}
                  </td>
                </tr>

                {/* 2. Frekuensi Napas */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Frekuensi Napas (Skor: {ewsRr})
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsRr(3)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsRr === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &lt;8 {ewsRr === 3 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsRr(1)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsRr === 1 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    9-11 {ewsRr === 1 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsRr(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsRr === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    12-20 {ewsRr === 0 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsRr(2)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsRr === 2 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-amber-50 hover:bg-amber-100 font-bold'
                    }`}
                  >
                    21-24 {ewsRr === 2 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsRr(3)}
                    className={`p-1 cursor-pointer transition-colors ${
                      ewsRr === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &gt;25 {ewsRr === 3 ? '✓' : ''}
                  </td>
                </tr>

                {/* 3. Saturasi Oksigen */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Saturasi Oksigen (Skor: {ewsO2Sat})
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsO2Sat(3)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsO2Sat === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &lt;91 {ewsO2Sat === 3 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsO2Sat(2)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsO2Sat === 2 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-amber-50 hover:bg-amber-100 font-bold'
                    }`}
                  >
                    92-93 {ewsO2Sat === 2 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsO2Sat(1)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsO2Sat === 1 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    94-95 {ewsO2Sat === 1 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsO2Sat(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsO2Sat === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    &gt;96 {ewsO2Sat === 0 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 text-slate-400">-</td>
                </tr>

                {/* 4. Suplementasi Oksigen */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Suplementasi Oksigen (Skor: {ewsO2Suplemen})
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsO2Suplemen(2)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsO2Suplemen === 2 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-amber-50 hover:bg-amber-100 font-bold'
                    }`}
                  >
                    Ya {ewsO2Suplemen === 2 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsO2Suplemen(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsO2Suplemen === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    Tidak {ewsO2Suplemen === 0 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 text-slate-400">-</td>
                </tr>

                {/* 5. Tekanan Darah Sistolik */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Tekanan Darah Sistolik (Skor: {ewsTd})
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTd(3)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTd === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &lt;90 {ewsTd === 3 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTd(2)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTd === 2 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    91-100 {ewsTd === 2 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTd(1)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTd === 1 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    101-110 {ewsTd === 1 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTd(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTd === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    111-219 {ewsTd === 0 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsTd(3)}
                    className={`p-1 cursor-pointer transition-colors ${
                      ewsTd === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &gt;220 {ewsTd === 3 ? '✓' : ''}
                  </td>
                </tr>

                {/* 6. Frekuensi Nadi */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Frekuensi nadi (Skor: {ewsHr})
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsHr(3)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsHr === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &lt;40 {ewsHr === 3 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsHr(1)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsHr === 1 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    41-50 {ewsHr === 1 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsHr(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsHr === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    51-90 {ewsHr === 0 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsHr(1)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsHr === 1 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    91-100 {ewsHr === 1 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsHr(2)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsHr === 2 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-amber-50 hover:bg-amber-100 font-bold'
                    }`}
                  >
                    111-130 {ewsHr === 2 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsHr(3)}
                    className={`p-1 cursor-pointer transition-colors ${
                      ewsHr === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &gt;131 {ewsHr === 3 ? '✓' : ''}
                  </td>
                </tr>

                {/* 7. Kesadaran */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Kesadaran (Skor: {ewsKesadaran})
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsKesadaran(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsKesadaran === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    Alert {ewsKesadaran === 0 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsKesadaran(3)}
                    className={`p-1 cursor-pointer transition-colors ${
                      ewsKesadaran === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold text-[9px] leading-tight'
                    }`}
                  >
                    Somnolen / Letargi / Koma / Gelisah {ewsKesadaran === 3 ? '✓' : ''}
                  </td>
                </tr>

                {/* 8. Suhu */}
                <tr>
                  <td className="p-1 text-left font-semibold border-r border-black bg-blue-50">
                    Suhu (Skor: {ewsTemp})
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTemp(3)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTemp === 3 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &lt;35,0 {ewsTemp === 3 ? '✓' : ''}
                  </td>
                  <td className="p-1 border-r border-black text-slate-400">-</td>
                  <td
                    onClick={() => !isReadOnly && setEwsTemp(1)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTemp === 1 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    35,1 - 36,0 {ewsTemp === 1 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTemp(0)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTemp === 0 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100 font-bold'
                    }`}
                  >
                    36,1 - 38,0 {ewsTemp === 0 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTemp(1)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTemp === 1 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'hover:bg-slate-100'
                    }`}
                  >
                    38,1 - 39,0 {ewsTemp === 1 ? '✓' : ''}
                  </td>
                  <td
                    onClick={() => !isReadOnly && setEwsTemp(2)}
                    className={`p-1 border-r border-black cursor-pointer transition-colors ${
                      ewsTemp === 2 ? 'bg-amber-300 font-black ring-2 ring-black text-black' : 'bg-rose-50 hover:bg-rose-100 font-bold'
                    }`}
                  >
                    &gt;39,1 {ewsTemp === 2 ? '✓' : ''}
                  </td>
                  <td className="p-1 text-slate-400">-</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Matriks Respons Klinis EWS Berwarna Sesuai PDF - DINAMIS & TERINJEKSI RESPON AKTIF */}
          <div className="overflow-x-auto border-t border-black">
            <table className="w-full text-left text-[9.5px] border-collapse">
              <thead className="bg-slate-200 border-b border-black font-bold text-center">
                <tr>
                  <th className="p-1 border-r border-black w-14">Skor</th>
                  <th className="p-1 border-r border-black w-20">Tingkat Risiko</th>
                  <th className="p-1 border-r border-black w-24">Tingkat Kewaspadaan</th>
                  <th className="p-1 border-r border-black w-24">Frekuensi Monitoring</th>
                  <th className="p-1 border-r border-black">Respons Klinis</th>
                  <th className="p-1">Solusi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {/* 0 - Hijau */}
                <tr className={`${totalEws === 0 ? 'bg-emerald-100 ring-2 ring-emerald-600 font-bold' : 'bg-white'}`}>
                  <td className="p-1 text-center font-bold border-r border-black">
                    0 {totalEws === 0 ? '👉 AKTIF' : ''}
                  </td>
                  <td className="p-1 border-r border-black">-</td>
                  <td className="p-1 border-r border-black text-center font-bold text-emerald-800 bg-emerald-50">Hijau</td>
                  <td className="p-1 border-r border-black text-center">Setiap 12 jam (atau sekali tiap shift)</td>
                  <td className="p-1 border-r border-black">Monitoring rutin</td>
                  <td className="p-1 text-center">-</td>
                </tr>

                {/* 1 - 4 - Kuning */}
                <tr className={`${totalEws >= 1 && totalEws <= 4 ? 'bg-amber-200 ring-2 ring-amber-600 font-bold' : 'bg-amber-50'}`}>
                  <td className="p-1 text-center font-bold border-r border-black">
                    1 - 4 {totalEws >= 1 && totalEws <= 4 ? '👉 AKTIF' : ''}
                  </td>
                  <td className="p-1 border-r border-black font-semibold">Rendah</td>
                  <td className="p-1 border-r border-black text-center font-bold text-amber-800 bg-amber-100">Kuning</td>
                  <td className="p-1 border-r border-black text-center">Setiap 6 jam</td>
                  <td className="p-1 border-r border-black">Evaluasi oleh perawat</td>
                  <td className="p-1 text-[9px]">Pertahankan frekuensi monitoring / Tingkatkan frekuensi monitoring / Informasikan dokter</td>
                </tr>

                {/* 5 - 6 - Orange */}
                <tr className={`${totalEws >= 5 && totalEws <= 6 ? 'bg-orange-200 ring-2 ring-orange-600 font-bold' : 'bg-orange-50'}`}>
                  <td className="p-1 text-center font-bold border-r border-black">
                    5 - 6 {totalEws >= 5 && totalEws <= 6 ? '👉 AKTIF' : ''}
                  </td>
                  <td className="p-1 border-r border-black font-semibold">Medium</td>
                  <td className="p-1 border-r border-black text-center font-bold text-orange-800 bg-orange-200">Orange</td>
                  <td className="p-1 border-r border-black text-center">Setiap 1 - 2 jam</td>
                  <td className="p-1 border-r border-black">Perawat menginformasikan dokter untuk melakukan evaluasi</td>
                  <td className="p-1 text-[9px]">Pertahankan terapi / Sesuaikan rencana terapi / Konsultasi jarak jauh dengan Rapid Response Team</td>
                </tr>

                {/* >= 7 - Merah */}
                <tr className={`${totalEws >= 7 ? 'bg-rose-200 ring-2 ring-rose-600 font-bold' : 'bg-rose-50'}`}>
                  <td className="p-1 text-center font-bold border-r border-black">
                    &ge; 7 {totalEws >= 7 ? '👉 AKTIF' : ''}
                  </td>
                  <td className="p-1 border-r border-black font-semibold">Tinggi</td>
                  <td className="p-1 border-r border-black text-center font-bold text-rose-800 bg-rose-200">Merah</td>
                  <td className="p-1 border-r border-black text-center">Kontinyu</td>
                  <td className="p-1 border-r border-black">Perawat menginformasikan dokter untuk evaluasi kegawatan / Konsultasi jarak jauh dengan Rapid Response Team</td>
                  <td className="p-1 text-[9px]">Konsultasi onsite dengan Rapid Response Team</td>
                </tr>

                {/* >= 7 - Hitam */}
                <tr className="bg-slate-900 text-white">
                  <td className="p-1 text-center font-bold border-r border-slate-700">&ge; 7</td>
                  <td className="p-1 border-r border-slate-700 font-semibold">Tinggi</td>
                  <td className="p-1 border-r border-slate-700 text-center font-bold">Hitam</td>
                  <td className="p-1 border-r border-slate-700 text-center">Kontinyu</td>
                  <td className="p-1 border-r border-slate-700 text-[9px]" colSpan={2}>
                    Pasien yang mengalami penyakit parah yang ireversibel dan sudah terminal serta menghadapi kematian seperti trauma otak ireversibel, gagal organ multipel ireversibel, penyakit ginjal atau paru kronis terminal, metastase tumor, dan sebagainya. Harus didiskusikan dengan DPJP untuk keputusan masuk ICU
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SKRINING NUTRISI dengan MST (Malnutrisi Screening tools) */}
        <div className="border border-black overflow-hidden">
          <div className="bg-amber-400 font-bold p-1.5 text-black uppercase border-b border-black">
            SKRINING NUTRISI dengan MST (Malnutrisi Screening tools)
          </div>

          <div className="p-3 space-y-2 text-[11px] bg-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-b border-black pb-2">
              <div className="flex items-center gap-1">
                <span>Berat Badan (BB) sekarang:</span>
                <input type="text" value={mstBbSekarang} onChange={e => setMstBbSekarang(e.target.value)} className="w-16 p-0.5 border-b border-black text-center font-bold" disabled={isReadOnly} />
                <span>kg</span>
              </div>
              <div className="flex items-center gap-1">
                <span>BB seharusnya/biasanya:</span>
                <input type="text" value={mstBbBiasanya} onChange={e => setMstBbBiasanya(e.target.value)} className="w-16 p-0.5 border-b border-black text-center font-bold" disabled={isReadOnly} />
                <span>kg</span>
              </div>
              <div className="flex items-center gap-1">
                <span>Tinggi Badan (TB) :</span>
                <input type="text" value={mstTb} onChange={e => setMstTb(e.target.value)} className="w-16 p-0.5 border-b border-black text-center font-bold" disabled={isReadOnly} />
                <span>cm</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="font-semibold block mb-1">1. Apakah berat badan (BB) anda menurun akhir-akhir ini tanpa direncanakan?</span>
                <div className="space-y-1 ml-2">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="paper_mstTurunBb" checked={mstTurunBb === 0} onChange={() => setMstTurunBb(0)} disabled={isReadOnly} />
                    <span>( ) Tidak 0</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="paper_mstTurunBb" checked={mstTurunBb > 0} onChange={() => setMstTurunBb(1)} disabled={isReadOnly} />
                    <span>( ) Ya, bila ya berapa penurunan berat badan Anda?</span>
                  </label>
                  <div className="ml-5 space-y-0.5">
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_mstTurunBbSub" checked={mstTurunBb === 1} onChange={() => setMstTurunBb(1)} disabled={isReadOnly} /><span>( ) 1-5 kg (1)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_mstTurunBbSub" checked={mstTurunBb === 2} onChange={() => setMstTurunBb(2)} disabled={isReadOnly} /><span>( ) 6-10 kg (2)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_mstTurunBbSub" checked={mstTurunBb === 3} onChange={() => setMstTurunBb(3)} disabled={isReadOnly} /><span>( ) 11-15 kg (3)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_mstTurunBbSub" checked={mstTurunBb === 4} onChange={() => setMstTurunBb(4)} disabled={isReadOnly} /><span>( ) &gt;15 kg (4)</span></label>
                    <label className="flex items-center gap-1 cursor-pointer"><input type="radio" name="paper_mstTurunBbSub" checked={mstTurunBb === 2} onChange={() => setMstTurunBb(2)} disabled={isReadOnly} /><span>( ) Tidak yakin (2)</span></label>
                  </div>
                </div>
              </div>

              <div>
                <span className="font-semibold block mb-1">2. Apakah nafsu makan anda berkurang?</span>
                <div className="space-y-1 ml-2">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="paper_mstNafsuMakan" checked={mstNafsuMakan === 0} onChange={() => setMstNafsuMakan(0)} disabled={isReadOnly} />
                    <span>( ) Tidak (0)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="paper_mstNafsuMakan" checked={mstNafsuMakan === 1} onChange={() => setMstNafsuMakan(1)} disabled={isReadOnly} />
                    <span>( ) Ya (1)</span>
                  </label>
                </div>

                <div className="mt-3 p-2 bg-slate-50 border border-black space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span>Total Skor :</span>
                    <span className="font-mono text-base text-blue-900">{totalMstIgd}</span>
                  </div>
                  <div className="font-semibold text-[10.5px]">
                    Nilai MST :
                    <span className={totalMstIgd <= 1 ? 'font-bold text-emerald-800 ml-1' : 'ml-1'}>( {totalMstIgd <= 1 ? '✓' : ' '} ) Risiko Rendah (MST = 0 – 1 )</span>
                    <span className={totalMstIgd >= 2 && totalMstIgd <= 3 ? 'font-bold text-amber-800 ml-1' : 'ml-1'}>□ Risiko Sedang (MST 2-3)</span>
                    <span className={totalMstIgd >= 4 ? 'font-bold text-rose-800 ml-1' : 'ml-1'}>□ Risiko Tinggi (MST = 4 – 5)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-700 bg-amber-50 p-2 border border-black mt-2">
              <span className="font-bold">Catatan :</span><br />
              * Bila pasien beresiko tinggi (MST 4-5) dengan penyakit DM, batu ginjal, ginjal/jantung, kanker, stroke, hati, HIV, TB, gangguan saluran cerna, geriatric dan pediatric dirujuk ke ahli gizi
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 6 (Sesuai PDF Page 6) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-4 print:border-black print:p-2 print:shadow-none print:break-after-page">
        {/* DESKRIPSI PEMERIKSAAN FISIK LENGKAP TERINCI */}
        <div className="border border-black overflow-hidden">
          <div className="bg-amber-400 font-bold p-1.5 text-black uppercase border-b border-black">
            PEMERIKSAAN FISIK TERINCI (HEAD TO TOE LENGKAP)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-black text-[10.5px] p-2 bg-white">
            <div className="p-1.5 space-y-1">
              <span className="font-bold block uppercase bg-slate-100 p-0.5 border border-black">Kepala</span>
              <p className="text-[9.5px] text-slate-500 italic">Contoh: Tidak ada pigmentasi, laserasi, massa, kontusio, fraktur, ruam, perdarahan, nyeri tekan, nyeri kepala. Mata simetris kanan/kiri, sclera tidak ikterik, konjungtiva tidak anemis, pupil isokor kanan kiri 3/3, reflek cahaya +/+</p>
              <textarea rows={4} value={headToeDetails.kepala} onChange={e => setHeadToeDetails({ ...headToeDetails, kepala: e.target.value })} className="w-full p-1 border border-black rounded text-[10px]" disabled={isReadOnly} />
            </div>

            <div className="p-1.5 space-y-1">
              <span className="font-bold block uppercase bg-slate-100 p-0.5 border border-black">Wajah</span>
              <p className="text-[9.5px] text-slate-500 italic">Contoh: Simetris, tidak ada icterus, kemerahan, nyeri mata, perdarahan, nyeri telinga</p>
              <textarea rows={4} value={headToeDetails.wajah} onChange={e => setHeadToeDetails({ ...headToeDetails, wajah: e.target.value })} className="w-full p-1 border border-black rounded text-[10px]" disabled={isReadOnly} />
            </div>

            <div className="p-1.5 space-y-1">
              <span className="font-bold block uppercase bg-slate-100 p-0.5 border border-black">Leher</span>
              <p className="text-[9.5px] text-slate-500 italic">Contoh: Trachea di tengah dan arteri karotis teraba kuat. JVP 5+2 cmH2O</p>
              <textarea rows={4} value={headToeDetails.leher} onChange={e => setHeadToeDetails({ ...headToeDetails, leher: e.target.value })} className="w-full p-1 border border-black rounded text-[10px]" disabled={isReadOnly} />
            </div>

            <div className="p-1.5 space-y-1">
              <span className="font-bold block uppercase bg-slate-100 p-0.5 border border-black">Thorax</span>
              <div className="space-y-1">
                <span className="font-semibold block text-[10px]">Jantung:</span>
                <p className="text-[9px] text-slate-500 italic">Inspeksi: iktus cordis tak Nampak; Palpasi: iktus kordis teraba di ICS V LMCS; Perkusi: kardiomegali; Auskultasi: BJ I-II normal</p>
                <textarea rows={2} value={headToeDetails.thoraxJantungInspeksi} onChange={e => setHeadToeDetails({ ...headToeDetails, thoraxJantungInspeksi: e.target.value })} className="w-full p-0.5 border border-black rounded text-[9.5px]" disabled={isReadOnly} />

                <span className="font-semibold block text-[10px] mt-1">Pulmonal:</span>
                <p className="text-[9px] text-slate-500 italic">Pengembangan dada simetris, pernapasan cuping hidung, auskultasi ronkhi (-), wheezing (+)</p>
                <textarea rows={2} value={headToeDetails.thoraxPulmonalInspeksi} onChange={e => setHeadToeDetails({ ...headToeDetails, thoraxPulmonalInspeksi: e.target.value })} className="w-full p-0.5 border border-black rounded text-[9.5px]" disabled={isReadOnly} />
              </div>
            </div>

            <div className="p-1.5 space-y-1">
              <span className="font-bold block uppercase bg-slate-100 p-0.5 border border-black">Abdomen, Ekstremitas & Urogenital</span>
              <div className="space-y-1">
                <span className="font-semibold block text-[10px]">Abdomen:</span>
                <p className="text-[9px] text-slate-500 italic">Inspeksi: Datar, Aukultasi: BU (+) normal, Perkusi: Timpani, Palpasi: Hepar & lien tidak teraba</p>
                <textarea rows={2} value={headToeDetails.abdomenInspeksi} onChange={e => setHeadToeDetails({ ...headToeDetails, abdomenInspeksi: e.target.value })} className="w-full p-0.5 border border-black rounded text-[9.5px]" disabled={isReadOnly} />

                <span className="font-semibold block text-[10px]">Ekstremitas:</span>
                <textarea rows={1} value={headToeDetails.ekstremitas} onChange={e => setHeadToeDetails({ ...headToeDetails, ekstremitas: e.target.value })} className="w-full p-0.5 border border-black rounded text-[9.5px]" disabled={isReadOnly} />

                <span className="font-semibold block text-[10px]">Urogenitas:</span>
                <textarea rows={1} value={headToeDetails.urogenital} onChange={e => setHeadToeDetails({ ...headToeDetails, urogenital: e.target.value })} className="w-full p-0.5 border border-black rounded text-[9.5px]" disabled={isReadOnly} />
              </div>
            </div>
          </div>
        </div>

        {/* DATA PENUNJANG (DARAH RUTIN, HITUNG JENIS, INDEX ERITROSIT, KIMIA KLINIK) */}
        <div className="border border-black overflow-hidden">
          <div className="bg-slate-200 font-bold p-1.5 text-black uppercase border-b border-black">
            Data Penunjang
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead className="bg-slate-100 border-b border-black font-bold">
                <tr>
                  <th className="p-1.5 border-r border-black">Jenis Pemeriksaan</th>
                  <th className="p-1.5 border-r border-black w-48">Hasil Normal</th>
                  <th className="p-1.5 w-48">Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                <tr className="bg-slate-100 font-bold"><td colSpan={3} className="p-1 text-slate-900">Darah Rutin</td></tr>
                {labDarahRutin.slice(0, 5).map((item, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/20">
                    <td className="p-1.5 border-r border-black font-medium">{item.pemeriksaan}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.hasilNormal}
                        onChange={e => {
                          const updated = [...labDarahRutin];
                          updated[idx] = { ...updated[idx], hasilNormal: e.target.value };
                          setLabDarahRutin(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-300 rounded font-mono text-[10px] text-slate-700 bg-white focus:bg-amber-50 focus:border-blue-500"
                        placeholder="Nilai rujukan..."
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={item.hasil}
                        onChange={e => {
                          const updated = [...labDarahRutin];
                          updated[idx] = { ...updated[idx], hasil: e.target.value };
                          setLabDarahRutin(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-400 rounded font-bold font-mono text-blue-900 bg-white focus:bg-amber-50 focus:border-blue-600 focus:ring-1 focus:ring-blue-500"
                        placeholder="Ketik hasil lab..."
                      />
                    </td>
                  </tr>
                ))}

                <tr className="bg-slate-100 font-bold"><td colSpan={3} className="p-1 text-slate-900">Hitung Jenis</td></tr>
                {hitungJenis.map((item, idx) => (
                  <tr key={idx} className="hover:bg-emerald-50/20">
                    <td className="p-1.5 border-r border-black font-medium">{item.pemeriksaan}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.hasilNormal}
                        onChange={e => {
                          const updated = [...hitungJenis];
                          updated[idx] = { ...updated[idx], hasilNormal: e.target.value };
                          setHitungJenis(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-300 rounded font-mono text-[10px] text-slate-700 bg-white focus:bg-amber-50 focus:border-emerald-500"
                        placeholder="Nilai rujukan..."
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={item.hasil}
                        onChange={e => {
                          const updated = [...hitungJenis];
                          updated[idx] = { ...updated[idx], hasil: e.target.value };
                          setHitungJenis(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-400 rounded font-bold font-mono text-emerald-800 bg-white focus:bg-amber-50 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500"
                        placeholder="Ketik hasil..."
                      />
                    </td>
                  </tr>
                ))}

                <tr className="bg-slate-100 font-bold"><td colSpan={3} className="p-1 text-slate-900">Index eritrosit</td></tr>
                {indexEritrosit.map((item, idx) => (
                  <tr key={idx} className="hover:bg-purple-50/20">
                    <td className="p-1.5 border-r border-black font-medium">{item.pemeriksaan}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.hasilNormal}
                        onChange={e => {
                          const updated = [...indexEritrosit];
                          updated[idx] = { ...updated[idx], hasilNormal: e.target.value };
                          setIndexEritrosit(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-300 rounded font-mono text-[10px] text-slate-700 bg-white focus:bg-amber-50 focus:border-purple-500"
                        placeholder="Nilai rujukan..."
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={item.hasil}
                        onChange={e => {
                          const updated = [...indexEritrosit];
                          updated[idx] = { ...updated[idx], hasil: e.target.value };
                          setIndexEritrosit(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-400 rounded font-bold font-mono text-purple-800 bg-white focus:bg-amber-50 focus:border-purple-600 focus:ring-1 focus:ring-purple-500"
                        placeholder="Ketik hasil..."
                      />
                    </td>
                  </tr>
                ))}

                <tr className="bg-slate-100 font-bold"><td colSpan={3} className="p-1 text-slate-900">Kimia klinik</td></tr>
                {kimiaKlinik.map((item, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/20">
                    <td className="p-1.5 border-r border-black font-medium">{item.pemeriksaan}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.hasilNormal}
                        onChange={e => {
                          const updated = [...kimiaKlinik];
                          updated[idx] = { ...updated[idx], hasilNormal: e.target.value };
                          setKimiaKlinik(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-300 rounded font-mono text-[10px] text-slate-700 bg-white focus:bg-amber-50 focus:border-blue-500"
                        placeholder="Nilai rujukan..."
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={item.hasil}
                        onChange={e => {
                          const updated = [...kimiaKlinik];
                          updated[idx] = { ...updated[idx], hasil: e.target.value };
                          setKimiaKlinik(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-400 rounded font-bold font-mono text-blue-900 bg-white focus:bg-amber-50 focus:border-blue-600 focus:ring-1 focus:ring-blue-500"
                        placeholder="Ketik hasil..."
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Hasil Analisa gas darah */}
        <div className="border border-black overflow-hidden">
          <div className="bg-slate-200 font-bold p-1.5 text-black uppercase border-b border-black">
            Hasil Analisa gas darah
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead className="bg-slate-100 border-b border-black font-bold">
                <tr>
                  <th className="p-1.5 border-r border-black">Jenis pemeriksaan</th>
                  <th className="p-1.5 border-r border-black w-32">Hasil</th>
                  <th className="p-1.5 border-r border-black w-40">Hasil normal</th>
                  <th className="p-1.5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {analisaGasDarah.map((item, idx) => (
                  <tr key={idx} className="hover:bg-emerald-50/20">
                    <td className="p-1.5 border-r border-black font-medium">{item.parameter}</td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.hasil}
                        onChange={e => {
                          const updated = [...analisaGasDarah];
                          updated[idx] = { ...updated[idx], hasil: e.target.value };
                          setAnalisaGasDarah(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-400 rounded font-mono font-bold text-emerald-800 bg-white focus:bg-amber-50 focus:border-emerald-600"
                        placeholder="Ketik hasil AGD..."
                      />
                    </td>
                    <td className="p-1 border-r border-black">
                      <input
                        type="text"
                        value={item.hasilNormal}
                        onChange={e => {
                          const updated = [...analisaGasDarah];
                          updated[idx] = { ...updated[idx], hasilNormal: e.target.value };
                          setAnalisaGasDarah(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-300 rounded font-mono text-slate-600 text-[10px] bg-white focus:bg-amber-50 focus:border-emerald-500"
                        placeholder="Nilai rujukan..."
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={item.keterangan}
                        onChange={e => {
                          const updated = [...analisaGasDarah];
                          updated[idx] = { ...updated[idx], keterangan: e.target.value };
                          setAnalisaGasDarah(updated);
                        }}
                        disabled={isReadOnly}
                        className="w-full p-0.5 border border-slate-300 rounded font-semibold text-slate-700 bg-white focus:bg-amber-50 focus:border-emerald-500"
                        placeholder="Keterangan..."
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-2 border-t border-black bg-slate-50 flex items-center gap-2">
            <span className="font-bold">Interpretasi :</span>
            <input type="text" defaultValue="Asidosis respiratorik terkompensasi penuh, oksigenasi adekuat" className="flex-1 p-0.5 border-b border-black bg-transparent" disabled={isReadOnly} />
          </div>
        </div>

        {/* Hasil EKG (Contoh) di Halaman 6 */}
        <div className="border border-black p-2 space-y-1">
          <span className="font-bold">Hasil EKG (Contoh)</span>
          <textarea
            rows={2}
            value={hasilEkg}
            onChange={e => setHasilEkg(e.target.value)}
            className="w-full p-1 border border-black rounded text-[11px] font-mono font-bold text-rose-900"
            disabled={isReadOnly}
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 7 (Sesuai PDF Page 7) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-4 print:border-black print:p-2 print:shadow-none print:break-after-page">
        {/* Lanjutan Interpretasi EKG */}
        <div className="border border-black p-2 space-y-1 text-[11px]">
          <span className="font-bold">Interpretasi :</span>
          <textarea
            rows={2}
            value={interpretasiEkg}
            onChange={e => setInterpretasiEkg(e.target.value)}
            className="w-full p-1 border border-black rounded text-[11px] font-medium"
            disabled={isReadOnly}
          />
        </div>

        {/* Terapi & Penatalaksanaan yang sudah dilakukan */}
        <div className="border border-black overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 border-b border-black font-bold bg-slate-100">
            <div className="md:col-span-4 p-2 border-b md:border-b-0 md:border-r border-black uppercase">
              Terapi
            </div>
            <div className="md:col-span-8 p-2 uppercase flex items-center justify-between">
              <span>Penatalaksaan yang sudah dilakukan</span>
              <button
                type="button"
                disabled={isReadOnly}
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
                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer print:hidden shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                + Tambah Terapi
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-4 p-3 border-b md:border-b-0 md:border-r border-black bg-slate-50/50 space-y-2">
              <span className="font-semibold text-slate-600 text-[10px] block">Rencana Terapi DPJP:</span>
              <ul className="list-disc list-inside space-y-1 font-medium text-[10.5px]">
                <li>Tirah baring total posisi semi fowler</li>
                <li>Oksigen nasal kanul 3-4 lpm</li>
                <li>IVFD NaCl 0.9% 500cc/24 jam micro</li>
                <li>ISDN 5mg SL (ulang bila nyeri dada)</li>
                <li>Aspilet 160mg kunyah (loading)</li>
                <li>Clopidogrel 300mg oral (loading)</li>
                <li>Atorvastatin 40mg malam</li>
                <li>Persiapan rujukan CATH LAB / ICU</li>
              </ul>
            </div>
            <div className="md:col-span-8 p-3 bg-white space-y-2">
              <table className="w-full text-left text-[11px] border border-black border-collapse">
                <thead className="bg-slate-50 border-b border-black font-bold">
                  <tr>
                    <th className="p-1.5 border-r border-black w-8 text-center">No</th>
                    <th className="p-1.5 border-r border-black">Tindakan / Obat Diberikan</th>
                    <th className="p-1.5 border-r border-black w-32">Dosis</th>
                    <th className="p-1.5 border-r border-black print:border-r-0 w-28">Waktu</th>
                    <th className="p-1.5 w-10 text-center print:hidden">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {obatList.map((ob, idx) => (
                    <tr key={idx} className="border-b border-black last:border-b-0 hover:bg-slate-50">
                      <td className="p-1 border-r border-black font-mono font-bold text-slate-500 text-center">{idx + 1}</td>
                      <td className="p-1 border-r border-black">
                        <input
                          type="text"
                          value={ob.nama}
                          onChange={e => {
                            const updated = [...obatList];
                            updated[idx] = { ...updated[idx], nama: e.target.value };
                            setObatList(updated);
                          }}
                          disabled={isReadOnly}
                          placeholder="Nama obat / terapi..."
                          className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-bold text-slate-900 bg-transparent focus:bg-amber-50 focus:border-rose-500 print:border-0 print:p-0 print:bg-transparent"
                        />
                      </td>
                      <td className="p-1 border-r border-black">
                        <input
                          type="text"
                          value={ob.dosis}
                          onChange={e => {
                            const updated = [...obatList];
                            updated[idx] = { ...updated[idx], dosis: e.target.value };
                            setObatList(updated);
                          }}
                          disabled={isReadOnly}
                          placeholder="Dosis / rute..."
                          className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-slate-700 bg-transparent focus:bg-amber-50 focus:border-rose-500 print:border-0 print:p-0 print:bg-transparent"
                        />
                      </td>
                      <td className="p-1 border-r border-black print:border-r-0">
                        <input
                          type="text"
                          value={ob.waktu}
                          onChange={e => {
                            const updated = [...obatList];
                            updated[idx] = { ...updated[idx], waktu: e.target.value };
                            setObatList(updated);
                          }}
                          disabled={isReadOnly}
                          placeholder="Waktu pemberian..."
                          className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-mono text-blue-800 bg-transparent focus:bg-amber-50 focus:border-rose-500 print:border-0 print:p-0 print:bg-transparent"
                        />
                      </td>
                      <td className="p-1 text-center print:hidden">
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => setObatList(obatList.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                          title="Hapus baris"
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
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 8 (Sesuai PDF Page 8) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-3 print:border-black print:p-2 print:shadow-none print:break-after-page">
        <h3 className="text-center font-bold text-sm tracking-wide uppercase border-b-2 border-black pb-2">
          DATA FOKUS
        </h3>

        <div className="border-2 border-black grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x-2 divide-black">
          {/* Subyektif */}
          <div className="p-3 space-y-2">
            <div className="font-bold uppercase text-center border-b border-black pb-1 bg-slate-50">
              Subyektif
            </div>
            <textarea
              rows={18}
              value={dataFokusSubyektif}
              onChange={e => setDataFokusSubyektif(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded text-xs font-medium leading-relaxed print:border-0 print:p-0 print:bg-transparent"
              placeholder="- Pasien mengeluh..."
              disabled={isReadOnly}
            />
          </div>

          {/* Obyektif */}
          <div className="p-3 space-y-2">
            <div className="font-bold uppercase text-center border-b border-black pb-1 bg-slate-50">
              Obyektif
            </div>
            <textarea
              rows={18}
              value={dataFokusObyektif}
              onChange={e => setDataFokusObyektif(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded text-xs font-medium leading-relaxed print:border-0 print:p-0 print:bg-transparent"
              placeholder="- Pasien tampak..."
              disabled={isReadOnly}
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 9 (Sesuai PDF Page 9) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-3 print:border-black print:p-2 print:shadow-none print:break-after-page">
        <h3 className="text-center font-bold text-sm tracking-wide uppercase">
          ANALISA DATA
        </h3>

        {/* Client Header Info Strip */}
        <div className="border border-black p-2.5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Nama Klien :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Ruangan / No. Bed :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">IGD / Bed 01</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Umur :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.age || '48'} Tahun</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Diagnosa Medis :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black truncate">{diagnosisMasuk}</span>
          </div>
        </div>

        {/* Table Analisa Data */}
        <div className="border-2 border-black overflow-hidden">
          <div className="flex items-center justify-between p-1.5 bg-slate-100 border-b-2 border-black print:hidden">
            <span className="font-bold text-xs uppercase px-2 text-slate-800">Tabel Analisa Data Keperawatan</span>
            <button
              type="button"
              disabled={isReadOnly}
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
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              + Tambah Baris
            </button>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b-2 border-black font-bold uppercase">
              <tr>
                <th className="p-2 border-r border-black w-10 text-center">NO</th>
                <th className="p-2 border-r border-black w-1/2">
                  SYMPTOM<br /><span className="text-[10px] font-normal">(DATA SUBYEKTIF & OBYEKTIF)</span>
                </th>
                <th className="p-2 border-r border-black w-1/4">
                  ETIOLOGY<br /><span className="text-[10px] font-normal">(PENYEBAB)</span>
                </th>
                <th className="p-2 border-r border-black print:border-r-0">
                  PROBLEM<br /><span className="text-[10px] font-normal">(MASALAH)</span>
                </th>
                <th className="p-2 w-10 text-center print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {analisaDataList.map((item, idx) => (
                <tr key={idx} className="align-top border-b border-black last:border-b-0 hover:bg-slate-50/50">
                  <td className="p-2 text-center border-r border-black font-bold">{idx + 1}</td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={3}
                      value={item.symptom}
                      onChange={e => {
                        const updated = [...analisaDataList];
                        updated[idx] = { ...updated[idx], symptom: e.target.value };
                        setAnalisaDataList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Data subyektif & obyektif..."
                      className="w-full p-1.5 border border-transparent hover:border-slate-300 rounded text-xs bg-transparent focus:bg-indigo-50/30 focus:border-indigo-500 leading-relaxed print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={3}
                      value={item.etiology}
                      onChange={e => {
                        const updated = [...analisaDataList];
                        updated[idx] = { ...updated[idx], etiology: e.target.value };
                        setAnalisaDataList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Etiologi / penyebab..."
                      className="w-full p-1.5 border border-transparent hover:border-slate-300 rounded text-xs text-slate-700 bg-transparent focus:bg-indigo-50/30 focus:border-indigo-500 print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black print:border-r-0">
                    <textarea
                      rows={3}
                      value={item.problem}
                      onChange={e => {
                        const updated = [...analisaDataList];
                        updated[idx] = { ...updated[idx], problem: e.target.value };
                        setAnalisaDataList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Problem / masalah..."
                      className="w-full p-1.5 border border-transparent hover:border-slate-300 rounded text-xs font-bold text-purple-900 bg-transparent focus:bg-indigo-50/30 focus:border-indigo-500 print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 text-center print:hidden">
                    <button
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => setAnalisaDataList(analisaDataList.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {analisaDataList.length === 0 && (
                <tr className="h-32">
                  <td colSpan={5} className="p-4 text-center text-slate-400 italic">
                    Belum ada data analisa. Klik "+ Tambah Baris" di atas untuk menambahkan analisa data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 10 (Sesuai PDF Page 10) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-3 print:border-black print:p-2 print:shadow-none print:break-after-page">
        <h3 className="text-center font-bold text-sm tracking-wide uppercase">
          DIAGNOSA KEPERAWATAN
        </h3>

        {/* Client Header Info Strip */}
        <div className="border border-black p-2.5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Nama Klien :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Ruangan / No. Bed :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">IGD / Bed 01</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Umur :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.age || '48'} Tahun</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Diagnosa Medis :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black truncate">{diagnosisMasuk}</span>
          </div>
        </div>

        {/* Table Diagnosa Keperawatan */}
        <div className="border-2 border-black overflow-hidden">
          <div className="flex items-center justify-between p-1.5 bg-slate-100 border-b-2 border-black print:hidden">
            <span className="font-bold text-xs uppercase px-2 text-slate-800">Daftar Diagnosa Keperawatan</span>
            <button
              type="button"
              disabled={isReadOnly}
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
              className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              + Tambah Baris
            </button>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b-2 border-black font-bold uppercase">
              <tr>
                <th className="p-2 border-r border-black w-12 text-center">NO</th>
                <th className="p-2 border-r border-black">DIAGNOSA KEPERAWATAN</th>
                <th className="p-2 border-r border-black print:border-r-0 w-56 text-center">NAMA JELAS</th>
                <th className="p-2 w-10 text-center print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {diagnosaKeperawatanList.map((item, idx) => (
                <tr key={idx} className="align-top border-b border-black last:border-b-0 hover:bg-slate-50/50">
                  <td className="p-2 text-center border-r border-black font-bold">{idx + 1}</td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={2}
                      value={item.diagnosa}
                      onChange={e => {
                        const updated = [...diagnosaKeperawatanList];
                        updated[idx] = { ...updated[idx], diagnosa: e.target.value };
                        setDiagnosaKeperawatanList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Ketik rumusan diagnosa keperawatan..."
                      className="w-full p-1.5 border border-transparent hover:border-slate-300 rounded font-semibold text-slate-900 bg-transparent focus:bg-purple-50/30 focus:border-purple-600 focus:outline-none leading-relaxed print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black print:border-r-0">
                    <input
                      type="text"
                      value={item.namaJelas}
                      onChange={e => {
                        const updated = [...diagnosaKeperawatanList];
                        updated[idx] = { ...updated[idx], namaJelas: e.target.value };
                        setDiagnosaKeperawatanList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Nama Perawat..."
                      className="w-full p-1.5 border border-transparent hover:border-slate-300 rounded text-center font-bold text-purple-900 bg-transparent focus:bg-purple-50/30 focus:border-purple-600 focus:outline-none print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 text-center print:hidden">
                    <button
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => setDiagnosaKeperawatanList(diagnosaKeperawatanList.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {diagnosaKeperawatanList.length === 0 && (
                <tr className="h-32">
                  <td colSpan={4} className="p-4 text-center text-slate-400 italic">
                    Belum ada diagnosa keperawatan. Klik "+ Tambah Baris" di atas untuk menambahkan diagnosa.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 11 (Sesuai PDF Page 11) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-3 print:border-black print:p-2 print:shadow-none print:break-after-page">
        <div className="text-right font-mono text-xs text-slate-400">11</div>
        <h3 className="text-center font-bold text-sm tracking-wide uppercase">
          INTERVENSI KEPERAWATAN
        </h3>

        {/* Client Header Info Strip */}
        <div className="border border-black p-2.5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Nama Klien :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Ruangan / No. Bed :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">IGD / Bed 01</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Umur :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.age || '48'} Tahun</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Diagnosa Medis :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black truncate">{diagnosisMasuk}</span>
          </div>
        </div>

        {/* Table Intervensi Keperawatan */}
        <div className="border-2 border-black overflow-hidden">
          <div className="flex items-center justify-between p-1.5 bg-slate-100 border-b-2 border-black print:hidden">
            <span className="font-bold text-xs uppercase px-2 text-slate-800">Rencana Intervensi Keperawatan</span>
            <button
              type="button"
              disabled={isReadOnly}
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
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              + Tambah Baris
            </button>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b-2 border-black font-bold uppercase text-[10.5px]">
              <tr>
                <th className="p-2 border-r border-black w-24 text-center">TGL</th>
                <th className="p-2 border-r border-black w-48">DIAGNOSA KEPERAWATAN<br /><span className="text-[9px] font-normal">(DATA SUBYEKTIF & OBYEKTIF)</span></th>
                <th className="p-2 border-r border-black w-48">TUJUAN<br /><span className="text-[9px] font-normal">(HASIL YANG DIHARAPKAN & KRITERIA EVALUASI)</span></th>
                <th className="p-2 border-r border-black">INTERVENSI TINDAKAN KEPERAWATAN<br /><span className="text-[9px] font-normal font-sans">Observasi, Mandiri, Edukasi, Kolaborasi</span></th>
                <th className="p-2 border-r border-black w-36">RASIONAL TINDAKAN</th>
                <th className="p-2 border-r border-black print:border-r-0 w-36 text-center">TANDATANGAN & NAMA JELAS</th>
                <th className="p-2 w-10 text-center print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-[11px]">
              {intervensiList.map((item, idx) => (
                <tr key={idx} className="align-top border-b border-black last:border-b-0 hover:bg-slate-50/50">
                  <td className="p-1.5 border-r border-black text-center font-mono">
                    <input
                      type="date"
                      value={item.tgl}
                      onChange={e => {
                        const updated = [...intervensiList];
                        updated[idx] = { ...updated[idx], tgl: e.target.value };
                        setIntervensiList(updated);
                      }}
                      disabled={isReadOnly}
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-center font-mono text-[10.5px] bg-transparent focus:bg-blue-50/30 focus:border-blue-500 print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={4}
                      value={item.diagnosa}
                      onChange={e => {
                        const updated = [...intervensiList];
                        updated[idx] = { ...updated[idx], diagnosa: e.target.value };
                        setIntervensiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Diagnosa..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-bold text-slate-900 bg-transparent focus:bg-blue-50/30 focus:border-blue-500 text-[10.5px] print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={4}
                      value={item.tujuanKriteria}
                      onChange={e => {
                        const updated = [...intervensiList];
                        updated[idx] = { ...updated[idx], tujuanKriteria: e.target.value };
                        setIntervensiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Tujuan & kriteria hasil..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-slate-800 bg-transparent focus:bg-blue-50/30 focus:border-blue-500 text-[10.5px] print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={4}
                      value={item.intervensi}
                      onChange={e => {
                        const updated = [...intervensiList];
                        updated[idx] = { ...updated[idx], intervensi: e.target.value };
                        setIntervensiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Intervensi keperawatan..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-medium bg-transparent focus:bg-blue-50/30 focus:border-blue-500 text-[10.5px] leading-relaxed print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={4}
                      value={item.rasional}
                      onChange={e => {
                        const updated = [...intervensiList];
                        updated[idx] = { ...updated[idx], rasional: e.target.value };
                        setIntervensiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Rasional..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded italic text-slate-700 bg-transparent focus:bg-blue-50/30 focus:border-blue-500 text-[10.5px] print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black print:border-r-0">
                    <input
                      type="text"
                      value={item.ttdNama}
                      onChange={e => {
                        const updated = [...intervensiList];
                        updated[idx] = { ...updated[idx], ttdNama: e.target.value };
                        setIntervensiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Nama Perawat..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-center font-bold text-emerald-800 bg-transparent focus:bg-blue-50/30 focus:border-blue-500 text-[10.5px] print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 text-center print:hidden">
                    <button
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => setIntervensiList(intervensiList.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {intervensiList.length === 0 && (
                <tr className="h-32">
                  <td colSpan={7} className="p-4 text-center text-slate-400 italic">
                    Belum ada rencana intervensi. Klik "+ Tambah Baris" di atas untuk menambahkan intervensi keperawatan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HALAMAN 12 (Sesuai PDF Page 12) */}
      {/* ========================================================================= */}
      <div data-print-page="true" className="bg-white border-2 border-black p-5 shadow-sm space-y-3 print:border-black print:p-2 print:shadow-none">
        <div className="text-right font-mono text-xs text-slate-400">12</div>
        <h3 className="text-center font-bold text-sm tracking-wide uppercase">
          IMPLEMENTASI KEPERAWATAN DAN CATATAN PERKEMBANGAN
        </h3>

        {/* Client Header Info Strip */}
        <div className="border border-black p-2.5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Nama Klien :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Ruangan / No. Bed :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">IGD / Bed 01</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-28 font-semibold">Umur :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black">{patient.age || '48'} Tahun</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-36 font-semibold">Diagnosa Medis :</span>
            <span className="font-bold flex-1 border-b border-dotted border-black truncate">{diagnosisMasuk}</span>
          </div>
        </div>

        {/* Table Implementasi Keperawatan */}
        <div className="border-2 border-black overflow-hidden">
          <div className="flex items-center justify-between p-1.5 bg-slate-100 border-b-2 border-black print:hidden">
            <span className="font-bold text-xs uppercase px-2 text-slate-800">Catatan Perkembangan & Evaluasi SOAP</span>
            <button
              type="button"
              disabled={isReadOnly}
              onClick={() => {
                setImplementasiList([
                  ...implementasiList,
                  {
                    tanggal: new Date().toISOString().substring(0, 10),
                    diagnosa: '',
                    waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                    tindakan: '',
                    namaJelas: user?.name || 'Ns. Ratna Dewi, S.Kep',
                    evaluasiSOAP: { s: '', o: '', a: '', p: '' }
                  }
                ]);
              }}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              + Tambah Baris
            </button>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b-2 border-black font-bold uppercase text-[10.5px]">
              <tr>
                <th className="p-2 border-r border-black w-24 text-center">TANGGAL</th>
                <th className="p-2 border-r border-black w-44">DIAGNOSA KEPERAWATAN</th>
                <th className="p-2 border-r border-black w-20 text-center">WAKTU</th>
                <th className="p-2 border-r border-black">TINDAKAN KEPERAWATAN</th>
                <th className="p-2 border-r border-black w-32 text-center">NAMA JELAS</th>
                <th className="p-2 border-r border-black print:border-r-0 w-80">EVALUASI (SOAP)</th>
                <th className="p-2 w-10 text-center print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-[11px]">
              {implementasiList.map((item, idx) => (
                <tr key={idx} className="align-top border-b border-black last:border-b-0 hover:bg-slate-50/50">
                  <td className="p-1.5 border-r border-black text-center font-mono">
                    <input
                      type="date"
                      value={item.tanggal}
                      onChange={e => {
                        const updated = [...implementasiList];
                        updated[idx] = { ...updated[idx], tanggal: e.target.value };
                        setImplementasiList(updated);
                      }}
                      disabled={isReadOnly}
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-center font-mono text-[10px] bg-transparent focus:bg-emerald-50/30 focus:border-emerald-500 print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={3}
                      value={item.diagnosa}
                      onChange={e => {
                        const updated = [...implementasiList];
                        updated[idx] = { ...updated[idx], diagnosa: e.target.value };
                        setImplementasiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Diagnosa..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-bold text-slate-900 bg-transparent focus:bg-emerald-50/30 focus:border-emerald-500 text-[10.5px] print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black text-center">
                    <input
                      type="text"
                      value={item.waktu}
                      onChange={e => {
                        const updated = [...implementasiList];
                        updated[idx] = { ...updated[idx], waktu: e.target.value };
                        setImplementasiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="08.00"
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-center font-mono font-bold text-blue-900 bg-transparent focus:bg-emerald-50/30 focus:border-emerald-500 text-[10.5px] print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <textarea
                      rows={3}
                      value={item.tindakan}
                      onChange={e => {
                        const updated = [...implementasiList];
                        updated[idx] = { ...updated[idx], tindakan: e.target.value };
                        setImplementasiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Tindakan keperawatan yang dilakukan..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded font-medium bg-transparent focus:bg-emerald-50/30 focus:border-emerald-500 text-[10.5px] leading-relaxed print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black">
                    <input
                      type="text"
                      value={item.namaJelas}
                      onChange={e => {
                        const updated = [...implementasiList];
                        updated[idx] = { ...updated[idx], namaJelas: e.target.value };
                        setImplementasiList(updated);
                      }}
                      disabled={isReadOnly}
                      placeholder="Nama Perawat..."
                      className="w-full p-1 border border-transparent hover:border-slate-300 rounded text-center font-bold text-purple-900 bg-transparent focus:bg-emerald-50/30 focus:border-emerald-500 text-[10.5px] print:border-0 print:p-0.5 print:bg-transparent"
                    />
                  </td>
                  <td className="p-1.5 border-r border-black print:border-r-0 bg-slate-50/40 space-y-1">
                    <div className="flex items-center gap-1">
                      <span className="text-blue-700 font-bold w-4 shrink-0 text-[10px]">S:</span>
                      <input
                        type="text"
                        value={item.evaluasiSOAP.s}
                        onChange={e => {
                          const updated = [...implementasiList];
                          updated[idx] = {
                            ...updated[idx],
                            evaluasiSOAP: { ...updated[idx].evaluasiSOAP, s: e.target.value }
                          };
                          setImplementasiList(updated);
                        }}
                        disabled={isReadOnly}
                        placeholder="Subyektif (keluhan pasien)..."
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent focus:bg-white focus:border-blue-500 print:border-0 print:bg-transparent"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-emerald-700 font-bold w-4 shrink-0 text-[10px]">O:</span>
                      <input
                        type="text"
                        value={item.evaluasiSOAP.o}
                        onChange={e => {
                          const updated = [...implementasiList];
                          updated[idx] = {
                            ...updated[idx],
                            evaluasiSOAP: { ...updated[idx].evaluasiSOAP, o: e.target.value }
                          };
                          setImplementasiList(updated);
                        }}
                        disabled={isReadOnly}
                        placeholder="Obyektif (observasi, TTV)..."
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent focus:bg-white focus:border-emerald-500 print:border-0 print:bg-transparent"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-amber-700 font-bold w-4 shrink-0 text-[10px]">A:</span>
                      <input
                        type="text"
                        value={item.evaluasiSOAP.a}
                        onChange={e => {
                          const updated = [...implementasiList];
                          updated[idx] = {
                            ...updated[idx],
                            evaluasiSOAP: { ...updated[idx].evaluasiSOAP, a: e.target.value }
                          };
                          setImplementasiList(updated);
                        }}
                        disabled={isReadOnly}
                        placeholder="Analisa masalah..."
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent focus:bg-white focus:border-amber-500 print:border-0 print:bg-transparent"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-purple-700 font-bold w-4 shrink-0 text-[10px]">P:</span>
                      <input
                        type="text"
                        value={item.evaluasiSOAP.p}
                        onChange={e => {
                          const updated = [...implementasiList];
                          updated[idx] = {
                            ...updated[idx],
                            evaluasiSOAP: { ...updated[idx].evaluasiSOAP, p: e.target.value }
                          };
                          setImplementasiList(updated);
                        }}
                        disabled={isReadOnly}
                        placeholder="Planning (rencana tindak lanjut)..."
                        className="w-full p-0.5 border border-transparent hover:border-slate-300 rounded text-[10px] bg-transparent focus:bg-white focus:border-purple-500 print:border-0 print:bg-transparent"
                      />
                    </div>
                  </td>
                  <td className="p-1 text-center print:hidden">
                    <button
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => setImplementasiList(implementasiList.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {implementasiList.length === 0 && (
                <tr className="h-32">
                  <td colSpan={7} className="p-4 text-center text-slate-400 italic">
                    Belum ada implementasi & evaluasi SOAP. Klik "+ Tambah Baris" di atas untuk menambahkan catatan perkembangan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
