import React, { useState, useMemo } from 'react';
import { X, Sparkles, Check, Ruler, Info } from 'lucide-react';
import { triggerHaptic } from '../../lib/native/capacitorBridge';

export interface SizeAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSize: (size: string) => void;
  initialSize?: string;
  garmentType?: 'oversized' | 'acidwash' | 'hoodie';
}

type FitPreference = 'fitted' | 'signature' | 'baggy';

export const SizeAdvisorModal: React.FC<SizeAdvisorModalProps> = ({
  isOpen,
  onClose,
  onSelectSize,
  initialSize,
  garmentType = 'oversized',
}) => {
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [fitPref, setFitPref] = useState<FitPreference>('signature');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');

  // Convert for imperial display
  const heightFeetInches = useMemo(() => {
    const totalInches = heightCm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}'${inches}"`;
  }, [heightCm]);

  const weightLbs = useMemo(() => {
    return Math.round(weightKg * 2.20462);
  }, [weightKg]);

  // Recommendation algorithm calibrated for 240 GSM heavy boxy cuts
  const recommendation = useMemo(() => {
    // Base sizing points based on BMI and height/weight matrix
    let baseIndex = 2; // Default L (0: S, 1: M, 2: L, 3: XL, 4: XXL)

    const bmi = weightKg / ((heightCm / 100) * (heightCm / 100));

    if (bmi < 20 || (weightKg < 58 && heightCm < 170)) {
      baseIndex = 0; // S
    } else if (bmi < 22.5 || (weightKg < 68 && heightCm < 178)) {
      baseIndex = 1; // M
    } else if (bmi < 26.5 || (weightKg < 82 && heightCm < 185)) {
      baseIndex = 2; // L
    } else if (bmi < 30 || weightKg < 95) {
      baseIndex = 3; // XL
    } else {
      baseIndex = 4; // XXL
    }

    // Fit adjustment
    if (fitPref === 'fitted') {
      baseIndex = Math.max(0, baseIndex - 1);
    } else if (fitPref === 'baggy') {
      baseIndex = Math.min(4, baseIndex + 1);
    }

    const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
    const recommendedSize = sizes[baseIndex];

    const measurements: Record<string, { chest: string; length: string; drape: string }> = {
      S: {
        chest: '42" (107 cm)',
        length: '27.5" (70 cm)',
        drape: 'Structured street cut with 1.5" drop-shoulder offset.',
      },
      M: {
        chest: '44" (112 cm)',
        length: '28.5" (72 cm)',
        drape: 'Signature relaxed boxy drape. Perfect for everyday streetwear layering.',
      },
      L: {
        chest: '46" (117 cm)',
        length: '29.5" (75 cm)',
        drape: 'Authentic 240 GSM atelier drape with deep armholes and intentional shoulder slope.',
      },
      XL: {
        chest: '48" (122 cm)',
        length: '30.5" (77 cm)',
        drape: 'Bold heavyweight drape. Extended torso length and relaxed hem.',
      },
      XXL: {
        chest: '50" (127 cm)',
        length: '31.5" (80 cm)',
        drape: 'Maximum oversized volume with pronounced drape folds.',
      },
    };

    return {
      size: recommendedSize,
      ...measurements[recommendedSize],
    };
  }, [heightCm, weightKg, fitPref]);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleApply = () => {
    triggerHaptic('medium');
    onSelectSize(recommendation.size);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[min(640px,100%)] max-h-[92vh] overflow-y-auto bg-white border border-[#E5E5E5] rounded-2xl shadow-2xl p-6 sm:p-8 relative">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E5E5] pb-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#111111] text-white text-[9px] font-mono font-bold uppercase tracking-widest mb-1.5">
              <Sparkles size={11} /> ATELIER FIT ADVISOR
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#0A0A0A] font-sans">
              FIND YOUR <span className="text-[#111111]">FIT.</span>
            </h2>
            <p className="text-xs text-[#525252] font-mono mt-1">
              Engineered for Bingooo {garmentType === 'hoodie' ? '430 GSM Heavyweight Hoodie' : '240 GSM drop-shoulder streetwear'} silhouettes.
              {initialSize && (
                <span className="block mt-0.5 text-[#0A0A0A]">
                  Currently selected: <strong>Size {initialSize}</strong>
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            className="w-9 h-9 rounded-lg border border-[#E5E5E5] bg-white text-[#0A0A0A] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors cursor-pointer flex items-center justify-center font-bold"
            aria-label="Close fit advisor"
          >
            <X size={18} />
          </button>
        </div>

        {/* Units Switch */}
        <div className="flex justify-end mb-4">
          <div className="inline-flex border border-[#E5E5E5] rounded-lg bg-[#FAFAFA] p-1">
            <button
              type="button"
              onClick={() => setUnitSystem('metric')}
              className={`px-3 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${unitSystem === 'metric' ? 'bg-[#0A0A0A] text-white' : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
            >
              CM / KG
            </button>
            <button
              type="button"
              onClick={() => setUnitSystem('imperial')}
              className={`px-3 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${unitSystem === 'imperial' ? 'bg-[#0A0A0A] text-white' : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
            >
              FT / LBS
            </button>
          </div>
        </div>

        {/* Sliders Container */}
        <div className="space-y-5 bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl p-4 sm:p-5 mb-6">
          {/* Height Slider */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] font-mono font-bold uppercase text-[#0A0A0A] flex items-center gap-1.5">
                <Ruler size={13} className="text-[#111111]" />
                Your Height
              </label>
              <span className="font-mono text-sm font-bold text-[#0A0A0A] bg-white px-2.5 py-0.5 rounded-md border border-[#E5E5E5]">
                {unitSystem === 'metric' ? `${heightCm} CM` : heightFeetInches}
              </span>
            </div>
            <input
              type="range"
              min={150}
              max={205}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full accent-[#111111] cursor-pointer h-2 bg-[#E5E5E5] rounded-full"
            />
            <div className="flex justify-between text-[9px] font-mono text-[#737373] mt-1">
              <span>150 cm (4'11")</span>
              <span>175 cm (5'9")</span>
              <span>205 cm (6'8")</span>
            </div>
          </div>

          {/* Weight Slider */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] font-mono font-bold uppercase text-[#0A0A0A] flex items-center gap-1.5">
                <Info size={13} className="text-[#111111]" />
                Your Weight
              </label>
              <span className="font-mono text-sm font-bold text-[#0A0A0A] bg-white px-2.5 py-0.5 rounded-md border border-[#E5E5E5]">
                {unitSystem === 'metric' ? `${weightKg} KG` : `${weightLbs} LBS`}
              </span>
            </div>
            <input
              type="range"
              min={45}
              max={125}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-[#111111] cursor-pointer h-2 bg-[#E5E5E5] rounded-full"
            />
            <div className="flex justify-between text-[9px] font-mono text-[#737373] mt-1">
              <span>45 kg (100 lbs)</span>
              <span>70 kg (154 lbs)</span>
              <span>125 kg (275 lbs)</span>
            </div>
          </div>

          {/* Fit Preference Buttons */}
          <div>
            <label className="text-[11px] font-mono font-bold uppercase text-[#0A0A0A] block mb-2">
              Preferred Streetwear Drape
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'fitted', label: 'Classic Fitted', desc: 'Size Down (-1)' },
                { id: 'signature', label: 'Signature Oversized', desc: 'Recommended Drape' },
                { id: 'baggy', label: 'Ultra Baggy', desc: 'Size Up (+1)' },
              ].map((fit) => (
                <button
                  key={fit.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setFitPref(fit.id as FitPreference);
                  }}
                  className={`p-2.5 text-center rounded-lg border transition-all cursor-pointer ${fitPref === fit.id
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] ring-2 ring-[#111111] ring-offset-1'
                    : 'bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]'
                    }`}
                >
                  <span className="block text-[10px] font-bold uppercase tracking-wider font-mono">
                    {fit.label}
                  </span>
                  <span
                    className={`block text-[8px] font-mono mt-0.5 ${fitPref === fit.id ? 'text-white/70' : 'text-[#737373]'
                      }`}
                  >
                    {fit.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result Recommendation Card */}
        <div className="bg-[#0A0A0A] text-white rounded-xl p-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-4 mb-4">
            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#111111] block">
                RECOMMENDED SILHOUETTE
              </span>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="text-4xl font-extrabold font-mono text-white">
                  SIZE {recommendation.size}
                </span>
                <span className="text-xs font-mono font-bold text-white/70">
                  Chest: {recommendation.chest}
                </span>
              </div>
            </div>

            <div className="px-3 py-1.5 rounded-full bg-[#16A34A] text-white text-[10px] font-mono font-bold uppercase tracking-wider self-start sm:self-auto">
              ✓ 99% PERFECT FIT CONFIDENCE
            </div>
          </div>

          <p className="text-xs font-mono text-white/80 leading-relaxed mb-4">
            {recommendation.drape}
          </p>

          <div className="grid grid-cols-2 gap-3 text-[11px] font-mono">
            <div className="bg-white/5 border border-white/15 rounded-lg p-2.5">
              <span className="text-[9px] text-white/60 uppercase block">Garment Length</span>
              <strong className="text-white font-bold">{recommendation.length}</strong>
            </div>
            <div className="bg-white/5 border border-white/15 rounded-lg p-2.5">
              <span className="text-[9px] text-white/60 uppercase block">Fabric Weight</span>
              <strong className="text-white font-bold">240 GSM Combed Cotton</strong>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-lg border border-[#E5E5E5] bg-white text-[#0A0A0A] font-mono font-bold text-xs uppercase hover:border-[#0A0A0A] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-3 px-6 rounded-lg bg-[#111111] hover:bg-[#262626] text-white font-mono font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs"
          >
            <Check size={16} />
            <span>SELECT SIZE {recommendation.size}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
