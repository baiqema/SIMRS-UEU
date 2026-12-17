import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  FileText,
  Download,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Clock,
  ShieldCheck,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import {
  Patient,
  PelepasanInformasiRecord,
  PelepasanPersyaratanItem,
  StatusValidasiBerkas
} from '../../types';

interface PelepasanDocPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: PelepasanPersyaratanItem | null;
  record?: PelepasanInformasiRecord | null;
  patient?: Patient | null;
  noRegister?: string;
  patientName?: string;
  canValidate?: boolean;
  onValidate?: (
    reqId: string,
    status: StatusValidasiBerkas,
    reasonOrNote?: string
  ) => void;
}

const RETURN_REASON_PRESETS = [
  'Berkas buram / foto terpotong / tidak terbaca',
  'Dokumen salah / tidak sesuai persyaratan',
  'Belum ditandatangani atau belum bermeterai',
  'Identitas pasien / pemohon pada berkas tidak cocok'
];

function stripTitlePrefix(name: string): string {
  return name.replace(/^(Tn\.|Ny\.|An\.|By\.|Nn\.|Sdr\.)\s+/i, '').trim();
}

function formatIndoDate(isoDate?: string): string {
  if (!isoDate) return '-';
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return isoDate;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function buildNikFromDob(dob?: string, seedSuffix = '0001'): string {
  const m = (dob || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return `317402150588${seedSuffix}`;
  return `317402${m[3]}${m[2]}${m[1].slice(-2)}${seedSuffix}`;
}

function inferGenderFromName(name: string, fallback: 'LAKI-LAKI' | 'PEREMPUAN' = 'LAKI-LAKI'): 'LAKI-LAKI' | 'PEREMPUAN' {
  if (/^(Ny\.|Nn\.)/i.test(name)) return 'PEREMPUAN';
  if (/^(Tn\.|Sdr\.)/i.test(name)) return 'LAKI-LAKI';
  return fallback;
}

interface KtpCardProps {
  titleTag: string;
  nik: string;
  nama: string;
  ttl: string;
  gender: 'LAKI-LAKI' | 'PEREMPUAN';
  alamat: string;
  kabupatenKota?: string;
  bloodType?: string;
  pekerjaan?: string;
  signedDate?: string;
}

const KtpSpecimenCard: React.FC<KtpCardProps> = ({
  titleTag,
  nik,
  nama,
  ttl,
  gender,
  alamat,
  kabupatenKota = 'KOTA JAKARTA BARAT',
  bloodType = '-',
  pekerjaan = 'KARYAWAN SWASTA',
  signedDate = '09-12-2026'
}) => {
  const cleanName = stripTitlePrefix(nama).toUpperCase();
  const addressParts = alamat.split(',').map(s => s.trim());
  const street = (addressParts[0] || alamat).toUpperCase();
  const kelKec = (addressParts[1] || 'PALMERAH').toUpperCase();

  return (
    <div className="w-full max-w-[580px] mx-auto rounded-xl border border-sky-400/80 shadow-md overflow-hidden bg-gradient-to-br from-[#bfe4fb] via-[#d7effe] to-[#9cd3f7] text-slate-900 select-text">
      <div className="px-4 py-2 bg-sky-700/15 border-b border-sky-500/30 flex items-center justify-between gap-2">
        <div className="text-center flex-1 min-w-0">
          <div className="text-[11px] font-black tracking-wider uppercase text-slate-900 leading-tight">
            PROVINSI DKI JAKARTA
          </div>
          <div className="text-[11px] font-black tracking-wider uppercase text-slate-900 leading-tight">
            {kabupatenKota}
          </div>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/80 text-sky-900 border border-sky-300 shrink-0">
          {titleTag}
        </span>
      </div>

      <div className="p-4 pb-5 flex flex-col sm:flex-row gap-4 items-start">
        {/* Left Data Table */}
        <div className="flex-1 min-w-0 w-full space-y-1 text-[11px] leading-snug">
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="font-bold w-24 shrink-0 text-[11px]">NIK</span>
            <span className="font-mono font-black text-sm tracking-wider text-slate-950 break-all">: {nik}</span>
          </div>

          <div className="grid grid-cols-[100px_1fr] gap-y-0.5 text-[10.5px]">
            <span className="font-semibold">Nama</span>
            <span className="font-bold break-words">: {cleanName}</span>

            <span className="font-semibold">Tempat/Tgl Lahir</span>
            <span className="font-semibold break-words">: {ttl}</span>

            <span className="font-semibold">Jenis Kelamin</span>
            <span className="font-semibold break-words">: {gender} &nbsp;&nbsp; Gol. Darah: {bloodType}</span>

            <span className="font-semibold">Alamat</span>
            <span className="font-semibold break-words">: {street}</span>

            <span className="font-semibold pl-3">RT/RW</span>
            <span>: 004 / 007</span>

            <span className="font-semibold pl-3">Kel/Desa</span>
            <span className="break-words">: {kelKec}</span>

            <span className="font-semibold pl-3">Kecamatan</span>
            <span className="break-words">: KEBON JERUK / PALMERAH</span>

            <span className="font-semibold">Agama</span>
            <span>: ISLAM</span>

            <span className="font-semibold">Status Perkawinan</span>
            <span>: KAWIN</span>

            <span className="font-semibold">Pekerjaan</span>
            <span className="break-words">: {pekerjaan}</span>

            <span className="font-semibold">Kewarganegaraan</span>
            <span>: WNI</span>

            <span className="font-semibold">Berlaku Hingga</span>
            <span className="font-bold">: SEUMUR HIDUP</span>
          </div>
        </div>

        {/* Right Photo & Signature */}
        <div className="w-28 shrink-0 flex flex-col items-center space-y-2 self-center sm:self-start">
          <div className="w-24 h-28 rounded-md border-2 border-white shadow-xs bg-gradient-to-b from-red-600 to-red-700 flex flex-col items-center justify-end overflow-hidden relative">
            <div className="w-9 h-9 rounded-full bg-amber-200 border border-amber-300/60 mb-1" />
            <div className="w-16 h-10 rounded-t-2xl bg-slate-800" />
            {gender === 'PEREMPUAN' && (
              <div className="absolute top-3 w-12 h-10 rounded-t-full border-4 border-slate-900/75 pointer-events-none" />
            )}
          </div>
          <div className="text-center leading-tight">
            <div className="text-[9px] font-bold text-slate-800">JAKARTA BARAT</div>
            <div className="text-[9px] font-mono text-slate-700">{signedDate}</div>
            <div className="mt-1 font-serif italic text-xs font-bold text-slate-900 border-b border-slate-700/60 px-2">
              {cleanName.split(' ')[0]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PelepasanDocPreviewModal: React.FC<PelepasanDocPreviewModalProps> = ({
  isOpen,
  onClose,
  requirement,
  record,
  patient,
  noRegister,
  patientName,
  canValidate = false,
  onValidate
}) => {
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [acceptNote, setAcceptNote] = useState('');
  const [formError, setFormError] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    setShowReturnForm(false);
    setReturnReason(requirement?.validationStatus === 'Dikembalikan' ? requirement.validationNote || '' : '');
    setAcceptNote(requirement?.validationStatus === 'Diterima' ? requirement.validationNote || '' : '');
    setFormError('');
    setIsZoomed(false);
  }, [isOpen, requirement?.id, requirement?.validationStatus, requirement?.validationNote]);

  const dataUrl = requirement?.fileDataUrl || '';
  const isImage =
    dataUrl.startsWith('data:image/') ||
    requirement?.fileMimeType?.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(requirement?.fileName || '');
  const isPdf =
    dataUrl.startsWith('data:application/pdf') ||
    requirement?.fileMimeType === 'application/pdf' ||
    /\.pdf$/i.test(requirement?.fileName || '');

  // Convert PDF base64 DataURL into a Blob URL so browsers render PDFs reliably in iframe
  useEffect(() => {
    if (!isOpen || !dataUrl || !isPdf) {
      setPdfBlobUrl(null);
      return;
    }
    let active = true;
    let createdUrl: string | null = null;
    try {
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx > -1) {
        const base64 = dataUrl.slice(commaIdx + 1);
        const binary = atob(base64);
        const len = binary.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'application/pdf' });
        createdUrl = URL.createObjectURL(blob);
        if (active) setPdfBlobUrl(createdUrl);
      }
    } catch {
      if (active) setPdfBlobUrl(null);
    }

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [isOpen, dataUrl, isPdf]);

  const effectiveStatus: StatusValidasiBerkas = useMemo(() => {
    if (!requirement) return 'Belum Diperiksa';
    if (requirement.validationStatus) return requirement.validationStatus;
    if (requirement.checked && requirement.fileName) return 'Diterima';
    return 'Belum Diperiksa';
  }, [requirement]);

  if (!isOpen || !requirement) return null;

  const effNoReg = noRegister || record?.noRegister || '-';
  const effPatientName = patientName || record?.patientName || patient?.name || '-';
  const effPatientNoRM = record?.patientNoRM || patient?.noRM || '-';
  const effPemohonName = record?.pemohonName || effPatientName;
  const effPemohonDob = record?.pemohonDob || patient?.dob || '1988-09-12';
  const effPemohonAddress = record?.pemohonAddress || patient?.address || 'Jakarta Barat';
  const effPemohonPhone = record?.pemohonPhone || patient?.phone || '-';
  const effTanggal = record?.tanggalPengajuan || '2026-12-09';

  const patientMatchesMaster =
    Boolean(patient) &&
    stripTitlePrefix(patient!.name).toLowerCase() === stripTitlePrefix(effPatientName).toLowerCase();

  const patientNik = patientMatchesMaster && patient?.nik
    ? patient.nik
    : buildNikFromDob(patientMatchesMaster ? patient?.dob : effPemohonDob, '0002');
  const pemohonNik =
    stripTitlePrefix(effPemohonName).toLowerCase() === stripTitlePrefix(effPatientName).toLowerCase()
      ? patientNik
      : buildNikFromDob(effPemohonDob, '0009');

  const handleAccept = () => {
    if (!onValidate) return;
    onValidate(requirement.id, 'Diterima', acceptNote.trim() || 'Berkas lengkap, jelas, dan sesuai persyaratan.');
    onClose();
  };

  const handleReturn = () => {
    if (!onValidate) return;
    const trimmed = returnReason.trim();
    if (!trimmed) {
      setFormError('Mohon tuliskan alasan pengembalian berkas agar pemohon mengetahui bagian yang harus diperbaiki.');
      return;
    }
    onValidate(requirement.id, 'Dikembalikan', trimmed);
    onClose();
  };

  const renderSpecimenByFile = () => {
    const fileLower = `${requirement.fileName || ''} ${requirement.label}`.toLowerCase();

    // 1. KTP Specimen (single or Pasien + Pemohon)
    if (fileLower.includes('ktp')) {
      const samePerson =
        stripTitlePrefix(effPemohonName).toLowerCase() === stripTitlePrefix(effPatientName).toLowerCase();
      const showBoth = !samePerson && (fileLower.includes('pasien') || fileLower.includes('pemohon'));

      return (
        <div className="w-full space-y-4">
          {showBoth ? (
            <>
              <KtpSpecimenCard
                titleTag="KTP PASIEN"
                nik={patientNik}
                nama={effPatientName}
                ttl={`JAKARTA, ${formatIndoDate(patientMatchesMaster ? patient?.dob : '1992-05-15')}`}
                gender={
                  patientMatchesMaster && patient?.gender
                    ? patient.gender === 'F'
                      ? 'PEREMPUAN'
                      : 'LAKI-LAKI'
                    : inferGenderFromName(effPatientName, 'LAKI-LAKI')
                }
                alamat={patientMatchesMaster && patient?.address ? patient.address : effPemohonAddress}
                bloodType={patientMatchesMaster ? patient?.bloodType || 'O' : 'O'}
                signedDate={formatIndoDate(effTanggal)}
              />
              <KtpSpecimenCard
                titleTag={`KTP PEMOHON (${record?.hubunganDenganPasien || 'Keluarga'})`}
                nik={pemohonNik}
                nama={effPemohonName}
                ttl={`JAKARTA, ${formatIndoDate(effPemohonDob)}`}
                gender={inferGenderFromName(effPemohonName, 'PEREMPUAN')}
                alamat={effPemohonAddress}
                signedDate={formatIndoDate(effTanggal)}
              />
            </>
          ) : (
            <KtpSpecimenCard
              titleTag={samePerson ? 'KTP PASIEN / PEMOHON' : 'KTP PEMOHON'}
              nik={pemohonNik}
              nama={effPemohonName}
              ttl={`JAKARTA, ${formatIndoDate(effPemohonDob)}`}
              gender={inferGenderFromName(effPemohonName, 'PEREMPUAN')}
              alamat={effPemohonAddress}
              bloodType={patientMatchesMaster ? patient?.bloodType || 'A' : 'A'}
              signedDate={formatIndoDate(effTanggal)}
            />
          )}
        </div>
      );
    }

    // 2. Surat Kuasa Specimen
    if (fileLower.includes('kuasa')) {
      return (
        <div className="bg-white border border-slate-300 rounded-xl shadow-sm p-6 max-w-2xl w-full text-slate-900 text-xs space-y-4">
          <div className="text-center border-b-2 border-slate-800 pb-2">
            <h4 className="text-sm font-black uppercase tracking-wide">
              SURAT KUASA PENGAMBILAN / PELEPASAN INFORMASI MEDIS
            </h4>
            <p className="text-[11px] text-slate-500">Lampiran Berkas: {requirement.fileName}</p>
          </div>

          <p>Saya yang bertanda tangan di bawah ini selaku Pasien (Pemberi Kuasa):</p>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 grid grid-cols-[130px_1fr] gap-y-1">
            <span className="text-slate-600">Nama Pasien</span>
            <span className="font-bold">: {effPatientName}</span>
            <span className="text-slate-600">No. Rekam Medis</span>
            <span className="font-mono font-bold">: {effPatientNoRM}</span>
            <span className="text-slate-600">NIK</span>
            <span className="font-mono">: {patientNik}</span>
            <span className="text-slate-600">Alamat</span>
            <span>: {patientMatchesMaster && patient?.address ? patient.address : effPemohonAddress}</span>
          </div>

          <p>Dengan ini memberikan kuasa penuh kepada:</p>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 grid grid-cols-[130px_1fr] gap-y-1">
            <span className="text-slate-600">Nama Penerima Kuasa</span>
            <span className="font-bold">: {effPemohonName}</span>
            <span className="text-slate-600">Tanggal Lahir</span>
            <span className="font-mono">: {formatIndoDate(effPemohonDob)}</span>
            <span className="text-slate-600">Hubungan</span>
            <span className="font-semibold">: {record?.hubunganDenganPasien || 'Keluarga'}</span>
            <span className="text-slate-600">No. HP / WhatsApp</span>
            <span className="font-mono">: {effPemohonPhone}</span>
            <span className="text-slate-600">Alamat</span>
            <span>: {effPemohonAddress}</span>
          </div>

          <p className="leading-relaxed">
            Untuk mengurus, menandatangani persetujuan, dan menerima salinan informasi medis (
            <strong>{record?.keperluanPermohonan || record?.tujuan || 'Rekam Medis'}</strong>) untuk tujuan{' '}
            <strong>{record?.tujuan || 'Asuransi'}</strong> di <strong>RS Universitas Esa Unggul Jakarta</strong>{' '}
            (No. Register: <span className="font-mono font-bold">{effNoReg}</span>).
          </p>

          <div className="grid grid-cols-2 gap-6 pt-2 text-center">
            <div>
              <div>Penerima Kuasa,</div>
              <div className="h-14 flex items-center justify-center font-serif italic text-base text-slate-800">
                {stripTitlePrefix(effPemohonName)}
              </div>
              <div className="border-t border-slate-400 pt-1 font-bold">( {effPemohonName} )</div>
            </div>
            <div>
              <div>Jakarta, {formatIndoDate(effTanggal)} — Pemberi Kuasa,</div>
              <div className="h-14 flex items-center justify-center gap-3">
                <span className="px-2 py-1 border-2 border-emerald-700 bg-emerald-50 text-emerald-900 font-mono font-black text-[9px] leading-tight">
                  METERAI<br />10000
                </span>
                <span className="font-serif italic text-base text-slate-800">
                  {stripTitlePrefix(effPatientName)}
                </span>
              </div>
              <div className="border-t border-slate-400 pt-1 font-bold">( {effPatientName} )</div>
            </div>
          </div>
        </div>
      );
    }

    // 3. Formulir Klaim Asuransi Specimen
    if (fileLower.includes('klaim') || fileLower.includes('asuransi')) {
      return (
        <div className="bg-white border border-slate-300 rounded-xl shadow-sm p-6 max-w-2xl w-full text-slate-900 text-xs space-y-4">
          <div className="flex items-center justify-between border-b-2 border-rose-700 pb-2">
            <div>
              <h4 className="text-sm font-black uppercase text-rose-800">
                FORMULIR KLAIM MEDIS ASURANSI PENJAMIN
              </h4>
              <p className="text-[11px] text-slate-500">Lampiran: {requirement.fileName}</p>
            </div>
            <div className="text-right font-mono text-[11px]">
              <div className="font-bold">Reg RS: {effNoReg}</div>
              <div>Tgl: {formatIndoDate(effTanggal)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-500">Data Pasien / Tertanggung</div>
              <div className="font-bold text-slate-900 mt-0.5">{effPatientName}</div>
              <div className="font-mono text-[11px]">No. RM: {effPatientNoRM}</div>
              <div className="font-mono text-[11px]">NIK: {patientNik}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-500">Pemohon / Ahli Waris</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {effPemohonName} ({record?.hubunganDenganPasien || '-'})
              </div>
              <div className="font-mono text-[11px]">HP: {effPemohonPhone}</div>
              <div className="text-[11px]">{effPemohonAddress}</div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg p-3 space-y-1.5">
            <div className="font-bold text-slate-800">Keterangan Klaim &amp; Dokter Penanggung Jawab (DPJP)</div>
            <div><strong>Dokter DPJP:</strong> {record?.doctorName || 'dr. Andika Pratama, Sp.PD'}</div>
            <div><strong>Keperluan:</strong> {record?.keperluanPermohonan || record?.tujuan || 'Klaim Medis Asuransi'}</div>
            <div><strong>Catatan Klaim:</strong> {record?.catatanTambahan || 'Pengisian resume medis & formulir klaim rawat inap.'}</div>
          </div>

          <div className="flex justify-between items-end pt-2 border-t border-slate-200 text-[11px]">
            <div>Pemohon: <strong>{effPemohonName}</strong></div>
            <div className="text-right">
              <div>DPJP: <strong>{record?.doctorName || 'dr. Andika Pratama, Sp.PD'}</strong></div>
              <div className="text-emerald-700 font-semibold">RS Universitas Esa Unggul Jakarta</div>
            </div>
          </div>
        </div>
      );
    }

    // 4. Generic Registered Requirement Specimen
    return (
      <div className="bg-white border border-slate-300 rounded-xl shadow-sm p-6 max-w-2xl w-full text-slate-900 text-xs space-y-4">
        <div className="border-b-2 border-slate-800 pb-2 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-black uppercase">{requirement.label}</h4>
            <p className="text-[11px] text-slate-500">Berkas: {requirement.fileName}</p>
          </div>
          <span className="font-mono font-bold text-blue-800">{effNoReg}</span>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 grid grid-cols-2 gap-2">
          <div><strong>Pasien:</strong> {effPatientName} ({effPatientNoRM})</div>
          <div><strong>NIK:</strong> <span className="font-mono">{patientNik}</span></div>
          <div><strong>Pemohon:</strong> {effPemohonName} ({record?.hubunganDenganPasien || '-'})</div>
          <div><strong>HP Pemohon:</strong> <span className="font-mono">{effPemohonPhone}</span></div>
          <div className="col-span-2"><strong>Alamat:</strong> {effPemohonAddress}</div>
          <div className="col-span-2"><strong>Tujuan Pelepasan:</strong> {record?.tujuan || '-'}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0B5ED7] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold break-words">
                Pratinjau Dokumen Persyaratan: {requirement.fileName || 'Lampiran'}
              </h3>
              <p className="text-[11px] text-slate-300 break-words">
                {requirement.label} &bull; {effNoReg} &bull; {effPatientName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {dataUrl && isImage && (
              <button
                type="button"
                onClick={() => setIsZoomed(prev => !prev)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {isZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span>{isZoomed ? 'Sesuaikan Layar' : 'Ukuran Asli (100%)'}</span>
              </button>
            )}
            {dataUrl && (
              <a
                href={dataUrl}
                download={requirement.fileName || 'dokumen-persyaratan'}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              title="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Validation Status Banner */}
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            {effectiveStatus === 'Diterima' && (
              <div className="flex items-center gap-2 text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold">Validasi Berkas: Diterima</span>
                  {(requirement.validatedBy || requirement.checkedBy) && (
                    <span className="ml-2 text-[11px] text-emerald-700">
                      ({requirement.validatedBy || requirement.checkedBy} &bull; {requirement.validatedAt || requirement.checkedAt || '-'})
                    </span>
                  )}
                  {requirement.validationNote && (
                    <div className="text-[11px] text-emerald-800">Catatan: {requirement.validationNote}</div>
                  )}
                </div>
              </div>
            )}

            {effectiveStatus === 'Dikembalikan' && (
              <div className="flex items-center gap-2 text-rose-900 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
                <RotateCcw className="w-4 h-4 text-rose-600 shrink-0" />
                <div>
                  <span className="font-bold">Berkas Dikembalikan</span>
                  {requirement.validatedBy && (
                    <span className="ml-2 text-[11px] text-rose-700">
                      ({requirement.validatedBy} &bull; {requirement.validatedAt})
                    </span>
                  )}
                  <div className="text-[11px] font-semibold text-rose-800">
                    Alasan: {requirement.validationNote || 'Dokumen perlu diperbaiki / diunggah ulang.'}
                  </div>
                </div>
              </div>
            )}

            {effectiveStatus === 'Belum Diperiksa' && (
              <div className="flex items-center gap-2 text-amber-900 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="font-bold">Status Validasi: Menunggu Pemeriksaan Petugas RM</span>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-600">
            Diunggah oleh <strong>{requirement.uploadedBy || 'Pemohon'}</strong>
            {requirement.uploadedAt ? ` (${requirement.uploadedAt})` : ''}
            {requirement.fileSize ? ` • ${requirement.fileSize}` : ''}
          </div>
        </div>

        {/* Document Preview Area (Uncropped, full 2D scroll with auto margins) */}
        <div className="flex-1 overflow-auto bg-slate-100 p-4 sm:p-6 min-h-[340px]">
          <div className="min-h-full w-fit min-w-full flex flex-col">
            {dataUrl && isImage ? (
              <div
                className={`bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs mx-auto my-auto ${
                  isZoomed ? 'w-max max-w-none' : 'w-full max-w-4xl'
                }`}
              >
                <img
                  src={dataUrl}
                  alt={requirement.fileName || 'Pratinjau Dokumen'}
                  className={
                    isZoomed
                      ? 'block w-auto h-auto max-w-none object-contain rounded-lg mx-auto'
                      : 'block w-full h-auto max-w-full object-contain rounded-lg mx-auto'
                  }
                />
              </div>
            ) : dataUrl && isPdf ? (
              <div className="w-full flex-1 flex flex-col gap-2 mx-auto my-auto">
                <iframe
                  src={pdfBlobUrl ? `${pdfBlobUrl}#view=FitH` : dataUrl}
                  title={requirement.fileName || 'Dokumen PDF'}
                  className="w-full h-[68vh] min-h-[460px] bg-white rounded-xl border border-slate-200 shadow-xs"
                />
              </div>
            ) : (
              <div className="w-full flex flex-col items-center mx-auto my-auto">
                {renderSpecimenByFile()}
              </div>
            )}
          </div>
        </div>

        {/* Staff Validation Footer */}
        {canValidate && onValidate ? (
          <div className="px-5 py-3.5 bg-white border-t border-slate-200 space-y-3 shrink-0 text-xs">
            {showReturnForm ? (
              <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3 space-y-2.5">
                <div className="font-bold text-rose-900 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Alasan Pengembalian Berkas ke Pemohon</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RETURN_REASON_PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setReturnReason(preset);
                        setFormError('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 hover:bg-rose-100 text-[11px] text-rose-800 font-semibold cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={returnReason}
                  onChange={e => {
                    setReturnReason(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Tuliskan alasan berkas dikembalikan (misal: foto KTP buram atau surat kuasa belum bermeterai)..."
                  className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs text-slate-800 outline-none focus:border-rose-500"
                />
                {formError && <p className="text-[11px] font-semibold text-rose-700">{formError}</p>}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReturnForm(false)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleReturn}
                    className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Konfirmasi Kembalikan Berkas</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex-1 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                  <input
                    type="text"
                    value={acceptNote}
                    onChange={e => setAcceptNote(e.target.value)}
                    placeholder="Catatan validasi petugas (opsional)..."
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowReturnForm(true)}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Kembalikan Berkas (Salah)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAccept}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Terima Berkas (Valid)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#0B5ED7] hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
            >
              Tutup Pratinjau
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
