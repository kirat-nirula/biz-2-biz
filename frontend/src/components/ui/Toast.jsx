import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const iconMap = {
  success: <CheckCircle size={18} />,
  error: <XCircle size={18} />,
  warning: <AlertTriangle size={18} />,
  info: <Info size={18} />,
};

const colorMap = {
  success: 'bg-brand-mint text-white',
  error: 'bg-red-500 text-white',
  warning: 'bg-amber-500 text-white',
  info: 'bg-blue-500 text-white',
};

const Toast = ({ id, message, type = 'info', onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    requestAnimationFrame(() => setIsVisible(true));
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(), 200);
  };

  return (
    <div
      className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border border-white/20 backdrop-blur-md transition-all duration-300 ${colorMap[type]} ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
      }`}
    >
      <span className="shrink-0 opacity-90">{iconMap[type]}</span>
      <p className="text-sm font-semibold flex-1 leading-snug">{message}</p>
      <button
        onClick={handleClose}
        className="shrink-0 p-1 hover:bg-white/20 rounded-lg transition-colors opacity-70 hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default Toast;
