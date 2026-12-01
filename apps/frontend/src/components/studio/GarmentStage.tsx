import { useState, type CSSProperties, type ReactNode } from 'react';
import { ImageOff, RotateCcw } from 'lucide-react';
import type { GarmentStyle, PrintAreas, PrintSpot } from './printAreas';
import { STUDIO_MOCKUP_BY_STYLE } from './studioDefaults';

export interface StageArtwork {
  previewUrl: string;
  scale: number;
  /** Nudge up/down, in 1/100 of the photo height. */
  offsetY: number;
}

interface GarmentStageProps {
  /** The admin-uploaded PNG for this colour and side ('' when not uploaded). */
  photoUrl: string;
  alt: string;
  side: 'FRONT' | 'BACK';
  printAreas: PrintAreas;
  /** Fallback garment style & colour used when an admin photo has not been uploaded yet. */
  garmentStyle?: GarmentStyle;
  garmentColorHex?: string;
  /** Ink colour for contrast if needed. */
  inkColor?: string;
  front: StageArtwork | null;
  chest: StageArtwork | null;
  back: StageArtwork | null;
}

// A print box is slightly taller than wide, like a typical DTF transfer.
const PRINT_ASPECT = 16 / 17;

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * The garment photo with the customer's prints placed on it. Admin-uploaded
 * photos render untouched; when a colour/side does not have an uploaded photo
 * yet, a clean color-tinted studio garment mockup is shown instead.
 */
export function GarmentStage({
  photoUrl,
  alt,
  side,
  printAreas,
  garmentStyle = 'tshirt',
  garmentColorHex = '#FFFFFF',
  front,
  chest,
  back,
}: GarmentStageProps) {
  // Load state per URL, so switching colour or side never shows a stale state.
  const [loaded, setLoaded] = useState<Record<string, { w: number; h: number }>>({});
  const [failed, setFailed] = useState<Record<string, true>>({});
  const [attempt, setAttempt] = useState(0);

  const usingFallbackMockup = !photoUrl;
  const effectiveUrl = photoUrl || STUDIO_MOCKUP_BY_STYLE[garmentStyle]?.[side] || STUDIO_MOCKUP_BY_STYLE.tshirt[side];

  const src = attempt ? `${effectiveUrl}${effectiveUrl.includes('?') ? '&' : '?'}retry=${attempt}` : effectiveUrl;
  const size = loaded[src];

  if (failed[src]) {
    return (
      <Notice title="Photo unavailable" body="We couldn't load this garment photo." icon>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#DDD3C5] bg-white text-xs font-bold text-[#0F3540] hover:bg-[#FAF6EE]"
        >
          <RotateCcw size={12} /> Try again
        </button>
      </Notice>
    );
  }

  // The photo's own box inside the square frame (object-contain maths).
  const ratio = size ? size.w / size.h : 1;
  const box: CSSProperties =
    ratio >= 1
      ? { width: '100%', height: `${100 / ratio}%`, left: 0, top: `${(100 - 100 / ratio) / 2}%` }
      : { width: `${ratio * 100}%`, height: '100%', left: `${(100 - ratio * 100) / 2}%`, top: 0 };

  const place = (spot: PrintSpot, art: StageArtwork | null, square = false): CSSProperties => ({
    left: `${spot.x}%`,
    top: `${spot.y + (art?.offsetY || 0)}%`,
    width: `${spot.w * (art?.scale || 1)}%`,
    aspectRatio: square ? '1' : `${PRINT_ASPECT}`,
    transform: 'translate(-50%, -50%)',
  });

  const isDarkTint = usingFallbackMockup && hexLuminance(garmentColorHex) < 0.25;
  const maskStyle: CSSProperties = {
    backgroundColor: garmentColorHex,
    maskImage: `url(${src})`,
    WebkitMaskImage: `url(${src})`,
    maskSize: 'contain',
    WebkitMaskSize: 'contain',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
  };

  return (
    <div className="absolute" style={box}>
      {!size && <div className="absolute inset-[8%] rounded-2xl bg-white/15 animate-pulse" aria-hidden="true" />}

      {usingFallbackMockup ? (
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-300 filter drop-shadow-[0_24px_38px_rgba(11,40,49,0.45)] ${
            size ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Base colour tint clipped cleanly to the transparent garment cutout */}
          <div className="absolute inset-0 transition-colors duration-200" style={maskStyle} />
          {/* Natural cotton folds & shadows */}
          <img
            key={src}
            src={src}
            alt={alt}
            decoding="async"
            onLoad={(e) => {
              const img = e.currentTarget;
              setLoaded((prev) => ({ ...prev, [src]: { w: img.naturalWidth || 1, h: img.naturalHeight || 1 } }));
            }}
            onError={() => setFailed((prev) => ({ ...prev, [src]: true }))}
            className="absolute inset-0 w-full h-full object-contain mix-blend-multiply"
          />
          {/* Subtle surface specular lift for deep charcoal/black fabrics so folds stay legible */}
          {isDarkTint && (
            <img
              src={src}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-contain mix-blend-screen opacity-[0.14]"
            />
          )}
        </div>
      ) : (
        <img
          key={src}
          src={src}
          alt={alt}
          decoding="async"
          onLoad={(e) => {
            const img = e.currentTarget;
            setLoaded((prev) => ({ ...prev, [src]: { w: img.naturalWidth || 1, h: img.naturalHeight || 1 } }));
          }}
          onError={() => setFailed((prev) => ({ ...prev, [src]: true }))}
          className={`absolute inset-0 w-full h-full object-contain filter drop-shadow-[0_24px_38px_rgba(0,0,0,0.45)] pointer-events-none transition-opacity duration-300 ${
            size ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {size && side === 'FRONT' && (
        <>
          {front && (
            <div className="absolute z-20 pointer-events-none flex items-center justify-center text-center" style={place(printAreas.front, front)}>
              <img src={front.previewUrl} alt="Front design" className="max-w-full max-h-full object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]" />
            </div>
          )}
          {chest && (
            <div className="absolute z-20 pointer-events-none flex items-center justify-center" style={place(printAreas.chest, chest, true)}>
              <img src={chest.previewUrl} alt="Left chest design" className="max-w-full max-h-full object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" />
            </div>
          )}
        </>
      )}

      {size && side === 'BACK' && back && (
        <div className="absolute z-20 pointer-events-none flex items-center justify-center text-center" style={place(printAreas.back, back)}>
          <img src={back.previewUrl} alt="Back design" className="max-w-full max-h-full object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]" />
        </div>
      )}
    </div>
  );
}

function Notice({ title, body, icon, children }: { title: string; body: string; icon?: boolean; children?: ReactNode }) {
  return (
    <div className="absolute inset-[9%] rounded-2xl bg-[#FAF6EE] border border-[#DDD3C5] shadow-xl flex flex-col items-center justify-center text-center gap-2 px-6">
      {icon && <ImageOff size={28} className="text-[#0F3540]/50" />}
      <span className="mt-1 text-xs font-mono font-bold uppercase tracking-widest text-[#0F3540]">{title}</span>
      <span className="text-[11px] leading-relaxed text-[#6F6A63] max-w-[260px]">{body}</span>
      {children}
    </div>
  );
}
