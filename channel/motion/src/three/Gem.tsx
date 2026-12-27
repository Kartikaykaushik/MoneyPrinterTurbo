// A gem that is ray traced in its own fragment shader: light refracts in, bounces between the facets and splits into
// colour on the way out. No texture or model files: the studio lights it reflects are part of the shader.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {wave} from './Film';
import {brilliant, hull, Plane, rough, tablet} from './gemShapes';

const vert = `
varying vec3 vP; varying vec3 vEye; varying mat3 vM;
void main(){ mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = m * instanceMatrix;
  #endif
  vP = position; vM = mat3(m); vEye = (inverse(m) * vec4(cameraPosition,1.)).xyz;
  gl_Position = projectionMatrix * viewMatrix * m * vec4(position,1.); }`;

const frag = (n: number) => `
precision highp float;
varying vec3 vP; varying vec3 vEye; varying mat3 vM;
uniform vec4 planes[${n}];
uniform vec3 tint; uniform vec3 warm; uniform vec3 cool; uniform float fire; uniform float gain; uniform float wave;
float box(vec3 d, vec3 c, float w, float s){ return smoothstep(w, w + s, dot(d, normalize(c))); }
// Studio around the stone: big soft lights, small hard ones, and dark gaps between them for contrast.
vec3 studio(vec3 d){
  vec3 c = mix(warm * .5, cool * .62, smoothstep(-.35, .75, d.y));
  c += vec3(2.4) * box(d, vec3(.5, .9, .45), .86, .05);
  c += vec3(1.7) * box(d, vec3(-.9, .55, .3), .90, .04);
  c += vec3(1.5) * box(d, vec3(.2, .5, -1.), .91, .04);
  c += vec3(4.5) * box(d, vec3(-.3, 1., .1), .985, .006);
  c += vec3(4.5) * box(d, vec3(.95, .5, -.2), .985, .006);
  c += vec3(3.5) * box(d, vec3(-.55, .35, -.8), .985, .006);
  float a = atan(d.z, d.x);
  c *= mix(1., .06, smoothstep(.55, .9, sin(a * 5.) * .5 + .5) * smoothstep(.95, .3, abs(d.y)));
  return c;
}
vec3 toWorld(vec3 d){ return normalize(vM * d); }
float exitT(vec3 o, vec3 d, out vec3 nrm){
  float t = 1e5; nrm = vec3(0., 1., 0.);
  for (int i = 0; i < ${n}; i++) {
    float dn = dot(planes[i].xyz, d);
    if (dn > 1e-4) { float s = (planes[i].w - dot(planes[i].xyz, o)) / dn; if (s < t) { t = s; nrm = planes[i].xyz; } }
  }
  return max(t, 0.);
}
vec3 through(vec3 o, vec3 d, float ior){
  vec3 nrm; vec3 acc = vec3(0.); float w = 1.;
  for (int b = 0; b < 6; b++) {
    o += d * exitT(o, d, nrm);
    vec3 r = refract(d, -nrm, ior);
    if (dot(r, r) > .001) {
      float f = .17 + .83 * pow(1. - max(dot(r, nrm), 0.), 5.);
      acc += w * (1. - f) * studio(toWorld(r)); w *= f;
      if (w < .06) break;
    }
    d = reflect(d, nrm); w *= .97;
  }
  return acc + w * studio(toWorld(d)) * .5;
}
void main(){
  vec3 d = normalize(vP - vEye);
  vec3 nrm = planes[0].xyz; float best = -1e5;
  for (int i = 0; i < ${n}; i++) { float s = dot(planes[i].xyz, vP) - planes[i].w; if (s > best) { best = s; nrm = planes[i].xyz; } }
  float cosI = max(dot(-d, nrm), 0.);
  float f = .17 + .83 * pow(1. - cosI, 5.);
  float ior = 2.42 + fire * (wave * 2. - 1.); // one colour of light per exposure; Film.tsx averages them back to white
  vec3 hue = 1. + cos(6.28318 * (wave - vec3(1., 3., 5.) / 6.));
  vec3 c = through(vP, refract(d, nrm, 1. / ior), ior) * hue;
  gl_FragColor = vec4(mix(c * tint, studio(toWorld(reflect(d, nrm))), f) * gain, 1.);
}`;

const CUTS: Record<string, {planes: Plane[]; geo?: THREE.BufferGeometry}> = {
  brilliant: {planes: brilliant()}, rough: {planes: rough()}, tablet: {planes: tablet()},
};
export type Cut = 'brilliant' | 'rough' | 'tablet';
export const gemGeometry = (cut: Cut) => (CUTS[cut].geo ??= hull(CUTS[cut].planes));

export const gemMaterial = (cut: Cut, {tint = '#ffffff', warm = '#ffd9a0', cool = '#a9d4ff', fire = 0.05, gain = 0.95} = {}) => {
  const {planes} = CUTS[cut];
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag(planes.length),
    uniforms: {
      planes: {value: planes.map((p) => new THREE.Vector4(...p))}, fire: {value: fire}, gain: {value: gain}, wave,
      tint: {value: new THREE.Color(tint)}, warm: {value: new THREE.Color(warm)}, cool: {value: new THREE.Color(cool)},
    },
  });
};

export const Gem: React.FC<{
  cut?: Cut; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number | [number, number, number];
  tint?: string; warm?: string; cool?: string; fire?: number; gain?: number;
}> = ({cut = 'brilliant', position, rotation, scale = 1, ...look}) => {
  const key = JSON.stringify(look);
  const mat = useMemo(() => gemMaterial(cut, look), [cut, key]);
  return <mesh geometry={gemGeometry(cut)} material={mat} position={position} rotation={rotation} scale={scale} castShadow />;
};
