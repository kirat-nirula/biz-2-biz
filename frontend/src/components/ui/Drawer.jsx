import React, { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const Drawer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  headerContent,
  footer,
  children,
  widthClass = 'max-w-2xl',
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[140] flex justify-end bg-brand-navy/50 backdrop-blur-[3px] overlay-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      <div
        className={`w-full ${widthClass} h-full bg-white border-l border-brand-dark/12 flex flex-col drawer-surface`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-brand-dark/8 bg-surface-subtle flex items-start justify-between gap-4 shrink-0">
          {headerContent ? (
            <div className="flex-1 min-w-0">{headerContent}</div>
          ) : (
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="font-display font-bold text-xl text-brand-dark truncate">
                  {title}
                </h2>
              )}
              {subtitle && <p className="text-xs font-medium text-brand-dark/60 mt-1">{subtitle}</p>}
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="btn-tactile size-9 rounded-xl flex items-center justify-center text-brand-dark/50 hover:text-brand-dark hover:bg-brand-dark/6 shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto ledger-scroll px-6 py-5">
          {children}
        </div>

        {footer && (
          <div className="px-6 py-4 border-t border-brand-dark/8 bg-surface-subtle flex items-center justify-between gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default Drawer;
