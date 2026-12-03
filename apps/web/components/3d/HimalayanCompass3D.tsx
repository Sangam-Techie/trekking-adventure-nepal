"use client";

import React, { useEffect, useRef, useState } from "react";

export function HimalayanCompass3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [needleAngle, setNeedleAngle] = useState(18);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Update needle angle with scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      // Mild compass needle wobble and gentle drift based on scroll
      const newAngle = 18 + Math.sin(scrollY * 0.005) * 24 + (scrollY % 360) * 0.08;
      setNeedleAngle(newAngle);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({
      x: -(y / rect.height) * 20,
      y: (x / rect.width) * 20,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-36 h-36 mx-auto sm:w-44 sm:h-44 flex items-center justify-center cursor-pointer select-none"
      style={{ perspective: "1000px" }}
    >
      {/* Dynamic 3D Housing */}
      <div
        className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Soft Depth Shadow */}
        <div
          className="absolute inset-2 rounded-full bg-slate-900/40 blur-md pointer-events-none"
          style={{ transform: "translateZ(-20px)" }}
        />

        {/* Outer Compass Housing & Dial */}
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(16,42,67,0.3)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Brass Outer Rim */}
            <linearGradient id="brassOuter" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="25%" stopColor="#FFA000" />
              <stop offset="50%" stopColor="#FFD54F" />
              <stop offset="75%" stopColor="#B26A00" />
              <stop offset="100%" stopColor="#FFCA28" />
            </linearGradient>

            {/* Inner Glacial Bezel */}
            <radialGradient id="glacialDial" cx="100" cy="100" r="85" fx="90" fy="85" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#173756" />
              <stop offset="70%" stopColor="#102A43" />
              <stop offset="100%" stopColor="#0B1D2F" />
            </radialGradient>

            {/* Needle North Crimson Gradient */}
            <linearGradient id="needleNorth" x1="100" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF5252" />
              <stop offset="40%" stopColor="#D32F2F" />
              <stop offset="100%" stopColor="#8E0000" />
            </linearGradient>

            {/* Needle South Yellow Gradient */}
            <linearGradient id="needleSouth" x1="100" y1="100" x2="100" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F57F17" />
              <stop offset="60%" stopColor="#FBC02D" />
              <stop offset="100%" stopColor="#FFF176" />
            </linearGradient>

            {/* Glass Glare */}
            <linearGradient id="glassGlare" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.0" />
              <stop offset="100%" stopColor="#00BFA5" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          {/* Outer Brass Casing */}
          <circle cx="100" cy="100" r="94" fill="url(#brassOuter)" stroke="#FFE082" strokeWidth="2" />
          <circle cx="100" cy="100" r="86" fill="#0B1D2F" stroke="#B26A00" strokeWidth="1.5" />

          {/* Dial Face */}
          <circle cx="100" cy="100" r="82" fill="url(#glacialDial)" />

          {/* Degree Ticks (360 Ticks representation) */}
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * 15 * Math.PI) / 180;
            const isMajor = i % 2 === 0;
            const r1 = isMajor ? 70 : 74;
            const r2 = 79;
            const x1 = 100 + r1 * Math.sin(angle);
            const y1 = 100 - r1 * Math.cos(angle);
            const x2 = 100 + r2 * Math.sin(angle);
            const y2 = 100 - r2 * Math.cos(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isMajor ? "#00BFA5" : "rgba(224, 242, 241, 0.4)"}
                strokeWidth={isMajor ? "1.8" : "1"}
              />
            );
          })}

          {/* Concentric Altitude Ring */}
          <circle cx="100" cy="100" r="58" fill="none" stroke="#00BFA5" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6" />
          <circle cx="100" cy="100" r="42" fill="none" stroke="#E0F2F1" strokeWidth="0.5" opacity="0.4" />

          {/* Cardinal Directions */}
          <text x="100" y="38" textAnchor="middle" fill="#D32F2F" fontSize="13" fontWeight="bold" fontFamily="sans-serif">N</text>
          <text x="100" y="172" textAnchor="middle" fill="#FBC02D" fontSize="12" fontWeight="bold" fontFamily="sans-serif">S</text>
          <text x="168" y="104" textAnchor="middle" fill="#00BFA5" fontSize="12" fontWeight="bold" fontFamily="sans-serif">E</text>
          <text x="32" y="104" textAnchor="middle" fill="#00BFA5" fontSize="12" fontWeight="bold" fontFamily="sans-serif">W</text>

          {/* Intermediate Ordinal marks */}
          <text x="144" y="60" textAnchor="middle" fill="#80CBC4" fontSize="8" fontFamily="sans-serif">NE</text>
          <text x="144" y="148" textAnchor="middle" fill="#80CBC4" fontSize="8" fontFamily="sans-serif">SE</text>
          <text x="56" y="148" textAnchor="middle" fill="#80CBC4" fontSize="8" fontFamily="sans-serif">SW</text>
          <text x="56" y="60" textAnchor="middle" fill="#80CBC4" fontSize="8" fontFamily="sans-serif">NW</text>

          {/* Rotating Magnetized Compass Needle */}
          <g transform={`rotate(${needleAngle} 100 100)`} className="transition-transform duration-300 ease-out">
            {/* Shadow of needle on dial face */}
            <polygon points="100,24 108,100 100,105 92,100" fill="rgba(0,0,0,0.4)" transform="translate(3, 4)" />
            <polygon points="100,176 108,100 100,95 92,100" fill="rgba(0,0,0,0.4)" transform="translate(3, 4)" />

            {/* North Point (Crimson with light bevel) */}
            <polygon points="100,22 108,100 100,94" fill="url(#needleNorth)" />
            <polygon points="100,22 92,100 100,94" fill="#FF8A80" />

            {/* South Point (Golden Yellow with shadow bevel) */}
            <polygon points="100,178 108,100 100,106" fill="url(#needleSouth)" />
            <polygon points="100,178 92,100 100,106" fill="#FDD835" />

            {/* Center Pivot Jewel and Brass Cap */}
            <circle cx="100" cy="100" r="10" fill="#0B1D2F" stroke="#FFA000" strokeWidth="2" />
            <circle cx="100" cy="100" r="6" fill="#00BFA5" />
            <circle cx="100" cy="100" r="2.5" fill="#E0F2F1" />
          </g>

          {/* Top Glass Lens Glare */}
          <ellipse cx="80" cy="65" rx="55" ry="35" fill="url(#glassGlare)" transform="rotate(-30 80 65)" />
        </svg>

        {/* Ambient Floating Compass Badge */}
        <div
          className="absolute -bottom-3 px-3 py-0.5 rounded-full bg-glacial text-[10px] tracking-widest uppercase font-semibold text-alpine border border-teal-300/40 shadow-md backdrop-blur-md"
          style={{ transform: "translateZ(18px)" }}
        >
          28°12′ N • 83°59′ E
        </div>
      </div>
    </div>
  );
}
