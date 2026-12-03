import { useEffect, useState, useRef, useMemo, type RefObject } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Upload,
  X,
  Ruler,
  Check,
  Sparkles,
  Eye,
  Plus,
  RotateCcw,
  ClipboardCheck,
  ArrowRight,
  Loader2,
  Move,
} from 'lucide-react';
import { SizeAdvisorModal } from '../components/catalog/SizeAdvisorModal';
import { Logo } from '../components/ui/Logo';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { api, getAuthToken } from '../lib/api/client';
import { useToast } from '../components/ui/ToastContext';
import { useAuthStore } from '../store/auth';
import { BINGOOO_PHONE_RAW } from '../lib/social';
import { SEO } from '../components/common/SEO';
import { resolveImageUrl } from '../lib/utils';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { GarmentStage, type StageArtwork } from '../components/studio/GarmentStage';
import { DEFAULT_PRINT_AREAS, type GarmentStyle } from '../components/studio/printAreas';
import {
  FALLBACK_STUDIO_GARMENTS,
  resolveGarmentMeasurements,
  type MeasurementRow,
  type StudioGarmentColor,
  type StudioGarmentConfig,
} from '../components/studio/studioDefaults';

export type { GarmentStyle, MeasurementRow };
export type GarmentColor = StudioGarmentColor;
export type GarmentConfig = StudioGarmentConfig;
export type GarmentView = 'FRONT' | 'BACK';
export type DesignPlacement = 'center' | 'left_chest' | 'back';

export interface UploadedArtwork {
  file: File;
  previewUrl: string;
  name: string;
  sizeKb: number;
  scale: number; // 0.4 to 1.8, default 1.0
  offsetX: number; // -26 to 26 (%)
  offsetY: number; // -26 to 26 (%)
}

interface QuoteSubmissionResult {
  id: string;
  quantity: number;
  estimatedTotal: number;
  savedToAccount: boolean;
}

const stageArtwork = (art: UploadedArtwork | null): StageArtwork | null =>
  art ? { previewUrl: art.previewUrl, scale: art.scale, offsetX: art.offsetX, offsetY: art.offsetY } : null;

const GARMENT_ORDER = ['oversized', 'hoodie', 'tshirt', 'polo'];

/** Fill White & Black T-shirt mockups when a T-shirt garment has zero photos uploaded yet. */
function withDefaultTshirtMockups(garment: GarmentConfig): GarmentConfig {
  if (garment.style !== 'tshirt') return garment;
  const colors = garment.colors || [];
  const hasAnyUploadedPhoto = colors.some((c) => Boolean(c.frontImageUrl));
  if (hasAnyUploadedPhoto) return garment;

  const whiteBlackColors = colors
    .filter((c) => c.id === 'black' || c.id === 'white' || /^(black|white)$/i.test(c.name.trim()))
    .map((c) => {
      const isBlack = c.id === 'black' || /^black$/i.test(c.name.trim());
      return {
        ...c,
        frontImageUrl: isBlack ? '/studio/tshirt-black-front.png' : '/studio/tshirt-white-front.png',
        backImageUrl: isBlack ? '/studio/tshirt-black-back.png' : '/studio/tshirt-white-back.png',
      };
    });

  return whiteBlackColors.length > 0 ? { ...garment, colors: whiteBlackColors } : garment;
}

export function CustomizerPage() {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const user = useAuthStore((s) => s.user);
  const frontFileInputRef = useRef<HTMLInputElement>(null);
  const backFileInputRef = useRef<HTMLInputElement>(null);
  const frontCardRef = useRef<HTMLDivElement>(null);
  const backCardRef = useRef<HTMLDivElement>(null);

  // ─── STUDIO CATALOG STATE ─────────────────────────────────────────────────
  const [garments, setGarments] = useState<GarmentConfig[]>([]);
  const [studioState, setStudioState] = useState<'loading' | 'ready'>('loading');
  const [usingFallbackCatalog, setUsingFallbackCatalog] = useState(false);
  const [selectedFit, setSelectedFit] = useState<string>('');
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [currentView, setCurrentView] = useState<GarmentView>('FRONT');
  const [frontPlacement, setFrontPlacement] = useState<'center' | 'left_chest'>('center');
  const [selectedStagePlacement, setSelectedStagePlacement] = useState<DesignPlacement | null>(null);
  const [artworks, setArtworks] = useState<Record<DesignPlacement, UploadedArtwork | null>>({
    center: null,
    left_chest: null,
    back: null,
  });

  // ─── MODAL STATES ─────────────────────────────────────────────────────────
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [showAdvisorModal, setShowAdvisorModal] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<'in' | 'cm'>('in');
  const [quoteSuccessModal, setQuoteSuccessModal] = useState(false);
  const [showPromptModal, setShowPromptModal] = useState<null | 'ask_back' | 'ask_front' | 'ask_empty'>(null);

  // ─── DIRECT QUOTE & SAVE FORM STATE ───────────────────────────────────────
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteName, setQuoteName] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteQty, setQuoteQty] = useState<number>(1);
  const [quoteTargetDate, setQuoteTargetDate] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteResult, setQuoteResult] = useState<QuoteSubmissionResult | null>(null);

  // ─── LOAD STUDIO CATALOGUE ────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;
    api
      .get<{ garments?: GarmentConfig[] }>(`/customizations/studio/config?_t=${Date.now()}`)
      .then((res) => {
        if (!mounted) return;
        const usable = (Array.isArray(res?.garments) ? res.garments : [])
          .filter((g) => g.isActive !== false && (g.activeSizes?.length ? g.activeSizes : g.sizes || []).length > 0)
          .map(withDefaultTshirtMockups);
        usable.sort((a, b) => {
          const indexA = GARMENT_ORDER.indexOf(a.id);
          const indexB = GARMENT_ORDER.indexOf(b.id);
          return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
        });
        if (usable.length > 0) {
          setGarments(usable);
          setUsingFallbackCatalog(false);
        } else {
          setGarments(FALLBACK_STUDIO_GARMENTS);
          setUsingFallbackCatalog(true);
        }
        setStudioState('ready');
      })
      .catch(() => {
        if (!mounted) return;
        setGarments(FALLBACK_STUDIO_GARMENTS);
        setUsingFallbackCatalog(true);
        setStudioState('ready');
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Preselect ?fit=<garment id or style>
  const fitParam = searchParams.get('fit')?.toLowerCase() || '';
  const fitKey = `${fitParam}|${garments.length}`;
  const [syncedFitKey, setSyncedFitKey] = useState('');
  if (fitKey !== syncedFitKey) {
    setSyncedFitKey(fitKey);
    const match =
      garments.find((g) => g.id === fitParam) ||
      garments.find((g) => g.style === fitParam || (fitParam === 'oversized' && g.style === 'tshirt'));
    if (match) {
      setSelectedFit(match.id);
    } else if (!selectedFit && garments[0]) {
      setSelectedFit(garments[0].id);
    }
  }

  const currentGarment: GarmentConfig | undefined = garments.find((g) => g.id === selectedFit) || garments[0];

  const garmentSizes = currentGarment
    ? currentGarment.activeSizes?.length
      ? currentGarment.activeSizes
      : currentGarment.sizes
    : [];
  if (garmentSizes.length > 0 && !garmentSizes.includes(selectedSize)) {
    setSelectedSize(garmentSizes[0]);
  }

  const availableColors = useMemo(() => {
    if (!currentGarment) return [];
    const active = (currentGarment.colors || []).filter((c) => c.isActive !== false);
    const withPhotos = active.filter((c) => Boolean(c.frontImageUrl));
    return withPhotos.length > 0 ? withPhotos : active;
  }, [currentGarment]);

  const activeColor: GarmentColor | undefined =
    availableColors.find((c) => c.id === selectedColorId) || availableColors[0];

  const rawMockupUrl = (currentView === 'FRONT' ? activeColor?.frontImageUrl : activeColor?.backImageUrl) || '';
  const mockupImageUrl = rawMockupUrl ? resolveImageUrl(rawMockupUrl) : '';

  // Preload front images for smooth colour switching
  useEffect(() => {
    const urls = availableColors.map((c) => c.frontImageUrl).filter(Boolean);
    const timer = window.setTimeout(() => {
      for (const url of urls) new Image().src = resolveImageUrl(url);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [availableColors]);

  // ─── FILE UPLOAD HANDLER (PNG ONLY) ───────────────────────────────────────
  const handleSideFileUpload = (side: 'front' | 'back', files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
    if (!isPng) {
      triggerHaptic('error');
      toast({
        title: 'Only PNG Files Accepted',
        description: 'Please upload a transparent .png file for crisp 300 DPI printing.',
        variant: 'error',
      });
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      triggerHaptic('error');
      toast({
        title: 'File Too Large',
        description: 'Maximum artwork file size is 20MB.',
        variant: 'error',
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const sizeKb = Math.round(file.size / 1024);
    const targetPlacement: DesignPlacement = side === 'front' ? frontPlacement : 'back';

    const oldArt = artworks[targetPlacement];
    if (oldArt) URL.revokeObjectURL(oldArt.previewUrl);

    setArtworks((prev) => ({
      ...prev,
      [targetPlacement]: {
        file,
        previewUrl,
        name: file.name,
        sizeKb,
        scale: 1.0,
        offsetX: 0,
        offsetY: 0,
      },
    }));

    triggerHaptic('success');
    setCurrentView(side === 'front' ? 'FRONT' : 'BACK');
    setSelectedStagePlacement(targetPlacement);

    toast({
      title: `${side === 'front' ? 'Front Side' : 'Back Side'} Artwork Uploaded`,
      description: `Applied ${file.name} to ${targetPlacement.replace('_', ' ')} preview.`,
      variant: 'success',
    });
  };

  const removeArtwork = (placement: DesignPlacement) => {
    triggerHaptic('light');
    setSelectedStagePlacement((prev) => (prev === placement ? null : prev));
    setArtworks((prev) => {
      const existing = prev[placement];
      if (existing) URL.revokeObjectURL(existing.previewUrl);
      return { ...prev, [placement]: null };
    });
  };

  const updateArtworkField = (
    placement: DesignPlacement,
    patch: Partial<Pick<UploadedArtwork, 'scale' | 'offsetX' | 'offsetY'>>
  ) => {
    setArtworks((prev) => {
      const item = prev[placement];
      if (!item) return prev;
      return {
        ...prev,
        [placement]: { ...item, ...patch },
      };
    });
  };

  const handleSelectFrontPlacement = (placement: 'center' | 'left_chest') => {
    triggerHaptic('selection');
    if (placement === frontPlacement) {
      setCurrentView('FRONT');
      return;
    }

    const currentFrontArt = artworks[frontPlacement];
    const targetArt = artworks[placement];

    if (currentFrontArt && !targetArt) {
      setArtworks((prev) => ({
        ...prev,
        [placement]: { ...currentFrontArt, offsetX: 0, offsetY: 0 },
        [frontPlacement]: null,
      }));
    }

    setFrontPlacement(placement);
    setCurrentView('FRONT');
    if (currentFrontArt || targetArt) {
      setSelectedStagePlacement(placement);
    }
  };

  // ─── PLACEMENT SUMMARY HELPERS ────────────────────────────────────────────
  const configuredPlacements = useMemo(() => {
    const list: string[] = [];
    if (artworks.center) list.push(`Front Center (${artworks.center.name})`);
    if (artworks.left_chest) list.push(`Left Chest (${artworks.left_chest.name})`);
    if (artworks.back) list.push(`Back Print (${artworks.back.name})`);
    return list;
  }, [artworks]);

  // ─── WHATSAPP QUOTATION GENERATOR ─────────────────────────────────────────
  const resolvedMeasurements = useMemo(
    () => (currentGarment ? resolveGarmentMeasurements(currentGarment) : { in: [], cm: [] }),
    [currentGarment],
  );

  const buildWhatsAppUrl = (extraQty?: number, referenceId?: string) => {
    if (!currentGarment || !activeColor) return '';
    const measurementsInches = resolvedMeasurements.in.find((m) => m.size === selectedSize);
    let sizeDetails = `Size: ${selectedSize}`;
    if (measurementsInches) {
      if (measurementsInches.height) {
        sizeDetails += ` (Chest: ${measurementsInches.chest}", Height: ${measurementsInches.height}")`;
      } else if (measurementsInches.length) {
        sizeDetails += ` (Chest: ${measurementsInches.chest}", Length: ${measurementsInches.length}")`;
      }
    }

    const qty = extraQty && extraQty > 1 ? extraQty : 1;
    const message = [
      `*BINGOOO BESPOKE CUSTOM STUDIO QUOTE*`,
      referenceId ? `*Quote Ref:* ${referenceId}` : null,
      `---------------------------------`,
      `*Garment:* ${currentGarment.name}`,
      `*Color:* ${activeColor.name} (${activeColor.hex})`,
      `*${sizeDetails}*`,
      qty > 1 ? `*Quantity:* ${qty} pcs` : null,
      ``,
      `*Print Placements Configured:*`,
      `• Front Center: ${artworks.center ? `Yes (${artworks.center.name})` : 'None'}`,
      `• Left Chest: ${artworks.left_chest ? `Yes (${artworks.left_chest.name})` : 'None'}`,
      `• Back Print: ${artworks.back ? `Yes (${artworks.back.name})` : 'None'}`,
      ``,
      `*Estimated Total:* ₹${currentGarment.price * qty}${qty > 1 ? ` (₹${currentGarment.price}/pc)` : ''}`,
      `---------------------------------`,
      `Hi Bingooo team, I configured this garment in your Custom Studio and would like to share my high-res PNG artwork files for printing.`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    return `https://wa.me/${BINGOOO_PHONE_RAW}?text=${encodeURIComponent(message)}`;
  };

  const proceedToWhatsApp = () => {
    const waUrl = buildWhatsAppUrl();
    if (!waUrl) return;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setShowPromptModal(null);
    setQuoteSuccessModal(true);
  };

  const handleWhatsAppQuote = () => {
    triggerHaptic('medium');
    const hasFrontArt = Boolean(artworks.center || artworks.left_chest);
    const hasBackArt = Boolean(artworks.back);

    if (hasFrontArt && !hasBackArt) {
      setShowPromptModal('ask_back');
      return;
    }
    if (!hasFrontArt && hasBackArt) {
      setShowPromptModal('ask_front');
      return;
    }
    if (!hasFrontArt && !hasBackArt) {
      setShowPromptModal('ask_empty');
      return;
    }
    proceedToWhatsApp();
  };

  // ─── DIRECT QUOTE & DESIGN SAVE SUBMISSION ────────────────────────────────
  const openDirectQuoteModal = () => {
    triggerHaptic('medium');
    if (user) {
      setQuoteName((prev) => prev || user.fullName || user.full_name || '');
      setQuoteEmail((prev) => prev || user.email || '');
      setQuotePhone((prev) => prev || user.phone || '');
    }
    setQuoteResult(null);
    setShowQuoteModal(true);
  };

  const handleSubmitDirectQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentGarment || !activeColor) return;

    const cleanName = quoteName.trim();
    const cleanEmail = quoteEmail.trim();
    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      toast({
        title: 'Missing contact details',
        description: 'Please enter your name and a valid email address.',
        variant: 'error',
      });
      return;
    }

    const safeQty = Math.max(1, Math.min(5000, Math.round(quoteQty || 1)));
    const estimatedTotal = currentGarment.price * safeQty;
    const placements = configuredPlacements.length > 0 ? configuredPlacements : ['Blank / Custom Briefing'];
    const attachmentName = artworks.center?.name || artworks.left_chest?.name || artworks.back?.name || undefined;

    const summaryLines = [
      `Garment: ${currentGarment.name} (${activeColor.name}, Size ${selectedSize})`,
      `Placements: ${placements.join(', ')}`,
      quoteNotes.trim() ? `Customer Notes: ${quoteNotes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    setQuoteSubmitting(true);
    try {
      const requirement = await api.post<{ id: string }>('/customizations/requirements', {
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: quotePhone.trim(),
        garmentType: `${currentGarment.name} · ${activeColor.name} · Size ${selectedSize}`,
        quantity: safeQty,
        printPlacements: placements,
        targetDate: quoteTargetDate.trim(),
        estimatedBudget: estimatedTotal,
        description: summaryLines,
        attachmentName,
      });

      let savedToAccount = false;
      if (getAuthToken()) {
        try {
          await api.post('/customizations', {
            productId: currentGarment.id,
            productSlug: currentGarment.id,
            designJson: {
              garment: {
                id: currentGarment.id,
                name: currentGarment.name,
                style: currentGarment.style,
                colorId: activeColor.id,
                colorName: activeColor.name,
                colorHex: activeColor.hex,
                size: selectedSize,
                frontImageUrl: activeColor.frontImageUrl || '',
                backImageUrl: activeColor.backImageUrl || '',
              },
              artworks: {
                center: artworks.center
                  ? {
                      name: artworks.center.name,
                      scale: artworks.center.scale,
                      offsetX: artworks.center.offsetX,
                      offsetY: artworks.center.offsetY,
                    }
                  : null,
                left_chest: artworks.left_chest
                  ? {
                      name: artworks.left_chest.name,
                      scale: artworks.left_chest.scale,
                      offsetX: artworks.left_chest.offsetX,
                      offsetY: artworks.left_chest.offsetY,
                    }
                  : null,
                back: artworks.back
                  ? {
                      name: artworks.back.name,
                      scale: artworks.back.scale,
                      offsetX: artworks.back.offsetX,
                      offsetY: artworks.back.offsetY,
                    }
                  : null,
              },
            },
            printSpec: {
              method: 'DTG / Screen Printing',
              placement: placements.join(' + '),
              resolutionDPI: 300,
              colorSpace: 'CMYK',
            },
            customerNotes: quoteNotes.trim(),
          });
          savedToAccount = true;
        } catch {
          // Non-fatal: inquiry already persisted in custom_requirements
        }
      }

      triggerHaptic('success');
      setQuoteResult({
        id: requirement?.id || `cr-${Date.now()}`,
        quantity: safeQty,
        estimatedTotal,
        savedToAccount,
      });
      toast({
        title: 'Quote request submitted',
        description: 'Our studio team has received your specifications.',
        variant: 'success',
      });
    } catch (err: any) {
      triggerHaptic('error');
      toast({
        title: 'Could not submit quote',
        description: err?.message || 'Please check your details or use WhatsApp Quote.',
        variant: 'error',
      });
    } finally {
      setQuoteSubmitting(false);
    }
  };

  const uploadedCount = useMemo(() => Object.values(artworks).filter(Boolean).length, [artworks]);

  if (studioState === 'loading') {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center px-6">
        <SEO title="Custom Studio · Bingooo" description="Design your own custom garment with Bingooo." />
        <div className="flex flex-col items-center gap-3 text-[#111111]">
          <span className="w-10 h-10 border-[3px] border-[#E5E5E5] border-t-[#111111] rounded-full animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#111111]">Loading Custom Studio…</span>
        </div>
      </div>
    );
  }

  if (!currentGarment || !activeColor) {
    return null;
  }

  const chartRows = (sizeUnit === 'cm' ? resolvedMeasurements.cm : resolvedMeasurements.in).filter((r) =>
    garmentSizes.includes(r.size),
  );
  const chartColumns = (
    [
      { key: 'chest', label: 'CHEST' },
      { key: 'length', label: 'LENGTH' },
      { key: 'height', label: 'HEIGHT' },
      { key: 'shoulder', label: 'SHOULDER' },
      { key: 'sleeve', label: 'SLEEVE' },
    ] as const
  ).filter((col) => chartRows.some((r) => r[col.key]));

  return (
    <>
      <SEO
        title="Custom Studio · Bingooo"
        description="Design your custom oversized t-shirt, hoodie, or polo with live PNG preview, 240+ GSM heavyweight cotton, direct quote submission, and instant WhatsApp quotation."
      />

      <div className="min-h-screen bg-[#FFFFFF] text-[#111111] pt-10 pb-24 md:py-16 px-3 sm:px-6 lg:px-10 flex flex-col justify-center">
        {/* Outer Studio Container */}
        <div className="max-w-[1360px] w-full mx-auto bg-[#FAFAFA] border border-[#E5E5E5] rounded-3xl shadow-[0_18px_50px_-14px_rgba(15,53,64,0.18)] overflow-hidden flex flex-col lg:flex-row">
          {/* ═══════════════════════════════════════════════════════════════
              LEFT PANEL: MONOCHROME STUDIO CANVAS
             ═══════════════════════════════════════════════════════════════ */}
          <div className="w-full lg:w-[52%] bg-[#F5F5F5] relative flex flex-col justify-between p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-[#E5E5E5] min-h-[500px] sm:min-h-[640px] select-none overflow-hidden">
            {/* Top Bar: Studio Brand + Live Preview Pill */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Logo variant="dark" size="xs" />
                <span className="text-[11px] font-mono uppercase font-bold tracking-widest text-[#737373]">
                  STUDIO
                </span>
              </div>
              <div className="flex items-center gap-2">
                {usingFallbackCatalog && (
                  <span className="bg-white text-[#737373] border border-[#E5E5E5] px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase">
                    Preview Catalog
                  </span>
                )}
                <div className="bg-[#111111] text-white px-3.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase">
                  LIVE PREVIEW
                </div>
              </div>
            </div>

            {/* Garment Frame & Artwork Layer */}
            <div className="relative z-10 flex-1 flex items-center justify-center my-6">
              <div className="relative w-full max-w-[400px] sm:max-w-[460px] aspect-square flex items-center justify-center">
                <GarmentStage
                  photoUrl={mockupImageUrl}
                  alt={`${currentGarment.name} - ${activeColor.name} (${currentView === 'FRONT' ? 'front' : 'back'})`}
                  side={currentView}
                  garmentStyle={currentGarment.style}
                  garmentColorHex={activeColor.hex}
                  printAreas={
                    currentGarment.printAreas || DEFAULT_PRINT_AREAS[currentGarment.style] || DEFAULT_PRINT_AREAS.tshirt
                  }
                  inkColor={activeColor.textContrast}
                  activeFrontPlacement={frontPlacement}
                  front={stageArtwork(artworks.center)}
                  chest={stageArtwork(artworks.left_chest)}
                  back={stageArtwork(artworks.back)}
                  selectedPlacement={selectedStagePlacement}
                  onSelectPlacement={setSelectedStagePlacement}
                  onTransformArtwork={updateArtworkField}
                />
              </div>
            </div>

            {(currentView === 'FRONT' ? artworks.center || artworks.left_chest : artworks.back) && (
              <div className="relative z-10 flex items-center justify-center gap-2 text-[11px] text-[#737373] font-medium mb-2">
                <Move size={11} className="text-[#171717]" aria-hidden="true" />
                <span>Drag artwork to move &middot; Drag corner or pinch to resize</span>
              </div>
            )}

            {/* Bottom Controls: Front / Back Pill & Placement Status */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    setCurrentView('FRONT');
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                    currentView === 'FRONT' ? 'bg-[#111111] text-white' : 'text-[#737373] hover:text-[#111111]'
                  }`}
                >
                  <span>FRONT</span>
                  {Boolean(artworks.center || artworks.left_chest) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    setCurrentView('BACK');
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                    currentView === 'BACK' ? 'bg-[#111111] text-white' : 'text-[#737373] hover:text-[#111111]'
                  }`}
                >
                  <span>BACK</span>
                  {Boolean(artworks.back) && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                </button>
              </div>

              <div className="text-[#111111] text-xs font-medium tracking-tight bg-white px-3.5 py-1.5 rounded-full border border-[#E5E5E5]">
                {(artworks.center || artworks.left_chest) && artworks.back ? (
                  <span className="font-semibold flex items-center gap-1.5">
                    <Check size={13} /> Front &amp; Back Applied ({uploadedCount})
                  </span>
                ) : artworks.center || artworks.left_chest ? (
                  <span>Front Added ({uploadedCount}) · Back Optional</span>
                ) : artworks.back ? (
                  <span>Back Added ({uploadedCount}) · Front Optional</span>
                ) : (
                  <span>{activeColor.name} · Ready for Artwork</span>
                )}
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════
              RIGHT PANEL: MONOCHROME CONFIGURATION DECK
             ═══════════════════════════════════════════════════════════════ */}
          <div className="w-full lg:w-[48%] bg-white flex flex-col justify-between p-6 sm:p-10">
            <div>
              {/* Header */}
              <div className="mb-6">
                <h1 className="font-heading font-bold tracking-tight text-3xl sm:text-4xl text-[#111111] flex items-baseline">
                  Build Yours.
                </h1>
                <p className="text-xs sm:text-sm font-normal text-[#737373] mt-1">
                  {currentGarment.description || 'Bespoke DTF & Screen Printing · 100% Combed Heavy Cotton'}
                </p>
              </div>

              {/* STEP 01: PICK A FIT */}
              <div className="pt-5 border-t border-[#E5E5E5]">
                <div className="flex items-center gap-3 mb-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    01
                  </span>
                  <span className="text-xs uppercase font-bold tracking-widest text-[#111111]">PICK A FIT</span>
                </div>

                <div
                  className={`grid gap-2.5 ${
                    garments.length === 1 ? 'grid-cols-1' : garments.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {garments.map((g) => {
                    const isSelected = currentGarment.id === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('selection');
                          setSelectedFit(g.id);
                        }}
                        className={`py-3 px-2.5 rounded-2xl border text-center transition-all ${
                          isSelected
                            ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                            : 'bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                        }`}
                      >
                        <div className="font-bold text-xs sm:text-sm tracking-wide uppercase truncate">
                          {g.shortName || g.name}
                        </div>
                        <div
                          className={`text-[11px] font-semibold mt-0.5 flex items-center justify-center gap-1.5 ${
                            isSelected ? 'text-[#FFFFFF]' : 'text-[#737373]'
                          }`}
                        >
                          <span>₹{g.price}</span>
                          {g.compareAtPrice && g.compareAtPrice > g.price && (
                            <span
                              className={`line-through text-[10px] ${
                                isSelected ? 'text-white/55' : 'text-[#A3A3A3]'
                              }`}
                            >
                              ₹{g.compareAtPrice}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 02: COLOUR & SIZE */}
              <div className="pt-6 mt-6 border-t border-[#E5E5E5]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      02
                    </span>
                    <span className="text-xs uppercase font-bold tracking-widest text-[#111111]">COLOUR & SIZE</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowAdvisorModal(true)}
                      className="flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline transition-colors"
                      title="Interactive fit advisor based on height & weight"
                    >
                      <Sparkles size={13} />
                      <span>Find Your Fit</span>
                    </button>
                    <span className="text-[#E5E5E5] text-xs">|</span>
                    <button
                      type="button"
                      onClick={() => setShowSizeModal(true)}
                      className="flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:text-[#111111] underline underline-offset-2 transition-colors"
                    >
                      <Ruler size={14} />
                      <span>Size Chart</span>
                    </button>
                  </div>
                </div>

                {/* Color Swatches */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3 mb-4">
                  {availableColors.map((color) => {
                    const isSelected = activeColor.id === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('selection');
                          setSelectedColorId(color.id);
                        }}
                        title={color.name}
                        className={`relative w-9 h-9 rounded-full border border-[#E5E5E5] transition-transform ${
                          isSelected ? 'scale-110 ring-2 ring-offset-2 ring-[#111111] shadow-sm' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {isSelected && (
                          <span
                            className="absolute inset-0 flex items-center justify-center text-xs font-bold"
                            style={{ color: color.textContrast }}
                          >
                            <Check size={14} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <span className="text-xs font-bold uppercase tracking-wider text-[#737373] ml-1">
                    {activeColor.name}
                  </span>
                </div>

                {/* Size Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {garmentSizes.map((sz) => {
                    const isSelected = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          triggerHaptic('selection');
                          setSelectedSize(sz);
                        }}
                        className={`min-w-11 px-3 h-11 rounded-xl border font-bold text-xs sm:text-sm uppercase flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-[#111111] text-white border-[#111111] shadow-xs'
                            : 'bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 03: ADD YOUR ARTWORK */}
              <div className="pt-6 mt-6 border-t border-[#E5E5E5]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      03
                    </span>
                    <span className="text-xs uppercase font-bold tracking-widest text-[#111111]">
                      ADD YOUR ARTWORK
                    </span>
                  </div>
                  <span className="text-[11px] font-bold bg-[#FEF2F2] text-[#111111] px-2.5 py-0.5 rounded-full border border-[#111111]/20">
                    PNG · 300 DPI
                  </span>
                </div>

                <input
                  type="file"
                  ref={frontFileInputRef}
                  accept=".png,image/png"
                  className="hidden"
                  onChange={(e) => handleSideFileUpload('front', e.target.files)}
                />
                <input
                  type="file"
                  ref={backFileInputRef}
                  accept=".png,image/png"
                  className="hidden"
                  onChange={(e) => handleSideFileUpload('back', e.target.files)}
                />

                <div className="space-y-4">
                  <ArtworkUploadCard
                    side="front"
                    cardRef={frontCardRef}
                    fileInputRef={frontFileInputRef}
                    placement={frontPlacement}
                    frontPlacement={frontPlacement}
                    onSelectFrontPlacement={handleSelectFrontPlacement}
                    artwork={artworks[frontPlacement]}
                    onUpload={(files) => handleSideFileUpload('front', files)}
                    onRemove={() => removeArtwork(frontPlacement)}
                    onUpdateField={(patch) => updateArtworkField(frontPlacement, patch)}
                    onFocusSide={() => {
                      triggerHaptic('selection');
                      setCurrentView('FRONT');
                    }}
                  />

                  <ArtworkUploadCard
                    side="back"
                    cardRef={backCardRef}
                    fileInputRef={backFileInputRef}
                    placement="back"
                    artwork={artworks.back}
                    onUpload={(files) => handleSideFileUpload('back', files)}
                    onRemove={() => removeArtwork('back')}
                    onUpdateField={(patch) => updateArtworkField('back', patch)}
                    onFocusSide={() => {
                      triggerHaptic('selection');
                      setCurrentView('BACK');
                    }}
                  />
                </div>
              </div>
            </div>

            {/* STICKY ACTION BAR (PRICE + DIRECT QUOTE + WHATSAPP) */}
            <div className="mt-8 bg-[#111111] text-white p-5 sm:p-6 rounded-2xl flex flex-col gap-4 shadow-md">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline flex-wrap gap-2.5">
                  <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                    ₹{currentGarment.price}
                  </span>
                  {currentGarment.compareAtPrice && currentGarment.compareAtPrice > currentGarment.price && (
                    <>
                      <span className="text-sm text-white/55 line-through">₹{currentGarment.compareAtPrice}</span>
                      <span className="text-[11px] font-bold text-white bg-[#111111] rounded-full px-2.5 py-0.5 whitespace-nowrap">
                        {Math.round(
                          ((currentGarment.compareAtPrice - currentGarment.price) / currentGarment.compareAtPrice) *
                            100,
                        )}
                        % OFF
                      </span>
                    </>
                  )}
                </div>
                <p className="text-[11px] font-semibold text-[#FFFFFF]/85 uppercase tracking-wider whitespace-nowrap">
                  Direct Studio Price · Incl. All Taxes
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={openDirectQuoteModal}
                  className="w-full bg-[#111111] hover:bg-[#262626] text-white px-5 py-3 rounded-xl text-xs sm:text-sm font-bold tracking-wide inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all active:scale-[0.98] shadow-sm"
                >
                  <ClipboardCheck size={16} className="shrink-0" />
                  <span>Submit Quote</span>
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppQuote}
                  className="w-full bg-[#FAFAFA] hover:bg-white text-[#111111] px-5 py-3 rounded-xl text-xs sm:text-sm font-bold tracking-wide inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all active:scale-[0.98] shadow-sm"
                  title="Send custom specifications directly on WhatsApp"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>WhatsApp Quote</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          DIRECT QUOTE & DESIGN SAVE MODAL
         ═══════════════════════════════════════════════════════════════════ */}
      {showQuoteModal && (
        <div className="fixed inset-0 z-50 bg-[#262626]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto relative">
            <button
              type="button"
              onClick={() => setShowQuoteModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full border border-[#E5E5E5] bg-white hover:bg-[#111111] hover:text-white hover:border-[#111111] flex items-center justify-center transition-colors"
              aria-label="Close quote modal"
            >
              <X size={16} />
            </button>

            {quoteResult ? (
              <div className="text-center py-2">
                <div className="w-14 h-14 rounded-full bg-[#111111] text-white flex items-center justify-center mx-auto mb-4 shadow-md">
                  <Check size={28} />
                </div>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-1.5">Quote Request Saved!</h3>
                <p className="text-xs sm:text-sm text-[#737373] mb-5 leading-relaxed">
                  Our custom printing studio received your specifications and will contact you shortly with a print proof and payment link.
                </p>

                <div className="bg-white border border-[#E5E5E5] rounded-2xl p-4 text-left text-xs space-y-1.5 mb-5">
                  <div className="flex justify-between">
                    <span className="text-[#737373]">Reference ID</span>
                    <span className="font-bold text-[#111111]">{quoteResult.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#737373]">Garment</span>
                    <span className="font-bold text-[#111111]">
                      {currentGarment.name} ({activeColor.name}, {selectedSize})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#737373]">Quantity</span>
                    <span className="font-bold text-[#111111]">{quoteResult.quantity} pcs</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-[#E5E5E5]">
                    <span className="text-[#737373] font-semibold">Estimated Total</span>
                    <span className="font-extrabold text-[#111111]">₹{quoteResult.estimatedTotal}</span>
                  </div>
                  {quoteResult.savedToAccount && (
                    <p className="pt-1 text-[11px] font-semibold text-[#111111]">
                      Design configuration saved to your Bingooo account.
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={buildWhatsAppUrl(quoteResult.quantity, quoteResult.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-[#111111] hover:bg-[#262626] text-white py-3 px-4 rounded-xl text-xs font-bold tracking-wide inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors no-underline"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>Share PNG Files on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowQuoteModal(false)}
                    className="px-5 py-3 rounded-xl border border-[#E5E5E5] bg-white hover:border-[#111111] text-xs font-bold text-[#111111] whitespace-nowrap transition-colors"
                  >
                    Back to Studio
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitDirectQuote} className="space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#111111]">
                    Direct Studio Inquiry
                  </span>
                  <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] leading-tight">
                    Save & Request Quote
                  </h3>
                  <p className="text-xs text-[#737373] mt-0.5">
                    Works for single custom pieces or team/bulk orders.
                  </p>
                </div>

                {/* Config Summary Pill Box */}
                <div className="bg-white border border-[#E5E5E5] rounded-2xl p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-[#111111]">
                    <span>
                      {currentGarment.name} · {activeColor.name} · {selectedSize}
                    </span>
                    <span>₹{currentGarment.price}/pc</span>
                  </div>
                  <p className="text-[#737373]">
                    {configuredPlacements.length > 0
                      ? `Artwork: ${configuredPlacements.join(' + ')}`
                      : 'No PNG uploaded yet — our team can review blank garments or help with artwork.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={quoteName}
                      onChange={(e) => setQuoteName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={quoteEmail}
                      onChange={(e) => setQuoteEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={quotePhone}
                      onChange={(e) => setQuotePhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">Target Date (Optional)</label>
                    <input
                      type="date"
                      value={quoteTargetDate}
                      onChange={(e) => setQuoteTargetDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#111111]">Quantity (pcs)</label>
                    <div className="flex items-center gap-1.5">
                      {[1, 10, 25, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setQuoteQty(preset)}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
                            quoteQty === preset
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#737373] border-[#E5E5E5] hover:border-[#111111]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    value={quoteQty}
                    onChange={(e) => setQuoteQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Print & Sizing Notes</label>
                  <textarea
                    rows={3}
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    placeholder="Mixed sizes breakdown, neck label preferences, or artwork questions..."
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5]">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#737373] block">Estimated Total</span>
                    <span className="text-xl font-extrabold text-[#111111]">
                      ₹{currentGarment.price * Math.max(1, quoteQty)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={quoteSubmitting}
                    className="bg-[#111111] hover:bg-[#262626] disabled:opacity-60 text-white px-6 py-3 rounded-full text-xs sm:text-sm font-bold tracking-wide inline-flex items-center gap-2 transition-colors shadow-sm"
                  >
                    {quoteSubmitting ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
                    <span>{quoteSubmitting ? 'Submitting…' : 'Submit Request'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          SIZE SPECIFICATIONS CHART MODAL
         ═══════════════════════════════════════════════════════════════════ */}
      {showSizeModal && (
        <div className="fixed inset-0 z-50 bg-[#262626]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-[#E5E5E5] mb-6">
              <div>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111]">{currentGarment.name}</h3>
                <p className="text-xs text-[#737373] uppercase tracking-wider mt-0.5">
                  Official Factory Size Chart & Tolerance Specs
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSizeModal(false)}
                className="w-8 h-8 rounded-full border border-[#E5E5E5] bg-white hover:bg-[#111111] hover:text-white hover:border-[#111111] flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase text-[#111111]">Measurement Unit:</span>
              <div className="flex items-center border border-[#E5E5E5] rounded-full bg-white p-1">
                <button
                  type="button"
                  onClick={() => setSizeUnit('in')}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase transition-colors ${
                    sizeUnit === 'in' ? 'bg-[#111111] text-white' : 'text-[#737373]'
                  }`}
                >
                  Inches (IN)
                </button>
                <button
                  type="button"
                  onClick={() => setSizeUnit('cm')}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase transition-colors ${
                    sizeUnit === 'cm' ? 'bg-[#111111] text-white' : 'text-[#737373]'
                  }`}
                >
                  Centimeters (CM)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#E5E5E5] rounded-2xl bg-white mb-6">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#111111] text-white uppercase">
                    <th className="p-3 border-r border-white/15">SIZE</th>
                    {chartColumns.map((col) => (
                      <th key={col.key} className="p-3 border-r border-white/15 last:border-r-0">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5] font-medium">
                  {chartRows.map((row) => {
                    const isSelected = selectedSize === row.size;
                    return (
                      <tr key={row.size} className={`transition-colors ${isSelected ? 'bg-[#FFFFFF] font-bold' : 'hover:bg-[#FAFAFA]'}`}>
                        <td className="p-3 border-r border-[#E5E5E5] font-bold text-[#111111] flex items-center gap-1.5">
                          {isSelected && <span className="w-2 h-2 rounded-full bg-[#111111]" />}
                          {row.size}
                        </td>
                        {chartColumns.map((col) => (
                          <td key={col.key} className="p-3 border-r border-[#E5E5E5] last:border-r-0">
                            {(row as unknown as Record<string, string | undefined>)[col.key] || '—'}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-white p-4 border border-[#E5E5E5] rounded-2xl text-xs space-y-1 text-[#737373]">
              <p className="font-bold uppercase text-[#111111]">Fitting Advice:</p>
              <p>• Drop-Shoulder Oversized tees have a relaxed streetwear drape with extended sleeve drops.</p>
              <p>• Hoodie measurements represent total chest circumference and back neck-to-hem height.</p>
              <p>• Standard ±0.5 inch tailoring tolerance applies across all batches.</p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSizeModal(false)}
                className="bg-[#111111] hover:bg-[#262626] text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          FIND YOUR FIT ADVISOR MODAL
         ═══════════════════════════════════════════════════════════════════ */}
      <SizeAdvisorModal
        isOpen={showAdvisorModal}
        onClose={() => setShowAdvisorModal(false)}
        onSelectSize={(sz) => setSelectedSize(sz)}
        initialSize={selectedSize}
        garmentType={currentGarment.style === 'hoodie' ? 'hoodie' : 'oversized'}
      />

      {/* ═══════════════════════════════════════════════════════════════════
          WHATSAPP ARTWORK CHECKPOINT MODAL
         ═══════════════════════════════════════════════════════════════════ */}
      {showPromptModal && (
        <div className="fixed inset-0 z-50 bg-[#262626]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-7 relative">
            <button
              type="button"
              onClick={() => setShowPromptModal(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full border border-[#E5E5E5] bg-white hover:bg-[#111111] hover:text-white hover:border-[#111111] flex items-center justify-center transition-colors"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
              <span className="text-[11px] uppercase font-bold tracking-widest text-[#111111]">Studio Checkpoint</span>
            </div>

            {showPromptModal === 'ask_back' && (
              <>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-2 leading-tight">Add a Back Design?</h3>
                <p className="text-xs sm:text-sm text-[#737373] mb-5 leading-relaxed">
                  You added artwork for the <strong className="text-[#111111]">front side only</strong>. Want to add a back design before opening WhatsApp?
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setShowPromptModal(null);
                      setCurrentView('BACK');
                      backCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      setTimeout(() => backFileInputRef.current?.click(), 300);
                    }}
                    className="w-full bg-[#111111] hover:bg-[#262626] text-white py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                  >
                    <Plus size={16} />
                    <span>Yes, Add Back Artwork</span>
                  </button>
                  <button
                    type="button"
                    onClick={proceedToWhatsApp}
                    className="w-full bg-[#111111] hover:bg-[#262626] text-white py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Continue With Front Only →</span>
                  </button>
                </div>
              </>
            )}

            {showPromptModal === 'ask_front' && (
              <>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-2 leading-tight">Add a Front Design?</h3>
                <p className="text-xs sm:text-sm text-[#737373] mb-5 leading-relaxed">
                  You added artwork for the <strong className="text-[#111111]">back side only</strong>. Want to add a front design before opening WhatsApp?
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setShowPromptModal(null);
                      setCurrentView('FRONT');
                      frontCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      setTimeout(() => frontFileInputRef.current?.click(), 300);
                    }}
                    className="w-full bg-[#111111] hover:bg-[#262626] text-white py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                  >
                    <Plus size={16} />
                    <span>Yes, Add Front Artwork</span>
                  </button>
                  <button
                    type="button"
                    onClick={proceedToWhatsApp}
                    className="w-full bg-[#111111] hover:bg-[#262626] text-white py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Continue With Back Only →</span>
                  </button>
                </div>
              </>
            )}

            {showPromptModal === 'ask_empty' && (
              <>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-2 leading-tight">No Artwork Uploaded</h3>
                <p className="text-xs sm:text-sm text-[#737373] mb-5 leading-relaxed">
                  Upload your PNG artwork now, or request a WhatsApp quote for blank heavyweight garments.
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setShowPromptModal(null);
                      frontCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      setTimeout(() => frontFileInputRef.current?.click(), 300);
                    }}
                    className="w-full bg-[#111111] hover:bg-[#262626] text-white py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                  >
                    <Upload size={16} />
                    <span>Upload Artwork (PNG)</span>
                  </button>
                  <button
                    type="button"
                    onClick={proceedToWhatsApp}
                    className="w-full bg-[#111111] hover:bg-[#262626] text-white py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Request Blank Garment Quote →</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          WHATSAPP QUOTE CONFIRMATION MODAL
         ═══════════════════════════════════════════════════════════════════ */}
      {quoteSuccessModal && (
        <div className="fixed inset-0 z-50 bg-[#262626]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-3xl shadow-2xl max-w-md w-full p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center mx-auto mb-4 shadow-xs">
              <WhatsAppIcon className="w-7 h-7" />
            </div>

            <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-2">WhatsApp Opened!</h3>
            <p className="text-xs sm:text-sm text-[#737373] mb-4 leading-relaxed">
              Your custom specs are pre-filled in WhatsApp. Attach your PNG artwork files in the chat so our production team can confirm your print.
            </p>

            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-3.5 text-left mb-6 text-xs space-y-1">
              <p className="font-bold text-[#111111]">Quotation Summary</p>
              <p className="text-[#111111]">• Garment: {currentGarment.name}</p>
              <p className="text-[#111111]">• Size: {selectedSize} · Color: {activeColor.name}</p>
              <p className="text-[#111111]">• Estimated Price: ₹{currentGarment.price}</p>
            </div>

            <button
              type="button"
              onClick={() => setQuoteSuccessModal(false)}
              className="w-full bg-[#111111] hover:bg-[#262626] text-white py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-colors"
            >
              Return to Studio
            </button>
          </div>
        </div>
      )}
    </>
  );
}

interface ArtworkUploadCardProps {
  side: 'front' | 'back';
  cardRef: RefObject<HTMLDivElement | null>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  placement: DesignPlacement;
  frontPlacement?: 'center' | 'left_chest';
  onSelectFrontPlacement?: (p: 'center' | 'left_chest') => void;
  artwork: UploadedArtwork | null;
  onUpload: (files: FileList | null) => void;
  onRemove: () => void;
  onUpdateField: (patch: Partial<Pick<UploadedArtwork, 'scale' | 'offsetX' | 'offsetY'>>) => void;
  onFocusSide: () => void;
}

function ArtworkUploadCard({
  side,
  cardRef,
  fileInputRef,
  placement,
  frontPlacement,
  onSelectFrontPlacement,
  artwork,
  onUpload,
  onRemove,
  onUpdateField,
  onFocusSide,
}: ArtworkUploadCardProps) {
  const isFront = side === 'front';

  return (
    <div ref={cardRef} className="bg-white border border-[#E5E5E5] rounded-2xl p-4 shadow-2xs">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E5E5]">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isFront ? 'bg-[#111111]' : 'bg-[#111111]'}`} />
          <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
            {isFront ? 'Front Side' : 'Back Side'}
          </span>
        </div>

        {isFront && onSelectFrontPlacement ? (
          <div className="flex items-center border border-[#E5E5E5] rounded-full bg-[#FAFAFA] p-0.5">
            <button
              type="button"
              onClick={() => onSelectFrontPlacement('center')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase transition-all ${
                frontPlacement === 'center' ? 'bg-[#111111] text-white' : 'text-[#737373] hover:text-[#111111]'
              }`}
            >
              Center
            </button>
            <button
              type="button"
              onClick={() => onSelectFrontPlacement('left_chest')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase transition-all ${
                frontPlacement === 'left_chest' ? 'bg-[#111111] text-white' : 'text-[#737373] hover:text-[#111111]'
              }`}
            >
              Left Chest
            </button>
          </div>
        ) : (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] text-[#737373]">
            {artwork ? 'Print Applied' : 'Optional Back Print'}
          </span>
        )}
      </div>

      {artwork ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-center p-1 overflow-hidden shrink-0">
                <img src={artwork.previewUrl} alt={`Uploaded ${side} artwork`} className="max-w-full max-h-full object-contain" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111111] truncate max-w-[170px] sm:max-w-[220px]">{artwork.name}</p>
                <p className="text-[11px] text-[#737373]">
                  {artwork.sizeKb} KB ·{' '}
                  {placement === 'center' ? 'Center Print' : placement === 'left_chest' ? 'Chest Pocket' : 'Back Center Print'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="p-1.5 text-[#737373] hover:text-[#111111] transition-colors"
              title={`Remove ${side} artwork`}
            >
              <X size={16} />
            </button>
          </div>

          <div className="space-y-2 bg-[#FAFAFA] rounded-xl p-3 border border-[#E5E5E5]">
            <div className="flex items-center justify-between gap-3 text-xs font-bold">
              <span className="text-[#737373] text-[11px] uppercase tracking-wider">Size</span>
              <div className="flex items-center gap-2 flex-1 max-w-[210px]">
                <input
                  type="range"
                  min="0.4"
                  max="1.8"
                  step="0.05"
                  value={artwork.scale}
                  onChange={(e) => onUpdateField({ scale: parseFloat(e.target.value) })}
                  className="w-full accent-[#111111] cursor-pointer"
                />
                <span className="text-[11px] w-10 text-right font-bold text-[#111111]">
                  {Math.round(artwork.scale * 100)}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 text-xs font-bold">
              <span className="text-[#737373] text-[11px] uppercase tracking-wider">Horizontal</span>
              <div className="flex items-center gap-2 flex-1 max-w-[210px]">
                <input
                  type="range"
                  min="-25"
                  max="25"
                  step="0.5"
                  value={artwork.offsetX}
                  onChange={(e) => onUpdateField({ offsetX: parseFloat(e.target.value) })}
                  className="w-full accent-[#111111] cursor-pointer"
                />
                <span className="text-[11px] w-10 text-right font-bold text-[#111111]">
                  {artwork.offsetX > 0 ? `+${artwork.offsetX}` : artwork.offsetX}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 text-xs font-bold">
              <span className="text-[#737373] text-[11px] uppercase tracking-wider">Vertical</span>
              <div className="flex items-center gap-2 flex-1 max-w-[210px]">
                <input
                  type="range"
                  min="-25"
                  max="25"
                  step="0.5"
                  value={artwork.offsetY}
                  onChange={(e) => onUpdateField({ offsetY: parseFloat(e.target.value) })}
                  className="w-full accent-[#111111] cursor-pointer"
                />
                <span className="text-[11px] w-10 text-right font-bold text-[#111111]">
                  {artwork.offsetY > 0 ? `+${artwork.offsetY}` : artwork.offsetY}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[#111111] hover:text-[#111111] underline underline-offset-2"
              >
                Replace PNG
              </button>
              {(artwork.scale !== 1 || artwork.offsetX !== 0 || artwork.offsetY !== 0) && (
                <button
                  type="button"
                  onClick={() => onUpdateField({ scale: 1, offsetX: 0, offsetY: 0 })}
                  className="text-[#737373] hover:text-[#111111] inline-flex items-center gap-1"
                >
                  <RotateCcw size={11} /> Reset
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onFocusSide}
              className="text-[#111111] flex items-center gap-1 hover:text-[#111111]"
            >
              <Eye size={12} /> View {isFront ? 'Front' : 'Back'}
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => {
            onFocusSide();
            fileInputRef.current?.click();
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onUpload(e.dataTransfer.files);
          }}
          className="border-2 border-dashed border-[#E5E5E5] hover:border-[#111111] rounded-xl bg-[#FAFAFA] hover:bg-[#FFFFFF]/60 p-5 text-center cursor-pointer transition-all group"
        >
          <Upload
            size={22}
            className="mx-auto text-[#111111] group-hover:scale-110 group-hover:text-[#111111] transition-all mb-1.5"
          />
          <p className="text-xs font-bold text-[#111111] uppercase tracking-wider">
            {isFront
              ? `Upload Front ${frontPlacement === 'center' ? 'Center' : 'Left Chest'} Artwork`
              : 'Upload Back Side Artwork'}
          </p>
          <p className="text-[11px] text-[#737373] mt-0.5">
            Click or drag & drop transparent PNG (Max 20MB)
          </p>
        </div>
      )}
    </div>
  );
}

export default CustomizerPage;
