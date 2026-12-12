import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  size = 'md',
  footer,
  children,
  disableBackdropClose = false,
  instant = false,
  bodyClassName = '',
  headerExtra = null,
}) => {
  const titleId = useId();
  const panelRef = useRef(null);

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
      className={`fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-brand-navy/55 backdrop-blur-[3px] ${
        instant ? '' : 'overlay-backdrop'
      }`}
      onClick={() => {
        if (!disableBackdropClose) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${SIZE_CLASSES[size] || SIZE_CLASSES.md} bg-white rounded-2xl border border-brand-dark/12 overflow-hidden max-h-[90dvh] flex flex-col ${
          instant ? 'shadow-[var(--shadow-modal)]' : 'modal-surface'
        }`}
      >
        {(title || icon) && (
          <div className="px-6 py-4 bg-surface-subtle border-b border-brand-dark/8 flex items-start justify-between gap-4 shrink-0">
            <div className="flex items-start gap-3.5 min-w-0">
              {icon && (
                <div className="size-10 rounded-xl bg-brand-sage-soft border border-brand-mint/20 flex items-center justify-center text-brand-mint-dark shrink-0 mt-0.5">
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                {title && (
                  <h2
                    id={titleId}
                    className="font-display font-bold text-lg text-brand-dark leading-snug truncate"
                  >
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-xs font-medium text-brand-dark/60 mt-0.5 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {headerExtra}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="btn-tactile size-9 rounded-xl flex items-center justify-center text-brand-dark/50 hover:text-brand-dark hover:bg-brand-dark/6"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto ledger-scroll p-6 ${bodyClassName}`}>
          {children}
        </div>

        {footer && (
          <div className="px-6 py-4 bg-surface-subtle border-t border-brand-dark/8 flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
