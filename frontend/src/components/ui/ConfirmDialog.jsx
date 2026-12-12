import React from 'react';
import { AlertTriangle, HelpCircle, ShieldAlert } from 'lucide-react';
import Modal from './Modal';

const VARIANT_CONFIG = {
  danger: {
    icon: <ShieldAlert size={20} />,
    iconWrap: 'bg-red-50 border-red-200 text-red-600',
    button: 'bg-red-600 hover:bg-red-700 text-white',
  },
  warning: {
    icon: <AlertTriangle size={20} />,
    iconWrap: 'bg-amber-50 border-amber-200 text-amber-600',
    button: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  primary: {
    icon: <HelpCircle size={20} />,
    iconWrap: 'bg-brand-sage-soft border-brand-mint/25 text-brand-mint-dark',
    button: 'bg-brand-mint hover:bg-brand-mint-dark text-white',
  },
};

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG.danger;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-tactile px-4 py-2.5 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-muted text-xs font-semibold disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              await onConfirm?.();
              onClose?.();
            }}
            className={`btn-tactile px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 ${cfg.button}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <div className={`size-11 rounded-xl border flex items-center justify-center shrink-0 ${cfg.iconWrap}`}>
          {cfg.icon}
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-lg text-brand-dark leading-snug">{title}</h3>
          <p className="text-sm text-brand-dark/65 mt-1.5 leading-relaxed">{message}</p>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
