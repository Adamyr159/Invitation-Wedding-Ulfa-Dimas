/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MapPin,
  Calendar,
  Clock,
  Copy,
  Check,
  Send,
  Gift,
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { GuestEntry, WeddingConfig, WishEntry, WeddingEvent, PhotoSource } from './types/wedding';
import {
  HALL_BG,
  INITIAL_BANK_ACCOUNTS,
  INITIAL_GALLERY_PHOTOS,
  INITIAL_WEDDING_CONFIG,
  LOVE_STORY_ITEMS,
  PHOTOS,
} from './data/initialWeddingData';
import { weddingMusic } from './utils/weddingMusicPlayer';
import {
  fetchWishesFromSpreadsheet,
  submitGiftToSpreadsheet,
  submitRsvpToSpreadsheet,
  submitWishToSpreadsheet,
} from './services/gasApi';
import { GununganCrest, JavaneseSectionDivider } from './components/JavaneseOrnaments';
import { PinGateModal, SakuraPetalShower, SakuraFloralCluster } from './components/PinGateModal';
import { SmartImage, preloadPhoto } from './components/SmartImage';
import { BuktiFile, prepareBuktiFile } from './utils/buktiUpload';

/** Tamu sementara sebelum PIN diverifikasi */
const PLACEHOLDER_GUEST: GuestEntry = {
  pin: '-',
  namaTamu: 'Tamu Undangan',
  gelarAtauInstansi: '',
  kategori: 'Tamu Undangan',
  kuotaMaksimal: 2,
  statusBuka: 'Belum Membuka',
};

const RSVP_SESSIONS = [
  { value: 'Akad Nikah & Resepsi', label: 'Akad Nikah & Resepsi (Sabtu, 12 Des)' },
  { value: 'Resepsi Saja', label: 'Resepsi Saja (Sabtu, 12 Des · 12.00 WIB – 18.00 WIB)' },
  { value: 'Akad Nikah Saja', label: 'Akad Nikah Saja (Sabtu, 12 Des · 09.00 WIB – Selesai)' },
  { value: 'Unduh Mantu', label: 'Unduh Mantu (Sabtu, 19 Des · 09.00 WIB – 18.00 WIB)' },
  { value: 'Semua Acara', label: 'Semua Acara (Akad, Resepsi & Unduh Mantu)' },
];

const JOURNEY_STOPS = [
  { id: 'hero', label: '01 · Sapaan' },
  { id: 'mempelai', label: '02 · Mempelai' },
  { id: 'acara', label: '03 · Rangkaian Acara' },
  { id: 'love-story', label: '04 · Love Story' },
  { id: 'galeri', label: '05 · Galeri' },
  { id: 'rsvp', label: '06 · Konfirmasi RSVP' },
  { id: 'wedding-gift', label: '07 · Wedding Gift' },
  { id: 'ucapan', label: '08 · Doa & Ucapan' },
  { id: 'terima-kasih', label: '09 · Terima Kasih' },
];

/**
 * Animasi muncul saat di-scroll.
 * Pakai: <div {...rv('up', 150)}> — jenis: up | left (masuk dari kiri) | right (dari kanan) | zoom | blur
 */
type RevealKind = 'up' | 'left' | 'right' | 'zoom' | 'blur';
const rv = (kind: RevealKind, delayMs = 0) => ({
  'data-reveal': kind,
  style: { ['--reveal-delay' as string]: `${delayMs}ms` } as React.CSSProperties,
});

/** Ikon Instagram sederhana (SVG garis) */
const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </svg>
);

/** Kartu profil mempelai: foto bingkai oval + nama + orang tua + tombol Instagram */
const CoupleProfileCard: React.FC<{
  label: string;
  photo: PhotoSource;
  namaLengkap: string;
  keterangan: string;
  instagramUrl: string;
  instagramHandle: string;
}> = ({ label, photo, namaLengkap, keterangan, instagramUrl, instagramHandle }) => (
  <div className="relative h-full bg-[#FAF3E8] text-[#2B0910] border-2 border-[#D4AF37] rounded-[28px] px-6 pt-10 pb-8 text-center shadow-[0_20px_55px_rgba(12,2,4,0.6)] overflow-hidden">
    <div className="absolute inset-2 rounded-[22px] border border-[#8B1C29]/25 pointer-events-none" />
    <SakuraFloralCluster className="w-20 h-20 absolute -top-2 -left-2 opacity-90 pointer-events-none" />
    <SakuraFloralCluster className="w-20 h-20 absolute -top-2 -right-2 scale-x-[-1] opacity-90 pointer-events-none" />

    <div className="relative mx-auto w-48 h-64 sm:w-52 sm:h-72 rounded-full p-1.5 bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#8C6D1F] shadow-[0_14px_35px_rgba(38,8,14,0.45)]">
      <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#FAF3E8] bg-[#26080E]">
        <SmartImage
          photo={photo}
          driveSize="w800"
          alt={namaLengkap}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-[50%_35%]"
        />
      </div>
    </div>

    <p className="relative text-[11px] uppercase tracking-[0.22em] text-[#8B1C29] font-semibold mt-6">
      {label}
    </p>
    <h3 className="relative font-serif-jawa text-3xl sm:text-[2rem] font-semibold text-[#2B0910] mt-1 leading-tight">
      {namaLengkap}
    </h3>
    <p className="relative text-sm text-[#5C232C] mt-3 leading-relaxed max-w-xs mx-auto">
      {keterangan}
    </p>
    <a
      href={instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="relative mt-5 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#6E121D] via-[#8B1C29] to-[#590D16] text-[#FAF3E8] text-xs font-semibold border border-[#D4AF37]/70 shadow-md hover:brightness-110 transition"
    >
      <InstagramIcon className="w-4 h-4 text-[#F3E5AB]" />
      <span>{instagramHandle}</span>
    </a>
  </div>
);

/** Kartu acara berbentuk kubah/kapsul seperti contoh revisi */
const EventArchCard: React.FC<{ event: WeddingEvent }> = ({ event }) => (
  <div className="relative mx-auto w-full max-w-[340px]">
    <div className="relative rounded-[180px] p-2 bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#8C6D1F] shadow-[0_22px_60px_rgba(12,2,4,0.7)]">
      <div className="relative rounded-[172px] bg-[#FAF3E8] border-2 border-[#8B1C29]/35 px-7 pt-16 pb-14 text-center overflow-hidden">
        <div className="absolute inset-2.5 rounded-[165px] border border-dashed border-[#D4AF37]/60 pointer-events-none" />
        <SakuraFloralCluster className="w-24 h-24 absolute -top-3 left-1/2 -translate-x-1/2 rotate-[-35deg] opacity-95 pointer-events-none" />
        <SakuraFloralCluster className="w-20 h-20 absolute -bottom-3 -left-3 scale-y-[-1] opacity-85 pointer-events-none" />
        <SakuraFloralCluster className="w-20 h-20 absolute -bottom-3 -right-3 scale-[-1] opacity-85 pointer-events-none" />

        <h3 className="relative font-serif-jawa italic text-4xl sm:text-[2.6rem] font-semibold text-[#8B1C29] mt-2">
          {event.judul}
        </h3>
        <div className="relative mx-auto my-4 h-px w-28 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />

        <div className="relative space-y-1.5 text-[#2B0910]">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.08em]">
            <Calendar className="w-4 h-4 text-[#8B1C29]" />
            {event.tanggal}
          </p>
          <p className="flex items-center justify-center gap-2 text-sm font-semibold">
            <Clock className="w-4 h-4 text-[#8B1C29]" />
            {event.waktu}
          </p>
        </div>

        <div className="relative mt-5 flex flex-col items-center">
          <MapPin className="w-7 h-7 text-[#8B1C29]" />
          <p className="font-serif-jawa text-xl font-semibold text-[#2B0910] mt-1">{event.tempat}</p>
          <p className="text-xs text-[#5C232C] mt-1 leading-relaxed max-w-[230px]">{event.alamat}</p>
        </div>

        <a
          href={event.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-5 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#6E121D] via-[#8B1C29] to-[#590D16] text-[#FAF3E8] text-xs font-semibold border border-[#D4AF37]/70 shadow-md hover:brightness-110 transition"
        >
          <MapPin className="w-3.5 h-3.5 text-[#F3E5AB]" />
          <span>Google Maps</span>
        </a>
      </div>
    </div>
  </div>
);

export default function App() {
  const [config] = useState<WeddingConfig>(INITIAL_WEDDING_CONFIG);
  const [wishes, setWishes] = useState<WishEntry[]>([]);

  // 'locked' -> Cover & PIN | 'opening' -> Pintu Gerbang 3D membuka | 'unlocked' -> halaman bebas di-scroll
  const [activeGuest, setActiveGuest] = useState<GuestEntry>(PLACEHOLDER_GUEST);
  const [gateState, setGateState] = useState<'locked' | 'opening' | 'unlocked'>('locked');

  // Preload foto mempelai & galeri setelah foto hero selesai dimuat
  const hasPreloadedRef = useRef<boolean>(false);
  const triggerPreloadAfterHero = useCallback(() => {
    if (hasPreloadedRef.current) return;
    hasPreloadedRef.current = true;
    const queue: PhotoSource[] = [
      PHOTOS.mempelaiWanita,
      PHOTOS.mempelaiPria,
      ...INITIAL_GALLERY_PHOTOS.map((p) => p.photo),
      PHOTOS.terimaKasih,
    ];
    (async () => {
      for (let i = 0; i < queue.length; i += 3) {
        await Promise.all(queue.slice(i, i + 3).map((p) => preloadPhoto(p)));
      }
    })();
  }, []);

  // Countdown
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', mins: '00', secs: '00' });

  // Galeri
  const [galleryIndex, setGalleryIndex] = useState<number>(0);
  const touchStartX = useRef<number | null>(null);

  // RSVP
  const [rsvpStatus, setRsvpStatus] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [rsvpCount, setRsvpCount] = useState<number>(1);
  const [rsvpSession, setRsvpSession] = useState<string>(RSVP_SESSIONS[0].value);
  const [rsvpNotes, setRsvpNotes] = useState<string>('');
  const [rsvpSubmittedMsg, setRsvpSubmittedMsg] = useState<string>('');

  // Wedding Gift (popup)
  const [isGiftModalOpen, setIsGiftModalOpen] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [giftSender, setGiftSender] = useState<string>('');
  const [giftType, setGiftType] = useState<'Transfer uang' | 'Kirim kado'>('Transfer uang');
  const [giftTarget, setGiftTarget] = useState<string>(
    `${INITIAL_BANK_ACCOUNTS[0].namaBank} a/n ${INITIAL_BANK_ACCOUNTS[0].atasNama}`
  );
  const [giftBukti, setGiftBukti] = useState<BuktiFile | null>(null);
  const [giftBuktiError, setGiftBuktiError] = useState<string>('');
  const [isPreparingBukti, setIsPreparingBukti] = useState<boolean>(false);
  const [isSendingGift, setIsSendingGift] = useState<boolean>(false);
  const buktiInputRef = useRef<HTMLInputElement | null>(null);
  const [giftMessage, setGiftMessage] = useState<string>('');
  const [giftSubmittedMsg, setGiftSubmittedMsg] = useState<string>('');

  // Ucapan
  const [wishSender, setWishSender] = useState<string>('');
  // Status kehadiran di Buku Tamu otomatis mengikuti RSVP (tidak diisi manual)
  const [rsvpConfirmedStatus, setRsvpConfirmedStatus] = useState<'Hadir' | 'Berhalangan' | ''>('');
  const [wishContent, setWishContent] = useState<string>('');
  const [wishFilter, setWishFilter] = useState<'all' | 'Hadir' | 'Berhalangan'>('all');
  const [wishSubmittedMsg, setWishSubmittedMsg] = useState<string>('');

  // Tamu dari daftar (link ?pin=) -> nama & kuota dari sheet. Tamu umum -> nama diisi sendiri.
  const isListedGuest = activeGuest.pin !== '-';
  const hasGuestName = activeGuest.namaTamu !== PLACEHOLDER_GUEST.namaTamu;
  const [rsvpName, setRsvpName] = useState<string>('');

  useEffect(() => {
    const nama = activeGuest.namaTamu !== PLACEHOLDER_GUEST.namaTamu ? activeGuest.namaTamu : '';
    setGiftSender(nama);
    setWishSender(nama);
    setRsvpName(nama);
    setRsvpCount(Math.min(2, Math.max(1, activeGuest.kuotaMaksimal)));
  }, [activeGuest]);

  useEffect(() => {
    const targetTime = new Date(config.tanggalAcaraISO).getTime();
    const updateTimer = () => {
      const diff = Math.max(0, targetTime - Date.now());
      setCountdown({
        days: String(Math.floor(diff / 86400000)).padStart(2, '0'),
        hours: String(Math.floor((diff / 3600000) % 24)).padStart(2, '0'),
        mins: String(Math.floor((diff / 60000) % 60)).padStart(2, '0'),
        secs: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
      });
    };
    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [config.tanggalAcaraISO]);

  useEffect(() => {
    fetchWishesFromSpreadsheet().then((remoteWishes) => {
      if (remoteWishes && remoteWishes.length > 0) setWishes(remoteWishes);
    });
  }, []);

  // Galeri berganti otomatis setiap 5 detik
  useEffect(() => {
    if (gateState === 'locked') return;
    const t = window.setInterval(() => {
      setGalleryIndex((i) => (i + 1) % INITIAL_GALLERY_PHOTOS.length);
    }, 5000);
    return () => clearInterval(t);
  }, [gateState, galleryIndex]);

  // Kunci scroll halaman saat popup Wedding Gift terbuka
  useEffect(() => {
    document.body.style.overflow = isGiftModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isGiftModalOpen]);

  const handleStartGateOpen = (guest: GuestEntry, remoteWishes?: WishEntry[]) => {
    if (remoteWishes && remoteWishes.length > 0) setWishes(remoteWishes);
    setActiveGuest(guest);
    setGateState('opening');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    weddingMusic.start();
    window.setTimeout(() => setGateState('unlocked'), 3700);
  };

  // Kompas perjalanan di sisi kanan (desktop)
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [scrollYPos, setScrollYPos] = useState<number>(0);
  const [activeJourneyStep, setActiveJourneyStep] = useState<number>(0);

  useEffect(() => {
    if (gateState === 'locked') return;
    const handleScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollYPos(y);
      setScrollProgress(Math.min(100, Math.max(0, (y / maxScroll) * 100)));

      // Tandai section yang sedang terlihat (berdasarkan posisi section sebenarnya)
      const probe = y + window.innerHeight * 0.35;
      let current = 0;
      JOURNEY_STOPS.forEach((stop, idx) => {
        const el = document.getElementById(stop.id);
        if (el && el.offsetTop <= probe) current = idx;
      });
      setActiveJourneyStep(current);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [gateState]);

  // Animasi muncul saat di-scroll (IntersectionObserver)
  useEffect(() => {
    if (gateState === 'locked') return;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [gateState, wishes.length]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentNotes = rsvpNotes.trim() || '-';
    const namaVal = (isListedGuest ? activeGuest.namaTamu : rsvpName).trim();
    if (!namaVal) return;
    setRsvpSubmittedMsg('Menyimpan konfirmasi kehadiran...');
    setRsvpNotes('');

    const res = await submitRsvpToSpreadsheet({
      pin: activeGuest.pin,
      namaTamu: namaVal,
      statusKehadiran: rsvpStatus,
      jumlahHadir: rsvpStatus === 'Hadir' ? rsvpCount : 0,
      sesiAcara: rsvpStatus === 'Hadir' ? rsvpSession : '-',
      catatan: currentNotes,
    });

    setRsvpConfirmedStatus(rsvpStatus);
    setRsvpSubmittedMsg(
      res.message ||
        `Terima kasih ${namaVal}, konfirmasi kehadiran (${rsvpStatus}) Anda telah tercatat.`
    );
    setTimeout(() => setRsvpSubmittedMsg(''), 6000);
  };

  const giftTargets = [
    ...INITIAL_BANK_ACCOUNTS.map((b) => `${b.namaBank} a/n ${b.atasNama}`),
    `Kado a/n ${config.penerimaKado}`,
  ];

  const handleBuktiChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    setGiftBuktiError('');
    if (!file) {
      setGiftBukti(null);
      return;
    }
    setIsPreparingBukti(true);
    try {
      setGiftBukti(await prepareBuktiFile(file));
    } catch (err) {
      setGiftBukti(null);
      setGiftBuktiError(err instanceof Error ? err.message : 'File tidak bisa dibaca.');
      if (buktiInputRef.current) buktiInputRef.current.value = '';
    } finally {
      setIsPreparingBukti(false);
    }
  };

  const handleGiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const senderVal = giftSender.trim();
    if (!senderVal || isSendingGift || isPreparingBukti) return;
    if (giftType === 'Transfer uang' && !giftBukti) {
      setGiftBuktiError('Mohon lampirkan foto/screenshot bukti transfer.');
      return;
    }

    setIsSendingGift(true);
    setGiftSubmittedMsg('Mengirim konfirmasi & bukti...');

    const res = await submitGiftToSpreadsheet({
      pin: activeGuest.pin,
      namaPengirim: senderVal,
      jenisHadiah: giftType,
      tujuanPengiriman: giftTarget,
      pesanKonfirmasi: giftMessage.trim() || '-',
      bukti: giftBukti,
    });

    setIsSendingGift(false);
    if (res.success) {
      setGiftMessage('');
      setGiftBukti(null);
      if (buktiInputRef.current) buktiInputRef.current.value = '';
    }
    setGiftSubmittedMsg(
      res.message ||
        (res.success
          ? 'Terima kasih banyak, konfirmasi pengiriman tanda kasih Anda telah diterima.'
          : 'Maaf, konfirmasi gagal terkirim. Silakan coba lagi.')
    );
    if (res.success) setTimeout(() => setGiftSubmittedMsg(''), 6000);
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishContent.trim()) return;
    const senderVal = wishSender.trim() || activeGuest.namaTamu;
    const contentVal = wishContent.trim();

    const newWish: WishEntry = {
      id: `wish-${Date.now()}`,
      timestamp: 'Baru saja · WIB',
      pin: activeGuest.pin,
      namaPengirim: senderVal,
      statusKehadiran: rsvpConfirmedStatus,
      isiUcapan: contentVal,
    };
    setWishes((prev) => [newWish, ...prev]);
    setWishContent('');
    setWishSubmittedMsg('Mengirim ucapan dan doa restu...');

    const res = await submitWishToSpreadsheet({
      pin: activeGuest.pin,
      namaPengirim: senderVal,
      statusKehadiran: rsvpConfirmedStatus,
      isiUcapan: contentVal,
    });

    if (res.wishes && res.wishes.length > 0) setWishes(res.wishes);
    setWishSubmittedMsg('Terima kasih, ucapan dan doa restu Anda telah ditambahkan.');
    setTimeout(() => setWishSubmittedMsg(''), 4000);
  };

  const filteredWishes =
    wishFilter === 'all' ? wishes : wishes.filter((w) => w.statusKehadiran === wishFilter);

  const stepGallery = (delta: number) => {
    setGalleryIndex(
      (i) => (i + delta + INITIAL_GALLERY_PHOTOS.length) % INITIAL_GALLERY_PHOTOS.length
    );
  };

  if (gateState === 'locked') {
    return (
      <PinGateModal
        config={config}
        guests={[]}
        isOpeningGate={false}
        onStartGateOpen={handleStartGateOpen}
      />
    );
  }

  const inputClass =
    'w-full px-4 py-3 rounded-xl bg-[#0D0A08] border border-[#D4AF37]/35 text-[#F5EFE6] text-sm focus:outline-none focus:border-[#D4AF37]';
  const goldButtonClass =
    'w-full py-3.5 px-6 rounded-xl bg-[#D4AF37] hover:bg-[#e2be46] text-[#0D0A08] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer';

  return (
    <div className="min-h-screen bg-[#26080E] text-[#FAF3E8] relative overflow-x-hidden theme-maroon-ivory app-theme-root">
      {gateState === 'opening' && (
        <PinGateModal
          config={config}
          guests={[]}
          isOpeningGate={true}
          onStartGateOpen={handleStartGateOpen}
        />
      )}

      <SakuraPetalShower density={gateState === 'opening' ? 'full' : 'subtle'} />

      <div
        className="fixed -top-4 -left-4 w-36 h-36 sm:w-52 sm:h-52 z-20 pointer-events-none opacity-90 anim-sakura-cluster-1"
        aria-hidden="true"
      >
        <SakuraFloralCluster className="w-full h-full anim-sakura-sway" />
      </div>
      <div
        className="fixed -top-4 -right-4 w-36 h-36 sm:w-52 sm:h-52 z-20 pointer-events-none scale-x-[-1] opacity-90 anim-sakura-cluster-2"
        aria-hidden="true"
      >
        <SakuraFloralCluster className="w-full h-full anim-sakura-sway" />
      </div>

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-1/2 w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.09)_0%,rgba(184,115,51,0.03)_45%,transparent_72%)] blur-2xl transition-transform duration-300 ease-out"
          style={{ transform: `translate(-50%, ${10 + scrollProgress * 0.55}vh)` }}
        />
        <div
          className="hidden xl:block absolute -left-12 top-36 opacity-10 transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${scrollYPos * -0.12}px) rotate(8deg)` }}
        >
          <GununganCrest className="w-64 h-80" />
        </div>
        <div
          className="hidden xl:block absolute -right-12 top-96 opacity-10 transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${scrollYPos * -0.18}px) rotate(-8deg)` }}
        >
          <GununganCrest className="w-64 h-80" />
        </div>
      </div>

      {/* KOMPAS PERJALANAN (desktop) */}
      <aside className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5 anim-phase3-chrome">
        <div className="px-3.5 py-1.5 rounded-full bg-[#26080E]/95 border border-[#D4AF37]/60 backdrop-blur-md text-[10px] uppercase tracking-[0.2em] text-[#F3E5AB] font-semibold flex items-center gap-1.5 shadow-lg">
          <Sparkles className="w-3 h-3 text-[#D4AF37]" />
          <span>{JOURNEY_STOPS[activeJourneyStep]?.label}</span>
        </div>
        <div className="bg-[#26080E]/92 border border-[#D4AF37]/45 backdrop-blur-md rounded-2xl p-2.5 flex flex-col gap-2 shadow-xl">
          {JOURNEY_STOPS.map((stop, idx) => {
            const isActive = idx === activeJourneyStep;
            return (
              <a
                key={stop.id}
                href={`#${stop.id}`}
                className={`group flex items-center justify-end gap-2.5 px-2.5 py-1.5 rounded-lg text-[11px] transition-all ${
                  isActive
                    ? 'bg-[#D4AF37]/25 text-[#F3E5AB] font-semibold border border-[#D4AF37]/65'
                    : 'text-[#FAF3E8]/85 hover:text-[#F3E5AB]'
                }`}
              >
                <span>{stop.label}</span>
                <span
                  className={`w-2 h-2 rounded-full transition-all ${
                    isActive
                      ? 'bg-[#F3E5AB] scale-125 shadow-[0_0_10px_#D4AF37]'
                      : 'bg-[#D4AF37]/45 group-hover:bg-[#D4AF37]'
                  }`}
                />
              </a>
            );
          })}
        </div>
      </aside>

      {/* ============================ 1. HERO / SAPAAN ============================ */}
      <section id="hero" className="relative pt-8 sm:pt-12 pb-14 border-b border-[#D4AF37]/25 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          <img src={HALL_BG} alt="" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#26080E]/55 via-[#26080E]/45 to-[#26080E]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(243,229,171,0.18)_0%,transparent_58%)]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#26080E]/90 border border-[#D4AF37]/65 backdrop-blur-md text-[10px] sm:text-xs text-[#F3E5AB] uppercase tracking-[0.22em] font-semibold mb-5 anim-phase3-text-left shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>The Wedding Of</span>
            </div>

            <div className="relative flex items-center justify-center anim-phase3-photo-right py-3 w-full max-w-[330px] sm:max-w-[380px] mx-auto">
              <div
                className="absolute left-1/2 top-1/2 w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-dashed border-[#D4AF37]/60 anim-mandala-spin pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute left-1/2 top-1/2 w-64 h-64 sm:w-84 sm:h-84 rounded-full border border-[#F3E5AB]/40 anim-mandala-spin-reverse pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative z-10 w-full rounded-t-[170px] rounded-b-3xl p-2 sm:p-2.5 bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#8C6D1F] shadow-[0_25px_75px_rgba(15,2,5,0.92)]">
                <div className="anim-sakura-cluster-1 absolute -top-6 -left-6 sm:-top-8 sm:-left-8 w-24 h-24 sm:w-32 sm:h-32 z-30 pointer-events-none">
                  <SakuraFloralCluster className="w-full h-full anim-sakura-sway" />
                </div>
                <div className="anim-sakura-cluster-2 absolute -top-5 -right-6 sm:-top-7 sm:-right-8 w-22 h-22 sm:w-28 sm:h-28 z-30 scale-x-[-1] pointer-events-none">
                  <SakuraFloralCluster className="w-full h-full anim-sakura-sway" />
                </div>
                <div className="anim-sakura-cluster-3 absolute -bottom-6 -right-6 sm:-bottom-8 sm:-right-8 w-24 h-24 sm:w-32 sm:h-32 z-30 scale-[-1] pointer-events-none">
                  <SakuraFloralCluster className="w-full h-full anim-sakura-sway" />
                </div>
                <div className="anim-sakura-cluster-2 absolute -bottom-5 -left-6 sm:-bottom-7 sm:-left-8 w-22 h-22 sm:w-28 sm:h-28 z-30 scale-y-[-1] pointer-events-none">
                  <SakuraFloralCluster className="w-full h-full anim-sakura-sway" />
                </div>

                <div className="p-2 sm:p-3 rounded-t-[160px] rounded-b-2xl bg-[#FAF3E8] border border-[#8B1C29]/35">
                  <div className="relative w-full h-[370px] sm:h-[420px] rounded-t-[150px] rounded-b-xl overflow-hidden border-2 border-[#D4AF37] bg-[#26080E] flex flex-col justify-end">
                    <SmartImage
                      photo={PHOTOS.hero}
                      driveSize="w1000"
                      onLoad={triggerPreloadAfterHero}
                      onError={triggerPreloadAfterHero}
                      alt="Potret Pernikahan Ulfa Azizah dan Adimas Nopiyanto"
                      decoding="async"
                      fetchPriority="high"
                      className="absolute inset-0 w-full h-full object-cover object-[50%_55%]"
                    />
                    <div
                      className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/25 to-transparent anim-shimmer-sweep pointer-events-none"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#26080E]/95 via-[#26080E]/15 to-transparent" />
                    <div className="relative z-10 px-4 pb-5 pt-6 sm:pb-6 text-center">
                      <h1 className="font-serif-jawa text-2xl sm:text-3xl text-[#FAF3E8] font-semibold leading-tight">
                        <span className="block">
                          Ulfa Azizah <span className="italic font-normal text-[#F3E5AB]">&amp;</span>
                        </span>
                        <span className="block">Adimas Nopiyanto</span>
                      </h1>
                      <p className="text-xs text-[#F3E5AB] mt-1.5 tracking-wide">{config.tanggalTeksMasehi}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto bg-[#15100C] border border-[#D4AF37]/35 rounded-2xl p-6 sm:p-10 shadow-[0_25px_70px_rgba(12,2,4,0.85)]">
            <div className="anim-phase3-text-left text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
                Undangan Pernikahan
              </p>
              <h2 className="font-serif-jawa text-3xl sm:text-5xl font-semibold text-[#F5EFE6] mt-2 tracking-tight leading-tight">
                <span className="block">
                  {config.namaLengkapWanita} <span className="italic font-normal text-[#D4AF37]">&amp;</span>
                </span>
                <span className="block">{config.namaLengkapPria}</span>
              </h2>

              <div className="mt-6 p-5 sm:p-6 rounded-xl bg-[#0D0A08]/90 border border-[#D4AF37]/40 max-w-2xl mx-auto">
                <p className="text-xs uppercase tracking-[0.16em] text-[#D4AF37] font-semibold">
                  Kepada Yth. Bapak / Ibu / Saudara / i:
                </p>
                <h3 className="font-serif-jawa text-2xl sm:text-3xl font-semibold text-[#F5EFE6] mt-1.5">
                  {hasGuestName ? activeGuest.namaTamu : 'Tamu Undangan'}
                </h3>
                {isListedGuest && (
                  <p className="text-xs sm:text-sm text-[#B8A898] mt-1">
                    Kuota undangan:{' '}
                    <span className="text-[#F3E5AB] font-semibold">{activeGuest.kuotaMaksimal} orang</span>
                  </p>
                )}
              </div>
            </div>

            <blockquote className="mt-6 pt-5 border-t border-[#D4AF37]/20 text-center max-w-2xl mx-auto anim-phase3-quote-cta">
              <p className="font-serif-jawa italic text-base sm:text-lg text-[#F3E5AB] leading-relaxed">
                &ldquo;{config.kutipanAyat}&rdquo;
              </p>
              <footer className="text-xs text-[#B8A898] mt-1.5">{config.sumberKutipan}</footer>
            </blockquote>

            <div className="mt-7 pt-5 border-t border-[#D4AF37]/20 flex justify-center anim-phase3-quote-cta">
              <a
                href="#mempelai"
                className="px-6 py-3 rounded-xl border border-[#D4AF37]/40 text-[#F3E5AB] hover:bg-[#D4AF37]/10 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                Scroll Isi Undangan ↓
              </a>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 anim-phase3-chrome">
            {[
              { label: 'Menuju Hari H', unit: 'Hari', value: countdown.days },
              { label: 'Waktu Tersisa', unit: 'Jam', value: countdown.hours },
              { label: 'Waktu Tersisa', unit: 'Menit', value: countdown.mins },
              { label: 'Hitungan Mundur', unit: 'Detik', value: countdown.secs },
            ].map((c) => (
              <div
                key={c.unit}
                className="bg-[#15100C] border border-[#D4AF37]/20 rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#B8A898] block">{c.label}</span>
                  <span className="text-xs text-[#D4AF37] mt-0.5 block">{c.unit}</span>
                </div>
                <span className="font-mono-tabular text-3xl sm:text-4xl font-semibold text-[#F3E5AB]">
                  {c.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pb-10">
        {/* ============================ 2. MEMPELAI ============================ */}
        <section id="mempelai" className="py-16 border-b border-[#D4AF37]/20">
          <div className="text-center max-w-2xl mx-auto mb-12" {...rv('up')}>
            <GununganCrest className="w-14 h-20 mx-auto mb-3" />
            <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-medium">
              Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
            </p>
            <h2 className="font-serif-jawa text-3xl sm:text-4xl font-semibold text-[#F5EFE6] mt-2 headline-balance">
              Mempelai yang Berbahagia
            </h2>
            <p className="text-sm text-[#B8A898] mt-3 leading-relaxed">
              Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-stretch max-w-4xl mx-auto">
            <div {...rv('left', 100)}>
            <CoupleProfileCard
              label="Mempelai Wanita"
              photo={PHOTOS.mempelaiWanita}
              namaLengkap={config.namaLengkapWanita}
              keterangan={config.putriDariWanita}
              instagramUrl={config.instagramWanita}
              instagramHandle={config.instagramHandleWanita}
            />
            </div>
            <p className="md:hidden font-serif-jawa italic text-5xl text-[#D4AF37] text-center -my-2" {...rv('zoom')}>
              &amp;
            </p>
            <div {...rv('right', 200)}>
            <CoupleProfileCard
              label="Mempelai Pria"
              photo={PHOTOS.mempelaiPria}
              namaLengkap={config.namaLengkapPria}
              keterangan={config.putraDariPria}
              instagramUrl={config.instagramPria}
              instagramHandle={config.instagramHandlePria}
            />
            </div>
          </div>
        </section>

        {/* ============================ 3. RANGKAIAN ACARA ============================ */}
        <section id="acara" className="py-16 border-b border-[#D4AF37]/20">
          <div className="text-center max-w-2xl mx-auto mb-10" {...rv('up')}>
            <JavaneseSectionDivider label="Rangkaian Acara" />
            <p className="text-sm text-[#B8A898] leading-relaxed">
              Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {config.acara.map((ev, idx) => (
              <div key={ev.id} {...rv('up', idx * 150)}>
                <EventArchCard event={ev} />
              </div>
            ))}
          </div>
        </section>

        {/* ============================ 4. LOVE STORY ============================ */}
        <section id="love-story" className="py-16 border-b border-[#D4AF37]/20">
          <div className="text-center max-w-2xl mx-auto mb-12" {...rv('up')}>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-medium">
              <Heart className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Love Story</span>
            </div>
            <h2 className="font-serif-jawa text-3xl sm:text-4xl font-semibold text-[#F5EFE6] mt-2">
              Perjalanan Cinta Kami
            </h2>
            <p className="text-sm text-[#B8A898] mt-2 leading-relaxed">
              Setiap langkah dan waktu yang kami lalui bersama hingga bermuara pada ikatan suci pernikahan:
            </p>
          </div>

          {/* Timeline zig-zag kiri-kanan (sama di HP & desktop) */}
          <div className="relative max-w-4xl mx-auto">
            <div
              className="absolute left-1/2 top-2 bottom-2 w-px -translate-x-1/2 bg-gradient-to-b from-[#D4AF37]/20 via-[#D4AF37]/65 to-[#D4AF37]/20"
              aria-hidden="true"
            />
            <div className="space-y-6 sm:space-y-8">
              {LOVE_STORY_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  className={`relative flex items-start ${
                    idx % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                  } gap-8 md:gap-12`}
                >
                  <div
                    {...rv('zoom', 200)}
                    className="flex absolute left-1/2 top-5 sm:top-8 -translate-x-1/2 z-10 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#26080E] border-2 border-[#D4AF37] items-center justify-center shadow-[0_0_18px_rgba(212,175,55,0.45)]"
                    aria-hidden="true"
                  >
                    <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F3E5AB]" />
                  </div>
                  <div className="flex-1 min-w-0" {...rv(idx % 2 === 0 ? 'left' : 'right')}>
                    <div className="bg-[#FAF3E8] text-[#2B0910] border-2 border-[#D4AF37] rounded-xl sm:rounded-2xl p-3.5 sm:p-7 shadow-[0_16px_40px_rgba(12,2,4,0.55)]">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
                        <span className="text-[9px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] font-bold text-[#8B1C29]">
                          {item.phase}
                        </span>
                        <span className="px-2 sm:px-3 py-0.5 rounded-full bg-[#8B1C29]/10 border border-[#8B1C29]/30 text-[9px] sm:text-[11px] font-semibold text-[#8B1C29]">
                          {item.period}
                        </span>
                      </div>
                      <h3 className="font-serif-jawa text-lg sm:text-3xl font-bold text-[#2B0910] mt-0.5 sm:mt-1 leading-tight">
                        {item.title}
                      </h3>
                      <p className="text-[11px] sm:text-sm text-[#5C232C] mt-2 sm:mt-3 leading-relaxed">{item.story}</p>
                    </div>
                  </div>
                  <div className="flex-1" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================ 5. GALERI (foto besar + thumbnail) ============================ */}
        <section id="galeri" className="py-16 border-b border-[#D4AF37]/20">
          <div className="text-center max-w-2xl mx-auto mb-8" {...rv('up')}>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-medium">Galeri Foto</p>
            <h2 className="font-serif-jawa text-3xl sm:text-4xl font-semibold text-[#F5EFE6] mt-1">
              Momen Kebahagiaan {config.namaPanggilanWanita} &amp; {config.namaPanggilanPria}
            </h2>
          </div>

          <div className="max-w-md mx-auto">
            <div {...rv('zoom')} className="relative p-2 rounded-[26px] bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#8C6D1F] shadow-[0_22px_60px_rgba(12,2,4,0.75)]">
              <SakuraFloralCluster className="w-20 h-20 absolute -top-5 -left-5 z-20 pointer-events-none" />
              <SakuraFloralCluster className="w-20 h-20 absolute -bottom-5 -right-5 z-20 scale-[-1] pointer-events-none" />
              <div
                className="relative aspect-[3/4] rounded-[20px] overflow-hidden bg-[#1B0509]"
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const dx = e.changedTouches[0].clientX - touchStartX.current;
                  if (Math.abs(dx) > 40) stepGallery(dx < 0 ? 1 : -1);
                  touchStartX.current = null;
                }}
              >
                {INITIAL_GALLERY_PHOTOS.map((p, idx) => (
                  <SmartImage
                    key={p.id}
                    photo={p.photo}
                    driveSize="w1000"
                    alt={`Ulfa & Adimas · ${p.title}`}
                    decoding="async"
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                      idx === galleryIndex ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => stepGallery(-1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#26080E]/70 border border-[#D4AF37]/60 text-[#F3E5AB] flex items-center justify-center cursor-pointer"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepGallery(1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#26080E]/70 border border-[#D4AF37]/60 text-[#F3E5AB] flex items-center justify-center cursor-pointer"
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 mt-5">
              {INITIAL_GALLERY_PHOTOS.map((p, idx) => (
                <button
                  key={p.id}
                  {...rv('up', 150 + idx * 100)}
                  type="button"
                  onClick={() => setGalleryIndex(idx)}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === galleryIndex
                      ? 'border-[#F3E5AB] scale-105 shadow-[0_8px_20px_rgba(212,175,55,0.35)]'
                      : 'border-[#D4AF37]/35 opacity-60 hover:opacity-90'
                  }`}
                  aria-label={`Tampilkan ${p.title}`}
                >
                  <SmartImage
                    photo={p.photo}
                    driveSize="w600"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ============================ 6. RSVP ============================ */}
        <section
          id="rsvp"
          className="relative py-16 px-5 sm:px-10 my-6 rounded-3xl overflow-hidden border border-[#D4AF37]/30 shadow-[0_20px_60px_rgba(12,2,4,0.65)]"
        >
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
            <SmartImage
              photo={INITIAL_GALLERY_PHOTOS[2].photo}
              driveSize="w1000"
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[50%_40%] opacity-55 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#26080E]/70 via-[#26080E]/45 to-[#26080E]/75" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#26080E]/55 via-transparent to-[#26080E]/55" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5" {...rv('left')}>
              <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-medium">RSVP Kehadiran</p>
              <h2 className="font-serif-jawa text-3xl sm:text-4xl font-semibold text-[#F5EFE6] mt-2 headline-balance">
                Konfirmasi Kehadiran Tamu
              </h2>
              <p className="text-sm text-[#E8D5C4] mt-3 leading-relaxed">
                Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.
              </p>
              <div className="mt-6 p-5 rounded-2xl bg-[#15100C]/90 border border-[#D4AF37]/25 space-y-3">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#B8A898]">Nama Tamu Undangan</span>
                  <span className="font-medium text-[#F5EFE6] text-right">
                    {hasGuestName ? activeGuest.namaTamu : 'Silakan isi nama di form'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#B8A898]">Kuota Undangan</span>
                  <span className="text-[#F5EFE6]">Maksimal {activeGuest.kuotaMaksimal} Orang</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#15100C]/95 border border-[#D4AF37]/25 rounded-2xl p-6 sm:p-8" {...rv('right', 150)}>
              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  {isListedGuest ? (
                    <>
                      <label className="block text-xs text-[#B8A898] mb-1.5">Nama Tamu (Terisi Otomatis)</label>
                      <input
                        type="text"
                        value={activeGuest.namaTamu}
                        readOnly
                        className="w-full px-4 py-3 rounded-xl bg-[#0D0A08]/80 border border-[#D4AF37]/25 text-[#F3E5AB] text-sm font-medium cursor-not-allowed"
                      />
                    </>
                  ) : (
                    <>
                      <label className="block text-xs text-[#B8A898] mb-1.5">Nama Tamu</label>
                      <input
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tulis nama Anda"
                        required
                        className={inputClass}
                      />
                    </>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#B8A898] mb-1.5">Konfirmasi Kehadiran</label>
                    <select
                      value={rsvpStatus}
                      onChange={(e) => setRsvpStatus(e.target.value as 'Hadir' | 'Berhalangan')}
                      className={inputClass}
                    >
                      <option value="Hadir">InsyaAllah Hadir</option>
                      <option value="Berhalangan">Mohon Maaf Berhalangan Hadir</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8A898] mb-1.5">Jumlah Tamu yang Hadir</label>
                    <select
                      value={rsvpCount}
                      onChange={(e) => setRsvpCount(Number(e.target.value))}
                      disabled={rsvpStatus === 'Berhalangan'}
                      className={`${inputClass} disabled:opacity-50`}
                    >
                      {Array.from({ length: Math.max(1, activeGuest.kuotaMaksimal) }, (_, i) => i + 1).map((num) => (
                        <option key={num} value={num}>
                          {num} Orang
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#B8A898] mb-1.5">Sesi Acara yang Dihadiri</label>
                  <select
                    value={rsvpSession}
                    onChange={(e) => setRsvpSession(e.target.value)}
                    disabled={rsvpStatus === 'Berhalangan'}
                    className={`${inputClass} disabled:opacity-50`}
                  >
                    {RSVP_SESSIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#B8A898] mb-1.5">Pesan / Catatan Tambahan (Opsional)</label>
                  <textarea
                    rows={2}
                    value={rsvpNotes}
                    onChange={(e) => setRsvpNotes(e.target.value)}
                    placeholder="Tuliskan catatan jika ada..."
                    className={inputClass}
                  />
                </div>

                {rsvpSubmittedMsg && (
                  <div className="p-3.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#F3E5AB] text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>{rsvpSubmittedMsg}</span>
                  </div>
                )}

                <button type="submit" className={goldButtonClass}>
                  <Send className="w-4 h-4" />
                  <span>Kirim Konfirmasi Kehadiran</span>
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* ============================ 7. WEDDING GIFT ============================ */}
        <section id="wedding-gift" className="py-16 border-b border-[#D4AF37]/20">
          <div {...rv('zoom')} className="relative max-w-xl mx-auto bg-[#FAF3E8] text-[#2B0910] border-2 border-[#D4AF37] rounded-3xl px-6 py-12 sm:px-10 text-center shadow-[0_22px_60px_rgba(12,2,4,0.7)] overflow-hidden">
            <div className="absolute inset-2.5 rounded-[20px] border border-[#8B1C29]/25 pointer-events-none" />
            <SakuraFloralCluster className="w-20 h-20 absolute -top-2 -left-2 opacity-90 pointer-events-none" />
            <SakuraFloralCluster className="w-20 h-20 absolute -bottom-2 -right-2 scale-[-1] opacity-90 pointer-events-none" />

            <h2 className="relative font-serif-jawa text-3xl sm:text-4xl font-semibold tracking-[0.12em] uppercase text-[#8B1C29]">
              Wedding Gift
            </h2>
            <p className="relative text-sm text-[#5C232C] mt-4 leading-relaxed max-w-md mx-auto">
              Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat memberi kado secara cashless.
            </p>
            <button
              type="button"
              onClick={() => setIsGiftModalOpen(true)}
              className="relative mt-6 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#8C6D1F] via-[#D4AF37] to-[#8C6D1F] text-[#26080E] font-semibold text-sm shadow-[0_10px_25px_rgba(140,109,31,0.45)] hover:brightness-110 transition cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>Wedding Gift</span>
            </button>
          </div>
        </section>

        {/* ============================ 8. UCAPAN & DOA ============================ */}
        <section
          id="ucapan"
          className="relative py-16 px-5 sm:px-10 mt-6 rounded-3xl overflow-hidden border border-[#D4AF37]/30 shadow-[0_20px_60px_rgba(12,2,4,0.65)]"
        >
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
            <SmartImage
              photo={INITIAL_GALLERY_PHOTOS[1].photo}
              driveSize="w1000"
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[50%_35%] opacity-55 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#26080E]/70 via-[#26080E]/45 to-[#26080E]/75" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#26080E]/55 via-transparent to-[#26080E]/55" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 bg-[#15100C]/95 border border-[#D4AF37]/25 rounded-2xl p-6 sm:p-8" {...rv('left')}>
              <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-medium">Buku Tamu &amp; Doa</p>
              <h2 className="font-serif-jawa text-3xl font-semibold text-[#F5EFE6] mt-1">Ucapan Selamat &amp; Doa Restu</h2>
              <p className="text-xs text-[#B8A898] mt-2 leading-relaxed">
                Berikan ucapan selamat dan doa terbaik Anda untuk pernikahan {config.namaPanggilanWanita} &amp;{' '}
                {config.namaPanggilanPria}:
              </p>
              <p className="text-[11px] text-[#B8A898]/80 mt-1">
                Status kehadiran otomatis mengikuti konfirmasi RSVP Anda.
              </p>

              <form onSubmit={handleWishSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs text-[#B8A898] mb-1.5">Nama Pengirim</label>
                  <input
                    type="text"
                    value={wishSender}
                    onChange={(e) => setWishSender(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8A898] mb-1.5">Ucapan &amp; Doa Restu</label>
                  <textarea
                    rows={4}
                    value={wishContent}
                    onChange={(e) => setWishContent(e.target.value)}
                    placeholder="Selamat menempuh hidup baru Ulfa & Adimas..."
                    required
                    className={inputClass}
                  />
                </div>

                {wishSubmittedMsg && (
                  <div className="p-3 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#F3E5AB] text-xs">
                    {wishSubmittedMsg}
                  </div>
                )}

                <button type="submit" className={goldButtonClass}>
                  <Heart className="w-4 h-4" />
                  <span>Kirim Ucapan Selamat</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7" {...rv('right', 150)}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-serif-jawa text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                    Doa &amp; Ucapan Tamu ({filteredWishes.length})
                  </h3>
                  <p className="text-xs text-[#B8A898]">Ucapan selamat dari keluarga, sahabat, dan rekan</p>
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#15100C] border border-[#D4AF37]/20 rounded-lg">
                  {(['all', 'Hadir', 'Berhalangan'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setWishFilter(f)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        wishFilter === f ? 'bg-[#D4AF37] text-[#0D0A08] font-semibold' : 'text-[#B8A898] hover:text-[#F5EFE6]'
                      }`}
                    >
                      {f === 'all' ? 'Semua' : f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 max-h-[560px] overflow-y-auto pr-1">
                {filteredWishes.length === 0 && (
                  <p className="text-sm text-[#E8D5C4]">Belum ada ucapan. Jadilah yang pertama memberi doa restu.</p>
                )}
                {filteredWishes.map((w) => (
                  <article key={w.id} className="bg-[#15100C]/95 border border-[#D4AF37]/20 rounded-2xl p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8A898]">
                      <strong className="text-[#F5EFE6] font-semibold text-sm">{w.namaPengirim}</strong>
                      {w.statusKehadiran && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#D4AF37]">{w.statusKehadiran}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{w.timestamp}</span>
                    </div>
                    <p className="mt-3 text-sm text-[#F5EFE6]/90 leading-relaxed">&ldquo;{w.isiUcapan}&rdquo;</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================ 9. TERIMA KASIH ============================ */}
        <section id="terima-kasih" className="py-20 text-center">
          <div className="relative mx-auto w-64 h-80 sm:w-72 sm:h-[360px]" {...rv('zoom')}>
            <SakuraFloralCluster className="w-24 h-24 absolute -top-6 -left-8 z-20 pointer-events-none" />
            <SakuraFloralCluster className="w-24 h-24 absolute -top-6 -right-8 z-20 scale-x-[-1] pointer-events-none" />
            <SakuraFloralCluster className="w-20 h-20 absolute -bottom-4 -left-6 z-20 scale-y-[-1] pointer-events-none" />
            <SakuraFloralCluster className="w-20 h-20 absolute -bottom-4 -right-6 z-20 scale-[-1] pointer-events-none" />
            <div className="w-full h-full rounded-[50%] p-2 bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#8C6D1F] shadow-[0_22px_60px_rgba(12,2,4,0.8)]">
              <div className="w-full h-full rounded-[50%] p-1.5 bg-[#FAF3E8]">
                <div className="w-full h-full rounded-[50%] overflow-hidden border-2 border-[#D4AF37] bg-[#26080E]">
                  <SmartImage
                    photo={PHOTOS.terimaKasih}
                    driveSize="w800"
                    alt="Ulfa & Adimas"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-[50%_35%]"
                  />
                </div>
              </div>
            </div>
          </div>

          <h2 className="font-serif-jawa italic text-5xl sm:text-6xl font-semibold text-[#F3E5AB] mt-10" {...rv('blur', 150)}>
            Terima Kasih
          </h2>
          <p className="text-sm sm:text-base text-[#E8D5C4] mt-5 leading-relaxed max-w-md mx-auto" {...rv('up', 300)}>
            Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i, berkenan hadir dan memberikan do&apos;a restu kepada kami.
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] mt-6" {...rv('up', 400)}>
            Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
          </p>
          <p className="font-serif-jawa text-3xl sm:text-4xl font-semibold text-[#FAF3E8] mt-6 tracking-[0.08em] uppercase" {...rv('up', 550)}>
            {config.namaPanggilanWanita} &amp; {config.namaPanggilanPria}
          </p>
        </section>
      </main>

      {/* ============================ POPUP WEDDING GIFT ============================ */}
      {isGiftModalOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm overflow-y-auto px-4 py-8"
          role="dialog"
          aria-modal="true"
          aria-label="Wedding Gift"
          onClick={() => setIsGiftModalOpen(false)}
        >
          <div
            className="relative max-w-md mx-auto bg-[#FAF3E8] text-[#2B0910] border-2 border-[#D4AF37] rounded-3xl p-5 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsGiftModalOpen(false)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#26080E] text-[#FAF3E8] flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif-jawa text-3xl font-semibold tracking-[0.12em] uppercase text-[#8B1C29] text-center mt-2">
              Wedding Gift
            </h3>
            <p className="text-xs text-[#5C232C] text-center mt-2 mb-5 leading-relaxed px-4">
              Silakan kirim tanda kasih melalui nomor rekening atau alamat pengiriman berikut:
            </p>

            <div className="space-y-4">
              {INITIAL_BANK_ACCOUNTS.map((bank) => (
                <div
                  key={bank.id}
                  className="relative overflow-hidden rounded-2xl p-5 aspect-[1.7/1] flex flex-col justify-between bg-gradient-to-br from-[#F4F4F4] via-[#D9DCE0] to-[#B9BEC5] border border-white shadow-[0_10px_25px_rgba(0,0,0,0.25)]"
                >
                  <div
                    className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_80%_120%,#ffffff_0%,transparent_55%)] pointer-events-none"
                    aria-hidden="true"
                  />
                  <div className="relative flex items-start justify-between">
                    <div
                      className="w-11 h-8 rounded-md bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#8C6D1F] border border-[#8C6D1F]/50"
                      aria-hidden="true"
                    />
                    <span className="text-base font-bold text-[#003D79] tracking-wide">{bank.namaBank}</span>
                  </div>
                  <div className="relative">
                    <p className="font-mono-code text-xl sm:text-2xl font-semibold tracking-[0.12em] text-[#1F2937]">
                      {bank.nomorRekening}
                    </p>
                    <div className="flex items-end justify-between mt-1 gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#1F2937]">{bank.atasNama}</p>
                        <p className="text-[11px] text-[#4B5563]">{bank.cabangAtauKeterangan}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(bank.id, bank.nomorRekening)}
                        className="px-3 py-1.5 rounded-lg bg-[#4B5563] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {copiedId === bank.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === bank.id ? 'Tersalin' : 'Salin'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="rounded-2xl p-5 bg-gradient-to-br from-[#F4F4F4] via-[#E5E7EB] to-[#C9CDD3] border border-white shadow-[0_10px_25px_rgba(0,0,0,0.2)]">
                <p className="font-serif-jawa text-2xl font-semibold text-center text-[#2B0910]">Kirim Kado</p>
                <p className="text-sm font-bold text-[#1F2937] mt-3">Nama penerima: {config.penerimaKado}</p>
                <p className="text-xs text-[#374151] mt-1 leading-relaxed">Alamat: {config.alamatKirimKado}</p>
                <div className="flex justify-end mt-3">
                  <button
                    type="button"
                    onClick={() => handleCopy('alamat', `${config.penerimaKado} — ${config.alamatKirimKado}`)}
                    className="px-3 py-1.5 rounded-lg bg-[#4B5563] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === 'alamat' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'alamat' ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

              <form
                onSubmit={handleGiftSubmit}
                className="rounded-2xl p-5 bg-[#EFE7DA] border border-[#D4AF37]/50 space-y-4"
              >
                <div className="text-center">
                  <p className="font-serif-jawa text-2xl font-semibold text-[#2B0910]">Konfirmasi Pengiriman</p>
                  <p className="text-xs text-[#5C232C] mt-1">
                    Silakan melakukan konfirmasi pada kolom di bawah untuk mempermudah pendataan:
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B0910] mb-1">Nama</label>
                  <input
                    type="text"
                    value={giftSender}
                    onChange={(e) => setGiftSender(e.target.value)}
                    placeholder="Nama pengirim"
                    required
                    className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#8B1C29]/30 text-sm text-[#2B0910] focus:outline-none focus:border-[#8B1C29]"
                  />
                </div>

                <fieldset>
                  <legend className="block text-xs font-semibold text-[#2B0910] mb-1">Jenis Hadiah</legend>
                  <div className="space-y-1">
                    {(['Transfer uang', 'Kirim kado'] as const).map((t) => (
                      <label key={t} className="flex items-center gap-2 text-sm text-[#2B0910] cursor-pointer">
                        <input
                          type="radio"
                          name="gift-type"
                          checked={giftType === t}
                          onChange={() => {
                            setGiftType(t);
                            setGiftTarget(t === 'Kirim kado' ? giftTargets[giftTargets.length - 1] : giftTargets[0]);
                          }}
                          className="accent-[#8B1C29]"
                        />
                        {t}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="block text-xs font-semibold text-[#2B0910] mb-1">Tujuan Pengiriman</legend>
                  <div className="space-y-1">
                    {giftTargets.map((t) => (
                      <label key={t} className="flex items-center gap-2 text-sm text-[#2B0910] cursor-pointer">
                        <input
                          type="radio"
                          name="gift-target"
                          checked={giftTarget === t}
                          onChange={() => setGiftTarget(t)}
                          className="accent-[#8B1C29]"
                        />
                        {t}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label className="block text-xs font-semibold text-[#2B0910] mb-1">
                    {giftType === 'Transfer uang' ? 'Bukti transfer' : 'Foto resi / bukti kirim (opsional)'}
                  </label>
                  <input
                    ref={buktiInputRef}
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleBuktiChange}
                    className="w-full text-xs text-[#2B0910] file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-[#8B1C29] file:text-[#FAF3E8] file:text-xs file:font-semibold file:cursor-pointer bg-white border border-[#8B1C29]/30 rounded-lg p-1.5"
                  />
                  <p className="text-[11px] text-[#5C232C] mt-1">
                    {isPreparingBukti
                      ? 'Menyiapkan file...'
                      : giftBukti
                        ? `Siap dikirim: ${giftBukti.nama} (${giftBukti.ukuranKb} KB)`
                        : 'Foto/screenshot (JPG, PNG) atau PDF, maks. 5 MB.'}
                  </p>
                  {giftBuktiError && <p className="text-[11px] text-[#B71C1C] mt-1">{giftBuktiError}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B0910] mb-1">Pesan (opsional)</label>
                  <textarea
                    rows={2}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#8B1C29]/30 text-sm text-[#2B0910] focus:outline-none focus:border-[#8B1C29]"
                  />
                </div>

                {giftSubmittedMsg && (
                  <div className="p-3 rounded-lg bg-[#8B1C29]/10 border border-[#8B1C29]/30 text-[#2B0910] text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#8B1C29] shrink-0" />
                    <span>{giftSubmittedMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSendingGift || isPreparingBukti}
                  className="w-full py-3 rounded-lg bg-[#1A0408] text-[#FAF3E8] font-semibold text-sm cursor-pointer hover:bg-[#2B0910] transition-colors disabled:opacity-60"
                >
                  {isSendingGift ? 'Mengirim...' : 'Konfirmasi'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-[#D4AF37]/25 bg-[#1D060A] py-8 px-4 sm:px-8 text-center text-xs text-[#E8D5C4]">
        <p>
          The Wedding of {config.namaPanggilanWanita} &amp; {config.namaPanggilanPria} · {config.tanggalTeksMasehi}
        </p>
      </footer>
    </div>
  );
}
