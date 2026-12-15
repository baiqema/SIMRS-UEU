import React, { useRef, useState, useEffect } from 'react';
import {
  FileSignature,
  Printer,
  CheckCircle2,
  X,
  PenTool,
  ShieldCheck
} from 'lucide-react';
import { PelepasanInformasiRecord } from '../../types';
import { DigitalSignaturePad } from '../DigitalSignaturePad';
import { PrintFormModal } from '../forms/PrintFormModal';
import esaUnggulEmblem from '../../assets/logo-esa-unggul-emblem.png';
import { RmikLogo } from '../Logos';

interface SuratPelepasanInformasiModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: PelepasanInformasiRecord | null;
  defaultPetugasName?: string;
  readOnly?: boolean;
  onSaveSignatures: (
    recordId: string,
    payload: {
      pemohonName: string;
      pemohonSignatureImage: string;
      petugasName: string;
      petugasSignatureImage: string;
    }
  ) => void;
}

export const SuratPelepasanInformasiModal: React.FC<SuratPelepasanInformasiModalProps> = ({
  isOpen,
  onClose,
  record,
  defaultPetugasName = 'Petugas Rekam Medis',
  readOnly = false,
  onSaveSignatures
}) => {
  const [pemohonName, setPemohonName] = useState('');
  const [pemohonSig, setPemohonSig] = useState('');
  const [petugasName, setPetugasName] = useState('');
  const [petugasSig, setPetugasSig] = useState('');
  const [showSignEditor, setShowSignEditor] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const printDocRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (record) {
      setPemohonName(record.pemohonName || '');
      setPemohonSig(record.pemohonSignatureImage || '');
      setPetugasName(record.petugasName || defaultPetugasName);
      setPetugasSig(record.petugasSignatureImage || '');
      setSavedNotice(false);
    }
  }, [record, defaultPetugasName, isOpen]);

  if (!isOpen || !record) return null;

  const handleSave = () => {
    onSaveSignatures(record.id, {
      pemohonName: pemohonName.trim() || record.pemohonName,
      pemohonSignatureImage: pemohonSig,
      petugasName: petugasName.trim() || defaultPetugasName,
      petugasSignatureImage: petugasSig
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const formattedTanggal = record.tanggalPengajuan
    ? new Date(`${record.tanggalPengajuan}T00:00:00`).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : '-';

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[93vh] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0B5ED7] flex items-center justify-center shrink-0">
                <FileSignature className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">
                  Surat Persetujuan Pelepasan Informasi Medis / Informed Consent
                </h3>
                <p className="text-[11px] text-slate-300 truncate">
                  No. Register {record.noRegister} &bull; Mendukung Tanda Tangan Online &amp; Cetak A4
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Action Toolbar */}
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => setShowSignEditor(prev => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                    showSignEditor
                      ? 'bg-blue-50 border-blue-200 text-blue-800'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>{showSignEditor ? 'Sembunyikan Panel TTD Online' : 'Tampilkan Panel TTD Online'}</span>
                </button>
              )}
              {savedNotice && (
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Tanda tangan online tersimpan
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!readOnly && (
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan Tanda Tangan Online</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsPrintModalOpen(true)}
                className="px-3.5 py-2 bg-[#0B5ED7] hover:bg-blue-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / Unduh PDF</span>
              </button>
            </div>
          </div>

          {/* Body: Scrollable Sign Pad + A4 Document */}
          <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6 space-y-5">
            {showSignEditor && !readOnly && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      Panel Tanda Tangan Elektronik (Online Signature)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Goreskan tanda tangan di kanvas atau biarkan kosong bila hendak dicetak untuk tanda tangan basah di loket.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <DigitalSignaturePad
                    title="Tanda Tangan Pemohon / Pasien"
                    roleLabel="Pasien / Keluarga"
                    personName={pemohonName}
                    onNameChange={setPemohonName}
                    identifierNumber={record.hubunganDenganPasien}
                    signatureValue={pemohonSig}
                    onSignatureChange={setPemohonSig}
                    signedDate={`${record.tanggalPengajuan} ${record.jamPengajuan}`}
                  />
                  <DigitalSignaturePad
                    title="Verifikasi Petugas Rekam Medis"
                    roleLabel="Petugas Medis"
                    personName={petugasName}
                    onNameChange={setPetugasName}
                    identifierNumber="Unit Rekam Medis & Informasi Kesehatan"
                    signatureValue={petugasSig}
                    onSignatureChange={setPetugasSig}
                    signedDate={record.tanggalPengajuan}
                  />
                </div>
              </div>
            )}

            {/* Printable A4 Official Letter */}
            <div className="max-w-[820px] mx-auto bg-white border border-slate-300 shadow-sm rounded-xl p-5 sm:p-6">
              <div ref={printDocRef} className="bg-white text-slate-900 font-sans">
                <div
                  data-print-page="true"
                  className="bg-white text-slate-900 font-sans text-[11px] leading-snug space-y-3 p-1"
                >
                  {/* Kop RS */}
                  <div className="border-b-2 border-slate-900 pb-2.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 shrink-0">
                        <img
                          src={esaUnggulEmblem}
                          alt="Logo Universitas Esa Unggul"
                          className="w-10 h-10 object-contain"
                        />
                        <div className="w-px h-8 bg-slate-300" />
                        <RmikLogo size="md" showText={false} className="w-9 h-9" />
                      </div>
                      <div>
                        <h1 className="text-sm font-black uppercase tracking-tight text-slate-900">
                          RS UNIVERSITAS ESA UNGGUL JAKARTA
                        </h1>
                        <p className="text-[10.5px] text-slate-700 font-medium">
                          Instalasi Rekam Medis &amp; Informasi Kesehatan (RMIK)
                        </p>
                        <p className="text-[9.5px] text-slate-500">
                          Jl. Arjuna Utara No. 9, Kebon Jeruk, Jakarta Barat 11510 &bull; Telp. (021) 5678-9999
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 border-l border-slate-300 pl-3">
                      <div className="text-[9.5px] font-bold text-slate-500 uppercase">Formulir RM</div>
                      <div className="text-[11px] font-mono font-bold text-slate-900">RM.PI / 01</div>
                      <div className="text-[11px] font-mono font-bold text-blue-900 mt-0.5">
                        {record.noRegister}
                      </div>
                    </div>
                  </div>

                  {/* Title */}
                  <div className="text-center border-b border-slate-300 pb-2">
                    <h2 className="text-[13px] font-black uppercase tracking-wide text-slate-900">
                      SURAT PERSETUJUAN PELEPASAN INFORMASI MEDIS
                    </h2>
                    <p className="text-[10.5px] font-semibold text-slate-600">
                      (Informed Consent of Medical Record Information Release)
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Tanggal Pengajuan: {formattedTanggal} &bull; Pukul {record.jamPengajuan} WIB
                    </p>
                  </div>

                  {/* Identitas Pemohon & Pasien */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="border border-slate-400 rounded-md p-2.5 space-y-1">
                      <div className="text-[10.5px] font-bold uppercase tracking-wide text-slate-800 border-b border-slate-300 pb-1">
                        I. Identitas Pemohon / Penerima Informasi
                      </div>
                      <table className="w-full text-[10.5px]">
                        <tbody>
                          <tr>
                            <td className="py-0.5 text-slate-600 w-24">Nama Pemohon</td>
                            <td className="py-0.5 font-bold">: {pemohonName || record.pemohonName}</td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600">Tanggal Lahir</td>
                            <td className="py-0.5 font-mono">: {record.pemohonDob || '-'}</td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600">No. HP / WA</td>
                            <td className="py-0.5 font-mono">: {record.pemohonPhone || '-'}</td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600">Hubungan</td>
                            <td className="py-0.5 font-semibold">: {record.hubunganDenganPasien}</td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600">Penanggung Jwb</td>
                            <td className="py-0.5 font-semibold">
                              : {record.penanggungJawab || record.pemohonName}
                              {record.hubunganPenanggungJawab ? ` (${record.hubunganPenanggungJawab})` : ''}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600 align-top">Alamat</td>
                            <td className="py-0.5">: {record.pemohonAddress || '-'}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="border border-slate-400 rounded-md p-2.5 space-y-1">
                      <div className="text-[10.5px] font-bold uppercase tracking-wide text-slate-800 border-b border-slate-300 pb-1">
                        II. Identitas Pasien &amp; Tujuan Pelepasan
                      </div>
                      <table className="w-full text-[10.5px]">
                        <tbody>
                          <tr>
                            <td className="py-0.5 text-slate-600 w-24">Nama Pasien</td>
                            <td className="py-0.5 font-bold">: {record.patientName}</td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600">No. Rekam Medis</td>
                            <td className="py-0.5 font-mono font-bold">: {record.patientNoRM || '-'}</td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600">Tujuan Pelepasan</td>
                            <td className="py-0.5 font-bold">
                              : {record.tujuan}
                              {record.tujuan === 'Lainnya' && record.tujuanLainnya ? ` (${record.tujuanLainnya})` : ''}
                            </td>
                          </tr>
                          {record.keperluanPermohonan && (
                            <tr>
                              <td className="py-0.5 text-slate-600 align-top">Keperluan</td>
                              <td className="py-0.5">: {record.keperluanPermohonan}</td>
                            </tr>
                          )}
                          <tr>
                            <td className="py-0.5 text-slate-600">Alur Layanan</td>
                            <td className="py-0.5">: {record.alurProses}</td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-600">Status Verifikasi</td>
                            <td className="py-0.5 font-bold">: {record.statusPengajuan}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {record.statusPengajuan === 'Ditolak' && record.alasanPenolakan && (
                    <div className="border border-rose-400 bg-rose-50/70 rounded-md px-2.5 py-1.5 text-[10.5px] text-rose-900">
                      <strong>Catatan Penolakan Petugas:</strong> {record.alasanPenolakan}
                    </div>
                  )}

                  {/* Verifikasi Persyaratan */}
                  <div className="border border-slate-400 rounded-md p-2.5 space-y-1.5">
                    <div className="text-[10.5px] font-bold uppercase tracking-wide text-slate-800 border-b border-slate-300 pb-1">
                      III. Kelengkapan Persyaratan &amp; Verifikasi Administrasi
                    </div>
                    <table className="w-full border-collapse text-[10.5px]">
                      <thead>
                        <tr className="bg-slate-100 text-slate-800">
                          <th className="border border-slate-400 px-2 py-1 text-center w-8">No</th>
                          <th className="border border-slate-400 px-2 py-1 text-left">Persyaratan Administrasi</th>
                          <th className="border border-slate-400 px-2 py-1 text-center w-22">Status Ceklis</th>
                          <th className="border border-slate-400 px-2 py-1 text-left w-44">Lampiran / Sumber</th>
                        </tr>
                      </thead>
                      <tbody>
                        {record.persyaratan.map((req, idx) => (
                          <tr key={req.id}>
                            <td className="border border-slate-300 px-2 py-1 text-center font-mono">{idx + 1}</td>
                            <td className="border border-slate-300 px-2 py-1">
                              {req.label} {req.wajib ? <span className="font-semibold">(Wajib)</span> : '(Opsional)'}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-center font-bold">
                              {req.validationStatus === 'Dikembalikan'
                                ? 'Dikembalikan'
                                : req.validationStatus === 'Diterima'
                                ? 'Diterima (Valid)'
                                : req.checked
                                ? 'Lengkap'
                                : 'Belum'}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-[10px]">
                              {req.validationStatus === 'Dikembalikan'
                                ? `${req.fileName ? `${req.fileName} — ` : ''}Alasan: ${req.validationNote || 'Perlu perbaikan'}`
                                : req.fileName
                                ? `${req.fileName} (${req.uploadedBy || 'Petugas'})`
                                : 'Verifikasi fisik loket'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Klausul Persetujuan Hukum */}
                  <div className="bg-slate-50 border border-slate-400 rounded-md p-2.5 text-[10.5px] space-y-1">
                    <div className="font-bold text-slate-900 uppercase">
                      IV. Pernyataan Persetujuan (Informed Consent)
                    </div>
                    <p>
                      Dengan menandatangani surat ini, saya selaku Pasien / Pemohon yang sah menyatakan bahwa saya telah
                      memberikan persetujuan kepada <strong>RS Universitas Esa Unggul Jakarta</strong> untuk melepaskan
                      informasi kesehatan / salinan rekam medis tersebut di atas sesuai dengan ketentuan{' '}
                      <strong>UU No. 17 Tahun 2023 tentang Kesehatan</strong> dan{' '}
                      <strong>Permenkes No. 24 Tahun 2022 tentang Rekam Medis</strong>.
                    </p>
                    <p>
                      Saya bertanggung jawab penuh atas kerahasiaan, penyimpanan, dan penggunaan informasi medis yang telah
                      diberikan hanya untuk kepentingan <strong>{record.tujuan}</strong>, serta membebaskan Rumah Sakit dari
                      segala tuntutan hukum akibat penyalahgunaan dokumen oleh pihak ketiga setelah dokumen diserahkan.
                    </p>
                  </div>

                  {/* Blok Tanda Tangan Online / Cetak Basah */}
                  <div className="grid grid-cols-2 gap-4 pt-1 text-[10.5px]">
                    <div className="text-center border border-slate-400 rounded-md p-2.5">
                      <div className="font-semibold text-slate-800">Pemohon / Pasien yang Memberi Kuasa,</div>
                      <div className="h-16 flex items-center justify-center my-1">
                        {pemohonSig ? (
                          <img
                            src={pemohonSig}
                            alt="Tanda Tangan Pemohon"
                            className="max-h-14 object-contain"
                          />
                        ) : (
                          <span className="text-[9.5px] text-slate-400 italic">
                            ( Tanda Tangan Basah / Materai jika diperlukan )
                          </span>
                        )}
                      </div>
                      <div className="border-t border-slate-400 pt-1 font-bold text-slate-900">
                        ( {pemohonName || record.pemohonName} )
                      </div>
                      <div className="text-[9.5px] text-slate-600">Hubungan: {record.hubunganDenganPasien}</div>
                    </div>

                    <div className="text-center border border-slate-400 rounded-md p-2.5">
                      <div className="font-semibold text-slate-800">Jakarta, {formattedTanggal}</div>
                      <div className="text-[10px] text-slate-600">Petugas Unit Rekam Medis,</div>
                      <div className="h-14 flex items-center justify-center my-1">
                        {petugasSig ? (
                          <img
                            src={petugasSig}
                            alt="Tanda Tangan Petugas RM"
                            className="max-h-12 object-contain"
                          />
                        ) : (
                          <span className="text-[9.5px] text-slate-400 italic">
                            ( Tanda Tangan &amp; Stempel Unit RM )
                          </span>
                        )}
                      </div>
                      <div className="border-t border-slate-400 pt-1 font-bold text-slate-900">
                        ( {petugasName || record.petugasName || defaultPetugasName} )
                      </div>
                      <div className="text-[9.5px] text-slate-600 flex items-center justify-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-700" />
                        Terverifikasi SIMRS RMIK
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PrintFormModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        sourceElement={printDocRef.current}
        documentTitle={`Surat Pelepasan Informasi Medis - ${record.noRegister}`}
        fileBaseName={`Surat_Pelepasan_Informasi_${record.noRegister}_${record.patientName}`}
      />
    </>
  );
};
