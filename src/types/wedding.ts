export interface GuestEntry {
  pin: string;
  namaTamu: string;
  gelarAtauInstansi: string;
  kategori: string;
  kuotaMaksimal: number;
  statusBuka: 'Sudah Membuka' | 'Belum Membuka';
  waktuBukaTerakhir?: string;
}

export interface RsvpEntry {
  id: string;
  timestamp: string;
  pin: string;
  namaTamu: string;
  statusKehadiran: 'Hadir' | 'Berhalangan';
  jumlahHadir: number;
  sesiAcara: string;
  catatan: string;
}

export interface GiftConfirmationEntry {
  id: string;
  timestamp: string;
  pin: string;
  namaPengirim: string;
  metodeTujuan: string;
  nominalAtauBarang: string;
  pesanKonfirmasi: string;
  statusVerifikasi: 'Terkonfirmasi' | 'Menunggu Verifikasi';
}

export interface WishEntry {
  id: string;
  timestamp: string;
  pin: string;
  namaPengirim: string;
  /** Kosong jika tamu belum mengisi RSVP */
  statusKehadiran: 'Hadir' | 'Berhalangan' | '';
  isiUcapan: string;
}

export interface BankAccountInfo {
  id: string;
  namaBank: string;
  nomorRekening: string;
  atasNama: string;
  cabangAtauKeterangan: string;
}

/** Satu foto: file lokal di /public/images (utama) + ID Google Drive (cadangan jika file lokal belum ada). */
export interface PhotoSource {
  local: string;
  driveId: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  photo: PhotoSource;
}

export interface WeddingEvent {
  id: string;
  judul: string;
  tanggal: string;
  waktu: string;
  tempat: string;
  alamat: string;
  googleMapsUrl: string;
}

export interface WeddingConfig {
  namaPanggilanWanita: string;
  namaLengkapWanita: string;
  putriDariWanita: string;
  instagramWanita: string;
  instagramHandleWanita: string;
  namaPanggilanPria: string;
  namaLengkapPria: string;
  putraDariPria: string;
  instagramPria: string;
  instagramHandlePria: string;
  /** Nama lengkap pasangan tanpa gelar, untuk keterangan foto hero */
  namaPasangan: string;
  tanggalAcaraISO: string;
  tanggalTeksMasehi: string;
  acara: WeddingEvent[];
  penerimaKado: string;
  alamatKirimKado: string;
  kutipanAyat: string;
  sumberKutipan: string;
}
