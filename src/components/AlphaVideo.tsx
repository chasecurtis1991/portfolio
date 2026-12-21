"use client";
import { useEffect, useRef } from "react";

// Stacked-alpha compositing plus the glitch-in. g = glitch strength (0 clean, 1 heavy),
// o = overall visibility, tm = time in seconds for the random slices.
const GLITCH_FS = `precision mediump float;
varying vec2 v;
uniform sampler2D t;
uniform float g;
uniform float tm;
uniform float o;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
vec4 px(vec2 uv){
  float inside=step(0.,uv.x)*step(uv.x,1.);
  vec3 c=texture2D(t,vec2(uv.x,uv.y*.5)).rgb;
  float a=texture2D(t,vec2(uv.x,.5+uv.y*.5)).r*inside;
  return vec4(c,a);
}
void main(){
  vec2 uv=v;
  float frame=floor(tm*24.);
  float rows=mix(18.,46.,h(frame*.37));
  float band=floor(uv.y*rows);
  float r=h(band+frame*7.13);
  float shift=(r-.5)*.22*g*step(.62-g*.35,h(band*3.1+frame));
  uv.x+=shift+(h(floor(uv.y*240.)+frame)-.5)*.012*g;
  float sp=.025*g;
  vec4 cr=px(uv+vec2(sp,0.)),cg=px(uv),cb=px(uv-vec2(sp,0.));
  vec3 col=vec3(cr.r*cr.a,cg.g*cg.a,cb.b*cb.a);
  float a=max(cg.a,max(cr.a,cb.a)*min(1.,g*3.));
  float drop=step(h(band*1.7+frame*3.3),g*.55);
  float scan=1.-.3*g*step(.5,fract(uv.y*180.+tm*40.));
  a*=(1.-drop)*o;
  col*=(1.-drop)*o*scan;
  gl_FragColor=vec4(col,a);
}`;

/**
 * Plays a "stacked alpha" MP4 (colour on top, greyscale matte underneath) onto a canvas,
 * so the figure has a real transparent background in every browser, Safari included.
 * Plays once and holds the last frame.
 *
 * With `glitchIn`, the figure stays hidden for `glitchDelay` seconds after playback starts, then
 * glitches into view: sliced rows jump sideways, the colour channels split, rows drop out and
 * scanlines flicker, settling to a clean picture over `glitchIn` seconds (plus one small
 * aftershock). Done in the same shader, so it costs nothing extra.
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
  glitchIn = 0,
  glitchDelay = 0,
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
  /** Seconds the glitch-in takes once the figure appears (0 = no glitch, show right away). */
  glitchIn?: number;
  /** Seconds after playback starts before the figure glitches in. */
  glitchDelay?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const nearEndRef = useRef(onNearEnd);
  nearEndRef.current = onNearEnd;

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Glitch timeline, measured from the moment playback starts.
    let t0 = 0;
    const glitchState = () => {
      if (!glitchIn) return { g: 0, o: 1 };
      if (!t0) return { g: 1, o: 0 };
      const t = (performance.now() - t0) / 1000 - glitchDelay;
      if (t < 0) return { g: 1, o: 0 };
      if (t < glitchIn) {
        const p = t / glitchIn;
        // decays overall, with hard flickers between strong and calm frames
        const flick = Math.sin(t * 61) > 0.2 ? 1 : 0.45;
        return { g: Math.pow(1 - p, 1.4) * flick + 0.04, o: 1 };
      }
      const after = t - glitchIn - 0.45; // one short aftershock
      if (after > 0 && after < 0.14) return { g: 0.35, o: 1 };
      return { g: 0, o: 1 };
    };
    const glitchLive = () => glitchIn > 0 && (!t0 || (performance.now() - t0) / 1000 < glitchDelay + glitchIn + 0.7);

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
          GLITCH_FS,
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
      const uG = gl.getUniformLocation(prog, "g");
      const uT = gl.getUniformLocation(prog, "tm");
      const uO = gl.getUniformLocation(prog, "o");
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
        const { g, o } = glitchState();
        gl.uniform1f(uG, g);
        gl.uniform1f(uO, o);
        gl.uniform1f(uT, (performance.now() / 1000) % 1000);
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
      if ((video.paused || video.ended) && !glitchLive()) return;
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
  }, [width, height, nearEnd, glitchIn, glitchDelay]);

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
