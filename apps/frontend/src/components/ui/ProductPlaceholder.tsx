import React from 'react';

interface ProductPlaceholderProps {
  name?: string;
  category?: string;
  className?: string;
  aspectRatio?: string;
  showText?: boolean;
}

export const ProductPlaceholder: React.FC<ProductPlaceholderProps> = ({
  name = '',
  category = '',
  className = '',
  aspectRatio = 'aspect-[4/5]',
  showText = true,
}) => {
  return (
    <div
      className={`relative w-full h-full ${aspectRatio} bg-[#F5F5F5] border border-[#E5E5E5] flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden select-none ${className}`}
    >
      <span className="absolute top-3 left-3 text-[10px] font-mono text-[#A3A3A3] leading-none">+</span>
      <span className="absolute top-3 right-3 text-[10px] font-mono text-[#A3A3A3] leading-none">+</span>
      <span className="absolute bottom-3 left-3 text-[10px] font-mono text-[#A3A3A3] leading-none">+</span>
      <span className="absolute bottom-3 right-3 text-[10px] font-mono text-[#A3A3A3] leading-none">+</span>

      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full border border-[#D4D4D4] bg-white flex items-center justify-center mb-2.5">
          <span className="text-lg font-extrabold tracking-tighter text-[#111111]">B.</span>
        </div>

        {showText && (
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#111111] font-semibold line-clamp-1 max-w-[160px]">
              {name || 'BINGOOO'}
            </span>
            {category && (
              <span className="text-[9px] font-mono uppercase tracking-[0.14em] text-[#737373]">
                {category}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
