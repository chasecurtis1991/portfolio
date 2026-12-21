"use client";
import { useEffect, useRef } from "react";

// Stacked-alpha compositing plus the light-sweep reveal. r = scan line position from the top
// (0 hidden, 1 fully revealed), l = scan line strength.
const REVEAL_FS = `precision mediump float;
varying vec2 v;
uniform sampler2D t;
uniform float r;
uniform float l;
const vec3 ORANGE=vec3(1.,.353,.122);
void main(){
  vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;
  float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;
  float shown=smoothstep(r+.004,r-.012,v.y);
  float d=r-v.y;
  // warm light just behind the line, on the figure only
  float glow=step(0.,d)*exp(-d*28.)*l;
  vec3 col=(c+ORANGE*glow*.35)*a*shown;
  // thin scan line across the panel, feathered at both ends
  float line=exp(-pow((v.y-r)*320.,2.))*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x)*l;
  gl_FragColor=vec4(col+ORANGE*line,min(1.,a*shown+line));
}`;

/**
 * Plays a "stacked alpha" MP4 (colour on top, greyscale matte underneath) onto a canvas,
 * so the figure has a real transparent background in every browser, Safari included.
 * Plays once and holds the last frame.
 *
 * With `revealIn`, the figure stays hidden for `revealDelay` seconds after playback starts, then a
 * thin orange scan line sweeps down over `revealIn` seconds and reveals it, lighting the figure
 * just behind the line. Done in the same shader, so it costs nothing extra.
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
  revealIn = 0,
  revealDelay = 0,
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
  /** Seconds the light sweep takes (0 = no sweep, show right away). */
  revealIn?: number;
  /** Seconds after playback starts before the sweep begins. */
  revealDelay?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const nearEndRef = useRef(onNearEnd);
  nearEndRef.current = onNearEnd;

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Sweep timeline, measured from the moment playback starts.
    let t0 = 0;
    const revealState = () => {
      if (!revealIn) return { r: 2, l: 0 };
      if (!t0) return { r: 0, l: 0 };
      const p = ((performance.now() - t0) / 1000 - revealDelay) / revealIn;
      if (p <= 0) return { r: 0, l: 0 };
      if (p >= 1.25) return { r: 2, l: 0 };
      const e = p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // ease-in-out
      // line rides slightly past the bottom, then fades away
      const l = p < 1 ? Math.min(1, p * 10) : 1 - (p - 1) / 0.25;
      return { r: e * 1.02, l };
    };
    const revealLive = () => revealIn > 0 && (!t0 || (performance.now() - t0) / 1000 < revealDelay + revealIn * 1.25 + 0.05);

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
          REVEAL_FS,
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
      const uR = gl.getUniformLocation(prog, "r");
      const uL = gl.getUniformLocation(prog, "l");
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
        const { r, l } = revealState();
        gl.uniform1f(uR, r);
        gl.uniform1f(uL, l);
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
      if ((video.paused || video.ended) && !revealLive()) return;
      if (video.paused || video.ended) { raf = requestAnimationFrame(loop); return; }
      if (rvfc) rvfc(loop);
      else raf = requestAnimationFrame(loop);
    };
    const onPlay = () => {
      if (!t0) t0 = performance.now();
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
  }, [width, height, nearEnd, revealIn, revealDelay]);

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
