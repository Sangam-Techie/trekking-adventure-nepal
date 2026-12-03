"use client";

import React, { useEffect, useRef, useState } from "react";

export function HimalayanPrayerWheel3D() {
  const [spinAngle, setSpinAngle] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const delta = scrollY - lastScrollY.current;
      lastScrollY.current = scrollY;
      // Clockwise spin linked to scrolling down the itinerary
      setSpinAngle((prev) => (prev + delta * 0.45) % 360);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Continuous subtle idle rotation when hovered
  useEffect(() => {
    if (!isHovered) return;
    const interval = setInterval(() => {
      setSpinAngle((prev) => (prev + 1.2) % 360);
    }, 16);
    return () => clearInterval(interval);
  }, [isHovered]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative flex flex-col items-center justify-center p-4 my-6 rounded-2xl bg-gradient-to-b from-alpine-50/70 to-icy-100/60 border border-white/60 shadow-horizon backdrop-blur-md max-w-xs mx-auto group cursor-pointer"
      title="Spin clockwise for auspicious trail blessings"
    >
      {/* Top Banner Tag */}
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-glacial text-alpine text-[11px] font-sans font-semibold tracking-wider uppercase mb-3 shadow-sm border border-teal-300/30">
        <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
        <span>Tibetan Mani Prayer Wheel</span>
      </div>

      {/* 3D Wheel Stage */}
      <div
        className="relative w-36 h-48 flex items-center justify-center"
        style={{ perspective: "800px" }}
      >
        <svg
          viewBox="0 0 160 220"
          className="w-full h-full filter drop-shadow-[0_12px_20px_rgba(16,42,67,0.25)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Aged Copper/Brass Drum Cylinder */}
            <linearGradient id="drumBrass" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8D5B28" />
              <stop offset="20%" stopColor="#D4A359" />
              <stop offset="45%" stopColor="#FFF2B2" />
              <stop offset="70%" stopColor="#D4A359" />
              <stop offset="100%" stopColor="#6D3D14" />
            </linearGradient>

            {/* Lotus Cap & Base Gold */}
            <linearGradient id="lotusGold" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B27B17" />
              <stop offset="30%" stopColor="#FBC02D" />
              <stop offset="60%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#8C5C09" />
            </linearGradient>

            {/* Wooden Handle Gradient */}
            <linearGradient id="woodHandle" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3E2723" />
              <stop offset="40%" stopColor="#6D4C41" />
              <stop offset="70%" stopColor="#8D6E63" />
              <stop offset="100%" stopColor="#2E1C18" />
            </linearGradient>

            {/* Jewel Finial */}
            <radialGradient id="stupaJewel" cx="80" cy="20" r="10" fx="78" fy="18" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#80CBC4" />
              <stop offset="50%" stopColor="#00BFA5" />
              <stop offset="100%" stopColor="#004D40" />
            </radialGradient>
          </defs>

          {/* Stupa Finial Top Jewel */}
          <ellipse cx="80" cy="18" rx="7" ry="9" fill="url(#stupaJewel)" stroke="#FFE082" strokeWidth="1" />
          <polygon points="80,5 83,14 77,14" fill="#FBC02D" />

          {/* Spindle Rod (Top extension) */}
          <rect x="78" y="24" width="4" height="16" fill="url(#lotusGold)" />

          {/* Lotus Top Cap (Conical tiered lid) */}
          <path
            d="M 50 44 C 50 36 110 36 110 44 L 118 52 C 118 56 42 56 42 52 Z"
            fill="url(#lotusGold)"
            stroke="#6D3D14"
            strokeWidth="0.8"
          />

          {/* Main Embossed Drum Body (Mani Khorlo Cylinder) */}
          <rect
            x="40"
            y="52"
            width="80"
            height="90"
            rx="4"
            fill="url(#drumBrass)"
            stroke="#6D3D14"
            strokeWidth="1.2"
          />

          {/* Lotus Filigree Relief Bands */}
          <rect x="40" y="56" width="80" height="7" fill="url(#lotusGold)" opacity="0.9" />
          <rect x="40" y="131" width="80" height="7" fill="url(#lotusGold)" opacity="0.9" />

          {/* Sacred Mantra "Om Mani Padme Hum" moving horizontally as wheel spins */}
          <g clipPath="url(#drumClip)">
            <clipPath id="drumClip">
              <rect x="40" y="65" width="80" height="64" />
            </clipPath>

            {/* Moving Mantra Ribbon */}
            <g transform={`translate(${-((spinAngle * 1.5) % 180)} 0)`}>
              {/* Repeated mantra strip */}
              {[0, 180, 360].map((offset) => (
                <g key={offset} transform={`translate(${offset} 0)`}>
                  {/* Embossed Sanskrit/Tibetan Glyphs */}
                  <text
                    x="50"
                    y="102"
                    fill="#3E1E00"
                    fontSize="18"
                    fontWeight="bold"
                    letterSpacing="3"
                    fontFamily="serif"
                    opacity="0.85"
                  >
                    ॐ मणि पद्मे हूँ
                  </text>
                  <circle cx="45" cy="98" r="2.5" fill="#D32F2F" />
                  <circle cx="165" cy="98" r="2.5" fill="#00BFA5" />
                </g>
              ))}
            </g>
          </g>

          {/* Cylinder Highlight reflection */}
          <rect x="58" y="52" width="12" height="90" fill="#FFFFFF" opacity="0.22" />

          {/* Lotus Bottom Base Cap */}
          <path
            d="M 42 142 C 42 138 118 138 118 142 L 108 152 C 108 158 52 158 52 152 Z"
            fill="url(#lotusGold)"
            stroke="#6D3D14"
            strokeWidth="0.8"
          />

          {/* Bottom Brass Ferrule */}
          <rect x="74" y="152" width="12" height="8" rx="2" fill="url(#lotusGold)" />

          {/* Carved Himalayan Hardwood Handle */}
          <path
            d="M 76 160 L 76 210 C 76 215 84 215 84 210 L 84 160 Z"
            fill="url(#woodHandle)"
            stroke="#2E1C18"
            strokeWidth="1"
          />
          {/* Handle Grip Ribs */}
          <line x1="76" y1="175" x2="84" y2="175" stroke="#FFE082" strokeWidth="1" opacity="0.6" />
          <line x1="76" y1="188" x2="84" y2="188" stroke="#FFE082" strokeWidth="1" opacity="0.6" />
          <line x1="76" y1="200" x2="84" y2="200" stroke="#FFE082" strokeWidth="1" opacity="0.6" />

          {/* Flying Weighted Brass Ball on Cord (Dynamically swings out with spin) */}
          <g>
            {/* Cord from side of drum */}
            <path
              d={`M 120 96 Q ${135 + Math.sin((spinAngle * Math.PI) / 90) * 10} ${
                96 + Math.cos((spinAngle * Math.PI) / 90) * 8
              } ${145 + Math.sin((spinAngle * Math.PI) / 90) * 8} 96`}
              stroke="#D4A359"
              strokeWidth="1.5"
              fill="none"
            />
            {/* Brass Weight Ball */}
            <circle
              cx={145 + Math.sin((spinAngle * Math.PI) / 90) * 8}
              cy="96"
              r="6.5"
              fill="url(#lotusGold)"
              stroke="#5D3A09"
              strokeWidth="1"
            />
            <circle
              cx={143 + Math.sin((spinAngle * Math.PI) / 90) * 8}
              cy="94"
              r="2"
              fill="#FFF9C4"
              opacity="0.8"
            />
          </g>
        </svg>
      </div>

      {/* Caption & Scroll Tip */}
      <div className="text-center mt-2 space-y-0.5">
        <p className="font-serif text-sm font-semibold text-glacial">
          Scroll to Turn the Prayer Wheel
        </p>
        <p className="text-[11px] text-glacial/75 font-sans leading-tight">
          Each clockwise rotation releases trail merit & peaceful passage.
        </p>
      </div>
    </div>
  );
}
