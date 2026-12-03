"use client";

import React, { useRef, useState } from "react";

export function HimalayanMapPin3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Mild perspective tilt
    setRotate({
      x: -(y / rect.height) * 22,
      y: (x / rect.width) * 22,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-28 h-28 mx-auto flex items-center justify-center cursor-pointer select-none"
      style={{ perspective: "800px" }}
    >
      {/* Dynamic 3D Pin Container */}
      <div
        className="relative flex items-center justify-center transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) translateY(${isHovered ? "-8px" : "-3px"})`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Animated Topographic Pulse Ring (Phewa Lake Contour) */}
        <div
          className="absolute -bottom-2 w-20 h-10 rounded-full border border-teal-400/40 opacity-70 animate-ping"
          style={{ transform: "rotateX(70deg) translateZ(-10px)", animationDuration: "3s" }}
        />
        <div
          className="absolute -bottom-2 w-16 h-8 rounded-full bg-teal-500/15 border border-teal-300/60 shadow-lg"
          style={{ transform: "rotateX(70deg) translateZ(-8px)" }}
        />
        {/* Dynamic Cast Shadow */}
        <div
          className="absolute -bottom-2 w-12 h-6 rounded-full bg-slate-900/35 blur-sm transition-all duration-300"
          style={{
            transform: `rotateX(70deg) translateZ(-6px) scale(${isHovered ? 0.85 : 1})`,
            opacity: isHovered ? 0.3 : 0.5,
          }}
        />

        {/* 3D Pin Body */}
        <svg
          viewBox="0 0 100 130"
          className="w-20 h-24 filter drop-shadow-[0_12px_18px_rgba(16,42,67,0.35)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Main Pin Metallic Gradient */}
            <linearGradient id="pinBodyGrad" x1="15" y1="10" x2="85" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26A69A" />
              <stop offset="35%" stopColor="#00BFA5" />
              <stop offset="70%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#004D40" />
            </linearGradient>

            {/* Specular Bevel Highlight */}
            <linearGradient id="pinEdgeBevel" x1="0" y1="0" x2="100" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2F1" stopOpacity="0.8" />
              <stop offset="40%" stopColor="#B2DFDB" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#004D40" stopOpacity="0.9" />
            </linearGradient>

            {/* Jewel Disc Gradient */}
            <radialGradient id="pinJewel" cx="50" cy="50" r="32" fx="42" fy="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2F1" />
              <stop offset="30%" stopColor="#80CBC4" />
              <stop offset="70%" stopColor="#102A43" />
              <stop offset="100%" stopColor="#0B1D2F" />
            </radialGradient>

            {/* Golden Star Accent */}
            <linearGradient id="starGold" x1="40" y1="35" x2="60" y2="65" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF9C4" />
              <stop offset="50%" stopColor="#FBC02D" />
              <stop offset="100%" stopColor="#F57F17" />
            </linearGradient>
          </defs>

          {/* Pin Outer Path with Bevel */}
          <path
            d="M 50 124 C 47 114 20 74 20 48 A 30 30 0 1 1 80 48 C 80 74 53 114 50 124 Z"
            fill="url(#pinBodyGrad)"
            stroke="url(#pinEdgeBevel)"
            strokeWidth="2.5"
          />

          {/* Left-edge 3D light reflection */}
          <path
            d="M 32 25 C 24 33 22 43 23 54 C 24 64 35 88 47 110 C 42 98 28 72 26 52 C 25 38 31 29 32 25 Z"
            fill="#E0F2F1"
            opacity="0.35"
          />

          {/* Recessed Concentric Jewel Ring */}
          <circle cx="50" cy="48" r="22" fill="url(#pinJewel)" stroke="#E0F2F1" strokeWidth="1.5" />
          <circle cx="50" cy="48" r="18" fill="none" stroke="#80CBC4" strokeWidth="0.8" strokeDasharray="2 2" />

          {/* Iconic Mountain Peak Silhouette inside Pin */}
          <path
            d="M 50 36 L 59 56 L 53 54 L 50 49 L 47 54 L 41 56 Z"
            fill="url(#starGold)"
            stroke="#FFF9C4"
            strokeWidth="0.5"
          />
          {/* Snowcap reflection */}
          <polygon points="50,36 54,44 50,42 46,44" fill="#FFFFFF" opacity="0.9" />

          {/* Compass center jewel bead */}
          <circle cx="50" cy="48" r="2.2" fill="#D32F2F" />
        </svg>

        {/* Floating Altitude Tag Badge */}
        <div
          className="absolute -top-3 right-0 px-2 py-0.5 rounded-full bg-glacial text-[10px] font-sans font-semibold text-alpine border border-teal-300/40 shadow-md backdrop-blur-md"
          style={{ transform: "translateZ(15px)" }}
        >
          822m
        </div>
      </div>
    </div>
  );
}
