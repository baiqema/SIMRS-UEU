// Data referensi dan template default Pengkajian Asuhan Keperawatan Rawat Inap
// Sesuai dokumen resmi: Format_Pengkajian_74df0d89.pdf (17 Halaman)

export interface RanapPsikososialData {
  bahasa: string;
  bicara: 'Jelas' | 'Relevan' | 'Tidak sesuai';
  persepsiPenyakit: string;
  perubahanDirasa: string;
  perhatianOrangLain: string;
  hubunganKeluarga: string;
  kegemaran: string;
  hambatanKegemaran: string;
  ibadah: string;
  hambatanIbadah: string;
  masalahPerkawinan: 'Tidak ada' | 'Ada';
  kekerasanFisik: 'Tidak ada' | 'Ada';
  traumaKehidupan: 'Tidak ada' | 'Ada';
  gangguanTidur: 'Tidak ada' | 'Ada';
  konsultasiPsikologi: 'Tidak ada' | 'Ada';
  perluRohaniawan: 'Ya' | 'Tidak';
}

export interface RanapPolaKebiasaanData {
  nutrisi: {
    nafsuMakan: string;
    frekuensiMakan: string;
    porsiMakan: '1 porsi' | '1/2 porsi' | '1/4 porsi';
    makananDisukai: string;
    makananPantangan: string;
    masalahMakan: string;
  };
  minum: {
    jenisMinuman: string;
    banyaknya: string;
    minumanKesukaan: string;
    masalahMinum: string;
  };
  eliminasiBab: {
    frekuensi: string;
    bau: string;
    konsistensi: string;
    warna: string;
    kelainan: string;
  };
  eliminasiBak: {
    frekuensi: string;
    jumlahUrine: string;
    warna: string;
    bau: string;
    kelainan: string;
  };
  polaIstirahat: {
    tidurSiangJam: string;
    tidurMalamJam: string;
    sulitTidur: string;
    tindakanMengatasi: string;
    pengantarTidur: string;
  };
  aktivitas: 'dapat menolong diri sendiri' | 'ditolong dengan bantuan minimum' | 'ditolong dengan bantuan maksimum';
  kebersihan: {
    mandiKaliHari: string;
    gosokGigiKaliHari: string;
    cuciRambutKaliHari: string;
    kondisiKuku: string;
    kesulitan: string[];
    hambatan: string;
  };
}

export interface RanapPemeriksaanPenunjangItem {
  no: number;
  pemeriksaan: string;
  hasil: string;
  nilaiNormal: string;
}

export interface RanapTerapiItem {
  no: number;
  terapiObat: string;
  dosis: string;
  caraPemberian: string;
  indikasi: string;
}

export interface RanapDischargePlanningCriteria {
  no: number;
  kriteria: string;
  status: 'Ya' | 'Tidak';
  keterangan: string;
}

export interface RanapOrientasiItem {
  item: string;
  dijelaskan: boolean;
}

export interface RanapMorseScaleData {
  riwayatJatuh: number; // 0 | 25
  diagnosaSekunder: number; // 0 | 15
  alatBantuJalan: number; // 0 | 15 | 30
  infusLock: number; // 0 | 20
  caraBerjalan: number; // 0 | 10 | 20
  statusMental: number; // 0 | 15
}

export interface RanapBradenScaleData {
  persepsiSensori: number; // 1 - 4
  kelembaban: number; // 1 - 4
  aktivitas: number; // 1 - 4
  mobilisasi: number; // 1 - 4
  statusNutrisi: number; // 1 - 4
  friksiGesekan: number; // 1 - 3
}

export interface RanapBarthelItem {
  no: number;
  fungsi: string;
  keterangan: string;
  skor: number;
}

export interface RanapAnalisaDataItem {
  no: number;
  symptom: string;
  etiology: string;
  problem: string;
}

export interface RanapDiagnosaItem {
  no: number;
  diagnosa: string;
  namaJelas: string;
}

export interface RanapIntervensiItem {
  tgl: string;
  diagnosa: string;
  tujuanKriteria: string;
  intervensi: string;
  rasional: string;
  ttdNama: string;
}

export interface RanapImplementasiItem {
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

export const INITIAL_RANAP_PSIKOSOSIAL: RanapPsikososialData = {
  bahasa: 'Indonesia / Daerah',
  bicara: 'Jelas',
  persepsiPenyakit: 'Pasien mengetahui penyakitnya dan optimis untuk pemulihan dengan perawatan intensif.',
  perubahanDirasa: 'Aktivitas fisik terbatas, butuh bantuan keluarga selama dirawat.',
  perhatianOrangLain: 'Sangat peduli, keluarga mendukung penuh proses pengobatan.',
  hubunganKeluarga: 'Harmonis, keluarga bergantian menjaga di ruang rawat.',
  kegemaran: 'Membaca dan mendengarkan murottal/musik santai.',
  hambatanKegemaran: 'Kondisi lemas membatasi aktivitas membaca lama.',
  ibadah: 'Sholat 5 waktu di atas tempat tidur dengan tayamum.',
  hambatanIbadah: 'Tidak dapat berdiri lama atau wudhu dengan air secara penuh.',
  masalahPerkawinan: 'Tidak ada',
  kekerasanFisik: 'Tidak ada',
  traumaKehidupan: 'Tidak ada',
  gangguanTidur: 'Ada',
  konsultasiPsikologi: 'Tidak ada',
  perluRohaniawan: 'Ya'
};

export const INITIAL_RANAP_POLA: RanapPolaKebiasaanData = {
  nutrisi: {
    nafsuMakan: 'Menurun karena mual ringan',
    frekuensiMakan: '3 kali sehari',
    porsiMakan: '1/2 porsi',
    makananDisukai: 'Bubur halus, sup hangat',
    makananPantangan: 'Makanan pedas, bersantan, dan tinggi garam',
    masalahMakan: 'Mual ringan saat makan'
  },
  minum: {
    jenisMinuman: 'Air putih hangat, teh manis encer',
    banyaknya: '1500 - 1800 cc / hari (sekitar 7-8 gelas)',
    minumanKesukaan: 'Air putih hangat',
    masalahMinum: 'Tidak ada'
  },
  eliminasiBab: {
    frekuensi: '1x sehari di pispot/kamar mandi',
    bau: 'Khas feses',
    konsistensi: 'Lunak',
    warna: 'Kuning kecoklatan',
    kelainan: 'Tidak ada konstipasi atau melena'
  },
  eliminasiBak: {
    frekuensi: '5 - 6 kali / hari (terpasang foley kateter)',
    jumlahUrine: '1200 cc / 24 jam',
    warna: 'Kuning jernih',
    bau: 'Khas urin',
    kelainan: 'Tidak ada hematuria atau disuria'
  },
  polaIstirahat: {
    tidurSiangJam: '1 - 2',
    tidurMalamJam: '5 - 6',
    sulitTidur: 'Sering terbangun karena nyeri atau jadwal pemberian obat',
    tindakanMengatasi: 'Mengatur pencahayaan ruangan redup dan teknik relaksasi napas dalam',
    pengantarTidur: 'Mendengarkan murottal / doa'
  },
  aktivitas: 'ditolong dengan bantuan minimum',
  kebersihan: {
    mandiKaliHari: '2',
    gosokGigiKaliHari: '2',
    cuciRambutKaliHari: '1',
    kondisiKuku: 'Bersih dan terawat',
    kesulitan: ['Mandi', 'Pergerakan tubuh'],
    hambatan: 'Kelemahan fisik memerlukan bantuan keluarga/perawat saat menyeka'
  }
};

export const INITIAL_RANAP_PENUNJANG: RanapPemeriksaanPenunjangItem[] = [
  { no: 1, pemeriksaan: 'Hemoglobin (Hb)', hasil: '13.8 g/dL', nilaiNormal: '13.0 - 17.5 g/dL' },
  { no: 2, pemeriksaan: 'Hematokrit (Ht)', hasil: '41.2 %', nilaiNormal: '40 - 52 %' },
  { no: 3, pemeriksaan: 'Leukosit', hasil: '8.100 /uL', nilaiNormal: '4.500 - 11.000 /uL' },
  { no: 4, pemeriksaan: 'Trombosit', hasil: '230.000 /uL', nilaiNormal: '150.000 - 450.000 /uL' },
  { no: 5, pemeriksaan: 'Gula Darah Sewaktu (GDS)', hasil: '124 mg/dL', nilaiNormal: '< 140 mg/dL' },
  { no: 6, pemeriksaan: 'Ureum / Kreatinin', hasil: '24 mg/dL / 0.8 mg/dL', nilaiNormal: '15-45 / 0.6-1.2' },
  { no: 7, pemeriksaan: 'Elektrolit (Na / K / Cl)', hasil: '139 / 4.0 / 102 mmol/L', nilaiNormal: '135-147 / 3.5-5.0 / 95-105' },
  { no: 8, pemeriksaan: 'Troponin T Kuantitatif', hasil: '0.85 ng/mL (Positif)', nilaiNormal: '< 0.01 ng/mL' },
  { no: 9, pemeriksaan: 'Foto Thorax PA', hasil: 'CTR 52%, sinus kostofrenikus tajam, pulmo tenang', nilaiNormal: 'Normal / CTR < 50%' },
  { no: 10, pemeriksaan: 'EKG 12 Lead Serial', hasil: 'Sinus Rhytm, Ischemia Anterolateral terkontrol', nilaiNormal: 'Normal Sinus Rhythm' }
];

export const INITIAL_RANAP_TERAPI: RanapTerapiItem[] = [
  { no: 1, terapiObat: 'IVFD Ringer Laktat (RL)', dosis: '500 ml / 8 jam (20 tts/mnt)', caraPemberian: 'Intravena Kontinu', indikasi: 'Rehidrasi & pemeliharaan cairan elektrolit' },
  { no: 2, terapiObat: 'Inj. Ceftriaxone', dosis: '1 gram / 12 jam', caraPemberian: 'Intravena Bolus', indikasi: 'Profilaksis / terapi antibiotik sistemik' },
  { no: 3, terapiObat: 'Inj. Omeprazole', dosis: '40 mg / 12 jam', caraPemberian: 'Intravena Bolus', indikasi: 'Gastroprotektor / profilaksis stress ulcer' },
  { no: 4, terapiObat: 'Inj. Ondansetron', dosis: '4 mg / 8 jam k/p', caraPemberian: 'Intravena Bolus', indikasi: 'Antiemetik mengatasi mual/muntah' },
  { no: 5, terapiObat: 'Clopidogrel', dosis: '75 mg 1x1 tab PO', caraPemberian: 'Oral', indikasi: 'Antiplatelet pencegahan tromboemboli' },
  { no: 6, terapiObat: 'Bisoprolol', dosis: '2.5 mg 1x1 tab PO pagi', caraPemberian: 'Oral', indikasi: 'Beta-blocker regulasi denyut jantung & TD' }
];

export const INITIAL_DISCHARGE_PLANNING_12: RanapDischargePlanningCriteria[] = [
  { no: 1, kriteria: 'Usia diatas 70 tahun', status: 'Tidak', keterangan: 'Pasien usia produktif/dewasa' },
  { no: 2, kriteria: 'Pasien tinggal sendiri', status: 'Tidak', keterangan: 'Tinggal bersama keluarga inti' },
  { no: 3, kriteria: 'Tempat tinggal Pasien memiliki tangga', status: 'Tidak', keterangan: 'Rumah lantai 1' },
  { no: 4, kriteria: 'Memerlukan perawatan lanjutan di rumah', status: 'Ya', keterangan: 'Latihan fisik bertahap & minum obat rutin' },
  { no: 5, kriteria: 'Memiliki keterbatasan kemampuan merawat diri', status: 'Tidak', keterangan: 'Keluarga mampu mendampingi' },
  { no: 6, kriteria: 'Pasien pulang dengan jumlah obat lebih dari 6 jenis/macam obat', status: 'Tidak', keterangan: '4 macam obat pulang' },
  { no: 7, kriteria: 'Kesulitan gerak / mobilitas', status: 'Tidak', keterangan: 'Mobilisasi mandiri bertahap' },
  { no: 8, kriteria: 'Memerlukan alat bantu', status: 'Tidak', keterangan: 'Tidak membutuhkan kruk/kursi roda permanen' },
  { no: 9, kriteria: 'Memerlukan pelayanan medis', status: 'Ya', keterangan: 'Kontrol rutin poli rawat jalan' },
  { no: 10, kriteria: 'Memerlukan pelayanan keperawatan', status: 'Tidak', keterangan: 'Edukasi perawatan mandiri telah diberikan' },
  { no: 11, kriteria: 'Memerlukan bantuan dalam kehidupan sehari-hari', status: 'Ya', keterangan: 'Bantuan keluarga pada masa pemulihan 1-2 minggu' },
  { no: 12, kriteria: 'Kesiapan edukasi diet & pola hidup sehat', status: 'Ya', keterangan: 'Pasien dan keluarga memahami diet jantung' }
];

export const INITIAL_ORIENTASI_9: RanapOrientasiItem[] = [
  { item: 'Lokasi ruangan dan denah bangsal', dijelaskan: true },
  { item: 'Tata tertib ruangan rawat inap', dijelaskan: true },
  { item: 'Jam berkunjung pasien', dijelaskan: true },
  { item: 'Fasilitas ruangan (bel panggil, kamar mandi, AC/kipas)', dijelaskan: true },
  { item: 'Hak dan kewajiban pasien & keluarga', dijelaskan: true },
  { item: 'Keamanan ruangan dan penyimpanan barang berharga', dijelaskan: true },
  { item: 'Waktu dokter visite dan serah terima perawat', dijelaskan: true },
  { item: 'Administrasi awal dan verifikasi penjaminan', dijelaskan: true },
  { item: 'Rencana perawatan & keterlibatan keluarga', dijelaskan: true }
];

export const INITIAL_MORSE_RANAP: RanapMorseScaleData = {
  riwayatJatuh: 0,
  diagnosaSekunder: 15,
  alatBantuJalan: 0,
  infusLock: 20,
  caraBerjalan: 0,
  statusMental: 0
};

export const INITIAL_BRADEN_RANAP: RanapBradenScaleData = {
  persepsiSensori: 3, // Keterbatasan ringan
  kelembaban: 4, // Tidak ada lembab
  aktivitas: 2, // Diatas kursi
  mobilisasi: 3, // Keterbatasan ringan
  statusNutrisi: 3, // Adekuat
  friksiGesekan: 2 // Potensi bermasalah
};

export const INITIAL_BARTHEL_10_RANAP: RanapBarthelItem[] = [
  { no: 1, fungsi: 'Mengontrol BAB', keterangan: 'Kontinen teratur', skor: 2 },
  { no: 2, fungsi: 'Mengontrol BAK', keterangan: 'Inkontinen atau pakai kateter', skor: 0 },
  { no: 3, fungsi: 'Membersihkan diri (lap muka, sisir rambut, sikat gigi)', keterangan: 'Mandiri', skor: 1 },
  { no: 4, fungsi: 'Penggunaan toilet (pergi ke WC, membuka, menyiram)', keterangan: 'Perlu pertolongan pada beberapa aktivitas', skor: 1 },
  { no: 5, fungsi: 'Makan', keterangan: 'Mandiri', skor: 2 },
  { no: 6, fungsi: 'Berpindah tempat dari tidur ke duduk', keterangan: 'Bantuan minimal 1 orang', skor: 2 },
  { no: 7, fungsi: 'Mobilisasi / berjalan', keterangan: 'Berjalan dengan bantuan 1 orang', skor: 2 },
  { no: 8, fungsi: 'Berpakaian (memakai baju)', keterangan: 'Sebagian dibantu (mis: kancing)', skor: 1 },
  { no: 9, fungsi: 'Naik-turun tangga', keterangan: 'Butuh pertolongan', skor: 1 },
  { no: 10, fungsi: 'Mandi', keterangan: 'Mandiri', skor: 1 }
];

export const INITIAL_ANALISA_DATA_RANAP: RanapAnalisaDataItem[] = [
  {
    no: 1,
    symptom: '- Pasien tampak pucat di ujung-ujung jari dan bibir\n- Pasien teraba dingin di ekstremitas atas dan bawah\n- Nadi: 60 x/menit\n- TD: 95 / 60 mmHg\n- Pasien mengatakan lemas sejak masuk RS\n- Keluarga mengatakan kebutuhan pasien dibantu oleh keluarga',
    etiology: 'Sumbatan di pembuluh darah jantung/otak -> Sirkulasi terhambat -> Kekurangan nutrisi (darah + oksigen) -> Fungsi organ menurun -> Tekanan darah dan nadi melemah -> Gangguan perfusi jaringan',
    problem: 'Perfusi perifer tidak efektif'
  },
  {
    no: 2,
    symptom: '- Pasien mengeluh lemas saat mencoba berjalan ke kamar mandi\n- Merasa cepat lelah setelah beraktivitas ringan\n- Terpasang infus dan kateter urine',
    etiology: 'Tirah baring pasca serangan akut, kelemahan neuromuskular',
    problem: 'Intoleransi Aktivitas'
  }
];

export const INITIAL_DIAGNOSA_RANAP: RanapDiagnosaItem[] = [
  {
    no: 1,
    diagnosa: 'Perfusi perifer tidak efektif berhubungan dengan gangguan sirkulasi perifer ditandai dengan asien tampak pucat di ujung-ujung jari dan bibir, akral dingin, nadi 60 x/menit, TD 95/60 mmHg, pasien lemas.',
    namaJelas: 'Ns. Fitriani, S.Kep'
  },
  {
    no: 2,
    diagnosa: 'Intoleransi Aktivitas berhubungan dengan ketidakseimbangan antara suplai dan kebutuhan oksigen ditandai dengan mengeluh lemas setelah beraktivitas, tirah baring.',
    namaJelas: 'Ns. Fitriani, S.Kep'
  }
];

export const INITIAL_INTERVENSI_RANAP: RanapIntervensiItem[] = [
  {
    tgl: new Date().toISOString().substring(0, 10),
    diagnosa: 'Perfusi perifer tidak efektif (Data Subyektif & Obyektif: pucat, akral dingin, TD 95/60 mmHg)',
    tujuanKriteria: 'Setelah dilakukan tindakan keperawatan selama 3 x 24 jam, diharapkan perfusi perifer efektif dengan kriteria hasil:\n- Akral dan bibir pasien tidak terlihat pucat\n- Akral pasien teraba hangat\n- Nadi: 60-80 x/menit\n- TD: 120 / 80 mmHg\n- Pasien mengatakan sudah tidak lemas\n- Pasien mampu melakukan aktivitas',
    intervensi: 'Kewenangan Perawat / Mandiri (10 Intervensi):\n1. Periksa sirkulasi perifer (nadi perifer, edema, pengisian kapiler, warna, suhu)\n2. Identifikasi faktor risiko gangguan sirkulasi\n3. Monitor panas, kemerahan, nyeri atau bengkak pada ekstremitas\n4. Lakukan hidrasi cairan yang adekuat\n5. Hindari penekanan dan pemasangan torniket pada area yang cedera\n6. Anjurkan berhenti merokok\n7. Anjurkan berolahraga rutin secara bertahap\n8. Ajarkan program diet untuk memperbaiki sirkulasi\n9. Lakukan pencegahan infeksi pada area perifer\n10. Atur posisi semi-fowler atau elevasi bila diindikasikan\n\nKolaborasi (5 Intervensi):\n1. Kolaborasi pemberian obat antiplatelet / antikoagulan\n2. Kolaborasi terapi cairan intravena kristaloid\n3. Kolaborasi pemeriksaan laboratorium serial darah lengkap dan elektrolit\n4. Kolaborasi konsul dokter spesialis jantung/penyakit dalam\n5. Kolaborasi ahli gizi untuk pengaturan diet rendah garam & kolesterol',
    rasional: 'Meningkatkan venous return dan perfusi oksigen ke jaringan perifer tanpa meningkatkan beban preload/afterload jantung secara mendadak.',
    ttdNama: 'Ns. Fitriani, S.Kep'
  }
];

export const INITIAL_IMPLEMENTASI_RANAP: RanapImplementasiItem[] = [
  {
    tanggal: new Date().toISOString().substring(0, 10),
    diagnosa: 'Perfusi perifer tidak efektif',
    waktu: '08:30',
    tindakan: '1. Mengobservasi sirkulasi perifer: akral mulai hangat, CRT < 2 detik, nadi radialis teraba kuat 76 x/menit, TD 118/76 mmHg.\n2. Mengatur posisi semi-fowler 30 derajat.\n3. Memberikan terapi injeksi sesuai advice dokter.\n4. Menganjurkan pasien untuk latihan gerak sendi aktif di tempat tidur.',
    namaJelas: 'Ns. Fitriani, S.Kep',
    evaluasiSOAP: {
      s: 'Pasien mengatakan badan terasa lebih segar dan rasa dingin di ujung jari sudah jauh berkurang.',
      o: 'Akral hangat, bibir tidak pucat, TD 120/78 mmHg, HR 78 x/menit reguler, SpO2 99% on nasal kanul 3 lpm.',
      a: 'Perfusi perifer membaik (Tujuan tercapai sebagian).',
      p: 'Lanjutkan intervensi mandiri dan kolaborasi terapi cairan serta obat per oral.'
    }
  }
];

export interface RanapPemeriksaanFisikDetail {
  // Rambut & Kebersihan Kepala
  warnaRambut: string;
  keadaanRambut: string;
  kulitKepala: string[];
  benjolanKepala: string;

  // Mata
  visus: string;
  fungsiPenglihatan: string;
  sclera: string;
  pupilBentuk: string;
  pupilReaksi: string;
  konjungtiva: string;
  kacamata: string;
  kacamataUkuran: string;
  mataKelainanBentuk: string;

  // Hidung
  fungsiPenciuman: string;
  polip: string;
  hidungPerdarahan: string;
  hidungPerdarahanJumlah: string;
  hidungPeradangan: string;
  hidungKelainanBentuk: string;

  // Telinga
  serumen: string;
  serumenKet: string;
  telingaCairan: string;
  telingaPeradangan: string;
  alatBantuDengar: string;
  fungsiPendengaran: string;
  telingaKelainanBentuk: string;

  // Mulut & Tenggorokan
  ronggaMulut: string[];
  lidah: string[];
  tonsil: string;
  keadaanGigi: string[];
  fungsiPengecapan: string;
  gangguanMenelan: string;
  mulutKesulitanBicara: string;

  // Leher
  kelenjarThyroid: string[];
  tvj: string;

  // Pernapasan / Thorax
  obstruksiJalanNafas: string;
  obstruksiPenyebab: string;
  sesakNafas: string;
  alatBantuNafas: string;
  alatBantuNafasKet: string;
  batuk: string;
  slem: string;
  bentukDada: string;
  nafasCupingHidung: string;
  retraksiDada: string[];
  krepitasi: string;
  krepitasiArea: string;
  chestTube: string;
  chestTubeJumlah: string;
  chestTubeJenis: string;
  chestTubeWarna: string;
  bunyiNafas: string;
  bunyiNafasKet: string;

  // Kardiovaskuler / Thorax
  kardioRiwAlat: string;
  kardioRiwAlatKet: string;
  kardioKulit: string[];
  kardioTemperatur: string[];
  iktusCordis: string[];
  batasJantung: string;
  bunyiJantung: string;
  bunyiJantungKet: string;
  iramaJantung: string;
  crt: string;
  akral: string;
  kardioEdema: string;
  nyeriDada: string;
  kardioSianosis: string;

  // Sistem Gastrointestinal
  makanCara: string[];
  makanFrekuensi: string;
  refleksMenelan: string;
  refleksMengunyah: string;
  abdomenBentuk: string[];
  abdomenNyeri: string;
  abdomenNyeriArea: string;
  bisingUsus: string;
  massaAbdomen: string;
  massaAbdomenArea: string;
  abdomenStoma: string;
  drain: string;
  drainJumlah: string;
  drainWarna: string;

  // Sistem Muskuloskeletal
  fraktur: string;
  frakturArea: string;
  mobilitas: string;
  muskuloEdema: string;
  laserasi: string;
  laserasiArea: string;
  abrasi: string;
  abrasiArea: string;
  dekubitus: string;
  dekubitusArea: string;
  lukaBakar: string;
  lukaBakarArea: string;
  dvt: string;
  dvtArea: string;
  dropFoot: string;
  dropFootArea: string;
  kekuatanOtotKananAtas: string;
  kekuatanOtotKiriAtas: string;
  kekuatanOtotKananBawah: string;
  kekuatanOtotKiriBawah: string;
  refleksBisep: string;
  refleksTrisep: string;
  refleksBrakioradialis: string;
  refleksPatella: string;
  refleksAchiles: string;
  refleksBabinski: string;

  // Sistem Neurologi
  neuroKesulitanBicara: string;
  kelemahanAlatGerak: string;
  terpasangEvd: string;
  evdArea: string;
  evdJumlah: string;
  evdWarna: string;
  tremor: string;

  // Sistem Urogenital
  perubahanPolaBak: string;
  ginjal: string[];
  uroAlatBantu: string;
  uroAlatBantuKet: string;
  uroStoma: string;

  // Sistem Integumen
  integumenWarna: string[];
  integumenLuka: string;
  integumenLukaArea: string;
  integumenBenjolan: string;
  integumenBenjolanArea: string;
  integumenBenjolanUkuran: string;
  integumenSuhu: string;
  turgorKulit: string;
  kelembaban: string;
  sensasi: string;
}

export const INITIAL_PEMERIKSAAN_FISIK_DETAIL: RanapPemeriksaanFisikDetail = {
  warnaRambut: 'Hitam beruban',
  keadaanRambut: 'tumbuh subur',
  kulitKepala: ['Bersih'],
  benjolanKepala: 'Tidak',

  visus: '6/6 dengan kacamata baca',
  fungsiPenglihatan: 'Jelas',
  sclera: 'Tidak ikterik',
  pupilBentuk: 'Isokor',
  pupilReaksi: 'Bereaksi terhadap cahaya',
  konjungtiva: 'Tidak anemis',
  kacamata: 'Ya',
  kacamataUkuran: '+1.50 D',
  mataKelainanBentuk: 'Tidak ada',

  fungsiPenciuman: 'Normal',
  polip: 'Tidak ada',
  hidungPerdarahan: 'Tidak ada',
  hidungPerdarahanJumlah: '-',
  hidungPeradangan: 'Tidak ada',
  hidungKelainanBentuk: 'Septum di tengah simetris',

  serumen: 'Ada',
  serumenKet: 'minimal',
  telingaCairan: 'Tidak ada',
  telingaPeradangan: 'Tidak ada',
  alatBantuDengar: 'Tidak ada',
  fungsiPendengaran: 'Baik bilateral',
  telingaKelainanBentuk: 'Tidak ada',

  ronggaMulut: ['Bersih dan tidak ada kelainan'],
  lidah: ['Bersih tidak ada kelainan'],
  tonsil: 'Tidak bengkak',
  keadaanGigi: ['Caries'],
  fungsiPengecapan: 'Baik',
  gangguanMenelan: 'Tidak ada',
  mulutKesulitanBicara: 'Tidak ada',

  kelenjarThyroid: ['Tidak ada pembengkakan / nyeri tekan'],
  tvj: 'Normal',

  obstruksiJalanNafas: 'Tidak',
  obstruksiPenyebab: '-',
  sesakNafas: 'Ya',
  alatBantuNafas: 'Ya',
  alatBantuNafasKet: 'Nasal kanul 3 lpm',
  batuk: 'Tidak',
  slem: 'Tidak',
  bentukDada: 'Nomochest',
  nafasCupingHidung: 'Tidak',
  retraksiDada: ['Tidak ada'],
  krepitasi: 'Tidak',
  krepitasiArea: '-',
  chestTube: 'Tidak',
  chestTubeJumlah: '-',
  chestTubeJenis: '-',
  chestTubeWarna: '-',
  bunyiNafas: 'Normal',
  bunyiNafasKet: 'Wheezing/rales/ronchi',

  kardioRiwAlat: 'Tidak',
  kardioRiwAlatKet: '-',
  kardioKulit: ['Tidak ada masalah'],
  kardioTemperatur: ['Hangat'],
  iktusCordis: ['Iktus Kordis Teraba di ICS V LMCS'],
  batasJantung: 'Normal',
  bunyiJantung: 'Normal',
  bunyiJantungKet: 'Murmur/Galop S3 / S4',
  iramaJantung: 'Reguler',
  crt: '<2 dtk',
  akral: 'Hangat',
  kardioEdema: 'Tidak',
  nyeriDada: 'Ya',
  kardioSianosis: 'Tidak',

  makanCara: ['Oral'],
  makanFrekuensi: '3x sehari',
  refleksMenelan: 'Baik',
  refleksMengunyah: 'Baik',
  abdomenBentuk: ['Bentuk', 'Datar'],
  abdomenNyeri: 'Ya',
  abdomenNyeriArea: 'Epigastrium ringan',
  bisingUsus: '10 x/mnt',
  massaAbdomen: 'Tidak',
  massaAbdomenArea: '-',
  abdomenStoma: 'Tidak',
  drain: 'Tidak',
  drainJumlah: '-',
  drainWarna: '-',

  fraktur: 'Tidak',
  frakturArea: '-',
  mobilitas: 'Dibantu',
  muskuloEdema: 'Tidak',
  laserasi: 'Tidak',
  laserasiArea: '-',
  abrasi: 'Tidak',
  abrasiArea: '-',
  dekubitus: 'Tidak',
  dekubitusArea: '-',
  lukaBakar: 'Tidak',
  lukaBakarArea: '-',
  dvt: 'Tidak',
  dvtArea: '-',
  dropFoot: 'Tidak',
  dropFootArea: '-',
  kekuatanOtotKananAtas: '5',
  kekuatanOtotKiriAtas: '5',
  kekuatanOtotKananBawah: '5',
  kekuatanOtotKiriBawah: '5',
  refleksBisep: 'Ada',
  refleksTrisep: 'Ada',
  refleksBrakioradialis: 'Ada',
  refleksPatella: 'Ada',
  refleksAchiles: 'Ada',
  refleksBabinski: 'Negatif',

  neuroKesulitanBicara: 'Tidak',
  kelemahanAlatGerak: 'Tidak',
  terpasangEvd: 'Tidak',
  evdArea: '-',
  evdJumlah: '-',
  evdWarna: '-',
  tremor: 'Tidak',

  perubahanPolaBak: 'Tidak',
  ginjal: ['Tidak teraba', 'Tidak nyeri'],
  uroAlatBantu: 'Ya',
  uroAlatBantuKet: 'Foley Kateter No. 16',
  uroStoma: 'Tidak',

  integumenWarna: ['Tidak ada masalah'],
  integumenLuka: 'Tidak',
  integumenLukaArea: '-',
  integumenBenjolan: 'Tidak',
  integumenBenjolanArea: '-',
  integumenBenjolanUkuran: '-',
  integumenSuhu: 'Hangat',
  turgorKulit: 'Elastis',
  kelembaban: 'Lembab normal',
  sensasi: 'Baik bilateral'
};

export const EMPTY_PEMERIKSAAN_FISIK_DETAIL: RanapPemeriksaanFisikDetail = {
  warnaRambut: '',
  keadaanRambut: '',
  kulitKepala: [],
  benjolanKepala: '',

  visus: '',
  fungsiPenglihatan: '',
  sclera: '',
  pupilBentuk: '',
  pupilReaksi: '',
  konjungtiva: '',
  kacamata: '',
  kacamataUkuran: '',
  mataKelainanBentuk: '',

  fungsiPenciuman: '',
  polip: '',
  hidungPerdarahan: '',
  hidungPerdarahanJumlah: '',
  hidungPeradangan: '',
  hidungKelainanBentuk: '',

  serumen: '',
  serumenKet: '',
  telingaCairan: '',
  telingaPeradangan: '',
  alatBantuDengar: '',
  fungsiPendengaran: '',
  telingaKelainanBentuk: '',

  ronggaMulut: [],
  lidah: [],
  tonsil: '',
  keadaanGigi: [],
  fungsiPengecapan: '',
  gangguanMenelan: '',
  mulutKesulitanBicara: '',

  kelenjarThyroid: [],
  tvj: '',

  obstruksiJalanNafas: '',
  obstruksiPenyebab: '',
  sesakNafas: '',
  alatBantuNafas: '',
  alatBantuNafasKet: '',
  batuk: '',
  slem: '',
  bentukDada: '',
  nafasCupingHidung: '',
  retraksiDada: [],
  krepitasi: '',
  krepitasiArea: '',
  chestTube: '',
  chestTubeJumlah: '',
  chestTubeJenis: '',
  chestTubeWarna: '',
  bunyiNafas: '',
  bunyiNafasKet: '',

  kardioRiwAlat: '',
  kardioRiwAlatKet: '',
  kardioKulit: [],
  kardioTemperatur: [],
  iktusCordis: [],
  batasJantung: '',
  bunyiJantung: '',
  bunyiJantungKet: '',
  iramaJantung: '',
  crt: '',
  akral: '',
  kardioEdema: '',
  nyeriDada: '',
  kardioSianosis: '',

  makanCara: [],
  makanFrekuensi: '',
  refleksMenelan: '',
  refleksMengunyah: '',
  abdomenBentuk: [],
  abdomenNyeri: '',
  abdomenNyeriArea: '',
  bisingUsus: '',
  massaAbdomen: '',
  massaAbdomenArea: '',
  abdomenStoma: '',
  drain: '',
  drainJumlah: '',
  drainWarna: '',

  fraktur: '',
  frakturArea: '',
  mobilitas: '',
  muskuloEdema: '',
  laserasi: '',
  laserasiArea: '',
  abrasi: '',
  abrasiArea: '',
  dekubitus: '',
  dekubitusArea: '',
  lukaBakar: '',
  lukaBakarArea: '',
  dvt: '',
  dvtArea: '',
  dropFoot: '',
  dropFootArea: '',
  kekuatanOtotKananAtas: '',
  kekuatanOtotKiriAtas: '',
  kekuatanOtotKananBawah: '',
  kekuatanOtotKiriBawah: '',
  refleksBisep: '',
  refleksTrisep: '',
  refleksBrakioradialis: '',
  refleksPatella: '',
  refleksAchiles: '',
  refleksBabinski: '',

  neuroKesulitanBicara: '',
  kelemahanAlatGerak: '',
  terpasangEvd: '',
  evdArea: '',
  evdJumlah: '',
  evdWarna: '',
  tremor: '',

  perubahanPolaBak: '',
  ginjal: [],
  uroAlatBantu: '',
  uroAlatBantuKet: '',
  uroStoma: '',

  integumenWarna: [],
  integumenLuka: '',
  integumenLukaArea: '',
  integumenBenjolan: '',
  integumenBenjolanArea: '',
  integumenBenjolanUkuran: '',
  integumenSuhu: '',
  turgorKulit: '',
  kelembaban: '',
  sensasi: ''
};


