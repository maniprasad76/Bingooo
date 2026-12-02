import { m } from 'framer-motion';

interface BrandPageLoaderProps {
  message?: string;
  fullScreen?: boolean;
}

export function BrandPageLoader({
  message = 'Loading...',
  fullScreen = true,
}: BrandPageLoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center bg-white z-50 select-none ${
        fullScreen ? 'fixed inset-0 min-h-screen w-screen' : 'min-h-[360px] w-full py-16'
      }`}
      role="status"
      aria-label="Loading content"
    >
      <m.div
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        className="flex flex-col items-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E5E5E5] bg-white p-2 shadow-xs">
          <img
            src="/bingooo-submark.png?v=3"
            alt="Bingooo"
            className="h-full w-full object-contain select-none"
          />
        </div>

        <img
          src="/bingooo-logo.png?v=3"
          alt="Bingooo"
          className="mt-4 h-5 w-auto object-contain select-none"
        />
        <p className="mt-1.5 text-xs font-medium text-[#737373] tracking-wide">
          {message}
        </p>
      </m.div>

      <div className="mt-5 h-[2px] w-36 overflow-hidden rounded-full bg-[#E5E5E5]">
        <m.div
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-1/2 rounded-full bg-[#111111]"
        />
      </div>

      <span className="sr-only">Loading, please wait...</span>
    </div>
  );
}
