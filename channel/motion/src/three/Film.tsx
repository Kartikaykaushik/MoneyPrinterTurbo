// Film-like rendering: every video frame is the average of many exposures. Between exposures the camera moves inside
// its lens (depth of field) and by less than a pixel (clean edges), the sun moves inside its disc (soft shadows), a
// sky light visits another direction (ambient occlusion) and stones refract another colour of light (smooth fire).
import React, {useEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';

/** Colour of light being traced in the current exposure, 0 (red) to 1 (blue). Shared by every gem material. */
export const wave = {value: 0.5};
const halton = (i: number, b: number) => { let f = 1, r = 0; for (let k = i; k > 0; k = Math.floor(k / b)) { f /= b; r += f * (k % b); } return r; };
const quad = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const STRIPS = 4, px = new Uint16Array(4);

export type Backdrop = {inner: string; outer: string; center?: [number, number]};

export const Film: React.FC<{
  n: number; bg: Backdrop; focus: THREE.Vector3; aperture: number; sun: THREE.Vector3; sunSize: number;
  sunRef: React.RefObject<THREE.DirectionalLight>; skyRef: React.RefObject<THREE.DirectionalLight>; seed: number; onFirst: () => void;
}> = ({n, bg, focus, aperture, sun, sunSize, sunRef, skyRef, seed, onFirst}) => {
  const {gl, scene, camera} = useThree();
  const kit = useMemo(() => {
    const size = gl.getDrawingBufferSize(new THREE.Vector2());
    const target = (w: number, h: number, depth: boolean) => new THREE.WebGLRenderTarget(Math.round(w), Math.round(h), {type: THREE.HalfFloatType, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter});
    const flat = {depthTest: false, depthWrite: false, toneMapped: false};
    const add = new FullScreenQuad(new THREE.ShaderMaterial({...flat, transparent: true, vertexShader: quad, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      uniforms: {t: {value: null}, w: {value: 1}}, fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform float w; void main(){ gl_FragColor = min(texture2D(t, v), vec4(24.)) * w; }'}));
    const bright = new FullScreenQuad(new THREE.ShaderMaterial({...flat, vertexShader: quad, uniforms: {t: {value: null}},
      fragmentShader: 'varying vec2 v; uniform sampler2D t; void main(){ vec3 c = texture2D(t, v).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1., 2.2, l), 1.); }'}));
    const blur = new FullScreenQuad(new THREE.ShaderMaterial({...flat, vertexShader: quad, uniforms: {t: {value: null}, d: {value: new THREE.Vector2()}},
      fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = vec3(0.); float s = 0.; for (int i = -9; i <= 9; i++) { float w = exp(-float(i * i) / 32.); c += texture2D(t, v + d * float(i)).rgb * w; s += w; } gl_FragColor = vec4(c / s, 1.); }'}));
    const out = new FullScreenQuad(new THREE.ShaderMaterial({...flat, vertexShader: quad, uniforms: {t: {value: null}, b: {value: null}, inner: {value: new THREE.Color()}, outer: {value: new THREE.Color()}, c: {value: new THREE.Vector2()}, seed: {value: 0}},
      fragmentShader: `varying vec2 v; uniform sampler2D t; uniform sampler2D b; uniform vec3 inner; uniform vec3 outer; uniform vec2 c; uniform float seed;
      // Khronos PBR Neutral: keeps object colours true and rolls off only the highlights.
      vec3 neutral(vec3 k){ float s = .8 - .04, d = .15; float x = min(k.r, min(k.g, k.b)); float o = x < .08 ? x - 6.25 * x * x : .04; k -= o; float p = max(k.r, max(k.g, k.b)); if (p < s) return k;
        float q = 1. - s; float np = 1. - q * q / (p + q - s); k *= np / p; float g = 1. - 1. / (d * (p - np) + 1.); return mix(k, vec3(np), g); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
      void main(){ vec4 a = texture2D(t, v); vec2 q = (v - c) * vec2(1.25, 1.); vec3 g = mix(inner, outer, smoothstep(0., .85, length(q)));
        vec3 k = neutral(a.rgb + texture2D(b, v).rgb * .16) + g * clamp(1. - a.a, 0., 1.);
        k = mix(k * 12.92, 1.055 * pow(max(k, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, k));
        gl_FragColor = vec4(k + (h(gl_FragCoord.xy) - .5) * .012, 1.); }`}));
    return {one: Object.assign(target(size.x, size.y, true), {}), sum: target(size.x, size.y, false), a: target(size.x / 4, size.y / 4, false), b: target(size.x / 4, size.y / 4, false), add, bright, blur, out, size};
  }, [gl]);
  useEffect(() => () => { for (const k of ['one', 'sum', 'a', 'b'] as const) kit[k].dispose(); }, [kit]);

  const draw = () => {
    const cam = camera as THREE.PerspectiveCamera, {size} = kit;
    const home = cam.position.clone(), dir = focus.clone().sub(home).normalize(), quat = cam.quaternion.clone();
    const dist = Math.max(0.1, focus.clone().sub(home).dot(new THREE.Vector3(0, 0, -1).applyQuaternion(quat)));
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(quat), up = new THREE.Vector3(0, 1, 0).applyQuaternion(quat);
    void dir;
    const mat = (q: FullScreenQuad) => q.material as THREE.ShaderMaterial;
    const autoClear = gl.autoClear; gl.autoClear = true;
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(kit.sum); gl.clear();
    const base = cam.projectionMatrix.clone(), f = base.elements[5], fx = base.elements[0];
    for (let i = 0; i < n; i++) {
      const u = (k: number) => halton(i + 1, k);
      const r = aperture * Math.sqrt(u(5)), th = u(7) * Math.PI * 2, lx = r * Math.cos(th), ly = r * Math.sin(th);
      cam.position.copy(home).addScaledVector(right, lx).addScaledVector(up, ly); cam.updateMatrixWorld();
      // Sheared projection: points at the focus distance stay put while the camera slides across its lens.
      cam.projectionMatrix.copy(base);
      cam.projectionMatrix.elements[8] = base.elements[8] - (lx / dist) * fx + (2 * (u(2) - 0.5)) / size.x;
      cam.projectionMatrix.elements[9] = base.elements[9] - (ly / dist) * f + (2 * (u(3) - 0.5)) / size.y;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      wave.value = (i + 0.5) / n;
      if (sunRef.current) { const a = u(3) * Math.PI * 2, s = sunSize * Math.sqrt(u(2)); sunRef.current.position.set(sun.x + s * Math.cos(a), sun.y + s * 0.3 * Math.sin(a * 2), sun.z + s * Math.sin(a)); }
      if (skyRef.current) { const a = (i * 2.399963) % (Math.PI * 2), c = Math.sqrt(1 - (i + 0.5) / n * 0.92), s = Math.sqrt(1 - c * c); skyRef.current.position.set(12 * s * Math.cos(a) + focus.x, 12 * c + focus.y, 12 * s * Math.sin(a) + focus.z); skyRef.current.target.position.copy(focus); skyRef.current.target.updateMatrixWorld(); }
      // Drawn in strips, waiting for each: macOS kills the GPU process when one job (a close-up stone at 4K) takes too long.
      // Reading a pixel is the only real wait, because Chrome treats finish() as flush().
      kit.one.scissorTest = true;
      for (let k = 0; k < STRIPS; k++) {
        const y = Math.floor(size.y * k / STRIPS);
        kit.one.scissor.set(0, y, size.x, Math.floor(size.y * (k + 1) / STRIPS) - y);
        gl.shadowMap.autoUpdate = k === 0; // the shadows are the same for every strip
        gl.setRenderTarget(kit.one); gl.render(scene, cam);
        gl.readRenderTargetPixels(kit.one, 0, 0, 1, 1, px);
      }
      gl.shadowMap.autoUpdate = true;
      gl.autoClear = false;
      mat(kit.add).uniforms.t.value = kit.one.texture; mat(kit.add).uniforms.w.value = 1 / n;
      gl.setRenderTarget(kit.sum); kit.add.render(gl);
      gl.autoClear = true;
    }
    cam.position.copy(home); cam.projectionMatrix.copy(base); cam.projectionMatrixInverse.copy(base).invert(); cam.updateMatrixWorld();
    const pass = (q: FullScreenQuad, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget) => { mat(q).uniforms.t.value = from.texture; gl.setRenderTarget(to); q.render(gl); };
    pass(kit.bright, kit.sum, kit.a);
    for (const k of [1, 2.4]) { // two widths, so highlights glow softly
      mat(kit.blur).uniforms.d.value.set(k / kit.a.width, 0); pass(kit.blur, kit.a, kit.b);
      mat(kit.blur).uniforms.d.value.set(0, k / kit.a.height); pass(kit.blur, kit.b, kit.a);
    }
    const o = mat(kit.out).uniforms;
    o.t.value = kit.sum.texture; o.b.value = kit.a.texture; o.inner.value.set(bg.inner); o.outer.value.set(bg.outer); o.seed.value = seed;
    o.c.value.set(bg.center?.[0] ?? 0.5, bg.center?.[1] ?? 0.6);
    gl.setRenderTarget(null); kit.out.render(gl); gl.autoClear = autoClear;
  };
  useFrame(draw, 1);
  useEffect(() => {
    const id = requestAnimationFrame(() => { draw(); requestAnimationFrame(onFirst); });
    return () => cancelAnimationFrame(id);
  }, []);
  return null;
};
