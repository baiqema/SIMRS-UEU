import React, { useEffect, useRef, useState } from 'react';
import { X, Printer, FileDown, FileCode2, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import {
  preparePrintableClone,
  exportFormToPdf,
  downloadPrintableHtml,
  tryNativePrint
} from '../../utils/formPrintHelper';

interface PrintFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceElement: HTMLElement | null;
  documentTitle: string;
  fileBaseName: string;
  supportsOfficialOnly?: boolean;
  initialOfficialOnly?: boolean;
}

export const PrintFormModal: React.FC<PrintFormModalProps> = ({
  isOpen,
  onClose,
  sourceElement,
  documentTitle,
  fileBaseName,
  supportsOfficialOnly = false,
  initialOfficialOnly = false
}) => {
  const [officialOnly, setOfficialOnly] = useState(initialOfficialOnly);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOfficialOnly(initialOfficialOnly);
    setFeedback(null);
  }, [isOpen, initialOfficialOnly]);

  // Render pratinjau langsung dokumen yang sudah dibersihkan di dalam modal
  useEffect(() => {
    if (!isOpen || !sourceElement || !previewContainerRef.current) return;
    const container = previewContainerRef.current;
    container.innerHTML = '';
    const clone = preparePrintableClone(sourceElement, officialOnly);
    clone.classList.add('space-y-6');
    container.appendChild(clone);
  }, [isOpen, sourceElement, officialOnly]);

  if (!isOpen) return null;

  const sanitizeFileName = (name: string) =>
    name.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');

  const handleDownloadPdf = async () => {
    if (!sourceElement || isExportingPdf) return;
    setIsExportingPdf(true);
    setPdfProgress(null);
    setFeedback(null);
    try {
      const suffix = officialOnly ? '_Dokumen_Resmi' : '_Lengkap';
      const pdfName = `${sanitizeFileName(fileBaseName)}${suffix}.pdf`;
      await exportFormToPdf(sourceElement, pdfName, officialOnly, (current, total) => {
        setPdfProgress({ current, total });
      });
      setFeedback({
        type: 'success',
        text: `File PDF "${pdfName}" berhasil dibuat dan diunduh. Anda dapat langsung membukanya untuk dicetak.`
      });
    } catch (err) {
      console.error('Export PDF error:', err);
      setFeedback({
        type: 'error',
        text: 'Gagal membuat file PDF otomatis. Silakan gunakan tombol "Unduh File Siap Cetak (.html)" di samping.'
      });
    } finally {
      setIsExportingPdf(false);
      setPdfProgress(null);
    }
  };

  const handleDownloadHtml = async () => {
    if (!sourceElement) return;
    setFeedback(null);
    try {
      const suffix = officialOnly ? '_Dokumen_Resmi' : '_Lengkap';
      const htmlName = `${sanitizeFileName(fileBaseName)}${suffix}.html`;
      await downloadPrintableHtml(sourceElement, documentTitle, htmlName, officialOnly);
      setFeedback({
        type: 'success',
        text: `File "${htmlName}" berhasil diunduh. Klik dua kali file tersebut di folder Unduhan untuk mencetak lewat browser.`
      });
    } catch (err) {
      console.error('Export HTML error:', err);
      setFeedback({
        type: 'error',
        text: 'Gagal membuat file cetak HTML.'
      });
    }
  };

  const handleDirectBrowserPrint = async () => {
    setFeedback(null);
    const ok = await tryNativePrint(officialOnly);
    if (!ok) {
      setFeedback({
        type: 'info',
        text: 'Tampilan preview iframe membatasi dialog cetak langsung browser. Silakan klik "Unduh PDF (Siap Cetak)" atau "Unduh File Cetak (.html)" untuk mencetak.'
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header Modal */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center shrink-0">
              <Printer className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate">{documentTitle}</h3>
              <p className="text-[11px] text-slate-300 truncate">
                Pratinjau Cetak & Ekspor PDF Ukuran A4 (Seluruh isian, centang, dan lampiran terbawa)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar Aksi Cetak / Unduh */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {supportsOfficialOnly ? (
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setOfficialOnly(true)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  officialOnly ? 'bg-sky-700 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Hanya Dokumen Resmi
              </button>
              <button
                type="button"
                onClick={() => setOfficialOnly(false)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  !officialOnly ? 'bg-sky-700 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Semua Bagian (I - IV/V)
              </button>
            </div>
          ) : (
            <div className="text-xs font-semibold text-slate-600">
              Siap dicetak ukuran A4 Portrait
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isExportingPdf || !sourceElement}
              onClick={handleDownloadPdf}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {pdfProgress
                      ? `Membuat PDF (${pdfProgress.current}/${pdfProgress.total})...`
                      : 'Membuat PDF...'}
                  </span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4" />
                  <span>Unduh PDF (Siap Cetak)</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isExportingPdf || !sourceElement}
              onClick={handleDownloadHtml}
              className="px-3.5 py-2 bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <FileCode2 className="w-4 h-4" />
              <span>Unduh File Cetak (.html)</span>
            </button>

            <button
              type="button"
              onClick={handleDirectBrowserPrint}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Browser</span>
            </button>
          </div>
        </div>

        {/* Pesan Status */}
        {feedback && (
          <div
            className={`mx-5 mt-3 px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 shrink-0 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : feedback.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Area Pratinjau Dokumen A4 */}
        <div className="flex-1 overflow-y-auto bg-slate-200/80 p-4 sm:p-6">
          <div
            ref={previewContainerRef}
            className="mx-auto max-w-[900px] bg-white p-4 sm:p-6 rounded-xl shadow-md border border-slate-300"
          />
        </div>
      </div>
    </div>
  );
};
