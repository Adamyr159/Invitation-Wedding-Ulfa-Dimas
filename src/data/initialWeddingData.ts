import {
  BankAccountInfo,
  GalleryPhoto,
  PhotoSource,
  WeddingConfig,
} from '../types/wedding';

/**
 * ============================================================================
 * DATA UNDANGAN ULFA AZIZAH & ADIMAS NOPIYANTO
 * Semua teks undangan diambil dari file ini. Ubah di sini, bukan di App.tsx.
 * ============================================================================
 */

const MAPS_MASJID_AL_MUBAROK = 'https://maps.app.goo.gl/LgHRWBQuK9qwe6TZ6';
const MAPS_UNDUH_MANTU = 'https://maps.app.goo.gl/CkDqVw477w3AT65X7';

export const INITIAL_WEDDING_CONFIG: WeddingConfig = {
  namaPanggilanWanita: 'Ulfa',
  namaLengkapWanita: 'Ulfa Azizah, S.Kom',
  putriDariWanita: 'Putri ke-3 (Tiga) dari Alm. Bapak Kaidi & Ibu Supriyatiningsih',
  instagramWanita: 'https://www.instagram.com/ulfaazzhh',
  instagramHandleWanita: '@ulfaazzhh',

  namaPanggilanPria: 'Adimas',
  namaLengkapPria: 'Adimas Nopiyanto, S.Kom',
  putraDariPria: 'Putra ke-2 (Dua) dari Bapak Mulyadi & Ibu Restu Dermawati',
  instagramPria: 'https://www.instagram.com/adimassnpyt',
  instagramHandlePria: '@adimassnpyt',

  namaPasangan: 'Ulfa Azizah & Adimas Nopiyanto',
  tanggalAcaraISO: '2026-12-12T09:00:00+07:00',
  tanggalTeksMasehi: 'Sabtu, 12 Desember 2026',

  acara: [
    {
      id: 'akad',
      judul: 'Akad Nikah',
      tanggal: 'Sabtu, 12 Desember 2026',
      waktu: '09.00 WIB – Selesai',
      tempat: "Masjid Jami' Al-Mubarok",
      alamat: 'Jl. Raya Lenteng Agung Gg. Masjid, Jakarta Selatan',
      googleMapsUrl: MAPS_MASJID_AL_MUBAROK,
    },
    {
      id: 'resepsi',
      judul: 'Resepsi',
      tanggal: 'Sabtu, 12 Desember 2026',
      waktu: '12.00 WIB – 18.00 WIB',
      tempat: "Masjid Jami' Al-Mubarok",
      alamat: 'Jl. Raya Lenteng Agung Gg. Masjid, Jakarta Selatan',
      googleMapsUrl: MAPS_MASJID_AL_MUBAROK,
    },
    {
      id: 'unduh-mantu',
      judul: 'Unduh Mantu',
      tanggal: 'Sabtu, 19 Desember 2026',
      waktu: '09.00 WIB – 18.00 WIB',
      tempat: 'Jl. Penganten Ali',
      alamat: 'Ciracas, Jakarta Timur',
      googleMapsUrl: MAPS_UNDUH_MANTU,
    },
  ],

  penerimaKado: 'Ulfa Azizah',
  alamatKirimKado:
    'Jl. Raya Lenteng Agung Gg. H. Tohir RT 004/005 No. 44, Jagakarsa, Jakarta Selatan',

  kutipanAyat:
    'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
  sumberKutipan: 'QS. Ar-Rum : 21',
};

export interface LoveStoryItem {
  id: string;
  phase: string;
  period: string;
  title: string;
  story: string;
}

export const LOVE_STORY_ITEMS: LoveStoryItem[] = [
  {
    id: 'story-1',
    phase: 'Babak 01',
    period: 'Oktober 2022',
    title: 'Awal Bertemu',
    story:
      'Oktober 2022 Menjadi awal dari sebuah cerita sederhana yang tak pernah kami sangka akan sejauh ini. Berawal dari pertemuan di kampus yang sama, dua orang yang sebelumnya asing perlahan saling mengenal. Dari sapaan sederhana, tumbuh percakapan, kedekatan, hingga rasa yang semakin bermakna.',
  },
  {
    id: 'story-2',
    phase: 'Babak 02',
    period: 'Agustus 2026',
    title: 'Tunangan',
    story:
      'Bulan Agustus 2026 Waktu membawa kami melewati berbagai cerita, mengajarkan arti saling memahami, bertahan, dan tumbuh bersama. Hingga akhirnya, bulan ini menjadi babak baru dalam perjalanan kami. Dengan niat baik dan restu keluarga kami mengikat janji untuk Tunangan.',
  },
  {
    id: 'story-3',
    phase: 'Babak 03',
    period: 'Menuju Ikatan Suci',
    title: 'Menikah',
    story:
      'Kini, dengan niat yang sama dan doa yang menyertai, kami memilih untuk menyempurnakan perjalanan ini dalam ikatan suci pernikahan. Sebagai awal baru untuk berbagi hidup, tumbuh dan menua bersama.',
  },
];

export const INITIAL_BANK_ACCOUNTS: BankAccountInfo[] = [
  {
    id: 'bank-mandiri-ulfa',
    namaBank: 'Bank Mandiri',
    nomorRekening: '1270014138570',
    atasNama: 'ULFA AZIZAH',
    cabangAtauKeterangan: 'Rekening Mempelai Wanita',
  },
  {
    id: 'bank-mandiri-adimas',
    namaBank: 'Bank Mandiri',
    nomorRekening: '1270015507799',
    atasNama: 'ADIMAS NOPIYANTO',
    cabangAtauKeterangan: 'Rekening Mempelai Pria',
  },
];

/**
 * ============================================================================
 * FOTO UNDANGAN (REVISI 22 NOV 2026, folder Drive "Invitation Website/Foto")
 * - local   : file di folder public/images/revisi/ (dipakai lebih dulu, paling cepat)
 * - driveId : cadangan otomatis dari Google Drive jika file lokal belum ada
 * ============================================================================
 */
export const PHOTOS = {
  cover: { local: '/images/revisi/cover-3602.jpg', driveId: '1eFRdp9ge9jW1Bqe7BZlKC4AQNkybrkOf' },
  hero: { local: '/images/revisi/hero-img0500.jpg', driveId: '1FmKvPN9o1I_kzZs2qbiYvdUgdezdjJaG' },
  mempelaiWanita: { local: '/images/revisi/ulfa-img0441.jpg', driveId: '1gKZoDVqqOTuK0slNEsx3_sBtt_taVFKR' },
  mempelaiPria: { local: '/images/revisi/adimas-img0407.jpg', driveId: '11gGhuvXj-lMofDrPuZvrAn1QiZWPvjbp' },
  terimaKasih: { local: '/images/revisi/terima-kasih-img3253.jpg', driveId: '1PaPZ9IfFXsrMKHbgoHv7Fyl0AHy4BZl5' },
} satisfies Record<string, PhotoSource>;

/** Latar aula joglo (section pertama) — file lokal lama yang sudah ada di repo */
export const HALL_BG = '/images/gedung_user_drive.jpg';

export function getDriveThumbnailUrl(
  driveId: string,
  size: 'w600' | 'w800' | 'w1000' | 'w1200' | 'w1600' = 'w1000'
): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(driveId.trim())}&sz=${size}`;
}

export const INITIAL_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-1',
    title: 'Potret 01',
    photo: { local: '/images/revisi/galeri-img0498.jpg', driveId: '1YnyWUXmarewkGCK76ymd_mrZyxu0mhKW' },
  },
  {
    id: 'gal-2',
    title: 'Potret 02',
    photo: { local: '/images/revisi/galeri-img0488.jpg', driveId: '11VpaPZJT-8wXChf9Fir4AibBdtOxr1TU' },
  },
  {
    id: 'gal-3',
    title: 'Potret 03',
    photo: { local: '/images/revisi/galeri-img0474.jpg', driveId: '1dAqpe1-28X_v3x94IXxbbzb5wAQ9vy3S' },
  },
  {
    id: 'gal-4',
    title: 'Potret 04',
    photo: { local: '/images/revisi/galeri-img0456.jpg', driveId: '1Aew9byVdXfSNYTxp-18aFveT0gxEqXNM' },
  },
];
