// Data referensi dan template default Asuhan Keperawatan Gawat Darurat (IGD)
// Sesuai dokumen resmi: FORMAT_ASKEP_IGD_bac30862.pdf

export interface PrimarySurveyData {
  airway: {
    jalanNapas: 'Bebas' | 'Parsial obstruksi' | 'Total obstruksi';
    suaraNapas: 'Normal' | 'Gargling' | 'Stridor' | 'Wheezing' | 'Ronchi' | 'Snoring';
    kondisi: ('Terintubasi' | 'Benda asing' | 'Darah' | 'Sputum')[];
    risikoCederaServikal: 'Ya' | 'Tidak';
  };
  breathing: {
    frekuensiNapas: string;
    polaNapas: 'Normal' | 'Takipnea' | 'Bradipnea' | 'Apnea';
    ekspansiDada: 'Simetris' | 'Tidak simetris';
    retraksiDada: boolean;
    penggunaanOtotBantu: 'Ya' | 'Tidak';
    cupingHidung: 'Ya' | 'Tidak';
    saturasiO2: string;
  };
  circulation: {
    nadi: string;
    irama: 'Reguler' | 'Ireguler';
    nadiRadial: 'Kuat' | 'Lemah' | 'Cepat';
    nadiKarotis: 'Kuat' | 'Lemah';
    tekananDarah: string;
    crt: '<2\'' | '>2\'';
    kulit: ('Normal' | 'Pucat' | 'Kuning' | 'Dingin' | 'Sianosis' | 'Berkeringat' | 'Hangat' | 'Lembab' | 'Kering')[];
    warnaDasarKuku: 'Normal' | 'Pucat';
    perdarahan: 'Tidak ada' | 'Terkontrol' | 'Tidak terkontrol';
    perdarahanLokasi: string;
    turgorKulit: 'Baik' | 'Buruk';
  };
  disability: {
    respon: 'Alert' | 'Pain' | 'Verbal' | 'Unrespons';
    pupil: 'Isokor 3/3' | 'Anisokor' | 'Pin Point' | 'Medriasis';
    reflekCahaya: '+/+' | '+/-' | '-/-';
    pupilKanan: string;
    pupilKiri: string;
    gcsE: string;
    gcsM: string;
    gcsV: string;
    motorik: 'Normal' | 'Lemah kanan' | 'Lemah kiri' | 'Paralisis';
    gulaDarahSewaktu: string;
    kejang: 'Tidak' | 'Ya';
  };
  exposure: {
    suhu: string;
    cedera: ('Kepala' | 'Leher' | 'Thoraks' | 'Abdomen' | 'Pelvis' | 'Ekstremitas')[];
    ruam: 'Ya' | 'Tidak';
    lukaBakarTBSA: string;
    hipotermia: 'Ya' | 'Tidak';
  };
}

export interface SampleHistoryData {
  signsSymptoms: string;
  allergies: string;
  medications: string;
  pastMedicalHistory: string;
  lastMeal: string;
  events: string;
}

export interface LabDarahRutinItem {
  pemeriksaan: string;
  hasilNormal: string;
  hasil: string;
}

export interface AgdItem {
  parameter: string;
  hasil: string;
  hasilNormal: string;
  keterangan: string;
}

export interface AnalisaDataItem {
  no: number;
  symptom: string;
  etiology: string;
  problem: string;
}

export interface IntervensiKeperawatanItem {
  tgl: string;
  diagnosa: string;
  tujuanKriteria: string;
  intervensi: string;
  rasional: string;
  ttdNama: string;
}

export interface ImplementasiKeperawatanItem {
  tanggal: string;
  diagnosa: string;
  waktu: string;
  tindakan: string;
  namaJelas: string;
  evaluasiSOAP: {
    s: string;
    o: string;
    a: string;
    p: string;
  };
}

export const INITIAL_PRIMARY_SURVEY: PrimarySurveyData = {
  airway: {
    jalanNapas: 'Bebas',
    suaraNapas: 'Normal',
    kondisi: [],
    risikoCederaServikal: 'Tidak'
  },
  breathing: {
    frekuensiNapas: '24',
    polaNapas: 'Takipnea',
    ekspansiDada: 'Simetris',
    retraksiDada: false,
    penggunaanOtotBantu: 'Tidak',
    cupingHidung: 'Tidak',
    saturasiO2: '96'
  },
  circulation: {
    nadi: '98',
    irama: 'Reguler',
    nadiRadial: 'Kuat',
    nadiKarotis: 'Kuat',
    tekananDarah: '140/90',
    crt: '<2\'',
    kulit: ['Normal', 'Hangat'],
    warnaDasarKuku: 'Normal',
    perdarahan: 'Tidak ada',
    perdarahanLokasi: '-',
    turgorKulit: 'Baik'
  },
  disability: {
    respon: 'Alert',
    pupil: 'Isokor 3/3',
    reflekCahaya: '+/+',
    pupilKanan: '3',
    pupilKiri: '3',
    gcsE: '4',
    gcsM: '6',
    gcsV: '5',
    motorik: 'Normal',
    gulaDarahSewaktu: '135',
    kejang: 'Tidak'
  },
  exposure: {
    suhu: '36.8',
    cedera: [],
    ruam: 'Tidak',
    lukaBakarTBSA: '0',
    hipotermia: 'Tidak'
  }
};

export const INITIAL_SAMPLE: SampleHistoryData = {
  signsSymptoms: 'Nyeri dada kiri menjalar ke bahu kiri dan leher, sesak napas saat aktivitas, keringat dingin (+)',
  allergies: 'Tidak ada alergi obat/makanan (disangkal)',
  medications: 'Amlodipine 10mg 1x1 diminum tidak rutin',
  pastMedicalHistory: 'Riwayat hipertensi sejak 3 tahun lalu, riwayat dislipidemia',
  lastMeal: 'Makan siang pkl 12.30 WIB (nasi + lauk ayam)',
  events: 'Nyeri dada timbul mendadak pkl 14.00 WIB saat sedang beraktivitas di rumah'
};

export const INITIAL_LAB_DARAH_RUTIN: LabDarahRutinItem[] = [
  { pemeriksaan: 'Hemoglobin', hasilNormal: '13.0 - 17.5 g/dL', hasil: '14.2 g/dL' },
  { pemeriksaan: 'Hematokrit', hasilNormal: '40 - 52 %', hasil: '43.5 %' },
  { pemeriksaan: 'Leukosit', hasilNormal: '4.500 - 11.000 /uL', hasil: '8.400 /uL' },
  { pemeriksaan: 'Trombosit', hasilNormal: '150.000 - 450.000 /uL', hasil: '245.000 /uL' },
  { pemeriksaan: 'Eritrosit', hasilNormal: '4.5 - 5.9 juta/uL', hasil: '4.8 juta/uL' },
  { pemeriksaan: 'Gula Darah Sewaktu (GDS)', hasilNormal: '< 140 mg/dL', hasil: '135 mg/dL' },
  { pemeriksaan: 'Ureum', hasilNormal: '15 - 45 mg/dL', hasil: '28 mg/dL' },
  { pemeriksaan: 'Kreatinin', hasilNormal: '0.6 - 1.2 mg/dL', hasil: '0.9 mg/dL' },
  { pemeriksaan: 'Troponin T Kuantitatif', hasilNormal: '< 0.01 ng/mL', hasil: '0.85 ng/mL (High / Positif)' },
  { pemeriksaan: 'CK-MB', hasilNormal: '< 25 U/L', hasil: '45 U/L (Elevated)' },
  { pemeriksaan: 'Natrium (Na)', hasilNormal: '135 - 147 mmol/L', hasil: '140 mmol/L' },
  { pemeriksaan: 'Kalium (K)', hasilNormal: '3.5 - 5.0 mmol/L', hasil: '4.1 mmol/L' },
  { pemeriksaan: 'Klorida (Cl)', hasilNormal: '95 - 105 mmol/L', hasil: '101 mmol/L' }
];

export const INITIAL_AGD: AgdItem[] = [
  { parameter: 'pH', hasil: '7.38', hasilNormal: '7.35 - 7.45', keterangan: 'Normal' },
  { parameter: 'pCO2', hasil: '38', hasilNormal: '35 - 45 mmHg', keterangan: 'Normal' },
  { parameter: 'pO2', hasil: '94', hasilNormal: '80 - 100 mmHg', keterangan: 'Normal' },
  { parameter: 'HCO3', hasil: '23.5', hasilNormal: '22 - 26 mmol/L', keterangan: 'Normal' },
  { parameter: 'TCO2', hasil: '24.8', hasilNormal: '23 - 29 mmol/L', keterangan: 'Normal' },
  { parameter: 'Saturasi O2', hasil: '97%', hasilNormal: '95 - 100 %', keterangan: 'Normal' },
  { parameter: 'BE (Base Excess)', hasil: '+0.5', hasilNormal: '-2 s/d +2 mmol/L', keterangan: 'Normal' }
];

export interface HitungJenisItem {
  pemeriksaan: string;
  hasilNormal: string;
  hasil: string;
}

export interface IndexEritrositItem {
  pemeriksaan: string;
  hasilNormal: string;
  hasil: string;
}

export interface KimiaKlinikItem {
  pemeriksaan: string;
  hasilNormal: string;
  hasil: string;
}

export interface KondisiPsikologisIgd {
  masalahPerkawinan: 'Tidak ada' | 'Ada';
  masalahPerkawinanKet: string;
  mengalamiKekerasanFisik: 'Tidak ada' | 'Ada';
  mencederaiDiri: 'Pernah' | 'Tidak pernah';
  traumaKehidupan: 'Tidak ada' | 'Ada';
  traumaKehidupanKet: string;
  gangguanTidur: 'Tidak ada' | 'Ada';
  konsultasiPsikologi: 'Tidak ada' | 'Ada';
}

export interface SosialEkonomiSpiritualIgd {
  statusPernikahan: 'Single' | 'Menikah' | 'Bercerai' | 'Janda/duda';
  anak: 'Tidak ada' | 'Ada';
  jumlahAnak: string;
  pendidikanTerakhir: 'SD' | 'SMP' | 'SMA' | 'Akademi' | 'Sarjana' | 'Lainnya';
  warganegara: 'WNI' | 'WNA';
  pekerjaan: 'PNS' | 'Swasta' | 'TNI/Polri' | 'Tidak Bekerja';
  pembiayaanKesehatan: 'Biaya sendiri' | 'Asuransi' | 'Perusahaan';
  tinggalBersama: 'Suami/istri' | 'Anak' | 'Orang tua' | 'Sendiri' | 'Lainnya';
  kebiasaan: ('Merokok' | 'Alkohol' | 'Lainnya')[];
  kebiasaanKet: string;
  agama: 'Islam' | 'Kristen' | 'Katolik' | 'Hindu' | 'Budha' | 'Kong Hu Cu' | 'Lain';
  perluRohaniawan: 'Ya' | 'Tidak';
  perluRohaniawanKet: string;
  suku: string;
}

export interface SkalaNortonIgd {
  kondisiFisik: number; // 4 to 1
  kondisiMental: number; // 4 to 1
  aktifitas: number; // 4 to 1
  mobilisasi: number; // 4 to 1
  gangguanPerkemihan: number; // 4 to 1
}

export interface HeadToToeDetailsIgd {
  kepala: string;
  wajah: string;
  leher: string;
  thoraxJantungInspeksi: string;
  thoraxJantungPalpasi: string;
  thoraxJantungPerkusi: string;
  thoraxJantungAuskultasi: string;
  thoraxPulmonalInspeksi: string;
  thoraxPulmonalPalpasi: string;
  thoraxPulmonalPerkusi: string;
  thoraxPulmonalAuskultasi: string;
  abdomenInspeksi: string;
  abdomenPalpasi: string;
  abdomenPerkusi: string;
  abdomenAuskultasi: string;
  ekstremitas: string;
  urogenital: string;
}

export const INITIAL_HITUNG_JENIS_IGD: HitungJenisItem[] = [
  { pemeriksaan: 'Eosinofil', hasilNormal: '1 - 3 %', hasil: '2 %' },
  { pemeriksaan: 'Basofil', hasilNormal: '0 - 1 %', hasil: '0 %' },
  { pemeriksaan: 'Batang', hasilNormal: '2 - 6 %', hasil: '3 %' },
  { pemeriksaan: 'Segmen', hasilNormal: '50 - 70 %', hasil: '65 %' },
  { pemeriksaan: 'Limfosit', hasilNormal: '20 - 40 %', hasil: '24 %' },
  { pemeriksaan: 'Monosit', hasilNormal: '2 - 8 %', hasil: '6 %' }
];

export const INITIAL_INDEX_ERITROSIT_IGD: IndexEritrositItem[] = [
  { pemeriksaan: 'MCV', hasilNormal: '80 - 96 fL', hasil: '88 fL' },
  { pemeriksaan: 'MCH', hasilNormal: '27 - 33 pg', hasil: '29 pg' },
  { pemeriksaan: 'MCHC', hasilNormal: '32 - 36 g/dL', hasil: '33.5 g/dL' }
];

export const INITIAL_KIMIA_KLINIK_IGD: KimiaKlinikItem[] = [
  { pemeriksaan: 'Natrium (Na)', hasilNormal: '135 - 147 mmol/L', hasil: '140 mmol/L' },
  { pemeriksaan: 'Kalium (K)', hasilNormal: '3.5 - 5.0 mmol/L', hasil: '4.1 mmol/L' },
  { pemeriksaan: 'Kalsium Ions (Ca++)', hasilNormal: '1.15 - 1.35 mmol/L', hasil: '1.22 mmol/L' },
  { pemeriksaan: 'Magnesium (Mg)', hasilNormal: '1.7 - 2.6 mg/dL', hasil: '2.0 mg/dL' }
];

export const INITIAL_KONDISI_PSIKOLOGIS_IGD: KondisiPsikologisIgd = {
  masalahPerkawinan: 'Tidak ada',
  masalahPerkawinanKet: '-',
  mengalamiKekerasanFisik: 'Tidak ada',
  mencederaiDiri: 'Tidak pernah',
  traumaKehidupan: 'Tidak ada',
  traumaKehidupanKet: '-',
  gangguanTidur: 'Ada',
  konsultasiPsikologi: 'Tidak ada'
};

export const INITIAL_SOSIAL_EKONOMI_SPIRITUAL_IGD: SosialEkonomiSpiritualIgd = {
  statusPernikahan: 'Menikah',
  anak: 'Ada',
  jumlahAnak: '2 orang',
  pendidikanTerakhir: 'SMA',
  warganegara: 'WNI',
  pekerjaan: 'Swasta',
  pembiayaanKesehatan: 'Asuransi',
  tinggalBersama: 'Suami/istri',
  kebiasaan: ['Merokok'],
  kebiasaanKet: 'Rokok 1 bungkus/hari',
  agama: 'Islam',
  perluRohaniawan: 'Tidak',
  perluRohaniawanKet: 'Mampu beribadah mandiri di tempat tidur',
  suku: 'Jawa'
};

export const INITIAL_SKALA_NORTON_IGD: SkalaNortonIgd = {
  kondisiFisik: 3, // Kurang
  kondisiMental: 4, // Sadar
  aktifitas: 3, // Berpindah dgn bantuan
  mobilisasi: 3, // Ada keterbatasan
  gangguanPerkemihan: 4 // Tidak ada
};

export const INITIAL_HEAD_TO_TOE_DETAILS_IGD: HeadToToeDetailsIgd = {
  kepala: 'Tidak ada pigmentasi, laserasi, massa, kontusio, fraktur, ruam, perdarahan, nyeri tekan, nyeri kepala. Mata simetris kanan/kiri, sclera tidak ikterik, konjungtiva tidak anemis, pupil isokor kanan kiri 3/3, reflek cahaya +/+',
  wajah: 'Simetris, tidak ada ikterus, kemerahan, nyeri mata, perdarahan, nyeri telinga',
  leher: 'Trachea di tengah dan arteri karotis teraba kuat. JVP 5+2 cmH2O',
  thoraxJantungInspeksi: 'Iktus cordis tak nampak',
  thoraxJantungPalpasi: 'Iktus kordis teraba di ICS V LMCS',
  thoraxJantungPerkusi: 'Kardiomegali (-)',
  thoraxJantungAuskultasi: 'Bunyi jantung I dan II normal, gallop dan murmur negatif',
  thoraxPulmonalInspeksi: 'Pengembangan dada simetris, tidak ada pernapasan cuping hidung, penggunaan otot bantu pernapasan (-)',
  thoraxPulmonalPalpasi: 'Dada simetris, fremitus kanan = kiri',
  thoraxPulmonalPerkusi: 'Sonor seluruh lapang paru',
  thoraxPulmonalAuskultasi: 'Vesikuler (+/+), ronkhi (-/-), wheezing (-/-)',
  abdomenInspeksi: 'Datar, simetris',
  abdomenPalpasi: 'Supel, nyeri tekan epigastrium (-), hepar & lien tidak teraba',
  abdomenPerkusi: 'Timpani seluruh lapang abdomen',
  abdomenAuskultasi: 'Bising usus (+) 10x/menit, normoaktif',
  ekstremitas: 'Akral ekstremitas atas & bawah hangat, edema (-/-), CRT < 2 detik, tidak ada paralisis',
  urogenital: 'Terpasang kateter urine dengan urine berwarna kuning jernih jumlah 600 cc dalam 4 jam'
};

export const INITIAL_ANALISA_DATA_IGD: AnalisaDataItem[] = [
  {
    no: 1,
    symptom: 'Pasien mengeluh nyeri dada kiri menjalar ke bahu, tampak meringis, gelisah, nadi 98 x/m, TD 140/90 mmHg, keringat dingin (+)',
    etiology: 'Iskemia jaringan miokard / penurunan perfusi koroner',
    problem: 'Nyeri Akut (D.0077)'
  },
  {
    no: 2,
    symptom: 'Pasien tampak agak sesak, frekuensi napas 24 x/menit, SpO2 96% room air',
    etiology: 'Pola napas tidak efektif sekunder terhadap iskemia / kecemasan',
    problem: 'Pola Napas Tidak Efektif (D.0005)'
  }
];

export const INITIAL_INTERVENSI_IGD: IntervensiKeperawatanItem[] = [
  {
    tgl: new Date().toISOString().substring(0, 10),
    diagnosa: 'Nyeri Akut b.d Iskemia Miokard',
    tujuanKriteria: 'Setelah tindakan keperawatan 1x30 menit nyeri berkurang (skala < 3), ekspresi rileks, TTV stabil',
    intervensi: '1. Tirah baring total (fowler/semi fowler)\n2. Berikan O2 nasal kanul 3 lpm\n3. Kolaborasi ISDN 5mg sublingual & analgetik\n4. Rekam EKG 12 lead serial',
    rasional: 'Menurunkan konsumsi oksigen miokard dan vasodilatasi koroner',
    ttdNama: 'Ns. Ratna Dewi, S.Kep'
  }
];

export const INITIAL_IMPLEMENTASI_IGD: ImplementasiKeperawatanItem[] = [
  {
    tanggal: new Date().toISOString().substring(0, 10),
    diagnosa: 'Nyeri Akut b.d Iskemia Miokard',
    waktu: '08:15',
    tindakan: 'Memberikan posisi semi-fowler, memasang nasal kanul O2 3 lpm, memfasilitasi istirahat',
    namaJelas: 'Ns. Ratna Dewi, S.Kep',
    evaluasiSOAP: {
      s: 'Pasien mengatakan nyeri dada mulai berkurang dari skala 7 menjadi skala 4',
      o: 'Tampak lebih tenang, TD 130/85 mmHg, HR 88 x/m, RR 20 x/m, SpO2 98%',
      a: 'Nyeri akut teratasi sebagian',
      p: 'Lanjutkan observasi ketat tanda vital dan evaluasi EKG serial 30 menit'
    }
  }
];
