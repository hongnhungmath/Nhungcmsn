import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Camera,
  Flame,
  Music,
  Pause,
  Play,
  RotateCcw,
  Upload,
} from 'lucide-react';

type ScreenId = 1 | 2 | 3;

type PhotoSlotKey =
  | 'vinylCover'
  | 'introPolaroid1'
  | 'introPolaroid2'
  | 'cakeTopper'
  | 'polaroid1'
  | 'polaroid2'
  | 'polaroid3'
  | 'polaroid4'
  | 'polaroid5';

interface SnowflakeConfig {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
}

interface EmberConfig {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
  blur: number;
}

const DEFAULT_IMAGES = {
  vinylCover: '/src/assets/images/vinyl_cover_portrait_1797920783631.jpg',
  polaroid1: '/src/assets/images/polaroid_winter_street_1797920783731.jpg',
  polaroid2: '/src/assets/images/polaroid_winter_toast_1797920785520.jpg',
  polaroid3: '/src/assets/images/polaroid_future_journey_1797920785508.jpg',
  polaroid4: '/src/assets/images/polaroid_fireside_vinyl_1797922122438.jpg',
  polaroid5: '/src/assets/images/polaroid_pine_candles_1797922122905.jpg',
} as const;

// Lightweight IndexedDB persistence for uploaded MP3 audio
const AUDIO_DB_NAME = 'hoang_vu_birthday_audio';
const AUDIO_STORE_NAME = 'tracks';
const AUDIO_RECORD_KEY = 'custom_track';

interface StoredAudioRecord {
  blob: Blob;
  name: string;
}

function openAudioDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(AUDIO_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
        db.createObjectStore(AUDIO_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveAudioToIDB(blob: Blob, name: string): Promise<void> {
  try {
    const db = await openAudioDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).put({ blob, name } satisfies StoredAudioRecord, AUDIO_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Gracefully skip persistence if storage is unavailable
  }
}

async function loadAudioFromIDB(): Promise<StoredAudioRecord | null> {
  try {
    const db = await openAudioDB();
    const result = await new Promise<StoredAudioRecord | null>((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).get(AUDIO_RECORD_KEY);
      req.onsuccess = () => resolve((req.result as StoredAudioRecord) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

const CAKE_LETTER_SPECS: Array<{
  char: string;
  color: string;
  yOffset: number;
  rotate: number;
}> = [
  { char: 'H', color: '#D13B47', yOffset: 1, rotate: -9 },
  { char: 'a', color: '#E2A83B', yOffset: 4, rotate: -7 },
  { char: 'p', color: '#5D8FC0', yOffset: 6, rotate: -5 },
  { char: 'p', color: '#C86D84', yOffset: 7.5, rotate: -3 },
  { char: 'y', color: '#5D9B7E', yOffset: 8.5, rotate: -1 },
  { char: ' ', color: 'transparent', yOffset: 9, rotate: 0 },
  { char: 'B', color: '#D13B47', yOffset: 8.5, rotate: 1 },
  { char: 'i', color: '#5D8FC0', yOffset: 8, rotate: 2 },
  { char: 'r', color: '#E2A83B', yOffset: 7.5, rotate: 3.5 },
  { char: 't', color: '#5D9B7E', yOffset: 6.5, rotate: 5 },
  { char: 'h', color: '#C86D84', yOffset: 5, rotate: 6.5 },
  { char: 'd', color: '#5D8FC0', yOffset: 3.5, rotate: 8 },
  { char: 'a', color: '#D13B47', yOffset: 2, rotate: 9.5 },
  { char: 'y', color: '#E2A83B', yOffset: 0, rotate: 11 },
];

const SPRINKLES = [
  { cx: 132, cy: 196, color: '#D9434F', rot: 22 },
  { cx: 158, cy: 184, color: '#5D92C6', rot: -35 },
  { cx: 184, cy: 205, color: '#E8B94A', rot: 48 },
  { cx: 146, cy: 215, color: '#6DA888', rot: -18 },
  { cx: 294, cy: 188, color: '#D47B92', rot: 16 },
  { cx: 318, cy: 204, color: '#E8B94A', rot: -42 },
  { cx: 280, cy: 214, color: '#5D92C6', rot: 60 },
  { cx: 306, cy: 220, color: '#D9434F', rot: -12 },
  { cx: 112, cy: 228, color: '#E8B94A', rot: 28 },
  { cx: 332, cy: 226, color: '#6DA888', rot: -55 },
  { cx: 138, cy: 268, color: '#5D92C6', rot: 32 },
  { cx: 164, cy: 290, color: '#D47B92', rot: -25 },
  { cx: 196, cy: 256, color: '#6DA888', rot: 15 },
  { cx: 252, cy: 262, color: '#D9434F', rot: -38 },
  { cx: 286, cy: 284, color: '#E8B94A', rot: 44 },
  { cx: 316, cy: 266, color: '#5D92C6', rot: -20 },
  { cx: 116, cy: 288, color: '#E8B94A', rot: -45 },
  { cx: 326, cy: 296, color: '#D9434F', rot: 20 },
  { cx: 222, cy: 338, color: '#D47B92', rot: 12 },
  { cx: 170, cy: 332, color: '#6DA888', rot: -30 },
  { cx: 274, cy: 334, color: '#5D92C6', rot: 38 },
  { cx: 126, cy: 320, color: '#D9434F', rot: 14 },
  { cx: 314, cy: 322, color: '#E8B94A', rot: -16 },
];

function createSnowflakes(count: number): SnowflakeConfig[] {
  return Array.from({ length: count }, (_, idx) => {
    const seed = (idx + 1) * 9301 + 49297;
    const rand1 = (seed % 233280) / 233280;
    const rand2 = ((seed * 3) % 233280) / 233280;
    const rand3 = ((seed * 7) % 233280) / 233280;
    const rand4 = ((seed * 11) % 233280) / 233280;
    return {
      id: idx,
      left: (idx / count) * 100 + (rand1 - 0.5) * 4,
      size: 2 + rand2 * 3.8,
      duration: 11 + rand3 * 12,
      delay: -(rand4 * 20),
      opacity: 0.22 + rand2 * 0.52,
      drift: (rand1 - 0.5) * 44,
    };
  });
}

function SnowfallLayer() {
  const flakes = useMemo(() => createSnowflakes(40), []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
      aria-hidden="true"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={
            {
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              '--snow-drift': `${flake.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

function HollyAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 42"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M30 22C24 11 11 7 3 13C8 19 8 24 4 29C12 31 23 29 30 22Z"
        fill="#1E3B2F"
        stroke="#13251D"
        strokeWidth="1.2"
      />
      <path
        d="M34 22C40 11 53 7 61 13C56 19 56 24 60 29C52 31 41 29 34 22Z"
        fill="#244738"
        stroke="#13251D"
        strokeWidth="1.2"
      />
      <path d="M9 17L26 21" stroke="#36624F" strokeWidth="1" strokeLinecap="round" />
      <path d="M55 17L38 21" stroke="#3E705B" strokeWidth="1" strokeLinecap="round" />
      <circle cx="32" cy="21" r="4.5" fill="#9D1E2E" />
      <circle cx="27.5" cy="26.5" r="4" fill="#7D1623" />
      <circle cx="36.5" cy="26.5" r="4" fill="#B52739" />
      <circle cx="30.8" cy="19.6" r="1.2" fill="#F2C6C6" fillOpacity="0.65" />
      <circle cx="35.3" cy="25.2" r="1" fill="#F2C6C6" fillOpacity="0.55" />
    </svg>
  );
}

function GoldStar({
  className = '',
  delay = '0s',
}: {
  className?: string;
  delay?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`animate-twinkle ${className}`}
      style={{ animationDelay: delay }}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 1.5L14.2 9.4L22.5 12L14.2 14.6L12 22.5L9.8 14.6L1.5 12L9.8 9.4L12 1.5Z"
        fill="#C99B49"
      />
    </svg>
  );
}

function VintagePineTree({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 110 150"
      className={`animate-gentle-sway ${className}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Tree Shadow */}
      <ellipse cx="55" cy="142" rx="30" ry="4" fill="#1C1214" fillOpacity="0.2" />
      {/* Slender stem & antique base */}
      <rect x="52" y="120" width="6" height="20" rx="1" fill="#4A2F23" />
      <path d="M40 140H70" stroke="#C99B49" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7" />
      {/* Layered deep forest pine silhouettes with fine antique gold outline */}
      <path
        d="M55 24C44 43 32 58 22 69C35 67 45 69 55 71C65 69 75 67 88 69C78 58 66 43 55 24Z"
        fill="#193329"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeOpacity="0.75"
      />
      <path
        d="M55 44C40 67 24 85 13 97C30 94 43 96 55 98C67 96 80 94 97 97C86 85 70 67 55 44Z"
        fill="#152B23"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeOpacity="0.75"
      />
      <path
        d="M55 68C37 92 20 110 8 122C28 119 42 121 55 124C68 121 82 119 102 122C90 110 73 92 55 68Z"
        fill="#11241D"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeOpacity="0.75"
      />
      {/* Delicate curved gold ribbon garland */}
      <path
        d="M36 58Q55 66 74 58"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeDasharray="1.5 3"
        strokeOpacity="0.82"
      />
      <path
        d="M27 86Q55 96 83 86"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeDasharray="1.5 3"
        strokeOpacity="0.82"
      />
      <path
        d="M19 111Q55 122 91 111"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeDasharray="1.5 3"
        strokeOpacity="0.82"
      />
      {/* Refined wine-red & muted antique gold baubles */}
      <circle cx="46" cy="54" r="2.7" fill="#8F1D2C" />
      <circle cx="64" cy="61" r="2.3" fill="#D4AF37" />
      <circle cx="38" cy="83" r="2.6" fill="#D4AF37" />
      <circle cx="57" cy="79" r="2.6" fill="#7D1623" />
      <circle cx="71" cy="89" r="2.5" fill="#9E2232" />
      <circle cx="30" cy="109" r="2.6" fill="#8F1D2C" />
      <circle cx="49" cy="113" r="2.5" fill="#D4AF37" />
      <circle cx="68" cy="107" r="2.6" fill="#8F1D2C" />
      <circle cx="80" cy="113" r="2.2" fill="#D4AF37" />
      {/* Warm twinkling fairy highlights */}
      <circle cx="52" cy="42" r="1.5" fill="#FFF0C8" className="animate-twinkle" />
      <circle
        cx="41"
        cy="68"
        r="1.5"
        fill="#FFF0C8"
        className="animate-twinkle"
        style={{ animationDelay: '0.8s' }}
      />
      <circle
        cx="65"
        cy="73"
        r="1.4"
        fill="#FFF0C8"
        className="animate-twinkle"
        style={{ animationDelay: '1.5s' }}
      />
      <circle
        cx="58"
        cy="101"
        r="1.5"
        fill="#FFF0C8"
        className="animate-twinkle"
        style={{ animationDelay: '0.4s' }}
      />
      <circle
        cx="38"
        cy="101"
        r="1.4"
        fill="#FFF0C8"
        className="animate-twinkle"
        style={{ animationDelay: '1.9s' }}
      />
      {/* Vintage 8-point antique gold Bethlehem star */}
      <path
        d="M55 7L57.2 15.2L65 18L57.2 20.8L55 29L52.8 20.8L45 18L52.8 15.2L55 7Z"
        fill="#D4AF37"
      />
    </svg>
  );
}

/* Warm drifting fireplace embers & soft bokeh lights */
function WarmEmbersLayer() {
  const embers = useMemo<EmberConfig[]>(() => {
    return Array.from({ length: 18 }, (_, idx) => {
      const seed = (idx + 3) * 7919 + 104729;
      const r1 = (seed % 9973) / 9973;
      const r2 = ((seed * 5) % 9973) / 9973;
      const r3 = ((seed * 13) % 9973) / 9973;
      const r4 = ((seed * 17) % 9973) / 9973;
      const isBokeh = idx % 3 === 0;
      return {
        id: idx,
        left: 4 + r1 * 92,
        size: isBokeh ? 10 + r2 * 16 : 2.5 + r2 * 3.2,
        duration: isBokeh ? 15 + r3 * 12 : 9 + r3 * 9,
        delay: -(r4 * 18),
        opacity: isBokeh ? 0.16 + r2 * 0.14 : 0.42 + r2 * 0.35,
        drift: (r1 - 0.5) * 52,
        blur: isBokeh ? 6 : 0.8,
      };
    });
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {embers.map((ember) => (
        <span
          key={ember.id}
          className="ember-bokeh"
          style={
            {
              left: `${ember.left}%`,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              background:
                ember.blur > 2
                  ? 'radial-gradient(circle, rgba(242,188,96,0.92) 0%, rgba(212,118,46,0.28) 55%, transparent 100%)'
                  : 'radial-gradient(circle, rgba(255,224,148,1) 0%, rgba(226,144,58,0.6) 65%, transparent 100%)',
              filter: `blur(${ember.blur}px)`,
              animationDuration: `${ember.duration}s`,
              animationDelay: `${ember.delay}s`,
              '--ember-drift': `${ember.drift}px`,
              '--ember-opacity': `${ember.opacity}`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* Subtle cozy fireplace glow & minimalist hearth arch frame at the bottom */
function FireplaceHearthGlow() {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Warm radiating bottom hearth light */}
      <div
        className="animate-hearth absolute -bottom-24 left-1/2 h-64 w-[110vw] max-w-[1200px] -translate-x-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at 50% 80%, rgba(214,118,42,0.28) 0%, rgba(143,42,32,0.16) 42%, transparent 74%)',
        }}
      />
      {/* Corner amber fireside warmth */}
      <div
        className="absolute -bottom-16 -left-24 h-72 w-80 rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(218,128,48,0.24) 0%, rgba(124,30,28,0.12) 48%, transparent 72%)',
        }}
      />
      <div
        className="absolute -right-24 -bottom-16 h-72 w-80 rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(218,128,48,0.24) 0%, rgba(124,30,28,0.12) 48%, transparent 72%)',
        }}
      />
      {/* Minimalist vintage gold-line hearth arch behind bottom navigation */}
      <svg
        viewBox="0 0 920 120"
        className="mx-auto hidden h-[84px] w-full max-w-[920px] opacity-30 sm:block"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M90 120V82C90 36 128 8 176 8H744C792 8 830 36 830 82V120"
          stroke="#D4AF37"
          strokeWidth="1"
          strokeOpacity="0.65"
        />
        <path
          d="M110 120V84C110 46 142 22 182 22H738C778 22 810 46 810 84V120"
          stroke="#D4AF37"
          strokeWidth="0.6"
          strokeDasharray="3 5"
          strokeOpacity="0.55"
        />
        <line x1="28" y1="108" x2="892" y2="108" stroke="#D4AF37" strokeWidth="0.7" strokeOpacity="0.4" />
      </svg>
    </div>
  );
}

/* Pine branch with natural pinecone & tiny burgundy winter berries */
function PineCornerBranch({ className = '', mirrored = false }: { className?: string; mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 260 190"
      className={`animate-branch-sway ${mirrored ? '-scale-x-100' : ''} ${className}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Main woody stem */}
      <path
        d="M-8 14C42 28 96 58 148 92C176 110 202 124 228 134"
        stroke="#4D3526"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M52 34C72 56 84 78 96 110"
        stroke="#4A3224"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M108 66C136 62 162 56 188 46"
        stroke="#4A3224"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Soft deep-pine needle clusters */}
      {[
        'M18 22L42 6 M18 22L50 18 M18 22L28 46 M18 22L10 52',
        'M44 33L74 12 M44 33L82 28 M44 33L52 62 M44 33L34 58',
        'M78 48L108 24 M78 48L118 44 M78 48L82 80 M78 48L62 72',
        'M114 68L142 42 M114 68L154 62 M114 68L124 98 M114 68L98 96',
        'M148 90L178 66 M148 90L188 84 M148 90L160 118 M148 90L132 118',
        'M182 110L212 90 M182 110L224 106 M182 110L198 138 M182 110L168 136',
        'M214 126L242 112 M214 126L248 132 M214 126L228 152',
        'M140 58L164 36 M140 58L178 48 M140 58L152 76',
        'M82 78L64 106 M82 78L100 108 M82 78L110 92',
      ].map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={i % 2 === 0 ? '#1F4133' : '#2A5342'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
      {/* Subtle antique gold pine needle highlights */}
      <path
        d="M44 33L76 21 M114 68L146 53 M182 110L214 98 M82 78L94 104"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeOpacity="0.48"
        strokeLinecap="round"
      />
      {/* Natural brown pinecone (quả thông) 1 */}
      <g transform="translate(88, 66) rotate(28)">
        <ellipse cx="0" cy="0" rx="14" ry="19" fill="#4B2F21" stroke="#2D1B12" strokeWidth="1" />
        <path d="M-11 -6Q0 0 11 -6 M-13 1Q0 8 13 1 M-11 8Q0 14 11 8 M-8 -12Q0 -8 8 -12" stroke="#7A4F38" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M-6 -10L0 -4L6 -10 M-8 -2L0 5L8 -2 M-6 6L0 12L6 6" stroke="#D4AF37" strokeWidth="0.6" strokeOpacity="0.42" />
      </g>
      {/* Smaller pinecone 2 */}
      <g transform="translate(152, 54) rotate(-32)">
        <ellipse cx="0" cy="0" rx="10" ry="13.5" fill="#5A3927" stroke="#2D1B12" strokeWidth="0.9" />
        <path d="M-8 -3Q0 2 8 -3 M-9 3Q0 8 9 3 M-6 -8Q0 -5 6 -8" stroke="#8C5D43" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      {/* Tiny deep wine-red winter berries */}
      <g>
        <circle cx="122" cy="84" r="4.6" fill="#8F1D2C" />
        <circle cx="131" cy="88" r="4" fill="#A92435" />
        <circle cx="125" cy="94" r="4.2" fill="#6B141D" />
        <circle cx="120.5" cy="82.5" r="1.1" fill="#F2C8C8" fillOpacity="0.65" />
        <circle cx="129.6" cy="86.5" r="1" fill="#F2C8C8" fillOpacity="0.6" />
        <circle cx="62" cy="48" r="3.6" fill="#9E2232" />
        <circle cx="68" cy="54" r="3.4" fill="#771623" />
        <circle cx="176" cy="104" r="3.6" fill="#8F1D2C" />
        <circle cx="183" cy="100" r="3.2" fill="#B0293A" />
      </g>
    </svg>
  );
}

/* Classy fine-line vintage wine bottle & stemmed red wine glass */
function WineBottleAndGlass({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 112 162"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Vintage wine bottle */}
      <path
        d="M33 20H45V48C45 55 57 62 57 78V148C57 152 54 154 50 154H28C24 154 21 152 21 148V78C21 62 33 55 33 48V20Z"
        fill="#1E0E10"
        fillOpacity="0.72"
        stroke="#D4AF37"
        strokeWidth="1.2"
        strokeOpacity="0.68"
      />
      {/* Bottle foil seal */}
      <path d="M33 20H45V34H33V20Z" fill="#6B141D" stroke="#D4AF37" strokeWidth="0.9" strokeOpacity="0.7" />
      {/* Cream vintage label */}
      <rect x="25" y="88" width="28" height="36" rx="1" fill="#F5EDE0" fillOpacity="0.88" stroke="#D4AF37" strokeWidth="0.8" />
      <line x1="30" y1="98" x2="48" y2="98" stroke="#6B141D" strokeWidth="1" />
      <line x1="32" y1="104" x2="46" y2="104" stroke="#6B141D" strokeWidth="0.7" strokeOpacity="0.7" />
      <text x="39" y="116" textAnchor="middle" fill="#6B141D" fontFamily="'Playfair Display', Georgia, serif" fontSize="6" fontWeight="700">
        2026
      </text>
      {/* Subtle rim highlight */}
      <path d="M27 80V144" stroke="#F5EDE0" strokeWidth="0.9" strokeOpacity="0.22" strokeLinecap="round" />

      {/* Stemmed crystal wine glass with burgundy wine */}
      <path
        d="M68 78H96C96 98 92 114 82 115C72 114 68 98 68 78Z"
        fill="#1A0E10"
        fillOpacity="0.4"
        stroke="#D4AF37"
        strokeWidth="1.15"
        strokeOpacity="0.75"
      />
      {/* Deep red wine inside glass */}
      <path
        d="M70.5 96C74 94.5 78 97.5 82 96C86 94.5 90 97.2 93.5 96C92.5 107 88 113 82 113.5C76 113 71.5 107 70.5 96Z"
        fill="#7E1725"
        fillOpacity="0.92"
      />
      <path d="M73 84C72.5 93 74 102 77 107" stroke="#F5EDE0" strokeWidth="0.85" strokeOpacity="0.35" strokeLinecap="round" />
      {/* Stem & base */}
      <line x1="82" y1="115" x2="82" y2="151" stroke="#D4AF37" strokeWidth="1.2" strokeOpacity="0.75" />
      <ellipse cx="82" cy="152" rx="14" ry="3.2" stroke="#D4AF37" strokeWidth="1.1" strokeOpacity="0.7" />
    </svg>
  );
}

/* Graceful minimalist antique gold-line reindeer silhouette */
function ReindeerGoldLine({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 110 88"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Antlers */}
      <path
        d="M74 28C70 18 64 12 56 10 M66 17L68 8 M78 26C82 16 90 10 98 9 M87 15L94 18 M81 19L79 11"
        stroke="#C5983C"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Graceful leaping body silhouette */}
      <path
        d="M16 58C24 49 34 45 48 44C58 43 66 36 72 28C75 24 81 24 86 28C82 32 78 34 75 37C72 44 68 51 60 56C54 60 44 61 36 59C29 66 24 72 19 78 M41 59C39 67 35 74 30 81 M58 56C63 65 71 71 80 76 M62 53C70 59 78 60 88 57"
        stroke="#C5983C"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="28" r="1.2" fill="#7A1824" />
    </svg>
  );
}

/* Nostalgic wine-red wax seal & vintage Santa postmark stamp */
function VintageWaxSealStamp({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 112 112"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Delicate outer postal cancellation ring */}
      <circle cx="56" cy="56" r="50" stroke="#7A1824" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.45" />
      <circle cx="56" cy="56" r="44" stroke="#C5983C" strokeWidth="0.9" strokeOpacity="0.6" />
      {/* Scalloped wine-red wax seal body */}
      <path
        d="M56 17C62 17 65 20 71 21C77 22 81 26 84 31C87 36 91 40 92 46C93 52 95 57 93 63C91 69 90 74 86 79C82 84 77 87 71 89C65 91 60 95 54 94C48 93 42 93 37 89C32 85 26 82 23 76C20 70 17 65 18 59C19 53 18 47 21 41C24 35 28 31 33 27C38 23 43 20 49 19C52 18 54 17 56 17Z"
        fill="#751724"
        fillOpacity="0.92"
      />
      <circle cx="56" cy="56" r="30" fill="#63121E" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.7" />
      {/* Minimalist vintage Santa hat emblem embossed in gold */}
      <path
        d="M44 58C45 47 54 42 65 48C68 50 70 54 69 58"
        stroke="#E8CFA0"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M64 48C68 50 72 53 73 57"
        stroke="#E8CFA0"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="74" cy="58" r="2.2" fill="#E8CFA0" />
      <rect x="42" y="57.5" width="26" height="4.5" rx="2.2" fill="#E8CFA0" fillOpacity="0.92" />
      <text
        x="56"
        y="74"
        textAnchor="middle"
        fill="#E8CFA0"
        fontFamily="'Playfair Display', Georgia, serif"
        fontSize="7.5"
        fontWeight="600"
        letterSpacing="1.4"
      >
        DEC 23
      </text>
      <text
        x="56"
        y="40"
        textAnchor="middle"
        fill="#E8CFA0"
        fontFamily="'DM Sans', sans-serif"
        fontSize="5.5"
        letterSpacing="1.6"
        fillOpacity="0.88"
      >
        NOEL · 26
      </text>
    </svg>
  );
}

/* Slender antique brass taper candle for ambient lower edges */
function TaperCandle({
  height = 86,
  className = '',
  delay = '0s',
}: {
  height?: number;
  className?: string;
  delay?: string;
}) {
  return (
    <div
      className={`relative flex flex-col items-center ${className}`}
      aria-hidden="true"
    >
      {/* Wide warm amber glow */}
      <div
        className="animate-glow-breathe pointer-events-none absolute -top-10 h-24 w-24 rounded-full"
        style={{
          animationDelay: delay,
          background:
            'radial-gradient(circle, rgba(255,196,92,0.44) 0%, rgba(214,116,42,0.16) 46%, transparent 72%)',
        }}
      />
      {/* Flame */}
      <svg
        viewBox="0 0 20 30"
        className="animate-flame relative z-10 h-6 w-4"
        style={{ animationDelay: delay }}
        fill="none"
      >
        <path
          d="M10 2C15 10 17 15.5 17 20C17 24.5 13.8 27.5 10 27.5C6.2 27.5 3 24.5 3 20C3 15.5 5 10 10 2Z"
          fill="#E88B28"
        />
        <path
          d="M10 8C13 13 14.2 16.5 14.2 19.8C14.2 22.8 12.3 25 10 25C7.7 25 5.8 22.8 5.8 19.8C5.8 16.5 7 13 10 8Z"
          fill="#FFD572"
        />
        <ellipse cx="10" cy="21" rx="2" ry="3.2" fill="#FFF8E6" />
      </svg>
      <div className="h-1.5 w-[1.5px] bg-[#2D1F1B]" />
      {/* Slender cream wax taper */}
      <div
        className="relative w-3 rounded-t-[2px]"
        style={{
          height: `${height}px`,
          background: 'linear-gradient(90deg, #C8B598 0%, #F7EFE0 42%, #DECDB4 100%)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
        }}
      >
        <div className="absolute top-0 -left-[1px] h-4 w-1 rounded-b-full bg-[#FAF4E8]/90" />
      </div>
      {/* Antique brass candlestick holder */}
      <div className="flex flex-col items-center">
        <div className="h-1.5 w-6 rounded-full bg-gradient-to-r from-[#8E6920] via-[#DFB958] to-[#7D5B18]" />
        <div className="h-5 w-1.5 bg-gradient-to-r from-[#7D5B18] via-[#D4AF37] to-[#6B4D14]" />
        <div className="h-2 w-10 rounded-t-full bg-gradient-to-r from-[#7D5B18] via-[#D4AF37] to-[#6B4D14] shadow-[0_6px_14px_rgba(0,0,0,0.5)]" />
      </div>
    </div>
  );
}

function PillarCandle({
  height = 72,
  className = '',
  delay = '0s',
}: {
  height?: number;
  className?: string;
  delay?: string;
}) {
  return (
    <div
      className={`relative flex flex-col items-center ${className}`}
      aria-hidden="true"
    >
      {/* Flame halo */}
      <div
        className="animate-glow-breathe pointer-events-none absolute -top-6 h-12 w-12 rounded-full"
        style={{
          animationDelay: delay,
          background:
            'radial-gradient(circle, rgba(255,204,112,0.52) 0%, rgba(217,138,54,0.16) 52%, transparent 74%)',
        }}
      />
      {/* Flame */}
      <svg
        viewBox="0 0 20 30"
        className="animate-flame relative z-10 h-6 w-4"
        style={{ animationDelay: delay }}
        fill="none"
      >
        <path
          d="M10 2C15 10 17 15.5 17 20C17 24.5 13.8 27.5 10 27.5C6.2 27.5 3 24.5 3 20C3 15.5 5 10 10 2Z"
          fill="#E88B28"
        />
        <path
          d="M10 8C13 13 14.2 16.5 14.2 19.8C14.2 22.8 12.3 25 10 25C7.7 25 5.8 22.8 5.8 19.8C5.8 16.5 7 13 10 8Z"
          fill="#FFD572"
        />
        <ellipse cx="10" cy="21" rx="2" ry="3.2" fill="#FFF8E6" />
      </svg>
      {/* Wick */}
      <div className="h-1.5 w-[1.5px] bg-[#2D1F1B]" />
      {/* Wax cylinder */}
      <div
        className="relative w-8 rounded-t-[4px] rounded-b-[3px]"
        style={{
          height: `${height}px`,
          background:
            'linear-gradient(90deg, #D9CAB2 0%, #F7EFE0 35%, #EFE2CD 72%, #C9B79B 100%)',
          boxShadow:
            'inset 0 2px 4px rgba(255,255,255,0.65), 0 8px 18px rgba(0,0,0,0.34)',
        }}
      >
        <div
          className="absolute top-0 left-1.5 h-4 w-1.5 rounded-b-full bg-[#FBF6EC]/90"
        />
        <div
          className="absolute top-0 right-2 h-2.5 w-1 rounded-b-full bg-[#FBF6EC]/80"
        />
        <div className="absolute -bottom-1 left-1/2 h-2 w-10 -translate-x-1/2 rounded-full bg-[#1F1517]/25" />
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Uploaded photo slots
  const [photos, setPhotos] = useState<Partial<Record<PhotoSlotKey, string>>>({});
  const activeSlotRef = useRef<PhotoSlotKey | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Cake interactive state
  const [age, setAge] = useState('22');
  const [isEditingAge, setIsEditingAge] = useState(false);
  const [isBlownOut, setIsBlownOut] = useState(false);
  const [showSmoke, setShowSmoke] = useState(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const ageInputRef = useRef<HTMLInputElement | null>(null);

  const [audioSrc, setAudioSrc] = useState<string>('dance-all-night.mp3');
  const [audioLabel, setAudioLabel] = useState<string>('Dance All Night');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const audioObjectUrlRef = useRef<string | null>(null);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearAutoAdvance();
      if (audioObjectUrlRef.current) {
        URL.revokeObjectURL(audioObjectUrlRef.current);
        audioObjectUrlRef.current = null;
      }
    };
  }, [clearAutoAdvance]);

  useEffect(() => {
    if (isEditingAge && ageInputRef.current) {
      ageInputRef.current.focus();
      ageInputRef.current.select();
    }
  }, [isEditingAge]);

  const tryPlayAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        // Browser blocked autoplay or audio file not yet placed in /public.
        setIsPlaying(false);
      });
  }, []);

  // Attempt autoplay on mount and always on the first user click anywhere.
  useEffect(() => {
    tryPlayAudio();

    const handleFirstInteraction = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        tryPlayAudio();
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
    };
  }, [hasInteracted, tryPlayAudio]);

  const toggleAudio = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const audio = audioRef.current;
      if (!audio) return;
      setHasInteracted(true);
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        tryPlayAudio();
      }
    },
    [isPlaying, tryPlayAudio],
  );

  const openAudioPicker = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      setHasInteracted(true);
      if (audioInputRef.current) {
        audioInputRef.current.value = '';
        audioInputRef.current.click();
      }
    },
    [],
  );

  // Restore persisted uploaded MP3 from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadAudioFromIDB().then((stored) => {
      if (!active || !stored) return;
      if (audioObjectUrlRef.current) {
        URL.revokeObjectURL(audioObjectUrlRef.current);
      }
      const objectUrl = URL.createObjectURL(stored.blob);
      audioObjectUrlRef.current = objectUrl;
      setAudioSrc(objectUrl);
      setAudioLabel(stored.name);
      const audio = audioRef.current;
      if (audio) {
        audio.src = objectUrl;
        audio.loop = true;
        audio.load();
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAudioFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (audioObjectUrlRef.current) {
        URL.revokeObjectURL(audioObjectUrlRef.current);
      }

      const objectUrl = URL.createObjectURL(file);
      audioObjectUrlRef.current = objectUrl;
      const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || 'Uploaded track';

      setAudioSrc(objectUrl);
      setAudioLabel(cleanName);
      setHasInteracted(true);
      void saveAudioToIDB(file, cleanName);

      const audio = audioRef.current;
      if (audio) {
        audio.src = objectUrl;
        audio.loop = true;
        audio.currentTime = 0;
        audio.load();
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    },
    [],
  );

  const openPhotoPicker = useCallback((slot: PhotoSlotKey) => {
    activeSlotRef.current = slot;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      const slot = activeSlotRef.current;
      if (!file || !slot) return;

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => ({
            ...prev,
            [slot]: reader.result as string,
          }));
        }
      };
      reader.readAsDataURL(file);
    },
    [],
  );

  const fireCelebrationConfetti = useCallback(() => {
    const palette = ['#D9B063', '#F3DC9C', '#6B141D', '#A42435', '#F5EDE0'];
    confetti({
      particleCount: 95,
      spread: 86,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.54 },
      colors: palette,
      ticks: 220,
      scalar: 1.05,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 62,
        origin: { x: 0.16, y: 0.62 },
        colors: palette,
        ticks: 200,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 62,
        origin: { x: 0.84, y: 0.62 },
        colors: palette,
        ticks: 200,
      });
    }, 220);
  }, []);

  const handleBlowOutCandle = useCallback(() => {
    if (isBlownOut) return;
    setIsBlownOut(true);
    setShowSmoke(true);
    fireCelebrationConfetti();

    clearAutoAdvance();
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      setScreen(3);
      autoAdvanceTimerRef.current = null;
    }, 2200);
  }, [clearAutoAdvance, fireCelebrationConfetti, isBlownOut]);

  const handleRelightCandle = useCallback(() => {
    clearAutoAdvance();
    setIsBlownOut(false);
    setShowSmoke(false);
  }, [clearAutoAdvance]);

  const navigateTo = useCallback(
    (target: ScreenId) => {
      clearAutoAdvance();
      setScreen(target);
    },
    [clearAutoAdvance],
  );

  const handleReplay = useCallback(() => {
    clearAutoAdvance();
    setIsBlownOut(false);
    setShowSmoke(false);
    setScreen(1);
  }, [clearAutoAdvance]);

  const handleAgeBlur = useCallback(() => {
    setIsEditingAge(false);
    setAge((prev) => {
      const cleaned = prev.trim();
      return cleaned.length > 0 ? cleaned.slice(0, 3) : '22';
    });
  }, []);

  const vinylCoverSrc = photos.vinylCover || DEFAULT_IMAGES.vinylCover;
  const introPolaroid1Src = photos.introPolaroid1 || DEFAULT_IMAGES.polaroid4;
  const introPolaroid2Src = photos.introPolaroid2 || DEFAULT_IMAGES.polaroid5;
  const cakeTopperSrc = photos.cakeTopper;
  const polaroid1Src = photos.polaroid1 || DEFAULT_IMAGES.polaroid1;
  const polaroid2Src = photos.polaroid2 || DEFAULT_IMAGES.polaroid2;
  const polaroid3Src = photos.polaroid3 || DEFAULT_IMAGES.polaroid3;
  const polaroid4Src = photos.polaroid4 || DEFAULT_IMAGES.polaroid4;
  const polaroid5Src = photos.polaroid5 || DEFAULT_IMAGES.polaroid5;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#140E0C] text-[#F5EDE0]">
      {/* Hidden global audio element */}
      <audio
        ref={audioRef}
        src={audioSrc}
        loop
        autoPlay
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Hidden reusable file input for all clickable photo slots */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileChange}
        aria-label="Upload photo"
      />

      {/* Hidden file input for MP3 / audio upload */}
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/*"
        className="sr-only"
        onChange={handleAudioFileChange}
        aria-label="Upload MP3 music file"
      />

      {/* Rich warm midnight espresso / charcoal / deep-pine background */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            screen === 3
              ? 'radial-gradient(ellipse at 14% 16%, rgba(107,20,29,0.34) 0%, transparent 50%), radial-gradient(ellipse at 86% 24%, rgba(20,44,34,0.52) 0%, transparent 52%), radial-gradient(ellipse at 50% 98%, rgba(204,108,38,0.22) 0%, transparent 52%), linear-gradient(162deg, #160F0D 0%, #1B1310 46%, #0F1D17 100%)'
              : screen === 2
              ? 'radial-gradient(ellipse at 50% 38%, rgba(143,29,44,0.26) 0%, transparent 56%), radial-gradient(ellipse at 16% 84%, rgba(20,44,34,0.44) 0%, transparent 52%), radial-gradient(ellipse at 82% 88%, rgba(204,108,38,0.2) 0%, transparent 48%), linear-gradient(162deg, #17100E 0%, #1D1411 54%, #101A15 100%)'
              : 'radial-gradient(ellipse at 64% 30%, rgba(143,29,44,0.32) 0%, transparent 52%), radial-gradient(ellipse at 14% 22%, rgba(20,44,34,0.46) 0%, transparent 50%), radial-gradient(ellipse at 80% 92%, rgba(204,108,38,0.22) 0%, transparent 50%), linear-gradient(155deg, #160F0D 0%, #1D1411 48%, #0F1C16 100%)',
        }}
      />

      {/* Cozy fireplace hearth glow & minimalist gold arch behind bottom nav */}
      <FireplaceHearthGlow />

      {/* Drifting warm golden fireplace embers / bokeh lights */}
      <WarmEmbersLayer />

      {/* Pine branches with pinecones & deep red berries framing top corners */}
      <PineCornerBranch className="pointer-events-none fixed -top-4 -left-8 z-20 h-32 w-44 opacity-85 sm:h-40 sm:w-56 md:h-48 md:w-64" />
      <PineCornerBranch
        mirrored
        className="pointer-events-none fixed -top-4 -right-8 z-20 hidden h-32 w-44 opacity-75 sm:block sm:h-40 sm:w-56 md:h-44 md:w-60"
      />

      {/* Ambient lower edge cozy table props (candles & wine silhouette on desktop) */}
      <div
        className="pointer-events-none fixed bottom-4 left-6 z-20 hidden items-end gap-4 opacity-80 xl:flex"
        aria-hidden="true"
      >
        <WineBottleAndGlass className="h-32 w-24 opacity-85" />
        <TaperCandle height={78} delay="0.3s" />
      </div>
      <div
        className="pointer-events-none fixed right-8 bottom-4 z-20 hidden items-end gap-3 opacity-80 xl:flex"
        aria-hidden="true"
      >
        <TaperCandle height={92} delay="1.1s" />
        <TaperCandle height={60} delay="0.5s" />
      </div>

      {/* Film grain & warm vignette overlays */}
      <div
        className="film-grain pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />
      <div
        className="film-vignette pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />

      {/* Continuous soft snowfall across all 3 screens */}
      <SnowfallLayer />

      {/* Top-right floating music controls: Upload Music + spinning vinyl Play/Pause */}
      <div className="fixed top-5 right-5 z-50 flex items-center gap-2">
        <button
          type="button"
          onClick={openAudioPicker}
          aria-label="Upload MP3 music file"
          title="Upload your own MP3 file"
          className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-[#1E1316]/75 px-3.5 text-xs font-medium whitespace-nowrap text-[#DFD2BE]/90 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors hover:bg-[#2A181C]/90 hover:text-[#F5EDE0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AD63]"
        >
          <Music className="h-3.5 w-3.5 text-[#D4AD63]" />
          <span>Upload Music</span>
        </button>

        <button
          type="button"
          onClick={toggleAudio}
          aria-label={isPlaying ? `Pause ${audioLabel}` : `Play ${audioLabel}`}
          title={isPlaying ? `Pause ${audioLabel}` : `Play ${audioLabel}`}
          className="group flex shrink-0 items-center gap-2.5 rounded-full bg-[#1E1316]/75 py-1.5 pl-1.5 pr-3.5 text-xs tracking-wide text-[#F5EDE0]/90 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors hover:bg-[#2A181C]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AD63]"
        >
          <span
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full vinyl-disc ${
              isPlaying ? 'animate-vinyl-spin-fast' : 'animate-vinyl-spin-fast vinyl-paused'
            }`}
          >
            <span className="vinyl-sheen absolute inset-0 rounded-full" />
            <span className="relative h-3.5 w-3.5 rounded-full bg-[#F5EDE0] shadow-inner">
              <span className="absolute inset-0 m-auto h-1.5 w-1.5 rounded-full bg-[#6B141D]" />
            </span>
          </span>
          <span className="hidden items-center gap-1.5 whitespace-nowrap font-medium sm:inline-flex">
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3 text-[#D4AD63]" />
                <span>Playing</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 text-[#F5EDE0]/80" />
                <span>Play song</span>
              </>
            )}
          </span>
        </button>
      </div>

      {/* Main animated stage */}
      <main className="relative z-40 flex min-h-screen w-full flex-col items-center justify-center px-4 pt-16 pb-24 sm:px-8 sm:pt-14 sm:pb-24">
        <AnimatePresence mode="wait">
          {/* ========================================================== */}
          {/* SCREEN 1: "rosie" INSPIRED FLAT-LAY VINYL INTRO            */}
          {/* ========================================================== */}
          {screen === 1 && (
            <motion.section
              key="screen-1"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-[1160px] flex-col items-center"
            >
              {/* Quiet edition line */}
              <div className="mb-8 flex items-center gap-2 text-xs tracking-[0.18em] text-[#DFD2BE]/70 uppercase">
                <span>Side A</span>
                <span aria-hidden="true">·</span>
                <span>Winter Birthday</span>
                <span aria-hidden="true">·</span>
                <span>Hoàng Vũ</span>
              </div>

              {/* Flat-lay unboxing grid */}
              <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
                {/* Left / Dominant Focal Anchor: Album Sleeve + Peeking Spinning Burgundy Vinyl */}
                <div className="relative mx-auto flex w-full max-w-[560px] items-center justify-center lg:col-span-7 lg:mx-0 lg:max-w-none lg:justify-start">
                  <div className="relative flex w-full max-w-[490px] items-center">
                    {/* Peeking translucent burgundy vinyl disc (click to upload MP3) */}
                    <button
                      type="button"
                      onClick={openAudioPicker}
                      aria-label="Click vinyl disc to upload your MP3 file"
                      title="Click vinyl disc to upload MP3"
                      className="group relative ml-auto aspect-square w-[68%] translate-x-[12%] cursor-pointer rounded-full transition-transform duration-300 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD63] sm:w-[70%] sm:translate-x-[18%] lg:w-[74%] lg:translate-x-[22%]"
                    >
                      <div
                        className={`relative h-full w-full rounded-full vinyl-disc ${
                          isPlaying ? 'animate-vinyl-spin' : 'animate-vinyl-spin'
                        }`}
                      >
                        <div className="vinyl-sheen absolute inset-0 rounded-full" />
                        {/* Subtle translucent crimson rim light */}
                        <div
                          className="absolute inset-[10%] rounded-full border border-[#F5EDE0]/10"
                        />
                        <div
                          className="absolute inset-[20%] rounded-full border border-[#FF9AA6]/10"
                        />
                        <div
                          className="absolute inset-[29%] rounded-full border border-[#F5EDE0]/8"
                        />
                        {/* Center record label */}
                        <div className="absolute inset-[34%] flex flex-col items-center justify-center rounded-full border border-[#D4AD63]/35 bg-[#F5EDE0] text-center shadow-[0_0_24px_rgba(0,0,0,0.45)]">
                          <span className="font-editorial text-[10px] font-bold tracking-tight text-[#6B141D] sm:text-xs">
                            hoàng vũ
                          </span>
                          <span className="mt-0.5 text-[7px] tracking-[0.16em] text-[#3B2629]/75 uppercase sm:text-[8px]">
                            winter ed.
                          </span>
                          <span className="mt-1.5 h-3 w-3 rounded-full bg-[#191013] shadow-inner sm:h-3.5 sm:w-3.5" />
                        </div>
                      </div>
                      {/* Subtle hover cue on right rim of the vinyl disc */}
                      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 flex items-center gap-1 rounded-full bg-[#120C0E]/75 px-2.5 py-1 text-[10px] font-medium text-[#F5EDE0] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                        <Upload className="h-3 w-3 text-[#D4AD63]" />
                        <span>Upload MP3</span>
                      </span>
                    </button>

                    {/* Square / portrait vinyl sleeve sitting in front (Click to upload) */}
                    <button
                      type="button"
                      onClick={() => openPhotoPicker('vinylCover')}
                      aria-label="Upload album cover portrait for Hoàng Vũ"
                      className="group absolute left-0 z-10 aspect-[4/4.25] w-[69%] -rotate-[2.2deg] overflow-hidden bg-[#1D1215] text-left shadow-[0_28px_64px_rgba(0,0,0,0.68),0_0_0_1px_rgba(245,237,224,0.1)] transition-transform duration-300 hover:-rotate-[0.8deg] hover:scale-[1.015] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD63] sm:w-[66%]"
                    >
                      <img
                        src={vinylCoverSrc}
                        alt="Hoàng Vũ album cover portrait"
                        referrerPolicy="no-referrer"
                        className="film-photo-filter h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      {/* Measured dark/wine gradient scrim for bold red title contrast */}
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(24,8,12,0.18) 0%, rgba(28,8,12,0.16) 46%, rgba(16,6,9,0.72) 100%)',
                        }}
                      />
                      {/* Subtle paper sleeve sheen */}
                      <div
                        className="pointer-events-none absolute inset-0 opacity-30"
                        style={{
                          background:
                            'linear-gradient(115deg, rgba(255,255,255,0.22) 0%, transparent 24%, transparent 78%, rgba(0,0,0,0.28) 100%)',
                        }}
                      />

                      {/* Subtle top-left click-to-upload cue */}
                      <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-[#120C0E]/65 px-2.5 py-1 text-[11px] font-medium text-[#F5EDE0]/90 opacity-85 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                        <Camera className="h-3 w-3 text-[#D4AD63]" />
                        <span>{photos.vinylCover ? 'Change photo' : 'Upload photo'}</span>
                      </span>

                      {/* Iconic "rosie"-inspired bold lowercase vintage red typography */}
                      <div className="pointer-events-none absolute right-0 bottom-5 left-0 px-4 sm:bottom-7 sm:px-6">
                        <span
                          className="font-editorial block text-[clamp(2.6rem,7vw,4.6rem)] leading-[0.86] font-black tracking-[-0.045em] text-[#D1283B] lowercase"
                          style={{
                            textShadow:
                              '0 2px 18px rgba(18, 4, 7, 0.72), 0 0 1px rgba(245, 237, 224, 0.16)',
                          }}
                        >
                          hoàng vũ
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Right: Open Lyric Booklet + Small Burgundy Edition Card + CTA */}
                <div className="flex flex-col items-center gap-7 lg:col-span-5 lg:items-start">
                  {/* Open cream edition booklet */}
                  <div className="lyric-paper relative w-full max-w-[400px] rotate-[1.8deg] rounded-[2px] p-5 text-[#261B1D] sm:p-6">
                    <div className="grid grid-cols-2 gap-5">
                      <div className="pr-1">
                        <p className="text-[9px] font-semibold tracking-[0.2em] text-[#7D1825] uppercase">
                          IN THIS EDITION
                        </p>
                        <ul className="mt-3 space-y-2.5 text-[11px] leading-snug text-[#2D1F22]">
                          {(
                            [
                              { id: 1 as ScreenId, num: 'Track 01', title: 'The Vinyl' },
                              { id: 2 as ScreenId, num: 'Track 02', title: 'The Cake' },
                              { id: 3 as ScreenId, num: 'Track 03', title: 'The Card' },
                            ] as const
                          ).map((track) => (
                            <li key={track.id}>
                              <button
                                type="button"
                                onClick={() => navigateTo(track.id)}
                                className="group flex w-full items-baseline gap-1 text-left transition-colors hover:text-[#7D1825] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D1825]"
                              >
                                <span className="font-editorial font-semibold tabular-nums">
                                  {track.num}
                                </span>
                                <span className="text-[#7D1825]/60">-</span>
                                <span className="font-editorial italic underline-offset-2 group-hover:underline">
                                  {track.title}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="pl-2">
                        <p className="text-[9px] font-semibold tracking-[0.2em] text-[#7D1825] uppercase">
                          RELEASE DATE
                        </p>
                        <p className="font-editorial mt-3 text-[11px] leading-[1.65] text-[#3B2A2D]/95">
                          23rd, December 2026 · Winter Edition — Specially
                          pressed for Hoàng Vũ&apos;s Birthday.
                        </p>
                        <div className="mt-4 h-px w-12 bg-[#8F1D2C]/35" />
                        <p className="mt-2.5 text-[9.5px] font-medium tracking-[0.14em] text-[#5E464A] uppercase tabular-nums">
                          33 1/3 RPM · VOL. 2026
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Burgundy square keepsake card */}
                  <div className="flex w-full max-w-[400px] items-center justify-between gap-5">
                    <div className="relative flex aspect-square w-36 shrink-0 -rotate-[3deg] flex-col items-center justify-center rounded-[2px] border border-[#D4AD63]/35 bg-[#6B141D] p-4 text-center shadow-[0_18px_38px_rgba(0,0,0,0.52)] sm:w-40">
                      <span className="h-px w-8 bg-[#D4AD63]/55" />
                      <p className="font-editorial mt-3 text-base leading-tight font-semibold text-[#F5EDE0]">
                        hoàng vũ
                      </p>
                      <p className="mt-1 text-[9px] tracking-[0.2em] text-[#E6CFA6]/90 uppercase">
                        • winter edition •
                      </p>
                      <span className="mt-3 h-px w-8 bg-[#D4AD63]/55" />
                    </div>

                    <div className="flex flex-1 flex-col items-start">
                      <p className="text-sm leading-relaxed text-[#DFD2BE]/85">
                        Tap the album sleeve anytime to add your favorite
                        portrait of Hoàng Vũ.
                      </p>
                      <p className="mt-2 text-xs text-[#DFD2BE]/55">
                        Turn up your speakers for the full mood.
                      </p>
                    </div>
                  </div>

                  {/* Primary Glowing Action */}
                  <button
                    type="button"
                    onClick={() => navigateTo(2)}
                    className="group mt-1 inline-flex items-center gap-2.5 rounded-full bg-[#8F1D2C] px-7 py-3.5 text-sm font-medium tracking-wide text-[#F5EDE0] shadow-[0_12px_34px_rgba(143,29,44,0.48),inset_0_1px_0_rgba(255,232,220,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A62233] hover:shadow-[0_16px_42px_rgba(166,34,51,0.58)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AD63]"
                  >
                    <span className="whitespace-nowrap">Continue to Birthday Cake</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Subtle pair of tilted instant/Polaroid memory slots tucked softly below Screen 1 */}
              <div className="mt-10 flex w-full max-w-[1040px] flex-wrap items-center justify-center gap-5 lg:mt-6 lg:justify-start lg:pl-4">
                {(
                  [
                    {
                      key: 'introPolaroid1' as PhotoSlotKey,
                      src: introPolaroid1Src,
                      caption: 'Midnight fireside',
                      tilt: '-rotate-[4.5deg]',
                    },
                    {
                      key: 'introPolaroid2' as PhotoSlotKey,
                      src: introPolaroid2Src,
                      caption: 'Warm candlelight',
                      tilt: 'rotate-[3.5deg]',
                    },
                  ]
                ).map((item) => (
                  <div key={item.key} className={`relative w-[112px] sm:w-[126px] ${item.tilt}`}>
                    <span className="washi-tape pointer-events-none absolute -top-2 left-1/2 z-20 h-3.5 w-9 -translate-x-1/2 rotate-[3deg]" />
                    <button
                      type="button"
                      onClick={() => openPhotoPicker(item.key)}
                      aria-label={`Upload photo for ${item.caption}`}
                      className="group block w-full bg-[#FAF4E8] p-1.5 pb-4 text-left shadow-[0_14px_30px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:scale-105 hover:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-[#E5D8C5]">
                        <img
                          src={item.src}
                          alt={item.caption}
                          referrerPolicy="no-referrer"
                          className="film-photo-filter h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/45 opacity-0 transition-opacity group-hover:opacity-100">
                          <Camera className="h-3.5 w-3.5 text-[#F5EDE0]" />
                        </span>
                      </div>
                      <p className="font-editorial mt-1.5 truncate text-center text-[10px] italic text-[#3A292C]">
                        {item.caption}
                      </p>
                    </button>
                  </div>
                ))}
                <span className="hidden text-xs text-[#DFD2BE]/55 sm:inline-flex sm:items-center sm:gap-2 sm:pl-2">
                  <ReindeerGoldLine className="h-9 w-12 opacity-65" />
                  <span>Cozy midnight keepsakes · tap any photo to personalize</span>
                </span>
              </div>
            </motion.section>
          )}

          {/* ========================================================== */}
          {/* SCREEN 2: INTERACTIVE KOREAN VINTAGE BIRTHDAY CAKE         */}
          {/* ========================================================== */}
          {screen === 2 && (
            <motion.section
              key="screen-2"
              initial={{ opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.98 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-[780px] flex-col items-center text-center"
            >
              <p className="text-xs tracking-[0.2em] text-[#DFD2BE]/70 uppercase">
                Make a Wish
              </p>
              <h1 className="font-editorial mt-2 text-[clamp(1.9rem,4.5vw,2.9rem)] leading-tight font-semibold text-[#F5EDE0] [text-wrap:balance]">
                Happy Birthday, Hoàng Vũ
              </h1>
              <p className="mt-2 max-w-md text-sm text-[#DFD2BE]/75">
                Click the party-hat topper to upload a photo, tap the age number
                to edit it, then blow out the candle.
              </p>

              {/* Minimalist Korean Vintage Cake Stage */}
              <div className="relative mt-8 flex w-full max-w-[460px] flex-col items-center justify-center pt-10 sm:pt-12">
                {/* Ambient warm candle light behind cake */}
                <div
                  className={`pointer-events-none absolute top-[10%] h-56 w-56 rounded-full transition-opacity duration-500 ${
                    isBlownOut ? 'opacity-0' : 'animate-glow-breathe opacity-100'
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,198,108,0.3) 0%, rgba(143,29,44,0.12) 48%, transparent 72%)',
                  }}
                  aria-hidden="true"
                />

                {/* Main Cake SVG + Topper + Candle + Editable Age Overlay */}
                <div className="relative z-20 w-full">
                  {/* Die-cut clickable photo topper peeking behind mini tier */}
                  <div className="absolute bottom-[64%] left-[65%] z-10 -translate-x-1/2 rotate-[5deg] sm:bottom-[65%] sm:left-[64%]">
                    {/* Striped party hat perched on top of the die-cut portrait */}
                    <svg
                      viewBox="0 0 80 76"
                      className="pointer-events-none absolute -top-[36px] left-1/2 z-20 h-[48px] w-[50px] -translate-x-[54%] -rotate-[12deg] drop-shadow-[0_4px_6px_rgba(0,0,0,0.28)] sm:-top-[44px] sm:h-[58px] sm:w-[60px]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <clipPath id="party-hat-clip">
                        <path d="M40 12L12 70H68L40 12Z" />
                      </clipPath>
                      <path d="M40 12L12 70H68L40 12Z" fill="#FAF4E8" />
                      <g clipPath="url(#party-hat-clip)">
                        <rect x="4" y="20" width="76" height="8" transform="rotate(-12 40 24)" fill="#B52B3C" />
                        <rect x="4" y="36" width="76" height="8" transform="rotate(-12 40 40)" fill="#5A8DC2" />
                        <rect x="4" y="52" width="76" height="9" transform="rotate(-12 40 56)" fill="#EBBF4B" />
                        <rect x="4" y="66" width="76" height="8" transform="rotate(-12 40 70)" fill="#B52B3C" />
                      </g>
                      <path
                        d="M40 12L12 70H68L40 12Z"
                        stroke="#F5EDE0"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                      {/* Little red pom-pom */}
                      <circle cx="40" cy="11" r="7" fill="#C92E3E" stroke="#F5EDE0" strokeWidth="2" />
                    </svg>

                    {/* Clickable die-cut face circle */}
                    <button
                      type="button"
                      onClick={() => openPhotoPicker('cakeTopper')}
                      aria-label="Upload photo for birthday cake topper"
                      className="group relative flex h-[78px] w-[78px] items-center justify-center overflow-hidden rounded-full border-[4px] border-[#F6EFE2] bg-[#EADFCF] shadow-[0_12px_26px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AD63] sm:h-[98px] sm:w-[98px]"
                    >
                      {cakeTopperSrc ? (
                        <img
                          src={cakeTopperSrc}
                          alt="Hoàng Vũ cake topper portrait"
                          referrerPolicy="no-referrer"
                          className="film-photo-filter h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFE4D3] text-[#4E3538]">
                          <svg
                            viewBox="0 0 80 80"
                            className="h-full w-full"
                            fill="none"
                            aria-hidden="true"
                          >
                            <circle cx="40" cy="40" r="40" fill="#EFE3D2" />
                            <path
                              d="M19 36C19 21 29 14 40 14C51 14 61 21 61 36C57 28 49 25 40 25C31 25 23 28 19 36Z"
                              fill="#2A1D1F"
                            />
                            <circle cx="40" cy="44" r="18" fill="#F4D7C3" />
                            <circle cx="33.5" cy="42" r="2.2" fill="#2A1D1F" />
                            <circle cx="46.5" cy="42" r="2.2" fill="#2A1D1F" />
                            <ellipse cx="29" cy="47.5" rx="3.5" ry="2.2" fill="#DF898D" fillOpacity="0.55" />
                            <ellipse cx="51" cy="47.5" rx="3.5" ry="2.2" fill="#DF898D" fillOpacity="0.55" />
                            <path
                              d="M35 49.5C37 52.5 43 52.5 45 49.5"
                              stroke="#7D2A33"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                            <path
                              d="M20 74C22 63 31 60 40 60C49 60 58 63 60 74"
                              fill="#6B141D"
                            />
                          </svg>
                        </div>
                      )}
                      <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <Upload className="h-4 w-4 text-[#F5EDE0] sm:h-5 sm:w-5" />
                      </span>
                    </button>
                  </div>

                  {/* Single white striped birthday candle anchored precisely on mini tier top (y=134/390) */}
                  <div className="pointer-events-none absolute bottom-[65.5%] left-1/2 z-30 flex -translate-x-1/2 flex-col items-center">
                    {/* Flame or rising smoke */}
                    <div className="relative flex h-12 w-12 items-end justify-center">
                      {!isBlownOut ? (
                        <>
                          <div
                            className="animate-glow-breathe absolute bottom-0 h-14 w-14 rounded-full"
                            style={{
                              background:
                                'radial-gradient(circle, rgba(255,214,122,0.72) 0%, rgba(235,134,38,0.22) 50%, transparent 74%)',
                            }}
                          />
                          <svg
                            viewBox="0 0 24 36"
                            className="animate-flame relative z-10 h-9 w-6 sm:h-10 sm:w-7"
                            fill="none"
                          >
                            <path
                              d="M12 2C18 12 20.5 18.5 20.5 24C20.5 29 16.7 33 12 33C7.3 33 3.5 29 3.5 24C3.5 18.5 6 12 12 2Z"
                              fill="#EB8524"
                            />
                            <path
                              d="M12 10C15.8 16 17.2 20.5 17.2 24.2C17.2 27.6 14.9 30.2 12 30.2C9.1 30.2 6.8 27.6 6.8 24.2C6.8 20.5 8.2 16 12 10Z"
                              fill="#FFD76E"
                            />
                            <ellipse cx="12" cy="25.5" rx="2.6" ry="4" fill="#FFF9EB" />
                          </svg>
                        </>
                      ) : (
                        showSmoke && (
                          <div className="relative h-20 w-16" aria-hidden="true">
                            <span
                              className="animate-smoke absolute bottom-0 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-[#EDE6DC]/60 blur-[5px]"
                              style={
                                {
                                  animationDelay: '0s',
                                  '--smoke-x': '-14px',
                                  '--smoke-x2': '18px',
                                } as React.CSSProperties
                              }
                            />
                            <span
                              className="animate-smoke absolute bottom-1 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-[#DFD5C8]/50 blur-[6px]"
                              style={
                                {
                                  animationDelay: '0.25s',
                                  '--smoke-x': '16px',
                                  '--smoke-x2': '-10px',
                                } as React.CSSProperties
                              }
                            />
                            <span
                              className="animate-smoke absolute bottom-0 left-1/2 h-7 w-7 -translate-x-1/2 rounded-full bg-[#F5EDE0]/42 blur-[7px]"
                              style={
                                {
                                  animationDelay: '0.52s',
                                  '--smoke-x': '-8px',
                                  '--smoke-x2': '14px',
                                } as React.CSSProperties
                              }
                            />
                          </div>
                        )
                      )}
                    </div>
                    {/* Candle wick */}
                    <div className="h-2.5 w-[2px] rounded-full bg-[#2E201C]" />
                    {/* White striped candle body */}
                    <div
                      className="relative h-[46px] w-[13px] overflow-hidden rounded-t-[3px] shadow-[0_3px_8px_rgba(0,0,0,0.22)] sm:h-[58px] sm:w-[15px]"
                      style={{
                        background:
                          'repeating-linear-gradient(-38deg, #FAF6EE 0px, #FAF6EE 6px, #D33C4A 6px, #D33C4A 10px)',
                      }}
                    >
                      <div className="absolute inset-y-0 left-0 w-1 bg-white/40" />
                    </div>
                  </div>

                  {/* Crisp SVG Minimalist Korean Vintage Cake */}
                  <svg
                    viewBox="0 0 440 390"
                    className="relative z-20 h-auto w-full select-none drop-shadow-[0_26px_52px_rgba(0,0,0,0.58)]"
                    fill="none"
                  >
                    <defs>
                      <linearGradient id="cakeBodyGrad" x1="88" y1="220" x2="352" y2="220" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#E4D4BD" />
                        <stop offset="22%" stopColor="#F8F1E4" />
                        <stop offset="56%" stopColor="#FBF6EC" />
                        <stop offset="84%" stopColor="#EFE3CE" />
                        <stop offset="100%" stopColor="#DECBB1" />
                      </linearGradient>
                      <linearGradient id="miniTierGrad" x1="168" y1="150" x2="272" y2="150" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#E6D6C0" />
                        <stop offset="30%" stopColor="#FBF6EC" />
                        <stop offset="72%" stopColor="#F6EDDE" />
                        <stop offset="100%" stopColor="#DFCCB3" />
                      </linearGradient>
                      <linearGradient id="plateGrad" x1="42" y1="322" x2="398" y2="322" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#CFC2B0" />
                        <stop offset="35%" stopColor="#F7F0E4" />
                        <stop offset="68%" stopColor="#EFE6D8" />
                        <stop offset="100%" stopColor="#C4B5A1" />
                      </linearGradient>
                    </defs>

                    {/* Ceramic cake plate */}
                    <ellipse cx="220" cy="340" rx="184" ry="40" fill="#0B0608" fillOpacity="0.45" />
                    <ellipse cx="220" cy="332" rx="176" ry="38" fill="url(#plateGrad)" />
                    <ellipse cx="220" cy="328" rx="158" ry="31" fill="#FBF7EF" />

                    {/* Soft contact shadow under main cake */}
                    <ellipse cx="220" cy="326" rx="134" ry="26" fill="#B59F87" fillOpacity="0.45" />

                    {/* Base tier cylinder body */}
                    <path
                      d="M88 214V316C88 339 147 356 220 356C293 356 352 339 352 316V214H88Z"
                      fill="url(#cakeBodyGrad)"
                    />
                    {/* Base tier cream top oval */}
                    <ellipse cx="220" cy="214" rx="132" ry="44" fill="#FCF8F0" />
                    <ellipse
                      cx="220"
                      cy="214"
                      rx="132"
                      ry="44"
                      stroke="#E9DAC3"
                      strokeWidth="1.5"
                    />

                    {/* Little red frosting drip on the LEFT */}
                    <path
                      d="M90 218C90 236 96 254 103 254C109 254 111 238 117 240C123 242 122 272 131 272C139 272 140 245 147 244C153 243 153 256 160 255C167 254 166 238 164 231C142 239 112 238 90 218Z"
                      fill="#CF323E"
                    />
                    <path
                      d="M126 247C126 254 127 262 129 266"
                      stroke="#F7A7AD"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeOpacity="0.6"
                    />

                    {/* Little blue frosting drip on the RIGHT */}
                    <path
                      d="M350 218C350 236 344 252 337 252C331 252 329 239 322 241C316 243 317 271 308 271C300 271 299 246 292 245C285 244 285 256 278 255C272 254 273 240 275 232C298 240 328 238 350 218Z"
                      fill="#5A8EC4"
                    />
                    <path
                      d="M313 247C313 254 312 261 310 265"
                      stroke="#CBE0F7"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeOpacity="0.65"
                    />

                    {/* Tiny colorful pastel sprinkles */}
                    {SPRINKLES.map((s, i) => (
                      <rect
                        key={i}
                        x={s.cx}
                        y={s.cy}
                        width="7.5"
                        height="3"
                        rx="1.5"
                        fill={s.color}
                        transform={`rotate(${s.rot} ${s.cx + 3.7} ${s.cy + 1.5})`}
                      />
                    ))}

                    {/* Piped colorful "Happy Birthday" lettering curved along front side */}
                    <g transform="translate(115, 294)">
                      {CAKE_LETTER_SPECS.map((letter, index) => (
                        <text
                          key={index}
                          x={index * 15.8}
                          y={letter.yOffset}
                          fill={letter.color}
                          fontFamily="'Playfair Display', Georgia, serif"
                          fontWeight="700"
                          fontSize="21"
                          fontStyle="italic"
                          transform={`rotate(${letter.rotate} ${index * 15.8} ${letter.yOffset})`}
                          style={{
                            paintOrder: 'stroke',
                            stroke: 'rgba(255,250,242,0.75)',
                            strokeWidth: '1.2px',
                          }}
                        >
                          {letter.char}
                        </text>
                      ))}
                    </g>

                    {/* Soft shadow beneath tiny raised mini second tier */}
                    <ellipse cx="220" cy="202" rx="58" ry="18" fill="#CBB69D" fillOpacity="0.45" />

                    {/* Tiny raised second tier body */}
                    <path
                      d="M168 134V194C168 206 191 215 220 215C249 215 272 206 272 194V134H168Z"
                      fill="url(#miniTierGrad)"
                    />
                    {/* Mini tier top cream oval */}
                    <ellipse cx="220" cy="134" rx="52" ry="17" fill="#FFFBF4" />

                    {/* Yellow scalloped top border around mini tier */}
                    {Array.from({ length: 9 }).map((_, idx) => {
                      const cx = 174 + idx * 11.5;
                      const cy = 143 + Math.sin((idx / 8) * Math.PI) * 7.5;
                      return (
                        <circle
                          key={`sc-${idx}`}
                          cx={cx}
                          cy={cy}
                          r="6.2"
                          fill="#F1C74E"
                          stroke="#DDA82C"
                          strokeWidth="0.9"
                        />
                      );
                    })}
                    {/* Yellow scalloped back hint */}
                    {Array.from({ length: 7 }).map((_, idx) => {
                      const cx = 180 + idx * 13.3;
                      const cy = 123 - Math.sin((idx / 6) * Math.PI) * 5.2;
                      return (
                        <circle
                          key={`sc-back-${idx}`}
                          cx={cx}
                          cy={cy}
                          r="5"
                          fill="#E7B93E"
                        />
                      );
                    })}

                    {/* Red beaded bottom border around mini tier */}
                    {Array.from({ length: 13 }).map((_, idx) => {
                      const cx = 170 + idx * 8.33;
                      const cy = 197 + Math.sin((idx / 12) * Math.PI) * 14.5;
                      return (
                        <circle
                          key={`bead-${idx}`}
                          cx={cx}
                          cy={cy}
                          r="5.2"
                          fill={idx % 2 === 0 ? '#CE323E' : '#DB3E4A'}
                          stroke="#9E202B"
                          strokeWidth="0.6"
                        />
                      );
                    })}
                  </svg>

                  {/* Clickable / Editable age number "22" centered on the mini tier face (y=175/390) */}
                  <div className="absolute top-[45%] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
                    {isEditingAge ? (
                      <input
                        ref={ageInputRef}
                        type="text"
                        inputMode="numeric"
                        maxLength={3}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        onBlur={handleAgeBlur}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') {
                            handleAgeBlur();
                          }
                        }}
                        aria-label="Edit age number"
                        className="font-editorial w-14 rounded-md border border-[#A8202F]/50 bg-[#FFF9EE] text-center text-2xl font-bold text-[#A8202F] shadow-sm tabular-nums focus:outline-none sm:w-16 sm:text-3xl"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsEditingAge(true)}
                        title="Click to edit age"
                        aria-label={`Age ${age}. Click to edit`}
                        className="font-editorial rounded-md px-2 py-0.5 text-[1.45rem] leading-none font-black text-[#B32234] transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B32234] tabular-nums sm:text-3xl"
                        style={{
                          textShadow: '0 1px 0 rgba(255,250,240,0.9)',
                        }}
                      >
                        {age}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Prominent Blow Out Candle Button */}
              <div className="mt-7 flex flex-col items-center gap-3">
                {!isBlownOut ? (
                  <button
                    type="button"
                    onClick={handleBlowOutCandle}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#8F1D2C] px-8 py-4 text-sm font-semibold tracking-wide text-[#F5EDE0] shadow-[0_14px_36px_rgba(143,29,44,0.52),inset_0_1px_0_rgba(255,232,220,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A82334] hover:shadow-[0_18px_46px_rgba(168,35,52,0.65)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AD63]"
                  >
                    <Flame className="h-4 w-4 text-[#FFD76E] transition-transform duration-200 group-hover:scale-110" />
                    <span className="whitespace-nowrap">Blow Out the Candle</span>
                    <span className="text-[#F5EDE0]/75 font-normal">· Thổi nến</span>
                  </button>
                ) : (
                  <div className="flex flex-col items-center gap-2.5">
                    <p className="font-editorial text-lg italic text-[#F3DC9C]">
                      Wish made — opening your Christmas card…
                    </p>
                    <div className="flex items-center gap-5 text-xs">
                      <button
                        type="button"
                        onClick={handleRelightCandle}
                        className="text-[#DFD2BE]/80 underline decoration-[#D4AD63]/50 underline-offset-4 transition-colors hover:text-[#F5EDE0]"
                      >
                        Relight candle
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo(3)}
                        className="text-[#F3DC9C] underline decoration-[#F3DC9C]/50 underline-offset-4 transition-colors hover:text-[#FFF4D6]"
                      >
                        Open card now →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {/* ========================================================== */}
          {/* SCREEN 3: VINTAGE CHRISTMAS SCRAPBOOK CARD                 */}
          {/* ========================================================== */}
          {screen === 3 && (
            <motion.section
              key="screen-3"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-[1140px] flex-col items-center"
            >
              {/* Scrapbook composition container */}
              <div className="relative mx-auto flex w-full max-w-[1060px] items-center justify-center px-2 py-8 sm:px-8 sm:py-14">
                {/* Vintage Cream Cardstock Centerpiece */}
                <article
                  className="vintage-cardstock relative z-10 w-full max-w-[680px] -rotate-[0.8deg] rounded-[3px] px-7 py-12 text-center text-[#241A1C] sm:px-14 sm:py-16"
                >
                  {/* Delicate double hairline vintage border */}
                  <div
                    className="pointer-events-none absolute inset-3 rounded-[1px] border border-[#7B1824]/25 sm:inset-4"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-4 rounded-[1px] border border-[#C5983C]/40 sm:inset-5"
                    aria-hidden="true"
                  />

                  {/* Corner holly leaves, pinecones feel & twinkling gold stars */}
                  <HollyAccent className="pointer-events-none absolute -top-4 -left-4 z-20 h-9 w-14 -rotate-[18deg] sm:h-11 sm:w-16" />
                  <HollyAccent className="pointer-events-none absolute -right-4 -bottom-4 z-20 h-9 w-14 rotate-[162deg] sm:h-11 sm:w-16" />
                  <GoldStar className="pointer-events-none absolute top-7 right-7 h-4 w-4 sm:h-5 sm:w-5" delay="0.2s" />
                  <GoldStar className="pointer-events-none absolute bottom-10 left-8 h-3.5 w-3.5 sm:h-4 sm:w-4" delay="1.3s" />
                  <GoldStar className="pointer-events-none absolute top-14 left-12 hidden h-3 w-3 sm:block" delay="2.1s" />

                  {/* Decorative ornaments above copy */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="mb-3 flex items-center gap-3 text-[#C5983C]">
                      <span className="h-px w-8 bg-[#7B1824]/30 sm:w-12" />
                      <ReindeerGoldLine className="h-9 w-11 opacity-85" />
                      <span className="h-px w-8 bg-[#7B1824]/30 sm:w-12" />
                    </div>

                    {/* Small uppercase ornate header */}
                    <p className="font-ornate text-[11px] font-bold tracking-[0.22em] text-[#7A1824] uppercase sm:text-xs">
                      HAPPY BIRTHDAY &amp; MERRY CHRISTMAS
                    </p>

                    {/* Main vintage quote */}
                    <blockquote className="font-editorial mt-7 max-w-[34ch] text-[clamp(1.22rem,2.7vw,1.72rem)] leading-[1.62] font-medium italic text-[#231A1C] [text-wrap:balance]">
                      &ldquo;May this new year bring you nothing but the best of
                      luck and happiness. Wishing you an outstanding graduation,
                      a dream job that fulfills you, and amazing adventures
                      abroad ahead!&rdquo;
                    </blockquote>

                    {/* Fine flourish divider */}
                    <div className="my-7 flex items-center gap-2.5">
                      <span className="h-px w-12 bg-[#7A1824]/35" />
                      <span className="h-1.5 w-1.5 rotate-45 bg-[#C5983C]" />
                      <span className="h-px w-12 bg-[#7A1824]/35" />
                    </div>

                    {/* Signature */}
                    <p className="font-editorial text-lg font-semibold italic text-[#7A1824] sm:text-xl">
                      — Best wishes for Hoàng Vũ
                    </p>

                    {/* Refined mature holiday vignette: pillar candles, gold-line pine tree, wax seal Santa stamp & fine-line wine */}
                    <div className="mt-9 flex items-end justify-center gap-5 sm:gap-9">
                      <PillarCandle height={52} delay="0s" />
                      <VintagePineTree className="h-28 w-20 sm:h-32 sm:w-24" />
                      <VintageWaxSealStamp className="mb-1 h-20 w-20 rotate-[-4deg] sm:h-24 sm:w-24" />
                      <PillarCandle height={40} delay="0.9s" />
                    </div>
                  </div>
                </article>

                {/* Desktop taped 5-Polaroid warm holiday memory board */}
                {/* Polaroid 1 — Top-left */}
                <div className="absolute -top-4 left-0 z-20 hidden w-[156px] -rotate-[7deg] lg:block xl:left-2 xl:w-[168px]">
                  <span className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 z-30 h-5 w-14 -translate-x-1/2 rotate-[4deg]" />
                  <button
                    type="button"
                    onClick={() => openPhotoPicker('polaroid1')}
                    aria-label="Upload photo for December lights polaroid"
                    className="group relative block w-full bg-[#FAF5EC] p-2 pb-6 text-left shadow-[0_18px_38px_rgba(0,0,0,0.48)] transition-transform duration-200 hover:scale-105 hover:-rotate-[2deg] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[#E5D8C5]">
                      <img src={polaroid1Src} alt="December lights polaroid" referrerPolicy="no-referrer" className="film-photo-filter h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/40 opacity-0 transition-opacity group-hover:opacity-100">
                        <Camera className="h-4 w-4 text-[#F5EDE0]" />
                      </span>
                    </div>
                    <p className="font-editorial mt-2 text-center text-[11px] italic text-[#3A292C]">December lights</p>
                  </button>
                </div>

                {/* Polaroid 5 — Mid-left edge */}
                <div className="absolute top-[37%] -left-2 z-20 hidden w-[138px] rotate-[4deg] xl:block xl:left-0">
                  <span className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 z-30 h-4 w-12 -translate-x-1/2 -rotate-[4deg]" />
                  <button
                    type="button"
                    onClick={() => openPhotoPicker('polaroid5')}
                    aria-label="Upload photo for Candlelight polaroid"
                    className="group relative block w-full bg-[#FAF5EC] p-2 pb-5 text-left shadow-[0_16px_34px_rgba(0,0,0,0.48)] transition-transform duration-200 hover:scale-105 hover:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[#E5D8C5]">
                      <img src={polaroid5Src} alt="Candlelight & pinecones polaroid" referrerPolicy="no-referrer" className="film-photo-filter h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/40 opacity-0 transition-opacity group-hover:opacity-100">
                        <Camera className="h-4 w-4 text-[#F5EDE0]" />
                      </span>
                    </div>
                    <p className="font-editorial mt-1.5 text-center text-[10.5px] italic text-[#3A292C]">Quiet warmth</p>
                  </button>
                </div>

                {/* Polaroid 4 — Bottom-left */}
                <div className="absolute -bottom-6 left-2 z-20 hidden w-[150px] rotate-[5deg] lg:block xl:left-6 xl:w-[162px]">
                  <span className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 z-30 h-5 w-14 -translate-x-1/2 -rotate-[3deg]" />
                  <button
                    type="button"
                    onClick={() => openPhotoPicker('polaroid4')}
                    aria-label="Upload photo for Midnight hearth polaroid"
                    className="group relative block w-full bg-[#FAF5EC] p-2 pb-6 text-left shadow-[0_18px_38px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:scale-105 hover:rotate-[1deg] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[#E5D8C5]">
                      <img src={polaroid4Src} alt="Midnight hearth wine polaroid" referrerPolicy="no-referrer" className="film-photo-filter h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/40 opacity-0 transition-opacity group-hover:opacity-100">
                        <Camera className="h-4 w-4 text-[#F5EDE0]" />
                      </span>
                    </div>
                    <p className="font-editorial mt-2 text-center text-[11px] italic text-[#3A292C]">Midnight hearth</p>
                  </button>
                </div>

                {/* Polaroid 3 — Top-right */}
                <div className="absolute top-2 right-0 z-20 hidden w-[150px] rotate-[8deg] lg:block xl:right-2 xl:w-[164px]">
                  <span className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 z-30 h-5 w-14 -translate-x-1/2 rotate-[2deg]" />
                  <button
                    type="button"
                    onClick={() => openPhotoPicker('polaroid3')}
                    aria-label="Upload photo for New horizons polaroid"
                    className="group relative block w-full bg-[#FAF5EC] p-2 pb-6 text-left shadow-[0_18px_38px_rgba(0,0,0,0.46)] transition-transform duration-200 hover:scale-105 hover:rotate-[3deg] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[#E5D8C5]">
                      <img src={polaroid3Src} alt="New horizons polaroid" referrerPolicy="no-referrer" className="film-photo-filter h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/40 opacity-0 transition-opacity group-hover:opacity-100">
                        <Camera className="h-4 w-4 text-[#F5EDE0]" />
                      </span>
                    </div>
                    <p className="font-editorial mt-2 text-center text-[11px] italic text-[#3A292C]">New horizons</p>
                  </button>
                </div>

                {/* Polaroid 2 — Bottom-right */}
                <div className="absolute right-0 -bottom-6 z-20 hidden w-[158px] -rotate-[5deg] lg:block xl:right-4 xl:w-[172px]">
                  <span className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 z-30 h-5 w-14 -translate-x-1/2 -rotate-[5deg]" />
                  <button
                    type="button"
                    onClick={() => openPhotoPicker('polaroid2')}
                    aria-label={`Upload photo for Cheers to ${age} polaroid`}
                    className="group relative block w-full bg-[#FAF5EC] p-2 pb-6 text-left shadow-[0_18px_38px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:scale-105 hover:-rotate-[1deg] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[#E5D8C5]">
                      <img src={polaroid2Src} alt="Birthday toast polaroid" referrerPolicy="no-referrer" className="film-photo-filter h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/40 opacity-0 transition-opacity group-hover:opacity-100">
                        <Camera className="h-4 w-4 text-[#F5EDE0]" />
                      </span>
                    </div>
                    <p className="font-editorial mt-2 text-center text-[11px] italic text-[#3A292C]">Cheers to {age}</p>
                  </button>
                </div>
              </div>

              {/* Mobile / Tablet 5-Polaroid memory board below card so nothing overlaps copy */}
              <div className="mt-4 grid w-full max-w-[660px] grid-cols-2 gap-3 px-2 sm:grid-cols-3 sm:gap-5 lg:hidden">
                {(
                  [
                    { key: 'polaroid1', src: polaroid1Src, label: 'December lights', tilt: '-rotate-2' },
                    { key: 'polaroid2', src: polaroid2Src, label: `Cheers to ${age}`, tilt: 'rotate-2' },
                    { key: 'polaroid3', src: polaroid3Src, label: 'New horizons', tilt: '-rotate-1' },
                    { key: 'polaroid4', src: polaroid4Src, label: 'Midnight hearth', tilt: 'rotate-2' },
                    { key: 'polaroid5', src: polaroid5Src, label: 'Quiet warmth', tilt: '-rotate-2' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className={`relative ${item.tilt}`}>
                    <span className="washi-tape pointer-events-none absolute -top-2 left-1/2 z-20 h-3.5 w-9 -translate-x-1/2 rotate-[3deg] sm:h-4 sm:w-11" />
                    <button
                      type="button"
                      onClick={() => openPhotoPicker(item.key)}
                      aria-label={`Upload photo for ${item.label}`}
                      className="group relative block w-full bg-[#FAF5EC] p-1.5 pb-4 text-left shadow-[0_14px_28px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:scale-[1.03] sm:p-2 sm:pb-6"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-[#E5D8C5]">
                        <img
                          src={item.src}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="film-photo-filter h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#140B0E]/40 opacity-0 transition-opacity group-hover:opacity-100">
                          <Camera className="h-4 w-4 text-[#F5EDE0]" />
                        </span>
                      </div>
                      <p className="font-editorial mt-1.5 truncate text-center text-[10px] italic text-[#3A292C] sm:text-xs">
                        {item.label}
                      </p>
                    </button>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-xs text-[#DFD2BE]/60">
                Click any Polaroid frame to replace it with your own photo.
              </p>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Discreet bottom navigation dot indicator & Replay control */}
      <nav
        aria-label="Greeting card screens"
        className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-full bg-[#181013]/78 px-4 py-2 text-xs text-[#DFD2BE]/85 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md"
      >
        <div className="flex items-center gap-2.5">
          {([1, 2, 3] as ScreenId[]).map((step) => {
            const labels: Record<ScreenId, string> = {
              1: 'Vinyl intro',
              2: 'Birthday cake',
              3: 'Christmas card',
            };
            const active = screen === step;
            return (
              <button
                key={step}
                type="button"
                onClick={() => navigateTo(step)}
                aria-label={`Go to ${labels[step]}`}
                aria-current={active ? 'step' : undefined}
                title={labels[step]}
                className="flex h-6 w-6 items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AD63]"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? 'h-2.5 w-6 bg-[#D4AD63]'
                      : 'h-2 w-2 bg-[#F5EDE0]/35 hover:bg-[#F5EDE0]/65'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span className="h-3.5 w-px bg-[#F5EDE0]/20" aria-hidden="true" />

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[#DFD2BE]/85 transition-colors hover:text-[#F5EDE0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AD63]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Replay</span>
        </button>
      </nav>
    </div>
  );
}
