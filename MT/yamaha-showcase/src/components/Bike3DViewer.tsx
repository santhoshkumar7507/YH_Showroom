'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Bike, FinishId, LightingId } from '@/data/bikes';

export type CameraAngle = 'three-quarter' | 'front' | 'side' | 'back' | 'top';

interface Bike3DViewerProps {
  bike: Bike;
  finishId: FinishId;
  lightingId: LightingId;
  angle: CameraAngle;
  autoRotate: boolean;
}

const ANGLE_TARGETS: Record<CameraAngle, { pos: [number, number, number]; target: [number, number, number] }> = {
  'three-quarter': { pos: [3.2, 1.55, 3.1], target: [0, 0.72, 0] },
  front: { pos: [4.35, 1.05, 0.0], target: [0, 0.72, 0] },
  side: { pos: [0.0, 1.02, 4.35], target: [0, 0.72, 0] },
  back: { pos: [-4.25, 1.15, 0.0], target: [0, 0.72, 0] },
  top: { pos: [0.2, 4.4, 1.1], target: [0, 0.5, 0] },
};

function getColorScheme(bike: Bike, finishId: FinishId): {
  body: string;
  secondary: string;
  wheel: string;
  accent: string;
  forkGold: boolean;
} {
  if (bike.id === 'mt-15-v2' && finishId === 'ice-fluo') {
    return { body: '#EDF2F7', secondary: '#242933', wheel: '#FF4E1A', accent: '#FF4E1A', forkGold: true };
  }
  if (finishId === 'cyan-storm') {
    return { body: '#2B3340', secondary: '#141922', wheel: '#00C8E8', accent: '#00D4FF', forkGold: true };
  }
  if (finishId === 'intensity-white') {
    return { body: '#F1F5F9', secondary: '#1E2530', wheel: '#1C222B', accent: '#E60023', forkGold: true };
  }
  if (finishId === 'racing-red') {
    const isMT = bike.category === 'MT-Series';
    return {
      body: isMT ? '#222831' : '#D60024',
      secondary: '#12161E',
      wheel: isMT ? '#D60024' : '#1E242E',
      accent: '#E60023',
      forkGold: true,
    };
  }
  if (finishId === 'dark-knight') {
    return { body: '#1A1F27', secondary: '#10141A', wheel: '#1A1F27', accent: '#D4A843', forkGold: true };
  }
  if (finishId === 'metallic-grey') {
    return {
      body: bike.id === 'r15m' ? '#7F8EA3' : '#252B36',
      secondary: '#141821',
      wheel: bike.category === 'FZ Street' ? '#C29D48' : '#1F2530',
      accent: bike.id === 'r15m' ? '#0066FF' : '#94A3B8',
      forkGold: bike.id === 'r15m' || bike.category === 'MT-Series',
    };
  }
  // Racing Blue default
  return {
    body: '#0057E7',
    secondary: '#111827',
    wheel: bike.category === 'FZ Street' ? '#C29D48' : bike.id === 'aerox-155' ? '#1A202C' : '#0047C4',
    accent: '#00D4FF',
    forkGold: bike.category !== 'FZ Street' && bike.id !== 'aerox-155',
  };
}

function buildWheel(
  radius: number,
  tyreTube: number,
  wheelColor: string,
  discRadius: number
): THREE.Group {
  const g = new THREE.Group();

  // Thick radial rubber tyre
  const tyre = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tyreTube, 20, 48),
    new THREE.MeshStandardMaterial({ color: '#14171D', roughness: 0.85, metalness: 0.08 })
  );
  g.add(tyre);

  // Outer painted alloy rim ring
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius - tyreTube * 0.78, 0.032, 12, 40),
    new THREE.MeshPhysicalMaterial({
      color: wheelColor,
      metalness: 0.65,
      roughness: 0.25,
      clearcoat: 0.8,
    })
  );
  g.add(rim);

  // 10 Y-style sporty spokes
  const spokeMat = new THREE.MeshPhysicalMaterial({
    color: wheelColor,
    metalness: 0.6,
    roughness: 0.3,
    clearcoat: 0.6,
  });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.028, radius * 1.65, 0.026), spokeMat);
    spoke.rotation.z = a + (i % 2 === 0 ? 0.14 : -0.14);
    g.add(spoke);
  }

  // Center hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.14, 20),
    new THREE.MeshStandardMaterial({ color: '#222831', metalness: 0.7, roughness: 0.35 })
  );
  hub.rotation.x = Math.PI / 2;
  g.add(hub);

  // Steel brake rotor disc
  const disc = new THREE.Mesh(
    new THREE.RingGeometry(discRadius * 0.48, discRadius, 36),
    new THREE.MeshStandardMaterial({
      color: '#CBD5E1',
      metalness: 0.9,
      roughness: 0.22,
      side: THREE.DoubleSide,
    })
  );
  disc.position.z = 0.075;
  g.add(disc);

  // Brake caliper
  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.09, 0.06),
    new THREE.MeshStandardMaterial({ color: '#2B313C', metalness: 0.7, roughness: 0.3 })
  );
  caliper.position.set(-discRadius * 0.8, 0.08, 0.08);
  g.add(caliper);

  return g;
}

function buildMotorcycle(bike: Bike, finishId: FinishId): THREE.Group {
  const root = new THREE.Group();
  const colors = getColorScheme(bike, finishId);
  const isR = bike.category === 'R-Series';
  const isMT = bike.category === 'MT-Series';
  const isFZ = bike.category === 'FZ Street';
  const isScooter = bike.category === 'Maxi-Scooter';

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colors.body,
    metalness: 0.48,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const secMat = new THREE.MeshStandardMaterial({
    color: colors.secondary,
    metalness: 0.3,
    roughness: 0.55,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: colors.accent,
    emissive: colors.accent,
    emissiveIntensity: 0.35,
    metalness: 0.4,
    roughness: 0.28,
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: '#1A1F28',
    metalness: 0.7,
    roughness: 0.35,
  });

  const engineMat = new THREE.MeshStandardMaterial({
    color: '#202630',
    metalness: 0.65,
    roughness: 0.45,
  });

  const forkMat = new THREE.MeshStandardMaterial({
    color: colors.forkGold ? '#D4A537' : '#94A3B8',
    metalness: 0.88,
    roughness: 0.2,
  });

  const seatMat = new THREE.MeshStandardMaterial({
    color: '#15181E',
    roughness: 0.9,
    metalness: 0.05,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#E2E8F0',
    metalness: 0.95,
    roughness: 0.14,
  });

  const drlMat = new THREE.MeshBasicMaterial({ color: '#E0F7FF' });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: '#FF173A' });

  // Ground wheelbase dimensions
  const wheelR = isScooter ? 0.34 : 0.42;
  const tyreTube = isScooter ? 0.095 : 0.105;
  const frontX = isScooter ? 0.98 : 1.06;
  const rearX = isScooter ? -0.98 : -1.04;
  const wheelY = wheelR + tyreTube;

  // Wheels
  const frontWheel = buildWheel(wheelR, tyreTube, colors.wheel, isScooter ? 0.17 : 0.22);
  frontWheel.position.set(frontX, wheelY, 0);
  root.add(frontWheel);

  const rearWheel = buildWheel(wheelR, isScooter ? 0.11 : 0.125, colors.wheel, 0.17);
  rearWheel.position.set(rearX, wheelY, 0);
  root.add(rearWheel);

  // Front mudguard / fender
  const fender = new THREE.Mesh(
    new THREE.TorusGeometry(wheelR + 0.11, 0.085, 10, 20, Math.PI * 0.58),
    isMT ? bodyMat : bodyMat
  );
  fender.rotation.z = Math.PI * 0.22;
  fender.position.set(frontX, wheelY + 0.02, 0);
  root.add(fender);

  // USD Front Forks (pair)
  [-0.14, 0.14].forEach((zOff) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, isScooter ? 0.52 : 0.72, 16), isScooter ? frameMat : forkMat);
    upper.position.set(frontX - 0.16, wheelY + 0.38, zOff);
    upper.rotation.z = 0.42;
    root.add(upper);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 14), chromeMat);
    lower.position.set(frontX - 0.05, wheelY + 0.14, zOff);
    lower.rotation.z = 0.42;
    root.add(lower);
  });

  // Triple clamp + handlebars
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.38), frameMat);
  clamp.position.set(frontX - 0.3, wheelY + 0.68, 0);
  root.add(clamp);

  const barW = isR ? 0.58 : 0.78;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, barW, 14), frameMat);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(frontX - 0.32, isR ? wheelY + 0.66 : wheelY + 0.78, 0);
  root.add(bar);

  // Hand grips & mirrors
  [-barW / 2, barW / 2].forEach((zOff) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.14, 12), seatMat);
    grip.rotation.x = Math.PI / 2;
    grip.position.set(frontX - 0.32, isR ? wheelY + 0.66 : wheelY + 0.78, zOff * 0.92);
    root.add(grip);

    if (!isR) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 8), frameMat);
      stalk.position.set(frontX - 0.32, wheelY + 0.92, zOff * 0.85);
      stalk.rotation.x = zOff > 0 ? 0.28 : -0.28;
      root.add(stalk);

      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.13), frameMat);
      mirror.position.set(frontX - 0.31, wheelY + 1.03, zOff * 0.95);
      root.add(mirror);
    }
  });

  // TFT Instrument Cluster
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.19), frameMat);
  dash.position.set(frontX - 0.24, isR ? wheelY + 0.74 : wheelY + 0.82, 0);
  dash.rotation.z = -0.45;
  root.add(dash);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.15, 0.055),
    new THREE.MeshBasicMaterial({ color: '#00D4FF' })
  );
  screen.position.set(frontX - 0.296, isR ? wheelY + 0.765 : wheelY + 0.845, 0);
  screen.rotation.y = -Math.PI / 2;
  screen.rotation.z = 0.45;
  root.add(screen);

  // Rear Swingarm
  [-0.14, 0.14].forEach((zOff) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.055), frameMat);
    arm.position.set(rearX + 0.42, wheelY + 0.06, zOff);
    arm.rotation.z = 0.08;
    root.add(arm);
  });

  // Monocross rear shock
  const spring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: isScooter ? '#D4A537' : colors.accent, metalness: 0.6, roughness: 0.3 })
  );
  spring.position.set(rearX + 0.56, wheelY + 0.3, 0);
  spring.rotation.z = -0.62;
  root.add(spring);

  // Upswept Exhaust Pipe & Canister
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.72, 16), secMat);
  exhaust.position.set(rearX + 0.34, wheelY + 0.14, 0.24);
  exhaust.rotation.z = Math.PI / 2 + 0.24;
  root.add(exhaust);

  const exhaustTip = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.12, 16), chromeMat);
  exhaustTip.position.set(rearX - 0.02, wheelY + 0.22, 0.24);
  exhaustTip.rotation.z = Math.PI / 2 + 0.24;
  root.add(exhaustTip);

  // Rear tail light & fender bracket
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.22), tailLightMat);
  tailBar.position.set(rearX - 0.16, wheelY + 0.68, 0);
  root.add(tailBar);

  const rearPlateStalk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), frameMat);
  rearPlateStalk.position.set(rearX - 0.22, wheelY + 0.48, 0);
  rearPlateStalk.rotation.z = 0.45;
  root.add(rearPlateStalk);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.22), new THREE.MeshStandardMaterial({ color: '#E2E8F0' }));
  plate.position.set(rearX - 0.31, wheelY + 0.36, 0);
  plate.rotation.z = 0.3;
  root.add(plate);

  if (isScooter) {
    // Aerox 155 Maxi-Scooter bodywork
    const spine = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.38), secMat);
    spine.position.set(0.02, wheelY + 0.22, 0);
    root.add(spine);

    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.48), bodyMat);
    apron.position.set(0.62, wheelY + 0.52, 0);
    apron.rotation.z = 0.36;
    root.add(apron);

    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.42, 0.48), bodyMat);
    rearBody.position.set(-0.56, wheelY + 0.44, 0);
    rearBody.rotation.z = -0.14;
    root.add(rearBody);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.42), seatMat);
    seat.position.set(-0.42, wheelY + 0.66, 0);
    root.add(seat);

    // Dual front LED headlights
    [-0.14, 0.14].forEach((zOff) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.14), drlMat);
      lamp.position.set(0.92, wheelY + 0.64, zOff);
      root.add(lamp);
    });
  } else {
    // Motorcycle Chassis / Deltabox Frame
    [-0.15, 0.15].forEach((zOff) => {
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.06), frameMat);
      spar.position.set(0.14, wheelY + 0.48, zOff);
      spar.rotation.z = 0.3;
      root.add(spar);
    });

    // Engine block & radiator
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.38), engineMat);
    engine.position.set(0.04, wheelY + 0.18, 0);
    root.add(engine);

    const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.32, 0.36), chromeMat);
    radiator.position.set(0.42, wheelY + 0.28, 0);
    radiator.rotation.z = 0.22;
    root.add(radiator);

    // Sculpted Fuel Tank
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.46), bodyMat);
    tank.position.set(0.26, wheelY + 0.66, 0);
    tank.rotation.z = -0.14;
    root.add(tank);

    const tankTop = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.66, 20), bodyMat);
    tankTop.rotation.z = Math.PI / 2 - 0.14;
    tankTop.position.set(0.26, wheelY + 0.78, 0);
    root.add(tankTop);

    // Accent tank decals / side strips
    [-0.235, 0.235].forEach((zOff) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.025), accentMat);
      stripe.position.set(0.32, wheelY + 0.68, zOff);
      stripe.rotation.z = -0.35;
      root.add(stripe);
    });

    // Rider & Pillion Seat
    const riderSeat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.34), seatMat);
    riderSeat.position.set(-0.26, wheelY + 0.56, 0);
    root.add(riderSeat);

    const pillion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.28), seatMat);
    pillion.position.set(-0.74, wheelY + 0.7, 0);
    pillion.rotation.z = -0.22;
    root.add(pillion);

    // Sport Tail Cowl
    const tailCowl = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.32), bodyMat);
    tailCowl.position.set(-0.8, wheelY + 0.64, 0);
    tailCowl.rotation.z = -0.24;
    root.add(tailCowl);

    if (isR) {
      // Full-faired Supersport R-Series nose, side fairings & windscreen!
      const sideFairing = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.52), bodyMat);
      sideFairing.position.set(0.54, wheelY + 0.34, 0);
      sideFairing.rotation.z = 0.22;
      root.add(sideFairing);

      const underbelly = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.4), secMat);
      underbelly.position.set(0.08, wheelY - 0.08, 0);
      root.add(underbelly);

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 6), bodyMat);
      nose.rotation.z = -Math.PI / 2 - 0.18;
      nose.position.set(0.95, wheelY + 0.68, 0);
      root.add(nose);

      // Smoked bubble windscreen
      const wind = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.05, 0.34),
        new THREE.MeshPhysicalMaterial({ color: '#0f172a', transmission: 0.55, opacity: 0.75, transparent: true, roughness: 0.1 })
      );
      wind.position.set(0.84, wheelY + 0.9, 0);
      wind.rotation.z = -0.58;
      root.add(wind);

      // Signature twin-eye R-Series DRLs + central M-duct projector
      [-0.14, 0.14].forEach((zOff) => {
        const drl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.14), drlMat);
        drl.position.set(1.16, wheelY + 0.7, zOff);
        drl.rotation.x = zOff > 0 ? 0.28 : -0.28;
        root.add(drl);
      });
      const projector = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), drlMat);
      projector.position.set(1.2, wheelY + 0.66, 0);
      root.add(projector);

      // Fairing-mounted mirrors
      [-0.3, 0.3].forEach((zOff) => {
        const ms = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.05), frameMat);
        ms.position.set(0.88, wheelY + 0.98, zOff);
        ms.rotation.x = zOff > 0 ? 0.45 : -0.45;
        root.add(ms);
        const mp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.14), frameMat);
        mp.position.set(0.86, wheelY + 1.07, zOff * 1.25);
        root.add(mp);
      });
    } else if (isMT) {
      // Aggressive MT-Series Hyper-Naked Bi-Functional LED Eye Mask & Air Scoops
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.32), secMat);
      mask.position.set(frontX - 0.12, wheelY + 0.64, 0);
      mask.rotation.z = -0.22;
      root.add(mask);

      // Iconic center projector eye
      const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 20), drlMat);
      eye.rotation.z = Math.PI / 2;
      eye.position.set(frontX + 0.02, wheelY + 0.6, 0);
      root.add(eye);

      // Angry twin DRL brows
      [-0.1, 0.1].forEach((zOff) => {
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.12), accentMat);
        brow.position.set(frontX + 0.01, wheelY + 0.72, zOff);
        brow.rotation.x = zOff > 0 ? 0.45 : -0.45;
        root.add(brow);
      });

      // Muscular tank air scoops
      [-0.28, 0.28].forEach((zOff) => {
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.09), bodyMat);
        scoop.position.set(0.48, wheelY + 0.56, zOff);
        scoop.rotation.z = 0.25;
        root.add(scoop);
      });
    } else if (isFZ) {
      // FZ-S FI V4 Streetfighter headlamp cowl & muscular shrouds
      const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.36), bodyMat);
      cowl.position.set(frontX - 0.16, wheelY + 0.66, 0);
      root.add(cowl);

      const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.24), drlMat);
      led.position.set(frontX - 0.01, wheelY + 0.66, 0);
      root.add(led);

      [-0.26, 0.26].forEach((zOff) => {
        const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.1), bodyMat);
        shroud.position.set(0.44, wheelY + 0.52, zOff);
        shroud.rotation.z = 0.32;
        root.add(shroud);
      });
    }
  }

  return root;
}

export function Bike3DViewer({
  bike,
  finishId,
  lightingId,
  angle,
  autoRotate,
}: Bike3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const camRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const bikeGroupRef = useRef<THREE.Group | null>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const goalPosRef = useRef(new THREE.Vector3(...ANGLE_TARGETS['three-quarter'].pos));
  const goalTargetRef = useRef(new THREE.Vector3(...ANGLE_TARGETS['three-quarter'].target));
  const animatingRef = useRef(false);

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const initW = container.clientWidth || 800;
    const initH = container.clientHeight || 460;
    const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 100);
    camera.position.set(...ANGLE_TARGETS['three-quarter'].pos);
    camRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.1;
    controls.maxDistance = 7.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(...ANGLE_TARGETS['three-quarter'].target);
    controls.autoRotateSpeed = 1.65;
    controls.autoRotate = autoRotate;
    controls.addEventListener('start', () => {
      animatingRef.current = false;
    });
    controlsRef.current = controls;

    // Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#C8E4FF', '#0A0E17', 1.25);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFFFFF', 2.6);
    key.position.set(4, 6, 4);
    scene.add(key);
    keyLightRef.current = key;

    const rim = new THREE.DirectionalLight('#00D4FF', 2.0);
    rim.position.set(-4, 3, -4);
    scene.add(rim);
    rimLightRef.current = rim;

    const fill = new THREE.PointLight('#0066FF', 2.5, 18);
    fill.position.set(-2, 1.8, 3.5);
    scene.add(fill);

    // Circular illuminated Blue Square Turntable Pedestal
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.28, 0.08, 64),
      new THREE.MeshStandardMaterial({ color: '#0E1422', metalness: 0.72, roughness: 0.25 })
    );
    plinth.position.y = -0.04;
    scene.add(plinth);

    const ringMat = new THREE.MeshBasicMaterial({ color: '#00D4FF' });
    ringMatRef.current = ringMat;
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.022, 12, 80), ringMat);
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.y = 0.005;
    scene.add(ledRing);

    // CRITICAL: Create holder & add initial bike IMMEDIATELY inside mount effect
    // so the very first frame renders the bike (not an empty pedestal!)
    const holder = new THREE.Group();
    scene.add(holder);
    bikeGroupRef.current = holder;
    holder.add(buildMotorcycle(bike, finishId));
    ringMat.color.set(getColorScheme(bike, finishId).accent);

    const resize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      renderer.setSize(w, h, true);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (animatingRef.current) {
        camera.position.lerp(goalPosRef.current, 0.08);
        controls.target.lerp(goalTargetRef.current, 0.08);
        if (camera.position.distanceTo(goalPosRef.current) < 0.03) {
          animatingRef.current = false;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild motorcycle mesh whenever bike model or official color changes
  useEffect(() => {
    const holder = bikeGroupRef.current;
    if (!holder) return;
    while (holder.children.length > 0) {
      holder.remove(holder.children[0]);
    }
    const model = buildMotorcycle(bike, finishId);
    holder.add(model);

    if (ringMatRef.current) {
      const scheme = getColorScheme(bike, finishId);
      ringMatRef.current.color.set(scheme.accent);
    }
  }, [bike, finishId]);

  // Update lighting mood
  useEffect(() => {
    const key = keyLightRef.current;
    const rim = rimLightRef.current;
    if (!key || !rim) return;
    if (lightingId === 'night') {
      key.color.set('#A5C8FF');
      key.intensity = 1.4;
      rim.color.set('#0066FF');
      rim.intensity = 2.6;
    } else if (lightingId === 'sunset') {
      key.color.set('#FFD6B0');
      key.intensity = 2.2;
      rim.color.set('#00D4FF');
      rim.intensity = 2.2;
    } else {
      key.color.set('#FFFFFF');
      key.intensity = 2.5;
      rim.color.set('#00D4FF');
      rim.intensity = 1.9;
    }
  }, [lightingId]);

  // Animate camera preset angle changes
  useEffect(() => {
    const preset = ANGLE_TARGETS[angle];
    goalPosRef.current.set(...preset.pos);
    goalTargetRef.current.set(...preset.target);
    animatingRef.current = true;
  }, [angle]);

  // Toggle auto-rotate
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '390px',
        cursor: 'grab',
      }}
    />
  );
}
