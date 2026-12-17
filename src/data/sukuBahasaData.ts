// Master referensi Suku, Bahasa, dan Metadata Identitas KMK 1423 (HK.01.07/MENKES/1423/2022)

export const MASTER_SUKU_INDONESIA: string[] = [
  'Jawa',
  'Sunda',
  'Betawi',
  'Batak',
  'Minangkabau',
  'Melayu',
  'Madura',
  'Bugis',
  'Makassar',
  'Banjar',
  'Bali',
  'Sasak',
  'Aceh',
  'Dayak',
  'Palembang',
  'Lampung',
  'Banten',
  'Toraja',
  'Minahasa',
  'Gorontalo',
  'Ambon / Maluku',
  'Papua',
  'Tionghoa',
  'Arab',
  'India'
];

export const MASTER_BAHASA_PASIEN: string[] = [
  'Bahasa Indonesia',
  'Indonesia & Jawa',
  'Indonesia & Sunda',
  'Indonesia & Betawi',
  'Indonesia & Batak',
  'Indonesia & Minangkabau',
  'Indonesia & Melayu',
  'Indonesia & Madura',
  'Indonesia & Bugis',
  'Indonesia & Makassar',
  'Indonesia & Banjar',
  'Indonesia & Bali',
  'Indonesia & Sasak',
  'Indonesia & Aceh',
  'Indonesia & Dayak',
  'Indonesia & Papua',
  'Indonesia & Inggris',
  'Bahasa Inggris',
  'Mandarin'
];

export const KMK_AGAMA_OPTIONS = [
  { value: 'Islam', label: '1: Islam' },
  { value: 'Kristen (Protestan)', label: '2: Kristen (Protestan)' },
  { value: 'Katolik', label: '3: Katolik' },
  { value: 'Hindu', label: '4: Hindu' },
  { value: 'Budha', label: '5: Budha' },
  { value: 'Khonghucu', label: '6: Khonghucu' },
  { value: 'Penghayat', label: '7: Penghayat' },
  { value: 'Lain-lain', label: '8: Lain-lain (Ketik Manual)' }
];

export const KMK_PENDIDIKAN_OPTIONS = [
  { value: '0: Tidak sekolah', label: '0: Tidak sekolah' },
  { value: '1: SD', label: '1: SD' },
  { value: '2: SLTP sederajat', label: '2: SLTP sederajat' },
  { value: '3: SLTA sederajat', label: '3: SLTA sederajat' },
  { value: '4: D1-D3 sederajat', label: '4: D1-D3 sederajat' },
  { value: '5: D4', label: '5: D4' },
  { value: '6: S1', label: '6: S1' },
  { value: '7: S2', label: '7: S2' },
  { value: '8: S3', label: '8: S3' }
];

export const KMK_PEKERJAAN_OPTIONS = [
  { value: '0: Tidak bekerja', label: '0: Tidak bekerja' },
  { value: '1: PNS', label: '1: PNS' },
  { value: '2: TNI/POLRI', label: '2: TNI/POLRI' },
  { value: '3: BUMN', label: '3: BUMN' },
  { value: '4: Pegawai Swasta/Wirausaha', label: '4: Pegawai Swasta / Wirausaha' },
  { value: '5: Lain-lain', label: '5: Lain-lain (Ketik Manual)' }
];

export const KMK_STATUS_PERNIKAHAN_OPTIONS = [
  { value: '1: Belum Kawin', label: '1: Belum Kawin' },
  { value: '2: Kawin', label: '2: Kawin' },
  { value: '3: Cerai Hidup', label: '3: Cerai Hidup' },
  { value: '4: Cerai Mati', label: '4: Cerai Mati' }
];

export const KMK_PERKIRAAN_UMUR_OPTIONS = [
  { value: '1: 0 - 5 Tahun', label: '1: 0 - 5 Tahun' },
  { value: '2: 6 - 11 Tahun', label: '2: 6 - 11 Tahun' },
  { value: '3: 12 - 17 Tahun', label: '3: 12 - 17 Tahun' },
  { value: '4: 18 - 40 Tahun', label: '4: 18 - 40 Tahun' },
  { value: '5: 41 - 65 Tahun', label: '5: 41 - 65 Tahun' },
  { value: '6: > 65 Tahun', label: '6: > 65 Tahun' }
];

export const KMK_HUBUNGAN_PJ_OPTIONS = [
  { value: 'Diri Sendiri', label: '1: Diri Sendiri' },
  { value: 'Orang Tua', label: '2: Orang Tua' },
  { value: 'Anak', label: '3: Anak' },
  { value: 'Suami/Istri', label: '4: Suami / Istri' },
  { value: 'Kerabat/Saudara', label: '5: Kerabat / Saudara' },
  { value: 'Lain-lain', label: '6: Lain-lain (Ketik Manual)' }
];

const REGION_KEYWORDS_TO_SUKU: Array<{ keywords: string[]; suku: string }> = [
  { keywords: ['bangkalan', 'sampang', 'pamekasan', 'sumenep', 'madura'], suku: 'Madura' },
  { keywords: ['dki jakarta', 'jakarta'], suku: 'Betawi' },
  { keywords: ['jawa barat', 'bandung', 'bogor', 'depok', 'bekasi', 'tasikmalaya', 'garut', 'cianjur', 'sukabumi', 'cimahi', 'purwakarta', 'subang', 'karawang', 'sumedang', 'majalengka', 'kuningan', 'ciamis', 'banjar patroman', 'pangandaran', 'cirebon'], suku: 'Sunda' },
  { keywords: ['banten', 'serang', 'cilegon', 'pandeglang', 'lebak', 'tangerang'], suku: 'Banten' },
  { keywords: ['jawa tengah', 'di yogyakarta', 'yogyakarta', 'jogja', 'semarang', 'surakarta', 'solo', 'magelang', 'pekalongan', 'tegal', 'salatiga', 'purwokerto', 'banyumas', 'kebumen', 'purworejo', 'klaten', 'boyolali', 'sukoharjo', 'wonogiri', 'karanganyar', 'sragen', 'kudus', 'jepara', 'pati', 'demak', 'cilacap', 'brebes', 'sleman', 'bantul', 'kulon progo', 'gunungkidul'], suku: 'Jawa' },
  { keywords: ['jawa timur', 'surabaya', 'malang', 'sidoarjo', 'gresik', 'mojokerto', 'kediri', 'blitar', 'madiun', 'pasuruan', 'probolinggo', 'jember', 'banyuwangi', 'lamongan', 'bojonegoro', 'tuban', 'nganjuk', 'tulungagung', 'trenggalek', 'ponorogo', 'pacitan', 'ngawi', 'magetan', 'lumajang', 'bondowoso', 'situbondo', 'batu'], suku: 'Jawa' },
  { keywords: ['bali', 'denpasar', 'badung', 'gianyar', 'tabanan', 'buleleng', 'klungkung', 'bangli', 'karangasem', 'jembrana'], suku: 'Bali' },
  { keywords: ['sumatera utara', 'medan', 'pematangsiantar', 'sibolga', 'tapanuli', 'karo', 'samosir', 'toba', 'dairi', 'pakpak', 'nias', 'binjai', 'tebing tinggi', 'padangsidimpuan'], suku: 'Batak' },
  { keywords: ['sumatera barat', 'padang', 'bukittinggi', 'payakumbuh', 'solok', 'pariaman', 'sawahlunto', 'agam', 'tanah datar', 'padang panjang'], suku: 'Minangkabau' },
  { keywords: ['aceh', 'banda aceh', 'lhokseumawe', 'sabang', 'langsa', 'subulussalam', 'meulaboh'], suku: 'Aceh' },
  { keywords: ['riau', 'kepulauan riau', 'pekanbaru', 'batam', 'tanjungpinang', 'dumai', 'bintan', 'karimun', 'siak', 'bengkalis', 'jambi', 'bangka belitung', 'pangkalpinang'], suku: 'Melayu' },
  { keywords: ['sumatera selatan', 'palembang', 'lubuklinggau', 'prabumulih', 'pagar alam', 'bengkulu'], suku: 'Palembang' },
  { keywords: ['lampung', 'bandar lampung', 'metro'], suku: 'Lampung' },
  { keywords: ['kalimantan selatan', 'banjarmasin', 'banjarbaru', 'martapura'], suku: 'Banjar' },
  { keywords: ['kalimantan barat', 'kalimantan tengah', 'kalimantan timur', 'kalimantan utara', 'pontianak', 'singkawang', 'palangkaraya', 'samarinda', 'balikpapan', 'bontang', 'tarakan'], suku: 'Dayak' },
  { keywords: ['toraja', 'tana toraja', 'toraja utara'], suku: 'Toraja' },
  { keywords: ['makassar', 'gowa', 'takalar', 'jeneponto', 'bantaeng'], suku: 'Makassar' },
  { keywords: ['sulawesi selatan', 'parepare', 'palopo', 'bone', 'wajo', 'soppeng', 'sinjai', 'pinrang', 'bulukumba', 'sulawesi barat', 'sulawesi tenggara', 'kendari', 'bau-bau'], suku: 'Bugis' },
  { keywords: ['sulawesi utara', 'manado', 'tomohon', 'bitung', 'minahasa'], suku: 'Minahasa' },
  { keywords: ['gorontalo'], suku: 'Gorontalo' },
  { keywords: ['nusa tenggara barat', 'mataram', 'lombok'], suku: 'Sasak' },
  { keywords: ['maluku', 'ambon', 'ternate', 'tidore'], suku: 'Ambon / Maluku' },
  { keywords: ['papua', 'jayapura', 'sorong', 'merauke', 'timika', 'manokwari', 'biak', 'nabire'], suku: 'Papua' }
];

export function inferSukuFromRegion(
  provinsi?: string,
  kabupaten?: string,
  tempatLahir?: string
): { suku: string; source: string } | null {
  const candidates = [
    { val: kabupaten, label: 'Kota/Kabupaten' },
    { val: tempatLahir, label: 'Tempat Lahir' },
    { val: provinsi, label: 'Provinsi' }
  ];

  for (const cand of candidates) {
    const text = (cand.val || '').trim().toLowerCase();
    if (!text) continue;
    for (const rule of REGION_KEYWORDS_TO_SUKU) {
      if (rule.keywords.some(kw => text.includes(kw))) {
        return { suku: rule.suku, source: `${cand.label}: ${cand.val}` };
      }
    }
  }

  return null;
}

export function inferBahasaFromSuku(suku: string): string {
  const s = (suku || '').trim().toLowerCase();
  if (!s) return 'Bahasa Indonesia';
  const match = MASTER_BAHASA_PASIEN.find(b => b.toLowerCase().includes(`& ${s}`));
  if (match) return match;
  if (s.includes('ambon') || s.includes('toraja') || s.includes('minahasa') || s.includes('lampung') || s.includes('palembang') || s.includes('banten')) {
    return 'Bahasa Indonesia';
  }
  return 'Bahasa Indonesia';
}

export function normalizeAgama(val?: string): string {
  if (!val) return 'Islam';
  const lower = val.toLowerCase();
  if (lower.includes('protestan') || lower === 'kristen') return 'Kristen (Protestan)';
  if (lower.includes('buddha') || lower.includes('budha')) return 'Budha';
  if (lower.includes('konghucu') || lower.includes('khonghucu')) return 'Khonghucu';
  const found = KMK_AGAMA_OPTIONS.find(o => o.value.toLowerCase() === lower);
  return found ? found.value : 'Lain-lain';
}

export function normalizeStatusPernikahan(val?: string): string {
  if (!val) return '1: Belum Kawin';
  const lower = val.toLowerCase();
  if (lower.includes('belum')) return '1: Belum Kawin';
  if (lower.includes('cerai hidup')) return '3: Cerai Hidup';
  if (lower.includes('cerai mati')) return '4: Cerai Mati';
  if (lower.includes('kawin') || lower.includes('menikah')) return '2: Kawin';
  return '1: Belum Kawin';
}

export function normalizePendidikan(val?: string): string {
  if (!val) return '3: SLTA sederajat';
  const lower = val.toLowerCase();
  if (lower.includes('tidak sekolah') || lower.startsWith('0')) return '0: Tidak sekolah';
  if (lower.includes('sd') && !lower.includes('sltp') && !lower.includes('slta') && !lower.includes('sederajat')) return '1: SD';
  if (lower.includes('sltp') || lower.includes('smp')) return '2: SLTP sederajat';
  if (lower.includes('slta') || lower.includes('sma') || lower.includes('smk')) return '3: SLTA sederajat';
  if (lower.includes('d1') || lower.includes('d2') || lower.includes('d3') || lower.includes('akademi')) return '4: D1-D3 sederajat';
  if (lower.includes('d4')) return '5: D4';
  if (lower.includes('s1') || lower.includes('sarjana')) return '6: S1';
  if (lower.includes('s2') || lower.includes('magister')) return '7: S2';
  if (lower.includes('s3') || lower.includes('doktor')) return '8: S3';
  const found = KMK_PENDIDIKAN_OPTIONS.find(o => o.value.toLowerCase() === lower);
  return found ? found.value : '3: SLTA sederajat';
}

export function normalizePekerjaan(val?: string): { option: string; custom: string } {
  if (!val) return { option: '4: Pegawai Swasta/Wirausaha', custom: '' };
  const lower = val.toLowerCase();
  if (lower.includes('tidak bekerja') || lower.startsWith('0')) return { option: '0: Tidak bekerja', custom: '' };
  if (lower.includes('pns') || lower.includes('asn') || lower.startsWith('1')) return { option: '1: PNS', custom: '' };
  if (lower.includes('tni') || lower.includes('polri') || lower.startsWith('2')) return { option: '2: TNI/POLRI', custom: '' };
  if (lower.includes('bumn') || lower.startsWith('3')) return { option: '3: BUMN', custom: '' };
  if (lower.includes('swasta') || lower.includes('wirausaha') || lower.includes('wiraswasta') || lower.startsWith('4')) {
    return { option: '4: Pegawai Swasta/Wirausaha', custom: '' };
  }
  if (lower === '5: lain-lain') return { option: '5: Lain-lain', custom: '' };
  return { option: '5: Lain-lain', custom: val };
}
