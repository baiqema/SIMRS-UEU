import { jsPDF } from 'jspdf';
import * as htmlToImage from 'html-to-image';

/**
 * Mencoba memanggil window.print() bawaan browser.
 * Jika berada di dalam iframe sandbox (seperti preview AI Studio) yang memblokir window.print(),
 * fungsi mengembalikan false agar UI dapat langsung membuka modal Pratinjau & Unduh PDF.
 */
export function tryNativePrint(officialOnly = false): Promise<boolean> {
  return new Promise((resolve) => {
    const cleanup = () => {
      if (officialOnly) {
        document.body.classList.remove('print-official-only');
      }
    };

    if (officialOnly) {
      document.body.classList.add('print-official-only');
    }

    let beforePrintFired = false;
    const onBeforePrint = () => {
      beforePrintFired = true;
    };
    const onAfterPrint = () => {
      cleanup();
    };

    window.addEventListener('beforeprint', onBeforePrint, { once: true });
    window.addEventListener('afterprint', onAfterPrint, { once: true });

    try {
      window.print();
    } catch {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
      cleanup();
      resolve(false);
      return;
    }

    setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      let isInIframe = false;
      try {
        isInIframe = window.self !== window.top;
      } catch {
        isInIframe = true;
      }
      // Jika berjalan di dalam iframe dan dialog print tidak muncul (beforeprint tidak terpanggil)
      if (!beforePrintFired && isInIframe) {
        cleanup();
        resolve(false);
      } else {
        setTimeout(cleanup, 1200);
        resolve(true);
      }
    }, 60);
  });
}

/**
 * Mengkloning elemen formulir beserta seluruh nilai input/textarea/select aktif,
 * lalu mengubah kontrol input teks menjadi elemen statis agar tidak terpotong saat cetak/PDF.
 */
export function preparePrintableClone(sourceEl: HTMLElement, officialOnly: boolean): HTMLElement {
  const clone = sourceEl.cloneNode(true) as HTMLElement;

  // 1. Sinkronkan input/textarea/select SEBELUM menghapus elemen apa pun agar indeks 1:1
  const srcInputs = Array.from(sourceEl.querySelectorAll('input'));
  const cloneInputs = Array.from(clone.querySelectorAll('input'));

  srcInputs.forEach((srcInput, idx) => {
    const targetInput = cloneInputs[idx];
    if (!targetInput) return;

    const inputType = (srcInput.getAttribute('type') || 'text').toLowerCase();
    if (inputType === 'checkbox' || inputType === 'radio') {
      targetInput.checked = srcInput.checked;
      if (srcInput.checked) {
        targetInput.setAttribute('checked', 'checked');
      } else {
        targetInput.removeAttribute('checked');
      }
      return;
    }

    // Input teks / tanggal / angka / waktu diubah ke span/div statis agar isi penuh terlihat
    const insideTableCell = Boolean(srcInput.closest('td, th'));
    const replacement = document.createElement(targetInput.classList.contains('w-full') ? 'div' : 'span');
    replacement.className = targetInput.className;
    replacement.style.minHeight = '1.35em';
    replacement.style.lineHeight = '1.4';
    replacement.style.whiteSpace = 'normal';
    replacement.style.wordBreak = 'break-word';
    if (!targetInput.classList.contains('w-full')) {
      replacement.style.display = 'inline-block';
      replacement.style.verticalAlign = 'middle';
    }
    if (targetInput.getAttribute('style')) {
      replacement.setAttribute('style', `${targetInput.getAttribute('style')}; min-height: 1.35em; white-space: normal; word-break: break-word;`);
    }
    if (insideTableCell) {
      replacement.style.border = 'none';
      replacement.style.borderRadius = '0';
      replacement.style.background = 'transparent';
      replacement.style.padding = '1px 2px';
    }
    replacement.textContent = srcInput.value || '\u00A0';
    targetInput.replaceWith(replacement);
  });

  const srcTextareas = Array.from(sourceEl.querySelectorAll('textarea'));
  const cloneTextareas = Array.from(clone.querySelectorAll('textarea'));

  srcTextareas.forEach((srcTa, idx) => {
    const targetTa = cloneTextareas[idx];
    if (!targetTa) return;
    const insideTableCell = Boolean(srcTa.closest('td, th'));
    const replacement = document.createElement('div');
    replacement.className = targetTa.className;
    replacement.style.height = 'auto';
    replacement.style.minHeight = insideTableCell ? '1.5em' : '2.4em';
    replacement.style.overflow = 'visible';
    replacement.style.whiteSpace = 'pre-wrap';
    replacement.style.wordBreak = 'break-word';
    if (insideTableCell) {
      replacement.style.border = 'none';
      replacement.style.borderRadius = '0';
      replacement.style.background = 'transparent';
      replacement.style.padding = '1px 2px';
    }
    replacement.textContent = srcTa.value || '\u00A0';
    targetTa.replaceWith(replacement);
  });

  const srcSelects = Array.from(sourceEl.querySelectorAll('select'));
  const cloneSelects = Array.from(clone.querySelectorAll('select'));

  srcSelects.forEach((srcSel, idx) => {
    const targetSel = cloneSelects[idx];
    if (!targetSel) return;
    const insideTableCell = Boolean(srcSel.closest('td, th'));
    const selectedText = srcSel.options[srcSel.selectedIndex]?.text || srcSel.value || '\u00A0';
    const replacement = document.createElement(targetSel.classList.contains('w-full') ? 'div' : 'span');
    replacement.className = targetSel.className;
    replacement.style.minHeight = '1.35em';
    if (!targetSel.classList.contains('w-full')) {
      replacement.style.display = 'inline-block';
    }
    if (insideTableCell) {
      replacement.style.border = 'none';
      replacement.style.borderRadius = '0';
      replacement.style.background = 'transparent';
      replacement.style.padding = '1px 2px';
    }
    replacement.textContent = selectedText;
    targetSel.replaceWith(replacement);
  });

  // 2. Hapus elemen yang hanya untuk tampilan layar (toolbar, tombol tambah/hapus, dll.)
  const allElements = Array.from(clone.querySelectorAll('*'));
  allElements.forEach((el) => {
    const cls = el.getAttribute('class') || '';
    if (
      el.classList.contains('print:hidden') ||
      el.classList.contains('no-print') ||
      /\bprint:hidden\b/.test(cls)
    ) {
      el.remove();
      return;
    }
    if (officialOnly && el.classList.contains('non-official-print-section')) {
      el.remove();
    }
  });

  // 3. Buka batasan scroll / tinggi maksimal dan hapus bayangan agar hasil cetak bersih
  clone.style.maxWidth = 'none';
  clone.style.width = '100%';
  clone.style.paddingBottom = '0';
  clone.style.margin = '0';

  const remaining = Array.from(clone.querySelectorAll('*')) as HTMLElement[];
  remaining.forEach((el) => {
    const cls = el.getAttribute('class') || '';
    if (
      /\boverflow-(hidden|y-auto|x-auto|auto)\b/.test(cls) ||
      /\bmax-h-/.test(cls) ||
      el.classList.contains('custom-scrollbar-visible')
    ) {
      el.style.overflow = 'visible';
      el.style.maxHeight = 'none';
      el.style.height = 'auto';
    }
    if (/\bshadow-/.test(cls) || /\bprint:shadow-none\b/.test(cls)) {
      el.style.boxShadow = 'none';
    }
    // Terapkan utility Tailwind `print:*` agar pratinjau modal dan ekspor PDF identik dengan @media print
    if (/\bprint:border-0\b/.test(cls)) {
      el.style.border = '0px';
    }
    if (/\bprint:border-r-0\b/.test(cls)) {
      el.style.borderRight = '0px';
    }
    if (/\bprint:border-b-0\b/.test(cls)) {
      el.style.borderBottom = '0px';
    }
    if (/\bprint:border-l-0\b/.test(cls)) {
      el.style.borderLeft = '0px';
    }
    if (/\bprint:border-t-0\b/.test(cls)) {
      el.style.borderTop = '0px';
    }
    if (/\bprint:bg-transparent\b/.test(cls)) {
      el.style.backgroundColor = 'transparent';
    }
    if (/\bprint:p-0\b/.test(cls)) {
      el.style.padding = '0px';
    } else if (/\bprint:p-0\.5\b/.test(cls)) {
      el.style.padding = '2px';
    } else if (/\bprint:p-2\b/.test(cls)) {
      el.style.padding = '8px';
    } else if (/\bprint:p-3\b/.test(cls)) {
      el.style.padding = '12px';
    }
    if (/\bprint:min-h-0\b/.test(cls)) {
      el.style.minHeight = '0px';
    }
  });

  // 4. Pastikan kolom terakhir setiap baris tabel yang berada di dalam kotak berbingkai tidak menghasilkan garis ganda
  Array.from(clone.querySelectorAll('table')).forEach((table) => {
    const parentBorderBox = table.parentElement;
    const parentCls = parentBorderBox?.getAttribute('class') || '';
    const sitsDirectlyInBorderedWrapper =
      Boolean(parentBorderBox) &&
      /\bborder(-2)?\b/.test(parentCls) &&
      /\bborder-black\b/.test(parentCls) &&
      !/\bp-\d/.test(parentCls);

    if (sitsDirectlyInBorderedWrapper) {
      Array.from(table.querySelectorAll('tr')).forEach((tr) => {
        const lastCell = tr.lastElementChild as HTMLElement | null;
        if (lastCell && (lastCell.tagName === 'TD' || lastCell.tagName === 'TH')) {
          lastCell.style.borderRight = '0px';
        }
      });
    }
  });

  return clone;
}

/**
 * Mengonversi gambar lokal/same-origin ke Data URL agar file HTML cetak mandiri tetap memuat logo/gambar secara offline.
 */
async function inlineImagesAsDataUrls(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      const src = img.getAttribute('src');
      if (!src || src.startsWith('data:')) return;
      try {
        const absoluteUrl = new URL(src, window.location.origin).href;
        img.setAttribute('src', absoluteUrl);
        if (absoluteUrl.startsWith(window.location.origin)) {
          const response = await fetch(absoluteUrl);
          if (!response.ok) return;
          const blob = await response.blob();
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result || ''));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          if (dataUrl) {
            img.setAttribute('src', dataUrl);
          }
        }
      } catch {
        // Biarkan URL asli jika gagal fetch
      }
    })
  );
}

/**
 * Menghasilkan file PDF multi-halaman ukuran A4 dari elemen formulir dan langsung mengunduhnya.
 * Bekerja penuh bahkan di dalam iframe sandbox yang memblokir window.print().
 */
export async function exportFormToPdf(
  sourceEl: HTMLElement,
  fileName: string,
  officialOnly: boolean,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-15000px';
  host.style.top = '0';
  host.style.width = '920px';
  host.style.backgroundColor = '#ffffff';
  host.style.color = '#000000';
  host.style.padding = '12px';
  host.style.zIndex = '-1';
  host.className = 'font-sans';

  const clone = preparePrintableClone(sourceEl, officialOnly);
  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    // Tunggu render layout & gambar selesai
    await new Promise((r) => setTimeout(r, 150));

    // Cari blok halaman resmi [data-print-page], atau gunakan root jika root bertanda data-print-page
    const explicitPages = Array.from(clone.querySelectorAll('[data-print-page]')) as HTMLElement[];
    let blocks: HTMLElement[] = explicitPages;

    if (blocks.length === 0) {
      if (clone.hasAttribute('data-print-page')) {
        blocks = [clone];
      } else {
        // Kumpulkan blok anak langsung dari root clone yang masih memiliki konten
        blocks = Array.from(clone.children).filter(
          (child): child is HTMLElement =>
            child instanceof HTMLElement && child.offsetHeight > 0 && child.innerText.trim().length > 0
        );
        if (blocks.length === 0) {
          blocks = [clone];
        }
      }
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pageWidthMm = 210;
    const pageHeightMm = 297;
    const marginMm = 8;
    const usableWidthMm = pageWidthMm - marginMm * 2; // 194mm
    const usableHeightMm = pageHeightMm - marginMm * 2; // 281mm

    let isFirstPdfPage = true;

    for (let i = 0; i < blocks.length; i++) {
      onProgress?.(i + 1, blocks.length);
      const block = blocks[i];
      if (block.offsetHeight === 0 || block.offsetWidth === 0) continue;

      const canvas = await htmlToImage.toCanvas(block, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
        skipFonts: true,
        cacheBust: false
      });

      const pxPerMm = canvas.width / usableWidthMm;
      const maxSliceHeightPx = Math.floor(usableHeightMm * pxPerMm);

      if (canvas.height <= maxSliceHeightPx * 1.04) {
        // Muat dalam 1 halaman A4 (sedikit toleransi 4% agar header/footer tidak terpisah)
        if (!isFirstPdfPage) pdf.addPage();
        isFirstPdfPage = false;

        let renderW = usableWidthMm;
        let renderH = (canvas.height / canvas.width) * usableWidthMm;
        if (renderH > usableHeightMm) {
          const scale = usableHeightMm / renderH;
          renderH = usableHeightMm;
          renderW = renderW * scale;
        }
        const xOffset = marginMm + (usableWidthMm - renderW) / 2;
        const imgData = canvas.toDataURL('image/jpeg', 0.94);
        pdf.addImage(imgData, 'JPEG', xOffset, marginMm, renderW, renderH, undefined, 'FAST');
      } else {
        // Potong blok yang sangat tinggi menjadi beberapa halaman A4 secara proporsional
        let offsetY = 0;
        while (offsetY < canvas.height) {
          const sliceH = Math.min(maxSliceHeightPx, canvas.height - offsetY);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceH;
          const ctx = sliceCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            ctx.drawImage(canvas, 0, offsetY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
          }

          if (!isFirstPdfPage) pdf.addPage();
          isFirstPdfPage = false;

          const sliceRenderH = (sliceH / canvas.width) * usableWidthMm;
          const imgData = sliceCanvas.toDataURL('image/jpeg', 0.94);
          pdf.addImage(imgData, 'JPEG', marginMm, marginMm, usableWidthMm, sliceRenderH, undefined, 'FAST');
          offsetY += sliceH;
        }
      }
    }

    pdf.save(fileName);
  } finally {
    host.remove();
  }
}

/**
 * Mengumpulkan CSS aktif aplikasi dan menghasilkan file HTML mandiri siap cetak
 * yang bisa langsung dibuka di tab browser dan otomatis memicu dialog print.
 */
export async function downloadPrintableHtml(
  sourceEl: HTMLElement,
  documentTitle: string,
  fileName: string,
  officialOnly: boolean
): Promise<void> {
  const clone = preparePrintableClone(sourceEl, officialOnly);
  await inlineImagesAsDataUrls(clone);

  // Kumpulkan semua CSS internal (Tailwind + index.css)
  let collectedCss = '';
  Array.from(document.styleSheets).forEach((sheet) => {
    try {
      const rules = Array.from(sheet.cssRules || []);
      collectedCss += rules.map((r) => r.cssText).join('\n') + '\n';
    } catch {
      // Abaikan stylesheet eksternal lintas domain (Google Fonts)
    }
  });

  const htmlString = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${documentTitle.replace(/</g, '&lt;')}</title>
  <style>
${collectedCss}
    body {
      background: #f1f5f9 !important;
      color: #000000 !important;
      padding: 20px;
      margin: 0;
    }
    .export-toolbar {
      max-width: 920px;
      margin: 0 auto 16px auto;
      padding: 12px 16px;
      background: #0f172a;
      color: #ffffff;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-family: system-ui, sans-serif;
      font-size: 13px;
    }
    .export-toolbar button {
      background: #0284c7;
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
    }
    .export-sheet-wrap {
      max-width: 920px;
      margin: 0 auto;
    }
    [data-print-page] {
      margin-bottom: 20px;
    }
    @media print {
      body {
        background: #ffffff !important;
        padding: 0 !important;
      }
      .export-toolbar {
        display: none !important;
      }
      .export-sheet-wrap {
        max-width: none !important;
        width: 100% !important;
      }
      [data-print-page] {
        margin-bottom: 0 !important;
        break-after: page;
        page-break-after: always;
      }
      [data-print-page]:last-child {
        break-after: auto;
        page-break-after: auto;
      }
    }
  </style>
</head>
<body>
  <div class="export-toolbar">
    <div><strong>${documentTitle.replace(/</g, '&lt;')}</strong> &bull; Siap Cetak Ukuran A4</div>
    <button onclick="window.print()">Cetak / Simpan sebagai PDF</button>
  </div>
  <div class="export-sheet-wrap">
    ${clone.outerHTML}
  </div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 350);
    });
  </script>
</body>
</html>`;

  const blob = new Blob([htmlString], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
