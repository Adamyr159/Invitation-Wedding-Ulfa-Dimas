/**
 * Menyiapkan file bukti transfer untuk dikirim ke Google Apps Script.
 * - Foto (JPG/PNG/HEIC yang bisa dibaca browser) dikecilkan ke maks. 1600 px & dikompres JPEG
 *   agar upload cepat walau sinyal HP lemah.
 * - PDF dikirim apa adanya (maks. 5 MB).
 */
export interface BuktiFile {
  nama: string;
  mimeType: string;
  base64: string; // tanpa prefix "data:...;base64,"
  ukuranKb: number;
}

const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MAX_SIDE = 1600;

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gambar tidak bisa dibaca'));
    img.src = src;
  });
}

export async function prepareBuktiFile(file: File): Promise<BuktiFile> {
  if (file.type === 'application/pdf') {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error('Ukuran PDF maksimal 5 MB.');
    }
    const dataUrl = await readAsDataUrl(file);
    return {
      nama: file.name,
      mimeType: 'application/pdf',
      base64: dataUrl.split(',')[1] || '',
      ukuranKb: Math.round(file.size / 1024),
    };
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('Silakan pilih foto (JPG/PNG) atau file PDF.');
  }

  const img = await loadImage(await readAsDataUrl(file));
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser tidak mendukung kompres gambar.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.82);
  const base64 = jpegDataUrl.split(',')[1] || '';
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'bukti-transfer';
  return {
    nama: `${baseName}.jpg`,
    mimeType: 'image/jpeg',
    base64,
    ukuranKb: Math.round((base64.length * 3) / 4 / 1024),
  };
}
