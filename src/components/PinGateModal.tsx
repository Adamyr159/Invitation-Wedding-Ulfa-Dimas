import React, { useState, useEffect } from 'react';
import {
  Lock,
  ArrowRight,
  KeyRound,
  MailOpen,
  ArrowLeft,
} from 'lucide-react';
import { GuestEntry, WeddingConfig, WishEntry } from '../types/wedding';
import { GununganCrest } from './JavaneseOrnaments';
import { weddingMusic } from '../utils/weddingMusicPlayer';
import { verifyPinWithSpreadsheet } from '../services/gasApi';
import { PHOTOS } from '../data/initialWeddingData';
import { SmartImage } from './SmartImage';

export type WeddingColorTheme = 'maroon-velvet' | 'maroon-ivory' | 'dark-jawa';

interface PinGateModalProps {
  config: WeddingConfig;
  guests: GuestEntry[];
  isOpeningGate: boolean;
  onStartGateOpen: (guest: GuestEntry, remoteWishes?: WishEntry[]) => void;
}

/**
 * Ornamen Border Sudut Emas (4 Sudut Layar) — Muncul pada [0.3s - 0.9s]
 */
const GoldCornerOrnament: React.FC<{ position: 'tl' | 'tr' | 'bl' | 'br' }> = ({ position }) => {
  const posClasses =
    position === 'tl'
      ? 'top-3 left-3 sm:top-6 sm:left-6'
      : position === 'tr'
      ? 'top-3 right-3 sm:top-6 sm:right-6 scale-x-[-1]'
      : position === 'bl'
      ? 'bottom-3 left-3 sm:bottom-6 sm:left-6 scale-y-[-1]'
      : 'bottom-3 right-3 sm:bottom-6 sm:right-6 scale-[-1]';

  return (
    <div
      className={`fixed z-30 pointer-events-none w-14 h-14 sm:w-24 sm:h-24 ${posClasses}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
        <path
          d="M2 92 V12 C2 6.5 6.5 2 12 2 H92"
          stroke="#D4AF37"
          strokeWidth="2"
          strokeOpacity="0.85"
        />
        <path
          d="M10 76 V16 C10 12.7 12.7 10 16 10 H76"
          stroke="#F3E5AB"
          strokeWidth="1"
          strokeOpacity="0.55"
        />
        <path
          d="M18 18 C32 18 32 32 18 32 C18 44 36 44 44 26 C52 36 44 52 26 52"
          stroke="#D4AF37"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
        <circle cx="14" cy="14" r="3" fill="#F3E5AB" />
        <circle cx="38" cy="14" r="1.8" fill="#D4AF37" />
        <circle cx="14" cy="38" r="1.8" fill="#D4AF37" />
      </svg>
    </div>
  );
};

/**
 * Rangkaian Bunga Sakura & Emas (3D Layered Floral Cluster) untuk menghiasi Bingkai Pengantin & Halaman Utama
 */
export const SakuraFloralCluster: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 140 140"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    {/* Dahan & Daun Emas */}
    <path
      d="M15 115 Q55 75 118 28"
      stroke="#D4AF37"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M48 84 Q32 58 22 45 M76 58 Q96 68 116 62"
      stroke="#B8860B"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Daun Emas Kecil */}
    <path d="M36 92 C22 86 20 72 34 74 C44 76 42 88 36 92 Z" fill="#D4AF37" fillOpacity="0.8" />
    <path d="M88 52 C98 38 112 40 106 52 C100 62 90 58 88 52 Z" fill="#F3E5AB" fillOpacity="0.75" />

    {/* Bunga Sakura Utama (Tengah) */}
    <g transform="translate(65, 65)">
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M0 -4 C-10 -18 -14 -30 -4 -35 C0 -32 0 -30 0 -32 C0 -30 0 -32 4 -35 C14 -30 10 -18 0 -4 Z"
          fill="url(#sakuraPinkGrad)"
          stroke="#D4AF37"
          strokeWidth="0.9"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="6" fill="#D4AF37" />
      <circle cx="0" cy="0" r="3" fill="#FAF3E8" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="0"
          y1="-6"
          x2="0"
          y2="-12"
          stroke="#D4AF37"
          strokeWidth="1"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>

    {/* Bunga Sakura Kedua (Kiri Bawah) */}
    <g transform="translate(32, 96) scale(0.68)">
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M0 -4 C-10 -18 -14 -30 -4 -35 C0 -32 0 -30 4 -35 C14 -30 10 -18 0 -4 Z"
          fill="url(#sakuraIvoryGrad)"
          stroke="#D4AF37"
          strokeWidth="1"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="5.5" fill="#8B1C29" />
      <circle cx="0" cy="0" r="2.5" fill="#F3E5AB" />
    </g>

    {/* Bunga Sakura Ketiga (Kanan Atas) */}
    <g transform="translate(102, 36) scale(0.62)">
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M0 -4 C-10 -18 -14 -30 -4 -35 C0 -32 0 -30 4 -35 C14 -30 10 -18 0 -4 Z"
          fill="url(#sakuraPinkGrad)"
          stroke="#D4AF37"
          strokeWidth="1"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="5.5" fill="#D4AF37" />
    </g>

    {/* Kuncup Sakura */}
    <circle cx="118" cy="24" r="5" fill="#F4A7B9" stroke="#D4AF37" strokeWidth="1" />
    <circle cx="18" cy="54" r="4" fill="#FFD1DC" stroke="#D4AF37" strokeWidth="1" />

    <defs>
      <radialGradient id="sakuraPinkGrad" cx="50%" cy="65%" r="65%">
        <stop offset="0%" stopColor="#8B1C29" stopOpacity="0.45" />
        <stop offset="45%" stopColor="#F4A7B9" />
        <stop offset="100%" stopColor="#FFF0F5" />
      </radialGradient>
      <radialGradient id="sakuraIvoryGrad" cx="50%" cy="65%" r="65%">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.55" />
        <stop offset="50%" stopColor="#FFD1DC" />
        <stop offset="100%" stopColor="#FAF3E8" />
      </radialGradient>
    </defs>
  </svg>
);

/**
 * Hujan Kelopak Bunga Sakura Ringan (GPU-Accelerated tanpa filter blur berat)
 */
const SAKURA_PETALS = [
  { id: 1, left: '7%', size: 18, dur: '6.4s', delay: '0.1s', type: 'a', color: '#FFD1DC' },
  { id: 2, left: '19%', size: 15, dur: '7.4s', delay: '0.8s', type: 'b', color: '#F4A7B9' },
  { id: 3, left: '31%', size: 19, dur: '6.1s', delay: '0.3s', type: 'a', color: '#FAF3E8' },
  { id: 4, left: '44%', size: 14, dur: '7.8s', delay: '1.2s', type: 'b', color: '#FFD1DC' },
  { id: 5, left: '56%', size: 18, dur: '6.6s', delay: '0.5s', type: 'a', color: '#F4A7B9' },
  { id: 6, left: '68%', size: 15, dur: '7.2s', delay: '0.9s', type: 'b', color: '#F3E5AB' },
  { id: 7, left: '81%', size: 17, dur: '6.3s', delay: '0.4s', type: 'a', color: '#FFD1DC' },
  { id: 8, left: '91%', size: 16, dur: '6.9s', delay: '1.1s', type: 'b', color: '#FAF3E8' },
];

export const SakuraPetalShower: React.FC<{ density?: 'full' | 'subtle' }> = ({
  density = 'full',
}) => {
  const items = density === 'full' ? SAKURA_PETALS : SAKURA_PETALS.slice(0, 6);
  return (
    <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden" aria-hidden="true">
      {items.map((p) => (
        <div
          key={p.id}
          className={`absolute top-0 ${
            p.type === 'a' ? 'sakura-petal-a' : 'sakura-petal-b'
          }`}
          style={
            {
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              '--fall-dur': p.dur,
              '--fall-delay': p.delay,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 32 32" fill="none" className="w-full h-full drop-shadow-[0_2px_6px_rgba(139,28,41,0.35)]">
            <path
              d="M16 28 C6 22 3 11 9 5 C12 2 15 5 16 8 C17 5 20 2 23 5 C29 11 26 22 16 28 Z"
              fill={p.color}
              fillOpacity="0.88"
              stroke="#D4AF37"
              strokeWidth="0.6"
              strokeOpacity="0.6"
            />
          </svg>
        </div>
      ))}
    </div>
  );
};

/**
 * Daun Pintu Gerbang Agung Keraton (Kiri & Kanan)
 * Saat isOpening = true, kedua daun pintu berayun membuka lebar (rotateY)
 * dan langsung memperlihatkan Halaman Utama Undangan di belakangnya!
 */
const RoyalGateDoors: React.FC<{ isOpening: boolean }> = ({ isOpening }) => (
  <div
    className={`fixed inset-0 z-25 pointer-events-none flex gate-3d-stage ${
      isOpening ? '' : 'opacity-95'
    }`}
    aria-hidden="true"
  >
    {/* Cahaya Kemuliaan Emas saat Pintu Gerbang Terbuka */}
    {isOpening && (
      <div className="anim-gate-light-burst absolute inset-0 z-30 flex items-center justify-center">
        <div className="w-[520px] h-[520px] sm:w-[760px] sm:h-[760px] rounded-full bg-[radial-gradient(circle,rgba(250,243,232,0.95)_0%,rgba(212,175,55,0.65)_35%,rgba(139,28,41,0.2)_65%,transparent_80%)] blur-xl" />
      </div>
    )}

    {/* DAUN GERBANG KIRI */}
    <div
      className={`w-1/2 h-full relative bg-gradient-to-r from-[#1A0408] via-[#2B0910] to-[#3A0C15] border-r-2 border-[#D4AF37] shadow-[15px_0_50px_rgba(0,0,0,0.85)] flex flex-col justify-between p-4 sm:p-8 overflow-hidden ${
        isOpening ? 'anim-gate-door-left-open' : ''
      }`}
    >
      <div className="w-full h-full border border-[#D4AF37]/45 rounded-l-xl p-3 sm:p-6 flex flex-col justify-between relative bg-[radial-gradient(circle_at_right,rgba(212,175,55,0.12)_0%,transparent_70%)]">
        <div className="w-24 h-24 sm:w-36 sm:h-36 opacity-75">
          <SakuraFloralCluster className="w-full h-full" />
        </div>

        {/* Setengah Lingkaran Mandala & Gunungan di Pertemuan Pintu Kiri */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-44 h-64 sm:w-64 sm:h-80 rounded-full border-2 border-[#D4AF37]/70 bg-[#26080E]/95 shadow-[0_0_40px_rgba(212,175,55,0.3)] flex items-center justify-center">
          <div className="-translate-x-7 sm:-translate-x-10 opacity-85">
            <GununganCrest className="w-16 h-24 sm:w-24 sm:h-36" />
          </div>
          <div className="absolute left-1/2 -translate-x-8 sm:-translate-x-11 top-1/2 -translate-y-1/2 w-5 h-12 rounded-full border-2 border-[#F3E5AB] bg-gradient-to-b from-[#D4AF37] to-[#8C6D1F] shadow-[0_0_15px_#D4AF37]" />
        </div>

        <div className="h-20 sm:h-28 border-t border-[#D4AF37]/30 flex items-center justify-center">
          <div className="w-full h-3 border-y border-[#D4AF37]/25" />
        </div>
      </div>
    </div>

    {/* DAUN GERBANG KANAN */}
    <div
      className={`w-1/2 h-full relative bg-gradient-to-l from-[#1A0408] via-[#2B0910] to-[#3A0C15] border-l-2 border-[#D4AF37] shadow-[-15px_0_50px_rgba(0,0,0,0.85)] flex flex-col justify-between p-4 sm:p-8 overflow-hidden ${
        isOpening ? 'anim-gate-door-right-open' : ''
      }`}
    >
      <div className="w-full h-full border border-[#D4AF37]/45 rounded-r-xl p-3 sm:p-6 flex flex-col justify-between relative bg-[radial-gradient(circle_at_left,rgba(212,175,55,0.12)_0%,transparent_70%)]">
        <div className="w-24 h-24 sm:w-36 sm:h-36 self-end scale-x-[-1] opacity-75">
          <SakuraFloralCluster className="w-full h-full" />
        </div>

        {/* Setengah Lingkaran Mandala & Gunungan di Pertemuan Pintu Kanan */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-44 h-64 sm:w-64 sm:h-80 rounded-full border-2 border-[#D4AF37]/70 bg-[#26080E]/95 shadow-[0_0_40px_rgba(212,175,55,0.3)] flex items-center justify-center">
          <div className="translate-x-7 sm:translate-x-10 opacity-85">
            <GununganCrest className="w-16 h-24 sm:w-24 sm:h-36" />
          </div>
          <div className="absolute right-1/2 translate-x-8 sm:translate-x-11 top-1/2 -translate-y-1/2 w-5 h-12 rounded-full border-2 border-[#F3E5AB] bg-gradient-to-b from-[#D4AF37] to-[#8C6D1F] shadow-[0_0_15px_#D4AF37]" />
        </div>

        <div className="h-20 sm:h-28 border-t border-[#D4AF37]/30 flex items-center justify-center">
          <div className="w-full h-3 border-y border-[#D4AF37]/25" />
        </div>
      </div>
    </div>
  </div>
);


export const PinGateModal: React.FC<PinGateModalProps> = ({
  config,
  guests,
  isOpeningGate,
  onStartGateOpen,
}) => {
  const [isPinBoxVisible, setIsPinBoxVisible] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isVerifyingPin, setIsVerifyingPin] = useState<boolean>(false);

  // Jika tamu membuka link pribadi (?pin=XXXX), nama tamu langsung ditampilkan di cover
  const [urlGuest, setUrlGuest] = useState<GuestEntry | null>(null);
  const [urlWishes, setUrlWishes] = useState<WishEntry[] | undefined>(undefined);

  useEffect(() => {
    if (isOpeningGate) return;
    weddingMusic.preload();
    const params = new URLSearchParams(window.location.search);
    const urlPin = (params.get('pin') || '').trim().toUpperCase();
    if (!urlPin) return;
    setPinInput(urlPin);
    setIsVerifyingPin(true);
    verifyPinWithSpreadsheet(urlPin, guests).then((res) => {
      setIsVerifyingPin(false);
      if (res.success && res.guest) {
        setUrlGuest(res.guest);
        setUrlWishes(res.wishes);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tombol "Buka Undangan": link pribadi -> langsung buka gerbang, selain itu -> tampilkan kotak PIN
  const handleOpenCoverClick = () => {
    weddingMusic.primeOnUserGesture();
    if (urlGuest) {
      onStartGateOpen(urlGuest, urlWishes);
      return;
    }
    setIsPinBoxVisible(true);
  };

  // Verifikasi PIN ke Google Sheets via Apps Script lalu buka Pintu Gerbang Agung 3D
  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOpeningGate || isVerifyingPin) return;

    const cleanPin = pinInput.trim().toUpperCase();
    if (!cleanPin) {
      setErrorMsg('Silakan masukkan kode PIN undangan Anda terlebih dahulu.');
      return;
    }

    setErrorMsg('');
    setIsVerifyingPin(true);
    const res = await verifyPinWithSpreadsheet(cleanPin, guests);
    setIsVerifyingPin(false);

    if (!res.success || !res.guest) {
      setErrorMsg(
        res.message ||
          'Kode PIN tidak terdaftar. Silakan periksa kembali PIN pada undangan Anda.'
      );
      return;
    }

    onStartGateOpen(res.guest, res.wishes);
  };

  // Saat gerbang membuka: hanya daun pintu 3D yang tampil di atas halaman utama
  if (isOpeningGate) {
    return (
      <div className="fixed inset-0 z-50 pointer-events-none bg-transparent">
        <RoyalGateDoors isOpening={true} />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] overflow-hidden select-none bg-[#1A0408]">
      {/* FOTO PENUH SATU LAYAR (3602.jpeg) */}
      <div className="absolute inset-0 anim-phase1-bg">
        <SmartImage
          photo={PHOTOS.cover}
          driveSize="w1600"
          alt={`Ulfa Azizah & Adimas Nopiyanto`}
          decoding="async"
          fetchPriority="high"
          className="w-full h-full object-cover object-[50%_62%]"
        />
        {/* Gelap di atas (judul) & bawah (sapaan tamu) agar teks tetap terbaca */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A0408]/80 via-transparent to-[#1A0408]/95" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#1A0408]/85 to-transparent" />
      </div>

      <SakuraPetalShower density="subtle" />

      <div className="anim-phase1-corners">
        <GoldCornerOrnament position="tl" />
        <GoldCornerOrnament position="tr" />
        <GoldCornerOrnament position="bl" />
        <GoldCornerOrnament position="br" />
      </div>

      <div className="relative z-30 h-full w-full max-w-md mx-auto flex flex-col justify-between items-center text-center px-6 pt-14 pb-10 sm:pt-16 sm:pb-12">
        {/* JUDUL ATAS */}
        <div className="anim-phase1-names">
          <p className="font-serif-jawa italic text-base sm:text-lg text-[#F3E5AB] tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            The Wedding Of
          </p>
          <h1 className="font-serif-jawa text-4xl sm:text-5xl font-semibold text-[#FAF3E8] mt-1 leading-tight drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
            {config.namaPanggilanWanita}{' '}
            <span className="italic font-normal text-[#F3E5AB]">&amp;</span>{' '}
            {config.namaPanggilanPria}
          </h1>
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#F3E5AB]/90 mt-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
            {config.tanggalTeksMasehi}
          </p>
        </div>

        {/* SAPAAN TAMU + TOMBOL BUKA UNDANGAN / KOTAK PIN */}
        <div className="w-full anim-cover-bottom">
          {!isPinBoxVisible ? (
            <div className="space-y-3">
              <div className="text-[#FAF3E8] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                <p className="font-serif-jawa italic text-sm sm:text-base">
                  Kepada Bapak/Ibu/Saudara/i
                </p>
                {urlGuest ? (
                  <p className="font-serif-jawa text-2xl sm:text-3xl font-semibold text-[#F3E5AB] mt-1 leading-snug">
                    {urlGuest.namaTamu}
                  </p>
                ) : isVerifyingPin ? (
                  <p className="text-xs text-[#FAF3E8]/80 mt-1">Memuat nama tamu...</p>
                ) : null}
                <p className="font-serif-jawa italic text-sm sm:text-base mt-1">Di Tempat</p>
              </div>

              <button
                type="button"
                onClick={handleOpenCoverClick}
                className="anim-phase1-cta mx-auto px-6 py-2.5 rounded-full font-semibold text-xs sm:text-sm tracking-[0.08em] inline-flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-[#6E121D] via-[#8B1C29] to-[#590D16] text-[#FAF3E8] border border-[#D4AF37]/80 shadow-[0_8px_25px_rgba(0,0,0,0.55)] hover:brightness-110 transition"
              >
                <MailOpen className="w-4 h-4 text-[#F3E5AB]" />
                <span>Buka Undangan</span>
              </button>
            </div>
          ) : (
            /* KOTAK INPUT PIN */
            <div className="rounded-2xl p-4 text-left border bg-[#FAF3E8]/96 border-[#D4AF37]/70 text-[#2B0910] shadow-[0_18px_50px_rgba(0,0,0,0.7)] animate-[archPhotoPopIn_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5 text-[#8B1C29]">
                  <Lock className="w-3.5 h-3.5" />
                  <span className="text-[11px] uppercase tracking-[0.18em] font-semibold">
                    Masukkan PIN Undangan
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsPinBoxVisible(false);
                    setErrorMsg('');
                  }}
                  className="text-xs flex items-center gap-1 text-[#5C232C] hover:text-[#2B0910] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Kembali
                </button>
              </div>

              <form onSubmit={handleVerifyPin} className="space-y-3">
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#8B1C29]" />
                  <input
                    type="text"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.toUpperCase());
                      setErrorMsg('');
                    }}
                    placeholder="Ketik Kode PIN Anda"
                    maxLength={12}
                    autoFocus
                    className="w-full rounded-lg outline-none py-2.5 pl-10 pr-4 text-center font-mono-code text-base tracking-[0.22em] uppercase transition-colors bg-white border border-[#8B1C29]/45 focus:border-[#8B1C29] text-[#2B0910] placeholder:text-[#6D343E]/50 placeholder:tracking-normal placeholder:font-sans"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#B71C1C] bg-[#B71C1C]/10 border border-[#B71C1C]/30 rounded-lg px-3 py-2 text-center">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isVerifyingPin}
                  className="w-full py-3 px-5 rounded-xl font-semibold text-xs sm:text-sm uppercase tracking-[0.15em] flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-[#6E121D] via-[#8B1C29] to-[#590D16] text-[#FAF3E8] border border-[#D4AF37]/65 shadow-md disabled:opacity-60"
                >
                  <span>{isVerifyingPin ? 'Memeriksa Kode PIN...' : 'Buka Gerbang Undangan'}</span>
                  <ArrowRight className="w-4 h-4 text-[#F3E5AB]" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
