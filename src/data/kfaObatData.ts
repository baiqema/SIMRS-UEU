export interface KfaObatItem {
  id: string;
  kfaCode: string;
  namaObat: string;
  zatAktif: string;
  bentukSediaan: string;
  kekuatan: string;
  rute: 'Oral' | 'Injeksi IV' | 'Injeksi IM' | 'Sublingual' | 'Inhalasi' | 'Topikal' | 'Infus IV';
  defaultSigna: string;
  satuan: string;
  kategori: string;
}

export const KFA_KEMENKES_OBAT_CATALOG: KfaObatItem[] = [
  {
    id: 'KFA-001',
    kfaCode: '92000101',
    namaObat: 'Amlodipine 5 mg Tablet',
    zatAktif: 'Amlodipine Besylate',
    bentukSediaan: 'Tablet',
    kekuatan: '5 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet (pagi)',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antihipertensi'
  },
  {
    id: 'KFA-002',
    kfaCode: '92000102',
    namaObat: 'Amlodipine 10 mg Tablet',
    zatAktif: 'Amlodipine Besylate',
    bentukSediaan: 'Tablet',
    kekuatan: '10 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet (malam)',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antihipertensi'
  },
  {
    id: 'KFA-003',
    kfaCode: '92000108',
    namaObat: 'Captopril 12.5 mg Tablet',
    zatAktif: 'Captopril',
    bentukSediaan: 'Tablet',
    kekuatan: '12.5 mg',
    rute: 'Oral',
    defaultSigna: '2 x sehari 1 tablet ac',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antihipertensi'
  },
  {
    id: 'KFA-004',
    kfaCode: '92000109',
    namaObat: 'Captopril 25 mg Tablet',
    zatAktif: 'Captopril',
    bentukSediaan: 'Tablet',
    kekuatan: '25 mg',
    rute: 'Oral',
    defaultSigna: '2 x sehari 1 tablet ac',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antihipertensi'
  },
  {
    id: 'KFA-005',
    kfaCode: '92000114',
    namaObat: 'Candesartan Cilexetil 8 mg Tablet',
    zatAktif: 'Candesartan Cilexetil',
    bentukSediaan: 'Tablet',
    kekuatan: '8 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antihipertensi'
  },
  {
    id: 'KFA-006',
    kfaCode: '92000118',
    namaObat: 'Bisoprolol Fumarate 2.5 mg Tablet',
    zatAktif: 'Bisoprolol Fumarate',
    bentukSediaan: 'Tablet Salut Selaput',
    kekuatan: '2.5 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet (pagi)',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Beta Blocker'
  },
  {
    id: 'KFA-007',
    kfaCode: '92000125',
    namaObat: 'Clopidogrel 75 mg Tablet',
    zatAktif: 'Clopidogrel Bisulfate',
    bentukSediaan: 'Tablet Salut Selaput',
    kekuatan: '75 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet pc',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antiplatelet'
  },
  {
    id: 'KFA-008',
    kfaCode: '92000129',
    namaObat: 'Asam Asetilsalisilat (Aspirin) 80 mg Tablet',
    zatAktif: 'Acetylsalicylic Acid',
    bentukSediaan: 'Tablet Salut Enterik',
    kekuatan: '80 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet pc',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antiplatelet'
  },
  {
    id: 'KFA-009',
    kfaCode: '92000134',
    namaObat: 'Isosorbide Dinitrate (ISDN) 5 mg Tablet Sublingual',
    zatAktif: 'Isosorbide Dinitrate',
    bentukSediaan: 'Tablet Sublingual',
    kekuatan: '5 mg',
    rute: 'Sublingual',
    defaultSigna: '1 tablet sublingual bila nyeri dada (PRN)',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Antiangina'
  },
  {
    id: 'KFA-010',
    kfaCode: '92000142',
    namaObat: 'Atorvastatin 20 mg Tablet',
    zatAktif: 'Atorvastatin Calcium',
    bentukSediaan: 'Tablet Salut Selaput',
    kekuatan: '20 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet (malam)',
    satuan: 'Tablet',
    kategori: 'Dislipidemia / Statin'
  },
  {
    id: 'KFA-011',
    kfaCode: '92000145',
    namaObat: 'Simvastatin 20 mg Tablet',
    zatAktif: 'Simvastatin',
    bentukSediaan: 'Tablet Salut Selaput',
    kekuatan: '20 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet (malam)',
    satuan: 'Tablet',
    kategori: 'Dislipidemia / Statin'
  },
  {
    id: 'KFA-012',
    kfaCode: '92000150',
    namaObat: 'Furosemide 40 mg Tablet',
    zatAktif: 'Furosemide',
    bentukSediaan: 'Tablet',
    kekuatan: '40 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet (pagi)',
    satuan: 'Tablet',
    kategori: 'Kardiovaskular / Diuretik'
  },
  {
    id: 'KFA-013',
    kfaCode: '92000201',
    namaObat: 'Paracetamol 500 mg Tablet',
    zatAktif: 'Paracetamol',
    bentukSediaan: 'Tablet',
    kekuatan: '500 mg',
    rute: 'Oral',
    defaultSigna: '3 x sehari 1 tablet bila demam/nyeri',
    satuan: 'Tablet',
    kategori: 'Analgetik & Antipiretik'
  },
  {
    id: 'KFA-014',
    kfaCode: '92000204',
    namaObat: 'Paracetamol 1000 mg / 100 mL Infus IV',
    zatAktif: 'Paracetamol',
    bentukSediaan: 'Larutan Infus',
    kekuatan: '10 mg/mL',
    rute: 'Infus IV',
    defaultSigna: '3 x sehari 1 botol infus IV habis dalam 15 menit',
    satuan: 'Botol',
    kategori: 'Analgetik & Antipiretik'
  },
  {
    id: 'KFA-015',
    kfaCode: '92000210',
    namaObat: 'Ibuprofen 400 mg Tablet',
    zatAktif: 'Ibuprofen',
    bentukSediaan: 'Tablet Salut Selaput',
    kekuatan: '400 mg',
    rute: 'Oral',
    defaultSigna: '3 x sehari 1 tablet pc',
    satuan: 'Tablet',
    kategori: 'OAINS / Antiinflamasi'
  },
  {
    id: 'KFA-016',
    kfaCode: '92000215',
    namaObat: 'Asam Mefenamat 500 mg Kaplet',
    zatAktif: 'Mefenamic Acid',
    bentukSediaan: 'Kaplet Salut Selaput',
    kekuatan: '500 mg',
    rute: 'Oral',
    defaultSigna: '3 x sehari 1 kaplet pc bila nyeri',
    satuan: 'Kaplet',
    kategori: 'OAINS / Analgetik'
  },
  {
    id: 'KFA-017',
    kfaCode: '92000222',
    namaObat: 'Ketorolac Tromethamine 30 mg/mL Injeksi IV',
    zatAktif: 'Ketorolac Tromethamine',
    bentukSediaan: 'Larutan Injeksi',
    kekuatan: '30 mg/mL',
    rute: 'Injeksi IV',
    defaultSigna: '2 x sehari 1 ampul IV',
    satuan: 'Ampul',
    kategori: 'Analgetik Parenteral'
  },
  {
    id: 'KFA-018',
    kfaCode: '92000301',
    namaObat: 'Amoxicillin Trihydrate 500 mg Kaplet',
    zatAktif: 'Amoxicillin',
    bentukSediaan: 'Kaplet',
    kekuatan: '500 mg',
    rute: 'Oral',
    defaultSigna: '3 x sehari 1 kaplet (dihabiskan)',
    satuan: 'Kaplet',
    kategori: 'Antibiotik / Penisilin'
  },
  {
    id: 'KFA-019',
    kfaCode: '92000308',
    namaObat: 'Cefixime 200 mg Kapsul',
    zatAktif: 'Cefixime',
    bentukSediaan: 'Kapsul',
    kekuatan: '200 mg',
    rute: 'Oral',
    defaultSigna: '2 x sehari 1 kapsul (dihabiskan)',
    satuan: 'Kapsul',
    kategori: 'Antibiotik / Sefalosporin'
  },
  {
    id: 'KFA-020',
    kfaCode: '92000315',
    namaObat: 'Ceftriaxone 1 g Serbuk Injeksi IV',
    zatAktif: 'Ceftriaxone Sodium',
    bentukSediaan: 'Serbuk Injeksi',
    kekuatan: '1 g',
    rute: 'Injeksi IV',
    defaultSigna: '1 x sehari 1 vial IV bolus lambat / drip',
    satuan: 'Vial',
    kategori: 'Antibiotik / Sefalosporin'
  },
  {
    id: 'KFA-021',
    kfaCode: '92000321',
    namaObat: 'Azithromycin 500 mg Tablet',
    zatAktif: 'Azithromycin Dihydrate',
    bentukSediaan: 'Tablet Salut Selaput',
    kekuatan: '500 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet',
    satuan: 'Tablet',
    kategori: 'Antibiotik / Makrolida'
  },
  {
    id: 'KFA-022',
    kfaCode: '92000401',
    namaObat: 'Omeprazole 20 mg Kapsul',
    zatAktif: 'Omeprazole',
    bentukSediaan: 'Kapsul Lepas Tunda',
    kekuatan: '20 mg',
    rute: 'Oral',
    defaultSigna: '2 x sehari 1 kapsul 30 menit ac',
    satuan: 'Kapsul',
    kategori: 'Gastrointestinal / PPI'
  },
  {
    id: 'KFA-023',
    kfaCode: '92000404',
    namaObat: 'Omeprazole Sodium 40 mg Injeksi IV',
    zatAktif: 'Omeprazole Sodium',
    bentukSediaan: 'Serbuk Injeksi',
    kekuatan: '40 mg',
    rute: 'Injeksi IV',
    defaultSigna: '1 x sehari 1 vial IV',
    satuan: 'Vial',
    kategori: 'Gastrointestinal / PPI'
  },
  {
    id: 'KFA-024',
    kfaCode: '92000412',
    namaObat: 'Ondansetron HCl 4 mg/2 mL Injeksi IV',
    zatAktif: 'Ondansetron Hydrochloride',
    bentukSediaan: 'Larutan Injeksi',
    kekuatan: '4 mg / 2 mL',
    rute: 'Injeksi IV',
    defaultSigna: '2 x sehari 1 ampul IV bila mual/muntah',
    satuan: 'Ampul',
    kategori: 'Antiemetik'
  },
  {
    id: 'KFA-025',
    kfaCode: '92000418',
    namaObat: 'Domperidone 10 mg Tablet',
    zatAktif: 'Domperidone',
    bentukSediaan: 'Tablet',
    kekuatan: '10 mg',
    rute: 'Oral',
    defaultSigna: '3 x sehari 1 tablet 15 menit ac',
    satuan: 'Tablet',
    kategori: 'Gastrointestinal / Prokinetik'
  },
  {
    id: 'KFA-026',
    kfaCode: '92000501',
    namaObat: 'Metformin HCl 500 mg Tablet',
    zatAktif: 'Metformin Hydrochloride',
    bentukSediaan: 'Tablet',
    kekuatan: '500 mg',
    rute: 'Oral',
    defaultSigna: '2 x sehari 1 tablet bersama makan',
    satuan: 'Tablet',
    kategori: 'Endokrin / Antidiabetes'
  },
  {
    id: 'KFA-027',
    kfaCode: '92000508',
    namaObat: 'Glimepiride 2 mg Tablet',
    zatAktif: 'Glimepiride',
    bentukSediaan: 'Tablet',
    kekuatan: '2 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet sebelum sarapan',
    satuan: 'Tablet',
    kategori: 'Endokrin / Antidiabetes'
  },
  {
    id: 'KFA-028',
    kfaCode: '92000601',
    namaObat: 'Ambroxol HCl 30 mg Tablet',
    zatAktif: 'Ambroxol Hydrochloride',
    bentukSediaan: 'Tablet',
    kekuatan: '30 mg',
    rute: 'Oral',
    defaultSigna: '3 x sehari 1 tablet pc',
    satuan: 'Tablet',
    kategori: 'Respirasi / Mukolitik'
  },
  {
    id: 'KFA-029',
    kfaCode: '92000606',
    namaObat: 'N-Acetylcysteine 200 mg Kapsul',
    zatAktif: 'Acetylcysteine',
    bentukSediaan: 'Kapsul',
    kekuatan: '200 mg',
    rute: 'Oral',
    defaultSigna: '3 x sehari 1 kapsul pc',
    satuan: 'Kapsul',
    kategori: 'Respirasi / Mukolitik'
  },
  {
    id: 'KFA-030',
    kfaCode: '92000612',
    namaObat: 'Salbutamol Sulfat 2.5 mg/2.5 mL Nebulizer',
    zatAktif: 'Salbutamol Sulfate',
    bentukSediaan: 'Larutan Inhalasi',
    kekuatan: '2.5 mg / 2.5 mL',
    rute: 'Inhalasi',
    defaultSigna: 'Nebulisasi tiap 8 jam bila sesak',
    satuan: 'Ampul Respule',
    kategori: 'Respirasi / Bronkodilator'
  },
  {
    id: 'KFA-031',
    kfaCode: '92000701',
    namaObat: 'Cetirizine Dihydrochloride 10 mg Tablet',
    zatAktif: 'Cetirizine Dihydrochloride',
    bentukSediaan: 'Tablet Salut Selaput',
    kekuatan: '10 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet (malam)',
    satuan: 'Tablet',
    kategori: 'Antihistamin / Antialergi'
  },
  {
    id: 'KFA-032',
    kfaCode: '92000705',
    namaObat: 'Methylprednisolone 4 mg Tablet',
    zatAktif: 'Methylprednisolone',
    bentukSediaan: 'Tablet',
    kekuatan: '4 mg',
    rute: 'Oral',
    defaultSigna: '2 x sehari 1 tablet pc',
    satuan: 'Tablet',
    kategori: 'Kortikosteroid'
  },
  {
    id: 'KFA-033',
    kfaCode: '92000801',
    namaObat: 'Infus NaCl 0.9% 500 mL (Fisiologis)',
    zatAktif: 'Sodium Chloride',
    bentukSediaan: 'Larutan Infus Steril',
    kekuatan: '0.9%',
    rute: 'Infus IV',
    defaultSigna: '20 tpm (tetes per menit) IV',
    satuan: 'Botol / Kolf',
    kategori: 'Cairan & Elektrolit'
  },
  {
    id: 'KFA-034',
    kfaCode: '92000802',
    namaObat: 'Infus Ringer Laktat (RL) 500 mL',
    zatAktif: 'Sodium Lactate + Elektrolit',
    bentukSediaan: 'Larutan Infus Steril',
    kekuatan: '500 mL',
    rute: 'Infus IV',
    defaultSigna: '20 tpm (tetes per menit) IV',
    satuan: 'Botol / Kolf',
    kategori: 'Cairan & Elektrolit'
  },
  {
    id: 'KFA-035',
    kfaCode: '92000901',
    namaObat: 'Vitamin B Complex Tablet',
    zatAktif: 'Vitamin B1, B2, B6, B12, Nikotinamid',
    bentukSediaan: 'Tablet Salut Gula',
    kekuatan: 'Kombinasi',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet pc',
    satuan: 'Tablet',
    kategori: 'Vitamin & Suplemen'
  },
  {
    id: 'KFA-036',
    kfaCode: '92000905',
    namaObat: 'Zinc Sulfate 20 mg Tablet Dispersibel',
    zatAktif: 'Zinc Sulfate Monohydrate',
    bentukSediaan: 'Tablet Dispersibel',
    kekuatan: '20 mg',
    rute: 'Oral',
    defaultSigna: '1 x sehari 1 tablet selama 10 hari',
    satuan: 'Tablet',
    kategori: 'Mineral / Terapi Diare Anak'
  }
];

export function searchKfaObat(query: string, limit = 12): KfaObatItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return KFA_KEMENKES_OBAT_CATALOG.slice(0, limit);
  return KFA_KEMENKES_OBAT_CATALOG.filter(
    item =>
      item.kfaCode.toLowerCase().includes(q) ||
      item.namaObat.toLowerCase().includes(q) ||
      item.zatAktif.toLowerCase().includes(q) ||
      item.kategori.toLowerCase().includes(q) ||
      item.bentukSediaan.toLowerCase().includes(q)
  ).slice(0, limit);
}

export function matchKfaObatByName(nameOrFragment: string): KfaObatItem | undefined {
  const q = nameOrFragment.trim().toLowerCase();
  if (!q) return undefined;
  return KFA_KEMENKES_OBAT_CATALOG.find(item => {
    const baseName = item.namaObat.toLowerCase();
    const firstWord = item.zatAktif.split(/\s+/)[0].toLowerCase();
    return (
      baseName === q ||
      baseName.includes(q) ||
      q.includes(firstWord) ||
      q.includes(item.kfaCode.toLowerCase())
    );
  });
}

export interface ParsedDoctorMedication {
  kfaCode?: string;
  drugName: string;
  qty: number;
  dose: string;
  source: 'CPPT' | 'Plan RME' | 'E-Resep';
}

export function extractDoctorMedicinesFromPlanText(planText?: string): ParsedDoctorMedication[] {
  if (!planText || !planText.trim()) return [];
  const results: ParsedDoctorMedication[] = [];
  const seenKfa = new Set<string>();

  const clauses = planText
    .split(/[,;\n+]+|\bR\/\s*/i)
    .map(c => c.trim())
    .filter(Boolean);

  const normalizeCompact = (text: string) => text.toLowerCase().replace(/\s+/g, '');

  for (const clause of clauses) {
    const lowerClause = clause.toLowerCase();
    const compactClause = normalizeCompact(clause);
    const hasParenteralCue = /\b(infus|iv|injeksi|inj|vial|ampul|drip|bolus)\b/i.test(clause);

    const bestByFamily = new Map<string, { item: KfaObatItem; score: number }>();

    for (const item of KFA_KEMENKES_OBAT_CATALOG) {
      const keywords = [
        item.namaObat.toLowerCase(),
        item.zatAktif.split(/\s+/)[0].toLowerCase(),
        item.namaObat.split(/\s+/)[0].toLowerCase(),
        item.kfaCode.toLowerCase()
      ].filter(k => k.length >= 4);

      if (!keywords.some(k => lowerClause.includes(k))) continue;

      let score = 1;
      if (lowerClause.includes(item.kfaCode.toLowerCase())) score += 10;
      if (lowerClause.includes(item.namaObat.toLowerCase())) score += 8;

      const compactStrength = normalizeCompact(item.kekuatan);
      if (compactStrength && compactClause.includes(compactStrength)) {
        score += 6;
      }

      const isParenteral = item.rute === 'Injeksi IV' || item.rute === 'Injeksi IM' || item.rute === 'Infus IV';
      if (isParenteral) {
        score += hasParenteralCue ? 4 : -3;
      } else if (!hasParenteralCue) {
        score += 2;
      }

      if (lowerClause.includes(item.bentukSediaan.split(/\s+/)[0].toLowerCase())) {
        score += 2;
      }

      const familyKey = item.zatAktif.split(/\s+/)[0].toLowerCase();
      const existing = bestByFamily.get(familyKey);
      if (!existing || score > existing.score) {
        bestByFamily.set(familyKey, { item, score });
      }
    }

    for (const { item } of bestByFamily.values()) {
      if (seenKfa.has(item.kfaCode)) continue;
      seenKfa.add(item.kfaCode);

      let doseHint = item.defaultSigna;
      const sigMatch = clause.match(/(\d+\s*x\s*\d+[^,;.]*|\d+\s*tpm[^,;.]*|k\/p|prn|sublingual[^,;.]*)/i);
      if (sigMatch) {
        doseHint = sigMatch[0].trim();
      }

      results.push({
        kfaCode: item.kfaCode,
        drugName: item.namaObat,
        qty: item.bentukSediaan.toLowerCase().includes('infus') ? 2 : 10,
        dose: doseHint,
        source: 'Plan RME'
      });
    }
  }

  return results;
}
