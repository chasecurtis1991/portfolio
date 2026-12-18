"use client";
import { useEffect, useRef } from "react";

/**
 * Plays a "stacked alpha" MP4 (colour on top, greyscale matte underneath) onto a canvas,
 * so the figure has a real transparent background in every browser, Safari included.
 * Plays once and holds the last frame.
 */
export function AlphaVideo({
  src,
  webm,
  width,
  height,
  play,
  label,
  className,
}: {
  src: string;
  webm?: string;
  width: number;
  height: number;
  play: boolean;
  label: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const buf = document.createElement("canvas");
    buf.width = width;
    buf.height = height * 2;
    const bctx = buf.getContext("2d", { willReadFrequently: true });
    if (!ctx || !bctx) return;

    let raf = 0;
    const draw = () => {
      if (video.readyState < 2) return;
      bctx.drawImage(video, 0, 0, width, height * 2);
      const color = bctx.getImageData(0, 0, width, height);
      const matte = bctx.getImageData(0, height, width, height).data;
      const px = color.data;
      for (let i = 3; i < px.length; i += 4) px[i] = matte[i - 3];
      ctx.putImageData(color, 0, 0);
    };
    const loop = () => {
      draw();
      if (!video.paused && !video.ended) raf = requestAnimationFrame(loop);
    };
    const onPlay = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const onReady = () => draw();
    video.addEventListener("play", onPlay);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("seeked", onReady);
    video.addEventListener("ended", onReady);
    if (video.readyState >= 2) draw();
    return () => {
      cancelAnimationFrame(raf);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("seeked", onReady);
      video.removeEventListener("ended", onReady);
    };
  }, [width, height]);

  useEffect(() => {
    const video = videoRef.current;
    if (play && video) video.play().catch(() => {});
  }, [play]);

  return (
    <>
      <video ref={videoRef} muted playsInline preload="auto" aria-hidden className="hidden">
        {webm && <source src={webm} type="video/webm" />}
        <source src={src} type="video/mp4" />
      </video>
      <canvas ref={canvasRef} width={width} height={height} role="img" aria-label={label} className={className} />
    </>
  );
}
