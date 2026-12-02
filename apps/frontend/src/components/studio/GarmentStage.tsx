import { useState, type CSSProperties, type ReactNode } from 'react';
import { ImageOff, RotateCcw } from 'lucide-react';
import type { GarmentStyle, PrintAreas, PrintSpot } from './printAreas';

export interface StageArtwork {
  previewUrl: string;
  scale: number;
  offsetY: number;
}

interface GarmentStageProps {
  /** Admin-uploaded PNG/photo for this colour and side ('' when not uploaded). */
  photoUrl: string;
  alt: string;
  side: 'FRONT' | 'BACK';
  printAreas: PrintAreas;
  garmentStyle?: GarmentStyle;
  garmentColorHex?: string;
  inkColor?: string;
  activeFrontPlacement?: 'center' | 'left_chest';
  front: StageArtwork | null;
  chest: StageArtwork | null;
  back: StageArtwork | null;
}

const PRINT_ASPECT = 16 / 17;

/**
 * Clean minimal garment canvas: displays admin-uploaded garment photo when
 * provided, or renders a pure typographic & architectural print-zone frame
 * with zero stock template photography.
 */
export function GarmentStage({
  photoUrl,
  alt,
  side,
  printAreas,
  garmentStyle = 'tshirt',
  garmentColorHex = '#111111',
  activeFrontPlacement = 'center',
  front,
  chest,
  back,
}: GarmentStageProps) {
  const [loaded, setLoaded] = useState<Record<string, { w: number; h: number }>>({});
  const [failed, setFailed] = useState<Record<string, true>>({});
  const [attempt, setAttempt] = useState(0);

  const place = (spot: PrintSpot, art: StageArtwork | null, square = false): CSSProperties => ({
    left: `${spot.x}%`,
    top: `${spot.y + (art?.offsetY || 0)}%`,
    width: `${spot.w * (art?.scale || 1)}%`,
    aspectRatio: square ? '1' : `${PRINT_ASPECT}`,
    transform: 'translate(-50%, -50%)',
  });

  if (!photoUrl) {
    return (
      <div
        data-studio-stage="placeholder"
        aria-label={alt}
        className="absolute inset-3 sm:inset-5 rounded-xl bg-white border border-[#D4D4D4] flex flex-col justify-between p-4 sm:p-5 select-none overflow-hidden"
      >
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-[#737373]">
          <span>{garmentStyle} &middot; {side} VIEW</span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full border border-[#D4D4D4]"
              style={{ backgroundColor: garmentColorHex }}
            />
            <span>{garmentColorHex}</span>
          </span>
        </div>

        {/* Center Print-Zone Guides & Customer Artwork Canvas */}
        <div className="relative flex-1 my-3 border border-dashed border-[#E5E5E5] rounded-lg bg-[#FAFAFA]">
          <span className="absolute top-2 left-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>
          <span className="absolute top-2 right-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>
          <span className="absolute bottom-2 left-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>
          <span className="absolute bottom-2 right-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>

          {side === 'FRONT' ? (
            <>
              {(activeFrontPlacement === 'center' || front) && (
                <div
                  className="absolute border border-dashed border-[#D4D4D4] rounded flex items-center justify-center p-1"
                  style={place(printAreas.front, front)}
                >
                  {front ? (
                    <img
                      src={front.previewUrl}
                      alt="Front design"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#A3A3A3] text-center">
                      Center Print
                    </span>
                  )}
                </div>
              )}

              {(activeFrontPlacement === 'left_chest' || chest) && (
                <div
                  className="absolute border border-dashed border-[#D4D4D4] rounded flex items-center justify-center p-0.5"
                  style={place(printAreas.chest, chest, true)}
                >
                  {chest ? (
                    <img
                      src={chest.previewUrl}
                      alt="Left chest design"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-[7px] font-mono uppercase tracking-wider text-[#A3A3A3] text-center leading-tight">
                      Chest
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <div
              className="absolute border border-dashed border-[#D4D4D4] rounded flex items-center justify-center p-1"
              style={place(printAreas.back, back)}
            >
              {back ? (
                <img
                  src={back.previewUrl}
                  alt="Back design"
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#A3A3A3] text-center">
                  Back Print
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.14em] text-[#A3A3A3]">
          <span>BINGOOO STUDIO FRAME</span>
          <span>DTF PRINT ZONE</span>
        </div>
      </div>
    );
  }

  const src = attempt ? `${photoUrl}${photoUrl.includes('?') ? '&' : '?'}retry=${attempt}` : photoUrl;
  const size = loaded[src];

  if (failed[src]) {
    return (
      <Notice title="Photo unavailable" body="We couldn't load this garment photo." icon>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111] hover:bg-[#F5F5F5]"
        >
          <RotateCcw size={12} /> Try again
        </button>
      </Notice>
    );
  }

  const ratio = size ? size.w / size.h : 1;
  const box: CSSProperties =
    ratio >= 1
      ? { width: '100%', height: `${100 / ratio}%`, left: 0, top: `${(100 - 100 / ratio) / 2}%` }
      : { width: `${ratio * 100}%`, height: '100%', left: `${(100 - ratio * 100) / 2}%`, top: 0 };

  return (
    <div className="absolute" style={box}>
      {!size && <div className="absolute inset-[8%] rounded-xl bg-black/5 animate-pulse" aria-hidden="true" />}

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
        className={`absolute inset-0 w-full h-full object-contain filter drop-shadow-[0_14px_26px_rgba(0,0,0,0.16)] pointer-events-none transition-opacity duration-200 ${
          size ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {size && side === 'FRONT' && (
        <>
          {front && (
            <div className="absolute z-20 pointer-events-none flex items-center justify-center text-center" style={place(printAreas.front, front)}>
              <img src={front.previewUrl} alt="Front design" className="max-w-full max-h-full object-contain" />
            </div>
          )}
          {chest && (
            <div className="absolute z-20 pointer-events-none flex items-center justify-center" style={place(printAreas.chest, chest, true)}>
              <img src={chest.previewUrl} alt="Left chest design" className="max-w-full max-h-full object-contain" />
            </div>
          )}
        </>
      )}

      {size && side === 'BACK' && back && (
        <div className="absolute z-20 pointer-events-none flex items-center justify-center text-center" style={place(printAreas.back, back)}>
          <img src={back.previewUrl} alt="Back design" className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </div>
  );
}

function Notice({ title, body, icon, children }: { title: string; body: string; icon?: boolean; children?: ReactNode }) {
  return (
    <div className="absolute inset-[9%] rounded-xl bg-white border border-[#E5E5E5] flex flex-col items-center justify-center text-center gap-2 px-6">
      {icon && <ImageOff size={26} className="text-[#737373]" />}
      <span className="mt-1 text-xs font-mono font-bold uppercase tracking-widest text-[#111111]">{title}</span>
      <span className="text-[11px] leading-relaxed text-[#737373] max-w-[260px]">{body}</span>
      {children}
    </div>
  );
}
