import React, { useState } from 'react';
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
  Clock
} from 'lucide-react';
import { Patient, PelepasanInformasiRecord, PelepasanPersyaratanItem } from '../../types';
import { getPatientUploadLink } from '../../data/pelepasanInformasiData';
import { PelepasanDocPreviewModal } from './PelepasanDocPreviewModal';

interface PelepasanUploadPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: PelepasanInformasiRecord | null;
  patient?: Patient | null;
  onUpdatePersyaratan: (recordId: string, updatedItems: PelepasanPersyaratanItem[], actorLabel: string) => void;
  onUpdateGformInfo?: (recordId: string, payload: { gformUrl?: string; gformSubmissionLink?: string }) => void;
  standaloneMode?: boolean;
}

export const PelepasanUploadPortalModal: React.FC<PelepasanUploadPortalModalProps> = ({
  isOpen,
  onClose,
  record,
  patient = null,
  onUpdatePersyaratan,
  onUpdateGformInfo,
  standaloneMode = false
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gformInput, setGformInput] = useState(record?.gformSubmissionLink || '');
  const [previewReq, setPreviewReq] = useState<PelepasanPersyaratanItem | null>(null);

  React.useEffect(() => {
    setGformInput(record?.gformSubmissionLink || '');
  }, [record?.id, record?.gformSubmissionLink]);

  if (!isOpen || !record) return null;

  const uploadUrl = getPatientUploadLink(record.uploadToken);

  const handleCopyLink = async () => {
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
      const updated = record.persyaratan.map(item =>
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
          : item
      );
      onUpdatePersyaratan(record.id, updated, `${record.pemohonName} (Portal Unggah Pasien)`);
      setUploadNotice(`Berkas "${file.name}" berhasil diunggah dan diteruskan untuk validasi petugas RM.`);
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

  const uploadedCount = record.persyaratan.filter(p => Boolean(p.fileName)).length;

  return (
    <>
      <div className={standaloneMode ? 'min-h-screen bg-[#EEF4FB] py-8 px-4 flex items-start justify-center' : 'fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5'}>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="bg-[#0B5ED7] text-white px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">
                  Portal Unggah Persyaratan Pasien / Pemohon
                </h3>
                <p className="text-[11px] text-blue-100 truncate">
                  RS Universitas Esa Unggul &bull; Pelepasan Informasi Medis
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 hover:text-white transition-colors cursor-pointer"
              title={standaloneMode ? 'Masuk ke SIMRS' : 'Tutup Portal'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-4 text-xs">
            {/* Request Summary */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <span className="text-[11px] text-slate-500 block">No. Register &amp; Token Unggah</span>
                <span className="font-mono font-bold text-slate-900">{record.noRegister}</span>
                <span className="ml-2 text-[10px] font-mono bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded border border-blue-200">
                  {record.uploadToken}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Tujuan Pelepasan Informasi</span>
                <span className="font-bold text-slate-900">{record.tujuan}</span>
                <span className="text-slate-500"> &bull; {record.tanggalPengajuan} {record.jamPengajuan}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Nama Pasien / No. RM</span>
                <span className="font-bold text-slate-800">{record.patientName}</span>
                <span className="font-mono text-slate-500 ml-1.5">({record.patientNoRM})</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Pemohon &amp; Hubungan</span>
                <span className="font-bold text-slate-800">{record.pemohonName}</span>
                <span className="text-slate-500"> ({record.hubunganDenganPasien})</span>
              </div>
            </div>

            {/* Shareable Link Box */}
            {!standaloneMode && (
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-blue-900 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-blue-700" />
                    Tautan Unggah Mandiri untuk Pasien / Pemohon (Kirim via WhatsApp / SMS)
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

            {/* Requirement Upload List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 text-xs">
                  Daftar Dokumen Persyaratan ({record.tujuan})
                </h4>
                <span className="text-[11px] text-slate-500">
                  Format: PDF, JPG, PNG (Maks. 3 MB)
                </span>
              </div>

              {record.persyaratan.map((req, idx) => {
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

                        {/* Validation Status Readout */}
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
              })}
            </div>

            {/* Optional Google Form Integration Card */}
            <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-indigo-950">
                    Integrasi Google Form (GForm) &amp; Tautan Google Drive
                  </div>
                  <p className="text-[11px] text-indigo-800">
                    {record.gformUrl
                      ? 'Anda juga dapat mengunggah berkas melalui Google Form resmi unit RM lalu menempelkan link bukti unggahannya di bawah.'
                      : 'Catatan: Portal ini langsung menyimpan berkas ke SIMRS. Jika RS juga memakai Google Form, tempel link bukti submit GForm / Google Drive di bawah.'}
                  </p>
                </div>
                {record.gformUrl && (
                  <a
                    href={record.gformUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg font-bold text-[11px] flex items-center gap-1.5 shrink-0 self-start sm:self-center"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka Google Form</span>
                  </a>
                )}
              </div>

              {onUpdateGformInfo && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="url"
                    value={gformInput}
                    onChange={e => setGformInput(e.target.value)}
                    placeholder="Tempel link Google Drive / bukti submit Google Form (opsional)..."
                    className="flex-1 px-2.5 py-1.5 bg-white border border-indigo-200 rounded-lg text-[11px] text-slate-800 outline-none focus:border-indigo-500"
                  />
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
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 text-[11px] text-slate-600">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                Sesuai <strong>Permenkes No. 24 Tahun 2022</strong> tentang Rekam Medis, seluruh dokumen yang diunggah melalui portal ini bersifat rahasia dan hanya digunakan untuk verifikasi pelepasan informasi medis oleh Petugas Rekam Medis RS Universitas Esa Unggul.
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#0B5ED7] hover:bg-blue-800 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
            >
              {standaloneMode ? 'Selesai & Kembali ke Login SIMRS' : 'Tutup Portal'}
            </button>
          </div>
        </div>
      </div>

      <PelepasanDocPreviewModal
        isOpen={Boolean(previewReq)}
        onClose={() => setPreviewReq(null)}
        requirement={previewReq}
        record={record}
        patient={patient}
        noRegister={record.noRegister}
        patientName={record.patientName}
        canValidate={false}
      />
    </>
  );
};
