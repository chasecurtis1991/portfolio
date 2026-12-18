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
  onNearEnd,
  nearEnd = 1,
}: {
  src: string;
  webm?: string;
  width: number;
  height: number;
  play: boolean;
  label: string;
  className?: string;
  /** Fired once when playback reaches `nearEnd` seconds before the end (or ends). */
  onNearEnd?: () => void;
  nearEnd?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const nearEndRef = useRef(onNearEnd);
  nearEndRef.current = onNearEnd;

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // GPU path: one shader samples colour (top half) and matte (bottom half) per pixel, so even
    // 120fps playback costs almost nothing on the main thread.
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    let draw: () => void;
    let cleanupGl = () => {};
    if (gl) {
      const sh = (type: number, src: string) => {
        const o = gl.createShader(type)!;
        gl.shaderSource(o, src);
        gl.compileShader(o);
        return o;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));
      gl.attachShader(
        prog,
        sh(
          gl.FRAGMENT_SHADER,
          "precision mediump float;varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;gl_FragColor=vec4(c*a,a);}",
        ),
      );
      gl.linkProgram(prog);
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      draw = () => {
        if (video.readyState < 2) return;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      cleanupGl = () => {
        gl.deleteTexture(tex);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
      };
    } else {
      // CPU fallback
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height * 2;
      const bctx = off.getContext("2d", { willReadFrequently: true });
      if (!ctx || !bctx) return;
      draw = () => {
        if (video.readyState < 2) return;
        bctx.drawImage(video, 0, 0, width, height * 2);
        const color = bctx.getImageData(0, 0, width, height);
        const matte = bctx.getImageData(0, height, width, height).data;
        const px = color.data;
        for (let i = 3; i < px.length; i += 4) px[i] = matte[i - 3];
        ctx.putImageData(color, 0, 0);
      };
    }

    // Draw on every decoded frame where supported (matches the video's own frame rate).
    type RVFC = (cb: () => void) => number;
    const rvfc = (video as HTMLVideoElement & { requestVideoFrameCallback?: RVFC }).requestVideoFrameCallback?.bind(video);
    let raf = 0;
    let stopped = false;
    let fired = false;
    const checkEnd = () => {
      if (fired || !video.duration) return;
      if (video.ended || video.currentTime >= video.duration - nearEnd) {
        fired = true;
        nearEndRef.current?.();
      }
    };
    const loop = () => {
      if (stopped) return;
      draw();
      checkEnd();
      if (video.paused || video.ended) return;
      if (rvfc) rvfc(loop);
      else raf = requestAnimationFrame(loop);
    };
    const onPlay = () => {
      cancelAnimationFrame(raf);
      loop();
    };
    const onReady = () => { draw(); if (video.ended) checkEnd(); };
    video.addEventListener("play", onPlay);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("seeked", onReady);
    video.addEventListener("ended", onReady);
    if (video.readyState >= 2) draw();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("seeked", onReady);
      video.removeEventListener("ended", onReady);
      cleanupGl();
    };
  }, [width, height, nearEnd]);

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
