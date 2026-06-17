import React from "react";

interface ZuriLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export const ZuriLogo: React.FC<ZuriLogoProps> = ({
  className = "",
  showText = true,
  size = "md",
}) => {
  const dimensions = {
    sm: { icon: "h-8 w-8", text: "text-lg" },
    md: { icon: "h-11 w-11", text: "text-2xl" },
    lg: { icon: "h-16 w-16", text: "text-3xl" },
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`} id="zuri_logo_wrapper">
      {/* Premium Logistics Icon */}
      <div className={`relative flex items-center justify-center ${dimensions[size].icon}`} id="zuri_logo_icon_box">
        {/* Glow background */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#E53935] to-[#1565C0] rounded-xl blur-md opacity-25" />
        
        {/* Main Icon */}
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-full h-full drop-shadow-md"
        >
          {/* Outer circle layout */}
          <rect x="5" y="5" width="90" height="90" rx="24" fill="white" stroke="#1565C0" strokeWidth="2.5" />
          <rect x="8" y="8" width="84" height="84" rx="21" fill="url(#bgGrad)" />
          
          {/* Dynamic Cargo/Wing/Globe paths */}
          <path
            d="M25 40C25 40 45 30 75 35"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.3"
          />
          <path
            d="M20 50C20 50 45 42 80 50"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.3"
          />
          <path
            d="M25 60C25 60 45 54 75 65"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.3"
          />
          
          {/* Stylized 'Z' with shipping arrow and box profile */}
          <path
            d="M32 30H68C72 30 74 34 71 37L39 63"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M39 63L31 63"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M38 70H68C72 70 75 66 75 62"
            stroke="#E53935"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Supersonic Cargo Arrow Overlay */}
          <path
            d="M60 25L78 40L60 55"
            stroke="#E53935"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <defs>
            <linearGradient id="bgGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1565C0" />
              <stop stopColor="#0B2F64" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Main Logo Text */}
      {showText && (
        <div className="flex flex-col select-none" id="zuri_logo_text">
          <span className={`${dimensions[size].text} font-bold font-sans tracking-tight leading-none text-slate-800 flex items-center`}>
            ZURI<span className="text-[#E53935] ml-1">LOGISTICS</span>
          </span>
          <span className="text-[10px] font-mono tracking-widest text-[#1565C0] font-semibold mt-0.5 leading-none uppercase">
            Economy Cargo Express
          </span>
        </div>
      )}
    </div>
  );
};
