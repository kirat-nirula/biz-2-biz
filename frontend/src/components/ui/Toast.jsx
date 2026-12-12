import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const STYLE_MAP = {
  success: {
    icon: <CheckCircle2 size={17} className="text-brand-mint-bright" />,
    ring: 'border-brand-mint/30',
  },
  error: {
    icon: <XCircle size={17} className="text-red-400" />,
    ring: 'border-red-400/35',
  },
  warning: {
    icon: <AlertTriangle size={17} className="text-amber-400" />,
    ring: 'border-amber-400/35',
  },
  info: {
    icon: <Info size={17} className="text-sky-400" />,
    ring: 'border-sky-400/35',
  },
};

const Toast = ({ message, type = 'info', onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const cfg = STYLE_MAP[type] || STYLE_MAP.info;

  useEffect(() => {
    const id = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose?.(), 180);
  };

  return (
    <div
      role="status"
      style={{
        transition: 'transform 260ms var(--ease-out), opacity 220ms var(--ease-out)',
      }}
      className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-brand-navy text-white border ${cfg.ring} shadow-[0_18px_40px_-12px_rgba(9,30,46,0.4)] ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
    >
      <span className="shrink-0">{cfg.icon}</span>
      <p className="text-xs sm:text-sm font-medium flex-1 leading-snug text-white/95">{message}</p>
      <button
        type="button"
        onClick={handleClose}
        aria-label="Dismiss notification"
        className="shrink-0 p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default Toast;
