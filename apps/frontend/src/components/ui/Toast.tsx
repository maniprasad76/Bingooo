import { useEffect, useState, useCallback, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, Undo2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import {
  ToastContext,
  type ToastType,
  type ToastOptions,
  type ToastAction,
} from './ToastContext';

export type { ToastType, ToastOptions, ToastAction };

interface ToastItemData {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info';
  duration?: number;
  action?: ToastAction;
  onUndo?: () => void;
  undoLabel?: string;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItemData[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (optionsOrMessage: string | ToastOptions, typeArg: ToastType = 'info', durationArg = 4500) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      let title = '';
      let description: string | undefined;
      let variant: ToastType = typeArg;
      let duration = durationArg;
      let action: ToastAction | undefined;
      let onUndo: (() => void) | undefined;
      let undoLabel: string | undefined;

      if (typeof optionsOrMessage === 'string') {
        title = optionsOrMessage;
      } else {
        title = optionsOrMessage.title || optionsOrMessage.message || '';
        description = optionsOrMessage.description;
        variant = optionsOrMessage.variant || optionsOrMessage.type || 'info';
        if (optionsOrMessage.duration !== undefined) duration = optionsOrMessage.duration;
        action = optionsOrMessage.action;
        onUndo = optionsOrMessage.onUndo;
        undoLabel = optionsOrMessage.undoLabel;
      }

      const normalizedType: 'success' | 'error' | 'info' =
        variant === 'danger' || variant === 'error'
          ? 'error'
          : variant === 'success'
            ? 'success'
            : 'info';

      setToasts((prev) => [
        ...prev,
        {
          id,
          title,
          description,
          type: normalizedType,
          duration,
          action,
          onUndo,
          undoLabel,
        },
      ]);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 sm:bottom-6 sm:right-6">
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onRemove={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
};

const typeStyles = {
  success: 'border border-[#111111] bg-white text-[#111111] shadow-lg',
  error: 'border border-[#111111] bg-[#111111] text-white shadow-lg',
  info: 'border border-[#E5E5E5] bg-white text-[#111111] shadow-lg',
};

function ToastItem({ toast, onRemove }: { toast: ToastItemData; onRemove: (id: string) => void }) {
  const Icon = icons[toast.type];
  const isError = toast.type === 'error';

  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => onRemove(toast.id), toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast, onRemove]);

  const handleUndo = () => {
    if (toast.onUndo) {
      toast.onUndo();
    }
    onRemove(toast.id);
  };

  return (
    <m.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex items-center gap-3 rounded-xl px-4 py-3 select-none',
        'w-[calc(100vw-2rem)] sm:w-auto sm:min-w-[300px] max-w-md',
        typeStyles[toast.type],
      )}
      role="alert"
    >
      <Icon size={17} className="shrink-0" />
      <div className="flex-1 min-w-0">
        <p className={cn('text-xs font-semibold leading-snug', isError ? 'text-white' : 'text-[#111111]')}>
          {toast.title}
        </p>
        {toast.description && (
          <p className={cn('text-[11px] font-medium mt-0.5 leading-snug', isError ? 'text-neutral-300' : 'text-[#737373]')}>
            {toast.description}
          </p>
        )}
      </div>

      {toast.onUndo && (
        <button
          type="button"
          onClick={handleUndo}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wide transition-colors shrink-0',
            isError ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'bg-[#111111] text-white hover:bg-[#262626]'
          )}
        >
          <Undo2 size={12} />
          <span>{toast.undoLabel || 'Undo'}</span>
        </button>
      )}

      {toast.action && !toast.onUndo && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onClick();
            onRemove(toast.id);
          }}
          className={cn(
            'rounded-full border px-3 py-1 text-[10px] font-semibold tracking-wide transition-colors shrink-0',
            isError
              ? 'border-white/30 bg-neutral-900 text-white hover:bg-white hover:text-[#111111]'
              : 'border-[#E5E5E5] bg-white text-[#111111] hover:bg-[#F5F5F5]'
          )}
        >
          {toast.action.label}
        </button>
      )}

      <button
        onClick={() => onRemove(toast.id)}
        className={cn(
          'shrink-0 rounded-full p-1 transition-colors',
          isError ? 'text-neutral-400 hover:text-white hover:bg-white/10' : 'text-[#737373] hover:text-[#111111] hover:bg-black/5'
        )}
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </m.div>
  );
}
