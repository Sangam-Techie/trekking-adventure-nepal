"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  baseAlpha: number;
  pulseSpeed: number;
  pulsePhase: number;
  layer: number; // 0 = distant mist, 1 = midground, 2 = foreground mote
}

export function AtmosphericMotes() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Respect reduced motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Create high-altitude motes
    const particleCount = Math.min(48, Math.floor((width * height) / 25000));
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const layer = Math.random() < 0.5 ? 0 : Math.random() < 0.8 ? 1 : 2;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: layer === 0 ? Math.random() * 1.5 + 0.8 : layer === 1 ? Math.random() * 2 + 1.2 : Math.random() * 3 + 1.8,
        vx: (Math.random() - 0.5) * (layer === 0 ? 0.15 : 0.35),
        vy: -Math.random() * (layer === 0 ? 0.2 : layer === 1 ? 0.35 : 0.5) - 0.08, // slow upward thermal drift
        alpha: Math.random() * 0.4 + 0.15,
        baseAlpha: Math.random() * 0.35 + 0.15,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        pulsePhase: Math.random() * Math.PI * 2,
        layer,
      });
    }

    let lightRayAngle = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Render subtle drifting Himalayan light rays
      lightRayAngle += 0.003;
      const rayGradient = ctx.createLinearGradient(
        width * 0.1 + Math.sin(lightRayAngle) * 60,
        0,
        width * 0.6 + Math.cos(lightRayAngle) * 80,
        height
      );
      rayGradient.addColorStop(0, "rgba(224, 242, 241, 0.12)");
      rayGradient.addColorStop(0.35, "rgba(200, 230, 201, 0.08)");
      rayGradient.addColorStop(0.7, "rgba(0, 191, 165, 0.04)");
      rayGradient.addColorStop(1, "rgba(224, 242, 241, 0)");

      ctx.fillStyle = rayGradient;
      ctx.beginPath();
      ctx.moveTo(width * 0.05, 0);
      ctx.lineTo(width * 0.45, 0);
      ctx.lineTo(width * 0.85, height);
      ctx.lineTo(width * 0.25, height);
      ctx.closePath();
      ctx.fill();

      // Second light beam
      const rayGradient2 = ctx.createLinearGradient(
        width * 0.6 + Math.cos(lightRayAngle * 0.8) * 40,
        0,
        width * 0.95,
        height
      );
      rayGradient2.addColorStop(0, "rgba(200, 230, 201, 0.09)");
      rayGradient2.addColorStop(0.5, "rgba(224, 242, 241, 0.05)");
      rayGradient2.addColorStop(1, "rgba(0, 191, 165, 0)");

      ctx.fillStyle = rayGradient2;
      ctx.beginPath();
      ctx.moveTo(width * 0.55, 0);
      ctx.lineTo(width * 0.85, 0);
      ctx.lineTo(width * 1.1, height);
      ctx.lineTo(width * 0.7, height);
      ctx.closePath();
      ctx.fill();

      // Render drifting dust motes & ice crystals
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulsePhase += p.pulseSpeed;

        // Wrap around boundaries
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        const currentAlpha = p.baseAlpha + Math.sin(p.pulsePhase) * 0.12;

        const radial = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.5);
        if (p.layer === 2) {
          // Foreground: sun-kissed turquoise/alpine sparkle
          radial.addColorStop(0, `rgba(0, 191, 165, ${Math.max(0, currentAlpha)})`);
          radial.addColorStop(0.4, `rgba(224, 242, 241, ${Math.max(0, currentAlpha * 0.6)})`);
          radial.addColorStop(1, "rgba(224, 242, 241, 0)");
        } else if (p.layer === 1) {
          // Midground: soft icy mist crystal
          radial.addColorStop(0, `rgba(200, 230, 201, ${Math.max(0, currentAlpha)})`);
          radial.addColorStop(0.5, `rgba(224, 242, 241, ${Math.max(0, currentAlpha * 0.4)})`);
          radial.addColorStop(1, "rgba(200, 230, 201, 0)");
        } else {
          // Distant: soft alpine blue haze mote
          radial.addColorStop(0, `rgba(224, 242, 241, ${Math.max(0, currentAlpha * 0.7)})`);
          radial.addColorStop(1, "rgba(224, 242, 241, 0)");
        }

        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-75 mix-blend-screen"
    />
  );
}
