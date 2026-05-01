import React from 'react';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "inline-flex items-center justify-center px-6 py-3 rounded-md font-semibold text-sm transition-all duration-200 uppercase tracking-wide";
  
  const variants = {
    primary: "bg-brand-mint text-white hover:bg-[#00a380] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,196,154,0.3)]",
    outline: "bg-transparent text-brand-dark border border-transparent hover:underline hover:bg-slate-100",
    darkOutline: "bg-white/[0.05] text-brand-mint border border-white/20 hover:bg-brand-mint hover:text-white hover:border-brand-mint"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export default Button;
