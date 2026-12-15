import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Upload,
  FileText,
  ShieldCheck,
  X,
  Link2,
  Copy,
  Check,
  UserCheck,
  AlertCircle,
  ExternalLink,
  Eye,
  RotateCcw,
  Clock,
  Edit3,
  Send
} from 'lucide-react';
import {
  AlurPelepasanType,
  Patient,
  PelepasanInformasiRecord,
  PelepasanPersyaratanItem,
  TujuanPelepasanInformasi
} from '../../types';
import {
  buildPersyaratanTemplate,
  getPatientUploadLink,
  getPelepasanTimeLimitStatus,
  HUBUNGAN_PEMOHON_OPTIONS,
  isGoogleFormEditUrl,
  isPatientUnder17,
  normalizeExternalUrl,
  toGoogleFormViewUrl,
  TUJUAN_PELEPASAN_OPTIONS
} from '../../data/pelepasanInformasiData';
import { PelepasanDocPreviewModal } from './PelepasanDocPreviewModal';

export interface SelfPengajuanSubmitPayload {
  pemohonName: string;
  pemohonDob: string;
  pemohonPhone: string;
  pemohonAddress: string;
  hubunganDenganPasien: string;
  patientName: string;
  patientNoRM: string;
  patientDob?: string;
  isPasienAnak?: boolean;
  penanggungJawab: string;
  hubunganPenanggungJawab: string;
  tujuan: TujuanPelepasanInformasi;
  tujuanLainnya?: string;
  keperluanPermohonan: string;
  dokumenDiminta?: string[];
  alurProses: AlurPelepasanType;
  durasiTargetMenit: number;
  persyaratan: PelepasanPersyaratanItem[];
  gformSubmissionLink?: string;
}

interface PelepasanUploadPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: PelepasanInformasiRecord | null;
  patient?: Patient | null;
  onUpdatePersyaratan: (recordId: string, updatedItems: PelepasanPersyaratanItem[], actorLabel: string) => void;
  onUpdateGformInfo?: (recordId: string, payload: { gformUrl?: string; gformSubmissionLink?: string }) => void;
  onSubmitSelfPengajuan?: (
    payload: SelfPengajuanSubmitPayload,
    existingRecordId?: string
  ) => Promise<{ ok: boolean; error?: string } | void> | { ok: boolean; error?: string } | void;
  onStartNewSubmission?: () => void;
  standaloneMode?: boolean;
  newSubmissionMode?: boolean;
  classId?: string;
}

export const PelepasanUploadPortalModal: React.FC<PelepasanUploadPortalModalProps> = ({
  isOpen,
  onClose,
  record,
  patient = null,
  onUpdatePersyaratan,
  onUpdateGformInfo,
  onSubmitSelfPengajuan,
  onStartNewSubmission,
  standaloneMode = false,
  newSubmissionMode = false,
  classId
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [submittingSelfForm, setSubmittingSelfForm] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gformInput, setGformInput] = useState(record?.gformSubmissionLink || '');
  const [previewReq, setPreviewReq] = useState<PelepasanPersyaratanItem | null>(null);

  // Determine whether standalone pemohon still needs to fill in their identity & purpose
  const needsSelfEntry = Boolean(standaloneMode && (!record || !record.pemohonSubmittedAt || newSubmissionMode));
  const [isEditingSelfForm, setIsEditingSelfForm] = useState<boolean>(needsSelfEntry);

  // Draft state for pemohon self-entry form (starts BLANK unless already submitted and user clicked edit)
  const [draftPemohonName, setDraftPemohonName] = useState('');
  const [draftHubungan, setDraftHubungan] = useState('');
  const [draftPemohonDob, setDraftPemohonDob] = useState('');
  const [draftPemohonPhone, setDraftPemohonPhone] = useState('');
  const [draftPemohonAddress, setDraftPemohonAddress] = useState('');

  const [draftPatientName, setDraftPatientName] = useState('');
  const [draftPatientNoRM, setDraftPatientNoRM] = useState('');
  const [draftPatientDob, setDraftPatientDob] = useState('');
  const [draftIsPasienAnak, setDraftIsPasienAnak] = useState(false);
  const [draftPenanggungJawab, setDraftPenanggungJawab] = useState('');
  const [draftHubunganPJ, setDraftHubunganPJ] = useState('');

  const [draftTujuan, setDraftTujuan] = useState<TujuanPelepasanInformasi | ''>('');
  const [draftTujuanLainnya, setDraftTujuanLainnya] = useState('');
  const [draftKeperluan, setDraftKeperluan] = useState('');
  const [draftPersyaratan, setDraftPersyaratan] = useState<PelepasanPersyaratanItem[]>([]);

  useEffect(() => {
    setGformInput(record?.gformSubmissionLink || '');
  }, [record?.id, record?.gformSubmissionLink]);

  const clearDraftFields = () => {
    setDraftPemohonName('');
    setDraftHubungan('');
    setDraftPemohonDob('');
    setDraftPemohonPhone('');
    setDraftPemohonAddress('');
    setDraftPatientName('');
    setDraftPatientNoRM('');
    setDraftPatientDob('');
    setDraftIsPasienAnak(false);
    setDraftPenanggungJawab('');
    setDraftHubunganPJ('');
    setDraftTujuan('');
    setDraftTujuanLainnya('');
    setDraftKeperluan('');
    setDraftPersyaratan([]);
    setGformInput('');
    setUploadNotice(null);
    setErrorMsg(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    if (standaloneMode && (!record || !record.pemohonSubmittedAt)) {
      setIsEditingSelfForm(true);
      clearDraftFields();
    } else if (record?.pemohonSubmittedAt) {
      setIsEditingSelfForm(false);
    }
  }, [isOpen, standaloneMode, record?.id, record?.pemohonSubmittedAt]);

  if (!isOpen || (!record && !standaloneMode)) return null;

  const populateDraftFromRecord = (rec: PelepasanInformasiRecord) => {
    setDraftPemohonName(rec.pemohonName || '');
    setDraftHubungan(rec.hubunganDenganPasien || '');
    setDraftPemohonDob(rec.pemohonDob || '');
    setDraftPemohonPhone(rec.pemohonPhone || '');
    setDraftPemohonAddress(rec.pemohonAddress || '');
    setDraftPatientName(rec.patientName || '');
    setDraftPatientNoRM(rec.patientNoRM && rec.patientNoRM !== '-' ? rec.patientNoRM : '');
    setDraftPatientDob(rec.patientDob || '');
    setDraftIsPasienAnak(isPatientUnder17(rec.patientDob, rec.isPasienAnak));
    setDraftPenanggungJawab(rec.penanggungJawab || '');
    setDraftHubunganPJ(rec.hubunganPenanggungJawab || '');
    setDraftTujuan(rec.tujuan || '');
    setDraftTujuanLainnya(rec.tujuanLainnya || '');
    setDraftKeperluan(rec.keperluanPermohonan || '');
    setDraftPersyaratan(rec.persyaratan || []);
  };

  const syncDraftPersyaratan = (
    nextTujuan: TujuanPelepasanInformasi | '',
    dob: string,
    isAnak: boolean
  ) => {
    if (!nextTujuan) {
      setDraftPersyaratan([]);
      return;
    }
    const template = buildPersyaratanTemplate(nextTujuan, {
      patientDob: dob,
      isPasienAnak: isAnak
    });
    setDraftPersyaratan(prev =>
      template.map(item => {
        const existing = prev.find(p => p.id === item.id);
        return existing ? { ...item, ...existing, id: item.id, label: item.label, wajib: item.wajib } : item;
      })
    );
  };

  const handleDraftTujuanChange = (nextTujuan: TujuanPelepasanInformasi | '') => {
    setDraftTujuan(nextTujuan);
    syncDraftPersyaratan(nextTujuan, draftPatientDob, draftIsPasienAnak);
  };

  const uploadUrl = record ? getPatientUploadLink(record.uploadToken, classId) : '';
  const resolvedGformUrl = record?.gformUrl
    ? (isGoogleFormEditUrl(record.gformUrl)
        ? toGoogleFormViewUrl(record.gformUrl)
        : normalizeExternalUrl(record.gformUrl))
    : '';

  const handleCopyLink = async () => {
    if (!uploadUrl) return;
    try {
      await navigator.clipboard.writeText(uploadUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setUploadNotice('Salin link secara manual dari kotak URL di atas.');
    }
  };

  const handlePatientFileUpload = (reqId: string, file: File | null) => {
    if (!file) return;
    setErrorMsg(null);
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal 5 MB.');
      return;
    }

    const sizeStr = file.size < 1024 * 1024
      ? `${Math.max(1, Math.round(file.size / 1024))} KB`
      : `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

    const applyUpdate = (dataUrl?: string) => {
      const nowLabel = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const patchItem = (item: PelepasanPersyaratanItem): PelepasanPersyaratanItem =>
        item.id === reqId
          ? {
              ...item,
              checked: false,
              checkedBy: undefined,
              checkedAt: undefined,
              fileName: file.name,
              fileSize: sizeStr,
              fileMimeType: file.type || undefined,
              fileDataUrl: dataUrl,
              uploadedBy: 'Pasien (Link Unggah)' as const,
              uploadedAt: nowLabel,
              validationStatus: 'Belum Diperiksa' as const,
              validationNote: undefined,
              validatedBy: undefined,
              validatedAt: undefined
            }
          : item;

      if (standaloneMode && isEditingSelfForm) {
        setDraftPersyaratan(prev => prev.map(patchItem));
        setUploadNotice(`Berkas "${file.name}" dilampirkan. Klik tombol "Kirim Pengajuan & Berkas ke Petugas RM" di bawah setelah selesai mengisi identitas.`);
        return;
      }

      if (record) {
        const updated = record.persyaratan.map(patchItem);
        onUpdatePersyaratan(record.id, updated, `${record.pemohonName} (Portal Unggah Pasien)`);
        setUploadNotice(`Berkas "${file.name}" berhasil diunggah dan diteruskan untuk validasi petugas RM.`);
      }
    };

    const canEmbedPreview =
      file.type.startsWith('image/') ||
      file.type === 'application/pdf' ||
      /\.(png|jpe?g|webp|gif|bmp|svg|pdf)$/i.test(file.name);

    if (canEmbedPreview) {
      const reader = new FileReader();
      reader.onload = () => applyUpdate(typeof reader.result === 'string' ? reader.result : undefined);
      reader.onerror = () => applyUpdate(undefined);
      reader.readAsDataURL(file);
    } else {
      applyUpdate(undefined);
    }
  };

  const handleSubmitSelfForm = async () => {
    if (submittingSelfForm) return;
    setErrorMsg(null);
    if (!draftPemohonName.trim() || !draftHubungan || !draftPemohonDob || !draftPemohonPhone.trim() || !draftPemohonAddress.trim()) {
      setErrorMsg('Mohon lengkapi seluruh Identitas Pemohon (Nama, Hubungan, Tanggal Lahir, No. HP, dan Alamat).');
      return;
    }
    if (!draftPatientName.trim()) {
      setErrorMsg('Mohon isi Nama Lengkap Pasien.');
      return;
    }
    if (!draftPenanggungJawab.trim() || !draftHubunganPJ) {
      setErrorMsg('Mohon isi Nama Penanggung Jawab Pasien dan hubungannya dengan pasien.');
      return;
    }
    if (!draftTujuan) {
      setErrorMsg('Mohon pilih Tujuan Pelepasan Informasi (permohonan untuk apa).');
      return;
    }
    if (draftTujuan === 'Lainnya' && !draftTujuanLainnya.trim()) {
      setErrorMsg('Mohon sebutkan rincian Tujuan Lainnya.');
      return;
    }
    if (!draftKeperluan.trim()) {
      setErrorMsg('Mohon jelaskan Keperluan / alasan permohonan pelepasan informasi.');
      return;
    }

    const metaTujuan = TUJUAN_PELEPASAN_OPTIONS.find(o => o.value === draftTujuan);
    const alurProses: AlurPelepasanType = metaTujuan?.defaultAlur || 'Dengan Dokter (DPJP)';
    const durasiTargetMenit = metaTujuan?.defaultTargetMenit || 1440;

    setSubmittingSelfForm(true);
    try {
      const result = await onSubmitSelfPengajuan?.(
        {
          pemohonName: draftPemohonName.trim(),
          pemohonDob: draftPemohonDob,
          pemohonPhone: draftPemohonPhone.trim(),
          pemohonAddress: draftPemohonAddress.trim(),
          hubunganDenganPasien: draftHubungan,
          patientName: draftPatientName.trim(),
          patientNoRM: draftPatientNoRM.trim() || '-',
          patientDob: draftPatientDob || undefined,
          isPasienAnak: draftIsPasienAnak,
          penanggungJawab: draftPenanggungJawab.trim(),
          hubunganPenanggungJawab: draftHubunganPJ,
          tujuan: draftTujuan,
          tujuanLainnya: draftTujuan === 'Lainnya' ? draftTujuanLainnya.trim() : undefined,
          keperluanPermohonan: draftKeperluan.trim(),
          dokumenDiminta: [],
          alurProses,
          durasiTargetMenit,
          persyaratan: draftPersyaratan,
          gformSubmissionLink: gformInput.trim() || undefined
        },
        record?.id
      );

      if (result && result.ok === false) {
        setErrorMsg(result.error || 'Gagal mengirim pengajuan. Silakan coba lagi.');
        return;
      }

      setIsEditingSelfForm(false);
      setUploadNotice('Identitas pemohon, penanggung jawab, tujuan permohonan, dan berkas persyaratan berhasil dikirim ke Petugas RM untuk diperiksa.');
    } finally {
      setSubmittingSelfForm(false);
    }
  };

  const activePersyaratan = standaloneMode && isEditingSelfForm
    ? draftPersyaratan
    : record?.persyaratan || [];
  const uploadedCount = activePersyaratan.filter(p => Boolean(p.fileName)).length;
  const activeTujuanLabel = standaloneMode && isEditingSelfForm
    ? (draftTujuan || 'Belum dipilih')
    : record?.tujuan || '-';

  return (
    <>
      <div className={standaloneMode ? 'min-h-screen bg-[#EEF4FB] py-6 px-3 sm:px-4 flex items-start justify-center' : 'fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5'}>
        <div className={`bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col ${standaloneMode ? '' : 'max-h-[92vh]'}`}>
          {/* Header */}
          <div className="bg-[#0B5ED7] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">
                  {standaloneMode
                    ? 'Formulir Pengajuan & Unggah Persyaratan Pemohon'
                    : 'Portal Unggah Persyaratan Pasien / Pemohon'}
                </h3>
                <p className="text-[11px] text-blue-100 truncate">
                  RS Universitas Esa Unggul &bull; Pelepasan Informasi Medis
                </p>
              </div>
            </div>
            {!standaloneMode && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 hover:text-white transition-colors cursor-pointer shrink-0"
                title="Tutup Portal"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
            {/* Reference Banner for Standalone Empty Entry vs Submitted Summary */}
            {standaloneMode && isEditingSelfForm ? (
              <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-blue-950 text-xs">
                    Pengisian Identitas &amp; Tujuan Pengajuan Pemohon
                  </span>
                  {record ? (
                    <span className="text-[10px] font-mono bg-white text-blue-800 px-2 py-0.5 rounded border border-blue-200 font-bold">
                      Token: {record.uploadToken}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono bg-white text-blue-800 px-2 py-0.5 rounded border border-blue-200 font-bold">
                      Registrasi Baru Mandiri
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-blue-900 leading-relaxed">
                  Lengkapi identitas pemohon, nama pasien, penanggung jawab, tujuan permohonan, serta unggah berkas persyaratannya agar petugas Rekam Medis dapat langsung memverifikasi pengajuan Anda.
                </p>
                <div className="text-[10.5px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1">
                  Batas waktu kelengkapan &amp; verifikasi: <strong>7×24 jam (168 jam)</strong> sejak pengajuan dikirim. Pengajuan yang melewati 7×24 jam tanpa verifikasi akan otomatis ditolak sistem.
                </div>
              </div>
            ) : (
              record && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-slate-900">{record.noRegister}</span>
                      <span className="text-[10px] font-mono bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded border border-blue-200">
                        {record.uploadToken}
                      </span>
                      {record.pemohonSubmittedAt && (
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                          Diisi Pemohon ({record.pemohonSubmittedAt.replace('T', ' ').substring(0, 16)})
                        </span>
                      )}
                    </div>
                    {standaloneMode && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            const lines = [
                              `No. Register: ${record.noRegister}`,
                              `Token Unggah: ${record.uploadToken}`,
                              `Pemohon: ${record.pemohonName} (${record.hubunganDenganPasien}) • HP: ${record.pemohonPhone}`,
                              `Pasien: ${record.patientName} (No. RM: ${record.patientNoRM || '-'})`,
                              `Penanggung Jawab: ${record.penanggungJawab || '-'} (${record.hubunganPenanggungJawab || '-'})`,
                              `Tujuan: ${record.tujuan}${record.tujuanLainnya ? ` (${record.tujuanLainnya})` : ''}`,
                              `Keperluan: ${record.keperluanPermohonan || '-'}`,
                              `Berkas terunggah: ${record.persyaratan.filter(p => p.fileName).map(p => p.fileName).join(', ') || 'Belum ada'}`
                            ].join('\n');
                            try {
                              await navigator.clipboard.writeText(lines);
                              setCopiedSummary(true);
                              setTimeout(() => setCopiedSummary(false), 2000);
                            } catch {
                              setUploadNotice('Silakan catat No. Register dan Token Unggah di atas.');
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-[11px] font-bold text-emerald-800 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedSummary ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedSummary ? 'Ringkasan Tersalin' : 'Salin Ringkasan / Bukti'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            populateDraftFromRecord(record);
                            setIsEditingSelfForm(true);
                            setUploadNotice(null);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 text-blue-600" />
                          <span>Ubah Identitas / Permohonan</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Identitas Pemohon &amp; Hubungan</span>
                      <span className="font-bold text-slate-900">{record.pemohonName}</span>
                      <span className="text-slate-600"> ({record.hubunganDenganPasien})</span>
                      <div className="text-[10.5px] text-slate-500 font-mono">
                        HP: {record.pemohonPhone} {record.pemohonDob ? `• Lhr ${record.pemohonDob}` : ''}
                      </div>
                      <div className="text-[10.5px] text-slate-500">{record.pemohonAddress}</div>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-500 block">Pasien &amp; Penanggung Jawab</span>
                      <span className="font-bold text-slate-900">{record.patientName}</span>
                      <span className="font-mono text-slate-500 ml-1.5">({record.patientNoRM || '-'})</span>
                      <div className="text-[10.5px] text-slate-700 mt-0.5">
                        Penanggung Jawab: <strong>{record.penanggungJawab || '-'}</strong>
                        {record.hubunganPenanggungJawab ? ` (${record.hubunganPenanggungJawab})` : ''}
                      </div>
                    </div>

                    <div className="sm:col-span-2 pt-1 border-t border-slate-200/80">
                      <span className="text-[11px] text-slate-500 block">Permohonan Untuk / Keperluan</span>
                      <span className="font-bold text-slate-900">
                        {record.tujuan}
                        {record.tujuan === 'Lainnya' && record.tujuanLainnya ? ` — ${record.tujuanLainnya}` : ''}
                      </span>
                      <span className="text-slate-500"> &bull; {record.tanggalPengajuan} {record.jamPengajuan}</span>
                      {record.keperluanPermohonan && (
                        <div className="text-[11px] text-slate-700 mt-0.5">
                          Keperluan: {record.keperluanPermohonan}
                        </div>
                      )}
                      {(() => {
                        const limitInfo = getPelepasanTimeLimitStatus(record);
                        return (
                          <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10.5px] font-semibold">
                            <Clock className="w-3 h-3 text-amber-700 shrink-0" />
                            <span>
                              Batas 7×24 jam: {limitInfo.deadlineDisplay} &bull; {limitInfo.statusLabel}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )
            )}

            {/* Shareable Link Box (only in Staff Modal view) */}
            {!standaloneMode && record && (
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-blue-900 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-blue-700" />
                    Tautan Publik Formulir &amp; Unggah Pemohon (Bisa Diakses Semua Orang)
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-blue-800 tabular-nums">
                    {uploadedCount}/{record.persyaratan.length} terunggah
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={uploadUrl}
                    className="flex-1 px-2.5 py-1.5 bg-white border border-blue-200 rounded-lg font-mono text-[11px] text-slate-700 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3 py-1.5 bg-[#0B5ED7] hover:bg-blue-800 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Tersalin' : 'Salin Link'}</span>
                  </button>
                </div>
              </div>
            )}

            {uploadNotice && (
              <div className="px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{uploadNotice}</span>
              </div>
            )}

            {errorMsg && (
              <div className="px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Self-Entry Identity, Penanggung Jawab & Purpose Form */}
            {standaloneMode && isEditingSelfForm && (
              <div className="space-y-4">
                {/* 1. Identitas Pemohon */}
                <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    1. Identitas Pemohon
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap Pemohon *</label>
                      <input
                        type="text"
                        value={draftPemohonName}
                        onChange={e => setDraftPemohonName(e.target.value)}
                        placeholder="Masukkan nama lengkap sesuai KTP"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Hubungan dengan Pasien *</label>
                      <select
                        value={draftHubungan}
                        onChange={e => {
                          const val = e.target.value;
                          setDraftHubungan(val);
                          if (val === 'Pasien Sendiri' && draftPemohonName.trim() && !draftPatientName.trim()) {
                            setDraftPatientName(draftPemohonName.trim());
                          }
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                      >
                        <option value="">-- Pilih Hubungan --</option>
                        {HUBUNGAN_PEMOHON_OPTIONS.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir Pemohon *</label>
                      <input
                        type="date"
                        value={draftPemohonDob}
                        onChange={e => setDraftPemohonDob(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nomor HP / WhatsApp *</label>
                      <input
                        type="tel"
                        value={draftPemohonPhone}
                        onChange={e => setDraftPemohonPhone(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili Pemohon *</label>
                      <input
                        type="text"
                        value={draftPemohonAddress}
                        onChange={e => setDraftPemohonAddress(e.target.value)}
                        placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Kota"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Identitas Pasien & Penanggung Jawab */}
                <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                      2. Identitas Pasien &amp; Penanggung Jawab
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        if (draftPemohonName.trim()) {
                          setDraftPenanggungJawab(draftPemohonName.trim());
                        }
                        if (draftHubungan) {
                          setDraftHubunganPJ(draftHubungan);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[10.5px] font-bold text-slate-700 cursor-pointer"
                    >
                      Samakan Penanggung Jawab dengan Pemohon
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap Pasien *</label>
                      <input
                        type="text"
                        value={draftPatientName}
                        onChange={e => setDraftPatientName(e.target.value)}
                        placeholder="Nama lengkap pasien yang dirawat"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">No. Rekam Medis (Opsional)</label>
                      <input
                        type="text"
                        value={draftPatientNoRM}
                        onChange={e => setDraftPatientNoRM(e.target.value)}
                        placeholder="Contoh: 00-01-XX (opsional)"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir Pasien (Opsional)</label>
                      <input
                        type="date"
                        value={draftPatientDob}
                        onChange={e => {
                          const nextDob = e.target.value;
                          const nextAnak = isPatientUnder17(nextDob, false);
                          setDraftPatientDob(nextDob);
                          setDraftIsPasienAnak(nextAnak);
                          syncDraftPersyaratan(draftTujuan, nextDob, nextAnak);
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-indigo-200 bg-indigo-50/70 text-[11px] font-semibold text-indigo-950 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draftIsPasienAnak}
                          onChange={e => {
                            const nextAnak = e.target.checked;
                            setDraftIsPasienAnak(nextAnak);
                            syncDraftPersyaratan(draftTujuan, draftPatientDob, nextAnak);
                          }}
                          className="rounded border-indigo-300 text-indigo-600"
                        />
                        <span>Pasien Anak (&lt; 17 Thn — Pakai KK/KIA &amp; KTP Penanggung Jawab)</span>
                      </label>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nama Penanggung Jawab *</label>
                      <input
                        type="text"
                        value={draftPenanggungJawab}
                        onChange={e => setDraftPenanggungJawab(e.target.value)}
                        placeholder="Penanggung jawab pasien / pengambilan berkas"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Hubungan Penanggung Jawab *</label>
                      <select
                        value={draftHubunganPJ}
                        onChange={e => setDraftHubunganPJ(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                      >
                        <option value="">-- Pilih Hubungan --</option>
                        {HUBUNGAN_PEMOHON_OPTIONS.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. Permohonan Untuk Apa */}
                <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    3. Permohonan Informasi (Untuk Apa)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className={draftTujuan === 'Lainnya' ? '' : 'sm:col-span-2'}>
                      <label className="block font-semibold text-slate-700 mb-1">Tujuan Pelepasan Informasi *</label>
                      <select
                        value={draftTujuan}
                        onChange={e => handleDraftTujuanChange(e.target.value as TujuanPelepasanInformasi | '')}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800 outline-none focus:border-blue-500"
                      >
                        <option value="">-- Pilih Tujuan Permohonan --</option>
                        {TUJUAN_PELEPASAN_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    {draftTujuan === 'Lainnya' && (
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Sebutkan Tujuan Lainnya *</label>
                        <input
                          type="text"
                          value={draftTujuanLainnya}
                          onChange={e => setDraftTujuanLainnya(e.target.value)}
                          placeholder="Contoh: Keperluan Pendidikan / Pengadilan"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                        />
                      </div>
                    )}

                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Keperluan / Keterangan Permohonan *
                      </label>
                      <textarea
                        rows={2}
                        value={draftKeperluan}
                        onChange={e => setDraftKeperluan(e.target.value)}
                        placeholder="Jelaskan permohonan ini diajukan untuk apa (contoh: klaim asuransi rawat inap, surat keterangan medis anak sekolah, kontrol RS rujukan)"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Requirement Upload List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 text-xs">
                  {standaloneMode && isEditingSelfForm
                    ? `4. Daftar Dokumen Persyaratan (${activeTujuanLabel})`
                    : `Daftar Dokumen Persyaratan (${activeTujuanLabel})`}
                </h4>
                <span className="text-[11px] text-slate-500">
                  Format: PDF, JPG, PNG (Maks. 5 MB)
                </span>
              </div>

              {activePersyaratan.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-[11px] text-slate-500">
                  Pilih <strong>Tujuan Pelepasan Informasi</strong> pada bagian di atas untuk memunculkan daftar berkas persyaratan yang harus diunggah.
                </div>
              ) : (
                activePersyaratan.map((req, idx) => {
                  const isReturned = req.validationStatus === 'Dikembalikan';
                  const isAccepted =
                    req.validationStatus === 'Diterima' ||
                    (!req.validationStatus && req.checked && Boolean(req.fileName));

                  return (
                    <div
                      key={req.id}
                      className={`p-3 rounded-xl border transition-colors ${
                        isReturned
                          ? 'bg-rose-50/60 border-rose-300'
                          : isAccepted || req.fileName
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-[11px] font-bold text-slate-400">#{idx + 1}</span>
                            <span className="font-bold text-slate-800">{req.label}</span>
                            {req.wajib ? (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                                Wajib
                              </span>
                            ) : (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                                Opsional
                              </span>
                            )}
                          </div>

                          {req.fileName ? (
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-emerald-800">
                              <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="font-semibold">{req.fileName}</span>
                              {req.fileSize && <span className="text-slate-500">({req.fileSize})</span>}
                              <span className="text-slate-500">
                                &bull; {req.uploadedBy} ({req.uploadedAt})
                              </span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-500">
                              Belum ada dokumen diunggah
                            </div>
                          )}

                          {isAccepted && (
                            <div className="text-[11px] text-emerald-800 font-semibold flex items-start gap-1.5 bg-emerald-100/70 border border-emerald-200 rounded-lg px-2.5 py-1.5 mt-1">
                              <UserCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                              <div>
                                <div>Validasi Berkas: Diterima ({req.validatedBy || req.checkedBy || 'Petugas RM'})</div>
                                {req.validationNote && <div className="text-[10px] font-normal text-emerald-900">{req.validationNote}</div>}
                              </div>
                            </div>
                          )}

                          {isReturned && (
                            <div className="text-[11px] text-rose-900 flex items-start gap-1.5 bg-rose-100/80 border border-rose-300 rounded-lg px-2.5 py-1.5 mt-1">
                              <RotateCcw className="w-3.5 h-3.5 text-rose-700 shrink-0 mt-0.5" />
                              <div>
                                <div className="font-bold">Berkas Dikembalikan oleh Petugas</div>
                                <div>
                                  Alasan: <strong>{req.validationNote || 'Berkas tidak sesuai / tidak terbaca'}</strong>. Silakan unggah ulang dokumen yang benar.
                                </div>
                              </div>
                            </div>
                          )}

                          {req.fileName && !isAccepted && !isReturned && (
                            <div className="text-[11px] text-amber-800 font-semibold flex items-center gap-1 mt-0.5">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>Menunggu pemeriksaan &amp; validasi petugas RM</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                          {req.fileName && (
                            <button
                              type="button"
                              onClick={() => setPreviewReq(req)}
                              className="px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Lihat</span>
                            </button>
                          )}
                          <label className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer shadow-2xs">
                            <Upload className="w-3.5 h-3.5 text-blue-600" />
                            <span>{isReturned ? 'Unggah Ulang' : req.fileName ? 'Ganti File' : 'Unggah Berkas'}</span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={e => {
                                handlePatientFileUpload(req.id, e.target.files?.[0] || null);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Optional Google Form Integration Card */}
            <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-indigo-950">
                    Integrasi Google Form (GForm) &amp; Tautan Google Drive
                  </div>
                  <p className="text-[11px] text-indigo-800">
                    {record?.gformUrl
                      ? 'Anda juga dapat mengunggah berkas melalui Google Form resmi unit RM lalu menempelkan link bukti unggahannya di bawah.'
                      : 'Catatan: Portal ini langsung menyimpan data & berkas ke SIMRS. Jika RS juga memakai Google Form, tempel link bukti submit GForm / Google Drive di bawah.'}
                  </p>
                </div>
                {resolvedGformUrl && (
                  <a
                    href={resolvedGformUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg font-bold text-[11px] flex items-center gap-1.5 shrink-0 self-start sm:self-center"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka Google Form</span>
                  </a>
                )}
              </div>

              {(onUpdateGformInfo || isEditingSelfForm) && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="url"
                    value={gformInput}
                    onChange={e => setGformInput(e.target.value)}
                    placeholder="Tempel link Google Drive / bukti submit Google Form (opsional)..."
                    className="flex-1 px-2.5 py-1.5 bg-white border border-indigo-200 rounded-lg text-[11px] text-slate-800 outline-none focus:border-indigo-500"
                  />
                  {!isEditingSelfForm && record && onUpdateGformInfo && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateGformInfo(record.id, { gformSubmissionLink: gformInput.trim() });
                        setUploadNotice('Tautan bukti Google Form / Google Drive berhasil disimpan ke register petugas.');
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-lg font-bold text-[11px] cursor-pointer shrink-0"
                    >
                      Simpan Link GForm/Drive
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 text-[11px] text-slate-600">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                Sesuai <strong>Permenkes No. 24 Tahun 2022</strong> tentang Rekam Medis, seluruh identitas dan dokumen yang dikirim melalui portal ini bersifat rahasia dan akan diperiksa langsung oleh Petugas Rekam Medis RS Universitas Esa Unggul.
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
            {standaloneMode && isEditingSelfForm ? (
              <>
                <button
                  type="button"
                  disabled={submittingSelfForm}
                  onClick={clearDraftFields}
                  className="px-3.5 py-2 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-700 border border-slate-300 font-bold rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Reset Isian
                </button>
                <button
                  type="button"
                  disabled={submittingSelfForm}
                  onClick={() => void handleSubmitSelfForm()}
                  className="px-4 py-2 bg-[#0B5ED7] hover:bg-blue-800 disabled:opacity-60 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingSelfForm ? 'Mengirim Pengajuan...' : 'Kirim Pengajuan & Berkas ke Petugas RM'}</span>
                </button>
              </>
            ) : standaloneMode ? (
              <>
                <span className="text-[11px] text-slate-500">
                  Anda dapat menutup halaman ini atau mengisi pengajuan baru.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearDraftFields();
                    setIsEditingSelfForm(true);
                    onStartNewSubmission?.();
                  }}
                  className="px-4 py-2 bg-[#0B5ED7] hover:bg-blue-800 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Isi Pengajuan Baru
                </button>
              </>
            ) : (
              <div className="ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-[#0B5ED7] hover:bg-blue-800 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Tutup Portal
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <PelepasanDocPreviewModal
        isOpen={Boolean(previewReq)}
        onClose={() => setPreviewReq(null)}
        requirement={previewReq}
        record={record}
        patient={patient}
        noRegister={record?.noRegister || 'Pengajuan Mandiri'}
        patientName={standaloneMode && isEditingSelfForm ? (draftPatientName || '-') : (record?.patientName || '-')}
        canValidate={false}
      />
    </>
  );
};
