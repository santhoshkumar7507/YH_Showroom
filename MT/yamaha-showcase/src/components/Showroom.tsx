'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BIKES,
  LIGHTING_LOOKS,
  type BikeId,
  type FinishId,
  type LightingId,
  getBikeById,
} from '@/data/bikes';
import { addToCart, hasInCart, openCart, subscribeCart } from '@/lib/cart';
import { openBooking } from '@/lib/booking';
import { registerOpenBikeHandler } from '@/lib/openBike';
import { lockScroll, unlockScroll } from '@/lib/scroll';
import { Button } from './Button';
import { Headline, Odometer } from './MovingText';
import './Showroom.css';

interface LookPreset {
  wallLow: THREE.Color;
  wallMid: THREE.Color;
  wallHigh: THREE.Color;
  spotPos: THREE.Vector2;
  spotColor: THREE.Color;
  spotRadius: number;
  floorPool: THREE.Color;
  fog: THREE.Color;
  numeralGlow: number;
  keyTint: THREE.Color;
  keyIntensity: number;
  beamOpacity: number;
  slatContrast: number;
  railIntensity: number;
}

const LOOK_PRESETS: Record<LightingId, LookPreset> = {
  studio: {
    wallLow: new THREE.Color('#0c121e'),
    wallMid: new THREE.Color('#1d2c46'),
    wallHigh: new THREE.Color('#090d16'),
    spotPos: new THREE.Vector2(0.5, 0.48),
    spotColor: new THREE.Color('#6ba6ff'),
    spotRadius: 0.56,
    floorPool: new THREE.Color('#16243d'),
    fog: new THREE.Color('#080b12'),
    numeralGlow: 0.35,
    keyTint: new THREE.Color('#ffffff'),
    keyIntensity: 1.38,
    beamOpacity: 0.0,
    slatContrast: 0.07,
    railIntensity: 1.0,
  },
  sunset: {
    wallLow: new THREE.Color('#101122'),
    wallMid: new THREE.Color('#253664'),
    wallHigh: new THREE.Color('#140d22'),
    spotPos: new THREE.Vector2(0.76, 0.36),
    spotColor: new THREE.Color('#00d4ff'),
    spotRadius: 0.48,
    floorPool: new THREE.Color('#183052'),
    fog: new THREE.Color('#070a12'),
    numeralGlow: 0.48,
    keyTint: new THREE.Color('#e6f8ff'),
    keyIntensity: 1.36,
    beamOpacity: 0.24,
    slatContrast: 0.09,
    railIntensity: 0.45,
  },
  night: {
    wallLow: new THREE.Color('#060911'),
    wallMid: new THREE.Color('#0d2042'),
    wallHigh: new THREE.Color('#04060c'),
    spotPos: new THREE.Vector2(0.5, 0.48),
    spotColor: new THREE.Color('#0066ff'),
    spotRadius: 0.46,
    floorPool: new THREE.Color('#0c234a'),
    fog: new THREE.Color('#05070c'),
    numeralGlow: 0.95,
    keyTint: new THREE.Color('#cce4ff'),
    keyIntensity: 1.18,
    beamOpacity: 0.62,
    slatContrast: 0.08,
    railIntensity: 0.65,
  },
};

const LINEUP_LOOK: LookPreset = {
  wallLow: new THREE.Color('#090e18'),
  wallMid: new THREE.Color('#182a4c'),
  wallHigh: new THREE.Color('#070b14'),
  spotPos: new THREE.Vector2(0.5, 0.46),
  spotColor: new THREE.Color('#3d8bff'),
  spotRadius: 0.58,
  floorPool: new THREE.Color('#14274a'),
  fog: new THREE.Color('#080b12'),
  numeralGlow: 0.25,
  keyTint: new THREE.Color('#ffffff'),
  keyIntensity: 1.42,
  beamOpacity: 0.16,
  slatContrast: 0.06,
  railIntensity: 0.95,
};

function makeNumeralTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  const fontSize = text.length >= 4 ? 360 : text.length === 3 ? 420 : 440;
  ctx.font = `900 ${fontSize}px Saira, Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let d = 18; d >= 1; d--) {
    ctx.fillStyle = d > 12 ? '#001e5a' : d > 6 ? '#003ba0' : '#0055d4';
    ctx.fillText(text, c.width / 2 - d * 1.1, c.height / 2 + d * 0.45);
  }

  const grad = ctx.createLinearGradient(0, 60, 0, 460);
  grad.addColorStop(0, '#00d4ff');
  grad.addColorStop(0.55, '#0066ff');
  grad.addColorStop(1, '#003599');
  ctx.fillStyle = grad;
  ctx.fillText(text, c.width / 2, c.height / 2);

  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(200, 240, 255, 0.35)';
  ctx.strokeText(text, c.width / 2, c.height / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BIKE_VERT = /* glsl */ `
  varying vec2 vUv;
  uniform float uHover;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += uHover * 0.16;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const BIKE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uBrightness;
  uniform float uOpacity;
  uniform vec3 uKeyTint;
  uniform float uKeyIntensity;
  uniform float uHeadlight;
  uniform float uMirror;
  uniform vec2 uHeadlightPos;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    if (uMirror > 0.5) {
      uv.y = 1.0 - uv.y;
      float ripple = sin(uv.y * 44.0) * (1.0 - uv.y) * 0.006;
      uv.x += ripple;
    }
    vec4 tex = texture2D(uMap, uv);

    // Gentle outer-edge fade ONLY — keeps 100% of black tyres, forks, and engine CRISP & VISIBLE!
    float fadeX = smoothstep(0.0, 0.11, uv.x) * smoothstep(1.0, 0.89, uv.x);
    float fadeY = smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.88, uv.y);
    float softAlpha = fadeX * fadeY;

    if (softAlpha < 0.01) discard;

    // Slight lift & crisp contrast so dark rims/fairings read brilliantly on dark slate
    vec3 lifted = pow(max(tex.rgb, vec3(0.0)), vec3(0.92));
    vec3 col = lifted * uKeyTint * uKeyIntensity * uBrightness;

    // Night headlight glow flare on real bike position
    if (uMirror < 0.5 && uHeadlight > 0.01) {
      vec2 hUv = vec2(uHeadlightPos.x, 1.0 - uHeadlightPos.y);
      float d = length(uv - hUv);
      float glow = exp(-d * 18.0) * uHeadlight * 1.45;
      col += vec3(0.75, 0.92, 1.0) * glow;
    }

    float outA = softAlpha * uOpacity;
    if (uMirror > 0.5) {
      outA *= smoothstep(0.28, 0.98, vUv.y) * 0.24;
    }

    gl_FragColor = vec4(col, outA);
  }
`;

const WALL_FRAG = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uMid;
  uniform vec3 uHigh;
  uniform vec2 uSpotPos;
  uniform vec3 uSpotColor;
  uniform float uSpotRadius;
  uniform float uSlatContrast;
  varying vec2 vUv;

  void main() {
    vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.5, vUv.y));
    col = mix(col, uHigh, smoothstep(0.5, 1.0, vUv.y));

    float d = distance(vUv, uSpotPos);
    float spot = exp(-(d * d) / max(0.02, uSpotRadius * uSpotRadius));
    col += uSpotColor * spot * 0.48;

    // Vertical acoustic slats (matching KTM reference)
    float slat = sin(vUv.x * 3.14159 * 64.0) * 0.5 + 0.5;
    float slatShade = mix(1.0 - uSlatContrast, 1.0 + uSlatContrast * 0.65, smoothstep(0.15, 0.85, slat));
    col *= slatShade;

    float vig = 1.0 - smoothstep(0.45, 0.95, abs(vUv.x - 0.5) * 1.65);
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const FLOOR_FRAG = /* glsl */ `
  uniform vec3 uPool;
  uniform vec3 uSpotColor;
  uniform float uBeam;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5, 0.52);
    float dist = length(p * vec2(1.0, 1.55));
    float pool = exp(-dist * dist * 5.0);
    vec3 col = mix(vec3(0.032, 0.042, 0.068), uPool, pool * 0.85);
    col += uSpotColor * exp(-dist * dist * 9.0) * 0.22;

    float n = fract(sin(dot(vUv * 420.0, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) * 0.015;

    if (uBeam > 0.01) {
      float beamDist = length((vUv - vec2(0.66, 0.44)) * vec2(1.2, 2.4));
      col += vec3(0.55, 0.85, 1.0) * exp(-beamDist * beamDist * 14.0) * uBeam * 0.52;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SHARED_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

interface BikeSlotLayout {
  x: number;
  z: number;
  scale: number;
}

const DESKTOP_SLOTS: BikeSlotLayout[] = [
  { x: -5.45, z: -0.95, scale: 0.96 },
  { x: -3.65, z: -0.45, scale: 1.0 },
  { x: -1.85, z: 0.02, scale: 1.04 },
  { x: 0.0, z: 0.42, scale: 1.1 },
  { x: 1.85, z: 0.02, scale: 1.04 },
  { x: 3.65, z: -0.45, scale: 1.0 },
  { x: 5.45, z: -0.95, scale: 0.96 },
];

export function Showroom() {
  const trackRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedBikeId, setSelectedBikeId] = useState<BikeId | null>(null);
  const [finishId, setFinishId] = useState<FinishId>('ice-fluo');
  const [lightingId, setLightingId] = useState<LightingId>('studio');
  const [hoveredBikeId, setHoveredBikeId] = useState<BikeId | null>(null);
  const [labelsVisible, setLabelsVisible] = useState(false);
  const [labelPositions, setLabelPositions] = useState<
    Record<string, { left: number; top: number }>
  >({});
  const [cartVersion, setCartVersion] = useState(0);

  const stateRef = useRef({
    selectedBikeId: null as BikeId | null,
    hoveredBikeId: null as BikeId | null,
    finishId: 'ice-fluo' as FinishId,
    lightingId: 'studio' as LightingId,
    focus: 0,
    focusTarget: 0,
    dragX: 0,
    dragTargetX: 0,
    pointerX: 0,
    pointerY: 0,
    arrived: false,
    arrivalStart: 0,
  });

  const swapTextureRef = useRef<((bikeId: BikeId, imageUrl: string) => void) | null>(null);

  useEffect(() => {
    return subscribeCart(() => setCartVersion((v) => v + 1));
  }, []);

  useEffect(() => {
    stateRef.current.selectedBikeId = selectedBikeId;
    stateRef.current.focusTarget = selectedBikeId ? 1 : 0;
  }, [selectedBikeId]);

  useEffect(() => {
    stateRef.current.hoveredBikeId = hoveredBikeId;
  }, [hoveredBikeId]);

  useEffect(() => {
    stateRef.current.finishId = finishId;
    if (selectedBikeId && swapTextureRef.current) {
      const b = getBikeById(selectedBikeId);
      const v = b.variants.find((x) => x.finishId === finishId) || b.variants[0];
      swapTextureRef.current(selectedBikeId, v.image);
    }
  }, [finishId, selectedBikeId]);

  useEffect(() => {
    stateRef.current.lightingId = lightingId;
  }, [lightingId]);

  const openBike = useCallback((bikeId: BikeId, nextFinish?: FinishId, instant = false) => {
    const bike = getBikeById(bikeId);
    const chosenFinish = nextFinish || bike.variants[0]?.finishId || bike.defaultFinish;
    setSelectedBikeId(bikeId);
    setFinishId(chosenFinish);
    setLightingId('studio');
    stateRef.current.arrived = true;
    stateRef.current.arrivalStart = performance.now() - 5000;
    stateRef.current.dragTargetX = 0;
    if (instant) {
      stateRef.current.focus = 1;
      stateRef.current.focusTarget = 1;
    }
    const v = bike.variants.find((x) => x.finishId === chosenFinish) || bike.variants[0];
    if (swapTextureRef.current) swapTextureRef.current(bikeId, v.image);
    lockScroll();
  }, []);

  const closeConfigurator = useCallback(() => {
    setSelectedBikeId(null);
    stateRef.current.focusTarget = 0;
    stateRef.current.dragTargetX = 0;
    unlockScroll();
  }, []);

  useEffect(() => {
    return registerOpenBikeHandler(({ bikeId, finishId: fId, instant }) => {
      const el = document.getElementById('bikes');
      if (el) {
        window.setTimeout(() => {
          window.scrollTo({ top: el.offsetTop, behavior: 'auto' });
          openBike(bikeId, fId, instant);
        }, 240);
      }
    });
  }, [openBike]);

  useEffect(() => {
    if (!selectedBikeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfigurator();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedBikeId, closeConfigurator]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (!canvas || !track) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0e17');
    const fog = new THREE.Fog('#0a0e17', 12, 28);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 60);
    camera.position.set(0, 1.85, 10.6);

    const wallUniforms = {
      uLow: { value: LINEUP_LOOK.wallLow.clone() },
      uMid: { value: LINEUP_LOOK.wallMid.clone() },
      uHigh: { value: LINEUP_LOOK.wallHigh.clone() },
      uSpotPos: { value: LINEUP_LOOK.spotPos.clone() },
      uSpotColor: { value: LINEUP_LOOK.spotColor.clone() },
      uSpotRadius: { value: LINEUP_LOOK.spotRadius },
      uSlatContrast: { value: LINEUP_LOOK.slatContrast },
    };
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 10),
      new THREE.ShaderMaterial({
        vertexShader: SHARED_VERT,
        fragmentShader: WALL_FRAG,
        uniforms: wallUniforms,
      })
    );
    wall.position.set(0, 4.0, -3.5);
    scene.add(wall);

    const floorUniforms = {
      uPool: { value: LINEUP_LOOK.floorPool.clone() },
      uSpotColor: { value: LINEUP_LOOK.spotColor.clone() },
      uBeam: { value: 0 },
    };
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 20),
      new THREE.ShaderMaterial({
        vertexShader: SHARED_VERT,
        fragmentShader: FLOOR_FRAG,
        uniforms: floorUniforms,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 1.5);
    scene.add(floor);

    const railMat = new THREE.MeshBasicMaterial({ color: 0x6ecbff });
    for (let i = 0; i < 5; i++) {
      const rail = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 5.8), railMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(-6 + i * 3.0, 5.15, 0.2);
      scene.add(rail);
    }

    // 260 drifting dust points (exact KTM showroom atmosphere)
    const dustCount = 260;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 18;
      dustPos[i * 3 + 1] = Math.random() * 5;
      dustPos[i * 3 + 2] = -2.5 + Math.random() * 10;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.032,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Giant 3D extruded model numeral behind focused bike
    const numeralCache: Record<string, THREE.CanvasTexture> = {};
    const numeralMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const numeralMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), numeralMat);
    numeralMesh.position.set(-0.2, 1.5, -1.85);
    scene.add(numeralMesh);

    const numeralGlowMat = new THREE.MeshBasicMaterial({
      color: 0x0066ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const numeralGlow = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.0), numeralGlowMat);
    numeralGlow.position.set(-0.2, 1.5, -2.0);
    scene.add(numeralGlow);

    const loader = new THREE.TextureLoader();
    const texCache: Record<string, THREE.Texture> = {};
    const getTex = (url: string) => {
      if (!texCache[url]) {
        const t = loader.load(url);
        t.colorSpace = THREE.SRGBColorSpace;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        texCache[url] = t;
      }
      return texCache[url];
    };

    const bikeGroups: {
      id: BikeId;
      slot: BikeSlotLayout;
      group: THREE.Group;
      bikeMat: THREE.ShaderMaterial;
      mirrorMat: THREE.ShaderMaterial;
      slotLine: THREE.LineLoop;
    }[] = [];

    BIKES.forEach((bike, i) => {
      const slot = DESKTOP_SLOTS[i] || { x: 0, z: 0, scale: 1 };
      const group = new THREE.Group();
      group.position.set(slot.x, 0, slot.z);

      const initialUrl = bike.variants[0]?.image || bike.image;
      const tex = getTex(initialUrl);
      const uniforms = {
        uMap: { value: tex },
        uBrightness: { value: 1 },
        uOpacity: { value: 1 },
        uKeyTint: { value: new THREE.Color('#eef4ff') },
        uKeyIntensity: { value: 1 },
        uHeadlight: { value: 0 },
        uMirror: { value: 0 },
        uHeadlightPos: { value: new THREE.Vector2(bike.headlight.x, bike.headlight.y) },
        uHover: { value: 0 },
      };

      const bikeMat = new THREE.ShaderMaterial({
        vertexShader: BIKE_VERT,
        fragmentShader: BIKE_FRAG,
        uniforms,
        transparent: true,
        depthWrite: true,
      });

      const w = 3.15 * slot.scale;
      const h = (w * 9) / 16;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 24, 16), bikeMat);
      plane.position.y = h * 0.54;
      group.add(plane);

      const mirrorUniforms = THREE.UniformsUtils.clone(uniforms);
      mirrorUniforms.uMap.value = tex;
      mirrorUniforms.uMirror.value = 1;
      const mirrorMat = new THREE.ShaderMaterial({
        vertexShader: BIKE_VERT,
        fragmentShader: BIKE_FRAG,
        uniforms: mirrorUniforms,
        transparent: true,
        depthWrite: false,
      });
      const mirror = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mirrorMat);
      mirror.position.y = -h * 0.42;
      mirror.position.z = -0.02;
      group.add(mirror);

      const slotPts = [
        new THREE.Vector3(-0.88, 0.01, -0.42),
        new THREE.Vector3(0.88, 0.01, -0.42),
        new THREE.Vector3(0.88, 0.01, 0.42),
        new THREE.Vector3(-0.88, 0.01, 0.42),
      ];
      const slotLine = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(slotPts),
        new THREE.LineBasicMaterial({
          color: bike.accent === 'cyan' ? 0x00d4ff : bike.accent === 'red' ? 0xe60023 : 0x0066ff,
          transparent: true,
          opacity: 0.42,
        })
      );
      slotLine.position.set(slot.x, 0, slot.z);
      scene.add(slotLine);

      scene.add(group);
      bikeGroups.push({ id: bike.id, slot, group, bikeMat, mirrorMat, slotLine });
    });

    // Live texture switcher for authentic Yamaha color variants!
    swapTextureRef.current = (bikeId: BikeId, imageUrl: string) => {
      const target = bikeGroups.find((bg) => bg.id === bikeId);
      if (!target) return;
      const nextTex = getTex(imageUrl);
      target.bikeMat.uniforms.uMap.value = nextTex;
      target.mirrorMat.uniforms.uMap.value = nextTex;
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !stateRef.current.arrived) {
          stateRef.current.arrived = true;
          stateRef.current.arrivalStart = performance.now();
          window.setTimeout(() => setLabelsVisible(true), 1200);
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(track);

    let inView = true;
    const viewObs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: '10% 0px' }
    );
    viewObs.observe(track);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let dragging = false;
    let startX = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.selectedBikeId) return;
      dragging = true;
      startX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      stateRef.current.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (dragging && stateRef.current.selectedBikeId) {
        const dx = (e.clientX - startX) / window.innerWidth;
        startX = e.clientX;
        stateRef.current.dragTargetX = Math.max(
          -1.6,
          Math.min(1.6, stateRef.current.dragTargetX + dx * 3.2)
        );
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    let lastTime = performance.now();
    let labelTick = 0;
    const projVec = new THREE.Vector3();
    let lastNumeralId: string | null = null;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!inView && !stateRef.current.selectedBikeId) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const st = stateRef.current;
      const easeF = 1 - Math.exp(-5.0 * dt);

      st.focus += (st.focusTarget - st.focus) * (1 - Math.exp(-4.2 * dt));
      st.dragX += (st.dragTargetX - st.dragX) * (1 - Math.exp(-6.5 * dt));

      const look = st.focus > 0.25 ? LOOK_PRESETS[st.lightingId] : LINEUP_LOOK;

      wallUniforms.uLow.value.lerp(look.wallLow, easeF);
      wallUniforms.uMid.value.lerp(look.wallMid, easeF);
      wallUniforms.uHigh.value.lerp(look.wallHigh, easeF);
      wallUniforms.uSpotPos.value.lerp(look.spotPos, easeF);
      wallUniforms.uSpotColor.value.lerp(look.spotColor, easeF);
      wallUniforms.uSpotRadius.value += (look.spotRadius - wallUniforms.uSpotRadius.value) * easeF;
      wallUniforms.uSlatContrast.value += (look.slatContrast - wallUniforms.uSlatContrast.value) * easeF;
      floorUniforms.uPool.value.lerp(look.floorPool, easeF);
      floorUniforms.uSpotColor.value.lerp(look.spotColor, easeF);
      floorUniforms.uBeam.value += (look.beamOpacity * st.focus - floorUniforms.uBeam.value) * easeF;
      fog.color.lerp(look.fog, easeF);
      (scene.background as THREE.Color).lerp(look.fog, easeF);

      railMat.color.setRGB(0.2 * look.railIntensity, 0.72 * look.railIntensity, look.railIntensity);

      dust.rotation.y += dt * 0.015;
      dust.position.y = Math.sin(now * 0.0003) * 0.08;

      const isNarrow = camera.aspect < 1.05;
      const lineupZ = isNarrow ? 12.2 : 8.15;
      const lineupY = isNarrow ? 2.2 : 1.56;
      const cfgX = isNarrow ? 0 : 0.72;
      const cfgY = isNarrow ? 1.5 : 1.24;
      const cfgZ = isNarrow ? 5.2 : 3.95;

      const camX =
        THREE.MathUtils.lerp(0, cfgX, st.focus) +
        st.pointerX * 0.25 * (1 - st.focus * 0.5) -
        st.dragX * 0.75 * st.focus;
      const camY = THREE.MathUtils.lerp(lineupY, cfgY, st.focus) - st.pointerY * 0.08;
      const camZ = THREE.MathUtils.lerp(lineupZ, cfgZ, st.focus);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        THREE.MathUtils.lerp(0, isNarrow ? 0 : 0.65, st.focus) + st.dragX * 0.1 * st.focus,
        THREE.MathUtils.lerp(0.95, 0.9, st.focus),
        0
      );

      if (st.selectedBikeId && st.selectedBikeId !== lastNumeralId) {
        lastNumeralId = st.selectedBikeId;
        const b = getBikeById(st.selectedBikeId);
        if (!numeralCache[b.numeral]) {
          numeralCache[b.numeral] = makeNumeralTexture(b.numeral);
        }
        numeralMat.map = numeralCache[b.numeral];
        numeralMat.needsUpdate = true;
      }
      numeralMat.opacity = st.focus * 0.94;
      numeralMesh.position.y = THREE.MathUtils.lerp(-1.2, 1.52, st.focus);
      numeralMesh.position.x = isNarrow ? 0 : -0.15;
      numeralGlowMat.opacity = st.focus * look.numeralGlow * 0.35;
      numeralGlow.position.x = numeralMesh.position.x;

      const elapsedSec = st.arrived ? (now - st.arrivalStart) / 1000 : -1;

      bikeGroups.forEach((bg, idx) => {
        const isSelected = st.selectedBikeId === bg.id;
        const isHovered = st.hoveredBikeId === bg.id && st.focus < 0.3;
        const someoneHovered = st.hoveredBikeId !== null && st.focus < 0.3;

        const stopTime = 0.65 + idx * 0.16;
        let rideOffset = 0;
        let pitch = 0;
        let ridingLight = 0;
        if (!st.arrived) {
          rideOffset = -14;
        } else if (elapsedSec < stopTime) {
          const left = stopTime - elapsedSec;
          const braking = 0.7;
          rideOffset = -(left < braking ? (10 * left * left) / (2 * braking) : 10 * (left - braking / 2));
          pitch = left < braking ? -0.05 : 0;
          ridingLight = 0.9;
        } else {
          const since = elapsedSec - stopTime;
          if (since < 1.0) {
            pitch = -0.025 * Math.exp(-5 * since) * Math.cos(10 * since);
          }
        }

        const cfgTargetX = isSelected ? (isNarrow ? 0 : -0.12) : bg.slot.x * 2.2;
        const cfgTargetZ = isSelected ? 0.55 : bg.slot.z - 0.6;
        const hoverZ = isHovered ? 0.42 : 0;

        bg.group.position.x = THREE.MathUtils.lerp(bg.slot.x + rideOffset, cfgTargetX, st.focus);
        bg.group.position.z = THREE.MathUtils.lerp(bg.slot.z + hoverZ, cfgTargetZ, st.focus);
        bg.group.rotation.z = pitch;
        bg.group.rotation.y = isSelected ? st.dragX * 0.24 * st.focus : 0;

        const targetScale = isSelected ? 1.24 : 1.0;
        bg.group.scale.setScalar(THREE.MathUtils.lerp(1, targetScale, st.focus));

        const targetOpacity = st.focus > 0.05 ? (isSelected ? 1 : Math.max(0, 1 - st.focus * 1.9)) : 1;
        const targetBrightness = isHovered ? 1.16 : someoneHovered ? 0.48 : 1.0;

        const hlTarget =
          isSelected && st.lightingId === 'night' ? 1.0 : isHovered ? 0.85 : ridingLight;

        [bg.bikeMat, bg.mirrorMat].forEach((m) => {
          m.uniforms.uOpacity.value = targetOpacity;
          m.uniforms.uBrightness.value +=
            (targetBrightness - m.uniforms.uBrightness.value) * (1 - Math.exp(-7 * dt));
          m.uniforms.uKeyTint.value.lerp(look.keyTint, easeF);
          m.uniforms.uKeyIntensity.value +=
            (look.keyIntensity - m.uniforms.uKeyIntensity.value) * easeF;
          m.uniforms.uHeadlight.value +=
            (hlTarget - m.uniforms.uHeadlight.value) * (1 - Math.exp(-7 * dt));
          m.uniforms.uHover.value += ((isHovered ? 1 : 0) - m.uniforms.uHover.value) * (1 - Math.exp(-7 * dt));
        });

        const slotMat = bg.slotLine.material as THREE.LineBasicMaterial;
        slotMat.opacity = (1 - st.focus) * (isHovered ? 0.95 : 0.35);
      });

      renderer.render(scene, camera);

      if (st.focus < 0.25 && st.arrived && ++labelTick % 2 === 0) {
        const next: Record<string, { left: number; top: number }> = {};
        const rect = canvas.getBoundingClientRect();
        bikeGroups.forEach((bg) => {
          projVec.set(bg.group.position.x, 0.0, bg.group.position.z + 0.35);
          projVec.project(camera);
          const lx = (projVec.x * 0.5 + 0.5) * rect.width;
          const ly = (-projVec.y * 0.5 + 0.5) * rect.height;
          next[bg.id] = { left: lx, top: ly + 10 };
        });
        setLabelPositions(next);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      viewObs.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      swapTextureRef.current = null;
      renderer.dispose();
    };
  }, []);

  const selectedBike = selectedBikeId ? getBikeById(selectedBikeId) : null;
  const activeVariant = selectedBike
    ? selectedBike.variants.find((v) => v.finishId === finishId) || selectedBike.variants[0]
    : null;
  const inCart = selectedBike && activeVariant ? hasInCart(selectedBike.id, activeVariant.finishId) : false;
  const estEmi = selectedBike ? Math.round((selectedBike.price * 0.85 * 1.14) / 36) : 0;
  void cartVersion;

  return (
    <section id="bikes" ref={trackRef} className="showroom-track" aria-label="Choose your Yamaha in 3D">
      <div className="showroom-pin">
        <canvas
          ref={canvasRef}
          className={`showroom-canvas ${selectedBike ? 'is-cfg' : ''}`}
        />

        <div className={`showroom-head ${selectedBike ? 'is-hidden' : ''}`}>
          <Headline text="Choose your Yamaha" className="showroom-head__title" />
          <p className="showroom-head__sub">Select a bike to enter the 3D configurator.</p>
        </div>

        <div className={`showroom-labels ${!labelsVisible || selectedBike ? 'is-hidden' : ''}`}>
          {BIKES.map((bike) => {
            const pos = labelPositions[bike.id];
            const isDim = hoveredBikeId !== null && hoveredBikeId !== bike.id;
            const isHot = hoveredBikeId === bike.id;
            return (
              <button
                key={bike.id}
                type="button"
                className={`showroom-bike-btn ${isDim ? 'is-dim' : ''} ${isHot ? 'is-hot' : ''}`}
                style={{
                  left: pos ? `${pos.left}px` : '50%',
                  top: pos ? `${pos.top}px` : '75%',
                }}
                onMouseEnter={() => setHoveredBikeId(bike.id)}
                onMouseLeave={() => setHoveredBikeId(null)}
                onFocus={() => setHoveredBikeId(bike.id)}
                onBlur={() => setHoveredBikeId(null)}
                onClick={() => openBike(bike.id)}
              >
                <span className="showroom-bike-btn__name">{bike.shortName}</span>
                <span className="showroom-bike-btn__price">{bike.priceFormatted}</span>
                <span className="showroom-bike-btn__bar" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className={`cfg-drag-badge ${selectedBike ? 'is-open' : ''}`}>
          Drag the bike to look around it.
        </div>

        <aside
          className={`cfg-panel ${selectedBike ? 'is-open' : ''}`}
          aria-label="Bike configurator"
          aria-hidden={!selectedBike}
        >
          {selectedBike && activeVariant && (
            <>
              <div>
                <button type="button" className="cfg-back" onClick={closeConfigurator}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M12.5 8H3.5M3.5 8L7.5 4M3.5 8L7.5 12"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Back to all bikes
                </button>

                <h3 className="cfg-title">{selectedBike.name}</h3>
                <div className="cfg-price-row">
                  <div className="cfg-price">
                    <Odometer value={selectedBike.priceFormatted} />
                  </div>
                  <div className="cfg-emi">
                    Est. EMI <strong>₹{estEmi.toLocaleString('en-IN')}/mo</strong>
                  </div>
                </div>

                <div className="cfg-block">
                  <div className="cfg-label">
                    <span>Finish</span>
                    <span className="cfg-label__val">{activeVariant.name}</span>
                  </div>
                  <div className="cfg-swatches" role="radiogroup" aria-label="Finish color">
                    {selectedBike.variants.map((f) => {
                      const bg = f.swatchAccent
                        ? `linear-gradient(135deg, ${f.swatch} 52%, ${f.swatchAccent} 52%)`
                        : f.swatch;
                      return (
                        <button
                          key={f.finishId}
                          type="button"
                          role="radio"
                          aria-checked={activeVariant.finishId === f.finishId}
                          aria-label={f.name}
                          title={f.name}
                          className={`cfg-swatch ${activeVariant.finishId === f.finishId ? 'is-active' : ''}`}
                          style={{ background: bg }}
                          onClick={() => setFinishId(f.finishId)}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="cfg-block">
                  <div className="cfg-label">
                    <span>Lighting</span>
                  </div>
                  <div className="cfg-lights" role="radiogroup" aria-label="Showroom lighting">
                    {LIGHTING_LOOKS.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        role="radio"
                        aria-checked={lightingId === l.id}
                        className={`cfg-light-btn ${lightingId === l.id ? 'is-active' : ''}`}
                        onClick={() => setLightingId(l.id)}
                      >
                        {l.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cfg-specs">
                  {selectedBike.specs.slice(0, 6).map((spec) => (
                    <div key={spec.label} className="cfg-spec-row">
                      <span>{spec.label}</span>
                      <span>{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cfg-footer">
                <Button
                  label={inCart ? 'View garage' : 'Add to garage'}
                  variant={selectedBike.accent === 'red' ? 'red' : selectedBike.accent === 'cyan' ? 'cyan' : 'blue'}
                  className="cfg-cta"
                  onClick={() => {
                    if (inCart) {
                      openCart();
                    } else {
                      addToCart(selectedBike.id, activeVariant.finishId);
                    }
                  }}
                />
                <Button
                  label="Book showroom test ride"
                  variant="outline"
                  className="cfg-cta"
                  onClick={() => {
                    const bId = selectedBike.id;
                    const fId = activeVariant.finishId;
                    closeConfigurator();
                    window.setTimeout(() => openBooking({ bikeId: bId, finishId: fId, type: 'test-ride' }), 100);
                  }}
                />
                <span className="cfg-hint">Drag the bike to inspect angles · Ex-showroom India</span>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
