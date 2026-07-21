"use client";

import { useEffect, useRef } from "react";

/**
 * Lightweight 2D-canvas film-grain loop.
 * Approximates the WebGL grain/noise background used behind the reel and
 * footer sections — not a pixel-exact shader port, just the same visual idea.
 */
export default function GrainCanvas({ className = "", opacity = 0.06 }: { className?: string; opacity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let raf = 0;
    let frame = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.floor(rect.width * dpr);
      height = Math.floor(rect.height * dpr);
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener("resize", resize);

    const tileSize = 96;
    const noiseTile = document.createElement("canvas");
    noiseTile.width = tileSize;
    noiseTile.height = tileSize;
    const noiseCtx = noiseTile.getContext("2d")!;

    const drawNoise = () => {
      const imageData = noiseCtx.createImageData(tileSize, tileSize);
      const buffer = imageData.data;
      for (let i = 0; i < buffer.length; i += 4) {
        const v = Math.random() * 255;
        buffer[i] = v;
        buffer[i + 1] = v;
        buffer[i + 2] = v;
        buffer[i + 3] = 255;
      }
      noiseCtx.putImageData(imageData, 0, 0);
    };

    const render = () => {
      frame++;
      if (frame % 2 === 0) {
        drawNoise();
      }
      ctx.clearRect(0, 0, width, height);
      const pattern = ctx.createPattern(noiseTile, "repeat");
      if (pattern) {
        ctx.globalAlpha = opacity;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      }
      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [opacity]);

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 h-full w-full mix-blend-overlay ${className}`} />;
}
