import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from 'react';
import { ImageOff, Maximize2, Move, RotateCcw } from 'lucide-react';
import type { GarmentStyle, PrintAreas, PrintSpot } from './printAreas';

export type StagePlacement = 'center' | 'left_chest' | 'back';

export interface StageArtwork {
  previewUrl: string;
  scale: number;
  offsetX?: number;
  offsetY: number;
}

export interface ArtworkTransformPatch {
  offsetX?: number;
  offsetY?: number;
  scale?: number;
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
  /** Currently selected artwork layer on canvas (shows move & resize handles). */
  selectedPlacement?: StagePlacement | null;
  onSelectPlacement?: (placement: StagePlacement | null) => void;
  onTransformArtwork?: (placement: StagePlacement, patch: ArtworkTransformPatch) => void;
}

const PRINT_ASPECT = 16 / 17;
const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));
const roundHalf = (val: number) => Math.round(val * 2) / 2;

function placeStyle(spot: PrintSpot, art: StageArtwork | null, square = false): CSSProperties {
  return {
    left: `${spot.x + (art?.offsetX || 0)}%`,
    top: `${spot.y + (art?.offsetY || 0)}%`,
    width: `${spot.w * (art?.scale || 1)}%`,
    aspectRatio: square ? '1' : `${PRINT_ASPECT}`,
    transform: 'translate(-50%, -50%)',
  };
}

interface DraggableArtworkProps {
  placement: StagePlacement;
  spot: PrintSpot;
  art: StageArtwork;
  square?: boolean;
  alt: string;
  interactive: boolean;
  selected: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  onSelect: () => void;
  onChange?: (patch: ArtworkTransformPatch) => void;
}

/** Direct-manipulation artwork layer: single-finger/mouse drag, two-finger pinch, and corner resize handle. */
function DraggableArtwork({
  placement,
  spot,
  art,
  square = false,
  alt,
  interactive,
  selected,
  stageRef,
  onSelect,
  onChange,
}: DraggableArtworkProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const sessionRef = useRef<
    | { mode: 'drag'; startX: number; startY: number; baseOffsetX: number; baseOffsetY: number }
    | { mode: 'pinch'; startDist: number; baseScale: number }
    | { mode: 'resize'; centerX: number; centerY: number; startDist: number; baseScale: number }
    | null
  >(null);

  const commitOffset = (rawOffsetX: number, rawOffsetY: number) => {
    const nextLeft = clamp(spot.x + rawOffsetX, 16, 84);
    const nextTop = clamp(spot.y + rawOffsetY, 15, 85);
    onChange?.({
      offsetX: roundHalf(nextLeft - spot.x),
      offsetY: roundHalf(nextTop - spot.y),
    });
  };

  const handleBodyPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || !onChange) return;
    if ((e.target as HTMLElement).closest('[data-resize-handle]')) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect();

    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size >= 2) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      sessionRef.current = { mode: 'pinch', startDist: dist, baseScale: art.scale };
      return;
    }

    sessionRef.current = {
      mode: 'drag',
      startX: e.clientX,
      startY: e.clientY,
      baseOffsetX: art.offsetX || 0,
      baseOffsetY: art.offsetY || 0,
    };
  };

  const handleBodyPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || !onChange || !pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const session = sessionRef.current;
    if (!session) return;

    if (session.mode === 'pinch' && pointersRef.current.size >= 2) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextScale = clamp(Math.round((session.baseScale * (dist / session.startDist)) * 20) / 20, 0.4, 1.8);
      onChange({ scale: nextScale });
      return;
    }

    if (session.mode === 'drag' && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dxPct = ((e.clientX - session.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - session.startY) / rect.height) * 100;
      commitOffset(session.baseOffsetX + dxPct, session.baseOffsetY + dyPct);
    }
  };

  const clearPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 1) {
      const [remaining] = [...pointersRef.current.values()];
      sessionRef.current = {
        mode: 'drag',
        startX: remaining.x,
        startY: remaining.y,
        baseOffsetX: art.offsetX || 0,
        baseOffsetY: art.offsetY || 0,
      };
    } else if (pointersRef.current.size === 0) {
      sessionRef.current = null;
    }
  };

  const handleResizeDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!interactive || !onChange || !boxRef.current) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = boxRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const startDist = Math.max(12, Math.hypot(e.clientX - centerX, e.clientY - centerY));
    sessionRef.current = { mode: 'resize', centerX, centerY, startDist, baseScale: art.scale };
  };

  const handleResizeMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const session = sessionRef.current;
    if (!session || session.mode !== 'resize' || !onChange) return;
    const dist = Math.hypot(e.clientX - session.centerX, e.clientY - session.centerY);
    const nextScale = clamp(Math.round((session.baseScale * (dist / session.startDist)) * 20) / 20, 0.4, 1.8);
    onChange({ scale: nextScale });
  };

  const handleResizeEnd = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    sessionRef.current = null;
  };

  return (
    <div
      ref={boxRef}
      data-draggable-artwork={placement}
      style={{ ...placeStyle(spot, art, square), touchAction: interactive ? 'none' : undefined }}
      onPointerDown={handleBodyPointerDown}
      onPointerMove={handleBodyPointerMove}
      onPointerUp={clearPointer}
      onPointerCancel={clearPointer}
      onClick={(e) => e.stopPropagation()}
      className={`group/art absolute z-20 flex items-center justify-center rounded-md transition-colors select-none ${
        interactive ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      } ${
        interactive && selected
          ? 'border border-dashed border-[#171717] bg-white/[0.03]'
          : interactive
            ? 'hover:border hover:border-dashed hover:border-[#171717]/60'
            : ''
      }`}
    >
      <img
        src={art.previewUrl}
        alt={alt}
        draggable={false}
        className="max-w-full max-h-full object-contain pointer-events-none select-none"
      />

      {interactive && (
        <>
          <span
            className={`absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full bg-[#171717] text-white shadow-sm flex items-center justify-center pointer-events-none transition-opacity ${
              selected ? 'opacity-100' : 'opacity-0 group-hover/art:opacity-100'
            }`}
            aria-hidden="true"
          >
            <Move size={10} strokeWidth={2} />
          </span>

          <button
            type="button"
            data-resize-handle={placement}
            onPointerDown={handleResizeDown}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeEnd}
            onPointerCancel={handleResizeEnd}
            aria-label={`Resize ${alt}`}
            title="Drag to resize"
            style={{ touchAction: 'none' }}
            className={`absolute -bottom-3 -right-3 w-7 h-7 sm:w-6 sm:h-6 rounded-full bg-white border-2 border-[#171717] text-[#171717] shadow-md flex items-center justify-center cursor-nwse-resize transition-opacity ${
              selected ? 'opacity-100' : 'opacity-0 group-hover/art:opacity-100 focus:opacity-100'
            }`}
          >
            <Maximize2 size={10} strokeWidth={2.2} />
          </button>
        </>
      )}
    </div>
  );
}

/**
 * Clean minimal garment canvas: displays admin-uploaded garment photo when
 * provided, or renders a pure typographic & architectural print-zone frame
 * with direct touch & mouse drag/resize support.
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
  selectedPlacement = null,
  onSelectPlacement,
  onTransformArtwork,
}: GarmentStageProps) {
  const [loaded, setLoaded] = useState<Record<string, { w: number; h: number }>>({});
  const [failed, setFailed] = useState<Record<string, true>>({});
  const [attempt, setAttempt] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const interactive = Boolean(onTransformArtwork);

  const renderArtworkLayers = () => {
    if (side === 'FRONT') {
      return (
        <>
          {front && (
            <DraggableArtwork
              placement="center"
              spot={printAreas.front}
              art={front}
              alt="Front design"
              interactive={interactive}
              selected={selectedPlacement === 'center'}
              stageRef={stageRef}
              onSelect={() => onSelectPlacement?.('center')}
              onChange={(patch) => onTransformArtwork?.('center', patch)}
            />
          )}
          {chest && (
            <DraggableArtwork
              placement="left_chest"
              spot={printAreas.chest}
              art={chest}
              square
              alt="Left chest design"
              interactive={interactive}
              selected={selectedPlacement === 'left_chest'}
              stageRef={stageRef}
              onSelect={() => onSelectPlacement?.('left_chest')}
              onChange={(patch) => onTransformArtwork?.('left_chest', patch)}
            />
          )}
        </>
      );
    }

    if (!back) return null;
    return (
      <DraggableArtwork
        placement="back"
        spot={printAreas.back}
        art={back}
        alt="Back design"
        interactive={interactive}
        selected={selectedPlacement === 'back'}
        stageRef={stageRef}
        onSelect={() => onSelectPlacement?.('back')}
        onChange={(patch) => onTransformArtwork?.('back', patch)}
      />
    );
  };

  if (!photoUrl) {
    return (
      <div
        data-studio-stage="placeholder"
        aria-label={alt}
        onClick={() => onSelectPlacement?.(null)}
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

        {/* Center Print-Zone Guides & Interactive Customer Artwork Canvas */}
        <div ref={stageRef} className="relative flex-1 my-3 border border-dashed border-[#E5E5E5] rounded-lg bg-[#FAFAFA]">
          <span className="absolute top-2 left-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>
          <span className="absolute top-2 right-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>
          <span className="absolute bottom-2 left-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>
          <span className="absolute bottom-2 right-2 text-[9px] font-mono text-[#A3A3A3] leading-none">+</span>

          {side === 'FRONT' ? (
            <>
              {activeFrontPlacement === 'center' && !front && (
                <div
                  className="absolute border border-dashed border-[#D4D4D4] rounded flex items-center justify-center p-1 pointer-events-none"
                  style={placeStyle(printAreas.front, null)}
                >
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#A3A3A3] text-center">
                    Center Print
                  </span>
                </div>
              )}

              {activeFrontPlacement === 'left_chest' && !chest && (
                <div
                  className="absolute border border-dashed border-[#D4D4D4] rounded flex items-center justify-center p-0.5 pointer-events-none"
                  style={placeStyle(printAreas.chest, null, true)}
                >
                  <span className="text-[7px] font-mono uppercase tracking-wider text-[#A3A3A3] text-center leading-tight">
                    Chest
                  </span>
                </div>
              )}
            </>
          ) : (
            !back && (
              <div
                className="absolute border border-dashed border-[#D4D4D4] rounded flex items-center justify-center p-1 pointer-events-none"
                style={placeStyle(printAreas.back, null)}
              >
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#A3A3A3] text-center">
                  Back Print
                </span>
              </div>
            )
          )}

          {renderArtworkLayers()}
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
    <div ref={stageRef} onClick={() => onSelectPlacement?.(null)} className="absolute" style={box}>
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

      {size && renderArtworkLayers()}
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
