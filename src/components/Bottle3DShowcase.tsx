import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, Droplets, RotateCw, Eye, RefreshCw } from 'lucide-react';
import {
  FLAVOURS,
  PRODUCT_HOTSPOTS,
  type FlavourId,
  type FlavourProfile,
  type ProductHotspot,
} from '../data/flavours';
import { soundEngine } from '../utils/audio';

interface Bottle3DShowcaseProps {
  activeFlavour: FlavourProfile;
  onSelectFlavour: (id: FlavourId) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createTaperedRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  maxRadius: number,
  radialSegments: number
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    // Smooth organic liquid taper to sharp droplets at both tips
    const taper = Math.sin(u * Math.PI);
    const radius = Math.max(0.0025, maxRadius * Math.pow(taper, 0.72));

    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = -Math.cos(theta);

      v.x = cos * N.x + sin * B.x;
      v.y = cos * N.y + sin * B.y;
      v.z = cos * N.z + sin * B.z;
      v.normalize();

      normals.push(v.x, v.y, v.z);
      positions.push(P.x + radius * v.x, P.y + radius * v.y, P.z + radius * v.z);
      uvs.push(u, j / radialSegments);
    }
  }

  for (let i = 1; i <= tubularSegments; i++) {
    for (let j = 1; j <= radialSegments; j++) {
      const a = (radialSegments + 1) * (i - 1) + (j - 1);
      const b = (radialSegments + 1) * i + (j - 1);
      const c = (radialSegments + 1) * i + j;
      const d = (radialSegments + 1) * (i - 1) + j;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function createBottleLabelTexture(flavour: FlavourProfile): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Base cream parchment backdrop matching authentic bottle sleeve
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, '#F5ECE0');
  bgGrad.addColorStop(0.55, '#FBF6EE');
  bgGrad.addColorStop(1, '#EADBC8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Iconic top royal blue wave collar
  ctx.fillStyle = flavour.palette.labelBandHex;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1024, 0);
  ctx.lineTo(1024, 380);
  ctx.bezierCurveTo(780, 445, 620, 325, 512, 370);
  ctx.bezierCurveTo(380, 425, 220, 330, 0, 380);
  ctx.closePath();
  ctx.fill();

  // Bottom royal blue anchor band
  ctx.fillStyle = flavour.palette.labelBandHex;
  ctx.fillRect(0, 910, 1024, 114);

  // Champagne metallic accent hairline
  ctx.fillStyle = '#D6B278';
  ctx.fillRect(0, 902, 1024, 8);

  // Subtle decorative liquid splash arcs in the lower sleeve
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = flavour.palette.liquidHex;
  ctx.beginPath();
  ctx.moveTo(0, 760);
  ctx.bezierCurveTo(260, 620, 440, 840, 720, 710);
  ctx.bezierCurveTo(860, 650, 960, 720, 1024, 680);
  ctx.lineTo(1024, 902);
  ctx.lineTo(0, 902);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Front label centered at UV x=512
  const cx = 512;

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Amul', cx, 134);

  ctx.save();
  ctx.font = '900 132px Georgia, serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#0A133D';
  ctx.strokeText('KOOL', cx, 260);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('KOOL', cx, 260);
  ctx.restore();

  ctx.fillStyle = flavour.palette.accent;
  ctx.fillRect(cx - 125, 290, 250, 46);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px sans-serif';
  ctx.fillText(flavour.name.toUpperCase(), cx, 323);

  // Stylized glass of chilled flavoured milk in center lower panel
  ctx.save();
  const gx = cx;
  const gy = 650;
  const glassGrad = ctx.createLinearGradient(gx - 95, gy - 170, gx + 95, gy + 180);
  glassGrad.addColorStop(0, flavour.palette.liquidHex);
  glassGrad.addColorStop(0.5, flavour.palette.splashSecondaryHex);
  glassGrad.addColorStop(1, '#2B140E');

  ctx.beginPath();
  ctx.moveTo(gx - 105, gy - 145);
  ctx.lineTo(gx + 105, gy - 145);
  ctx.lineTo(gx + 82, gy + 195);
  ctx.lineTo(gx - 82, gy + 195);
  ctx.closePath();
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(gx, gy - 145, 104, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = flavour.palette.splashPrimaryHex;
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(gx - 68, gy - 115, 22, 285);
  ctx.restore();

  // Back side subtle typography
  ctx.fillStyle = '#3C2A21';
  ctx.font = '600 24px sans-serif';
  ctx.fillText('CHILLED FLAVOURED MILK', 150, 560);
  ctx.font = '400 20px sans-serif';
  ctx.fillStyle = '#6D5447';
  ctx.fillText('SHAKE WELL · SERVE CHILLED', 150, 600);
  ctx.fillText('UNOFFICIAL CONCEPT STUDIO', 150, 636);

  ctx.fillStyle = '#3C2A21';
  ctx.font = '600 24px sans-serif';
  ctx.fillText(flavour.labelSubtitle.toUpperCase(), 874, 560);
  ctx.font = '400 20px sans-serif';
  ctx.fillStyle = '#6D5447';
  ctx.fillText('LIQUID EXPERIENCE EDITION', 874, 600);

  ctx.fillStyle = '#F7EFE4';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('THE LIQUID EXPERIENCE · SERVE AT 4°C', cx, 976);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

// Floor uses opaque fog-dissolved obsidian surface to avoid moire shimmer and transparent sorting flicker

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.82)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Reusable scratch objects outside render loop (zero GC)
const DEFAULT_CAM_POS: [number, number, number] = [0.35, 1.38, 4.35];
const DEFAULT_CAM_TARGET: [number, number, number] = [0, 0.92, 0];
const _camGoalPos = new THREE.Vector3(...DEFAULT_CAM_POS);
const _camGoalTarget = new THREE.Vector3(...DEFAULT_CAM_TARGET);
const _dummy = new THREE.Object3D();

export const Bottle3DShowcase: React.FC<Bottle3DShowcaseProps> = ({
  activeFlavour,
  onSelectFlavour,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [autoSpin, setAutoSpin] = useState(true);
  const [showCondensation, setShowCondensation] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<ProductHotspot | null>(null);
  const [webglLost, setWebglLost] = useState(false);

  const flavourRef = useRef(activeFlavour);
  const autoSpinRef = useRef(autoSpin);
  const condensationRef = useRef(showCondensation);
  const transitionActiveRef = useRef(false);
  const updateSceneFlavourRef = useRef<((flavour: FlavourProfile) => void) | null>(null);

  useEffect(() => {
    flavourRef.current = activeFlavour;
    updateSceneFlavourRef.current?.(activeFlavour);
  }, [activeFlavour]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    condensationRef.current = showCondensation;
  }, [showCondensation]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        setDockExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 620;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(flavourRef.current.palette.bgStart);
    scene.fog = new THREE.FogExp2(flavourRef.current.palette.bgStart, 0.125);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    camera.position.set(...DEFAULT_CAM_POS);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => setWebglLost(false);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Mandatory studio environment reflection via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xd4e5ff, 0x1a0c0a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(3.2, 4.6, 3.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.4;
    keyLight.shadow.camera.right = 2.4;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(flavourRef.current.palette.rimLightHex, 4.2, 10);
    rimLight.position.set(-2.6, 2.4, -2.2);
    scene.add(rimLight);

    const accentSpot = new THREE.PointLight(flavourRef.current.palette.accent, 3.0, 9);
    accentSpot.position.set(2.4, 1.2, -1.8);
    scene.add(accentSpot);

    let rectLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      rectLight = new THREE.RectAreaLight(0xfff6ea, 2.2, 2.2, 3.6);
      rectLight.position.set(-2.5, 2.1, 2.4);
      rectLight.lookAt(0, 1.0, 0);
      scene.add(rectLight);
    }

    // Opaque obsidian studio floor dissolving smoothly into horizon fog (zero moire shimmer, zero alpha sort flicker)
    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0607,
      roughness: 0.56,
      metalness: 0.08,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Subtle brushed champagne plinth ring inset on floor (offset Y = 0.016 to avoid Z-fighting)
    const plinthRingGeo = new THREE.RingGeometry(0.86, 0.895, 64);
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0xd6b278,
      metalness: 0.85,
      roughness: 0.28,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = -Math.PI / 2;
    plinthRing.position.y = 0.016;
    scene.add(plinthRing);

    // Soft radial contact shadow directly beneath the bottle (y = 0.008)
    const shadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.CircleGeometry(0.84, 40);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.008;
    scene.add(contactShadow);

    // =========================================================================
    // COMPOSITE 9-PART PROCEDURAL AMUL KOOL BOTTLE GROUP (pivoted at y = 0)
    // =========================================================================
    const bottleGroup = new THREE.Group();
    bottleGroup.position.set(0, 0, 0);
    scene.add(bottleGroup);

    // Part 1: Outer translucent contoured PET bottle silhouette (LatheGeometry)
    const outerProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.36, 0.0),
      new THREE.Vector2(0.41, 0.04),
      new THREE.Vector2(0.43, 0.26),
      new THREE.Vector2(0.41, 0.48),
      new THREE.Vector2(0.365, 0.78),
      new THREE.Vector2(0.415, 1.12),
      new THREE.Vector2(0.43, 1.32),
      new THREE.Vector2(0.35, 1.48),
      new THREE.Vector2(0.24, 1.56),
      new THREE.Vector2(0.225, 1.62),
    ];
    const outerBottleGeo = new THREE.LatheGeometry(outerProfile, 48);
    // Clean glossy PET shell without double-pass refraction transmission (prevents Z-fighting shimmer over sleeve label)
    const outerBottleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.35,
      depthWrite: false,
    });
    const outerBottleMesh = new THREE.Mesh(outerBottleGeo, outerBottleMat);
    outerBottleMesh.renderOrder = 3;
    outerBottleMesh.castShadow = !isSoftwareGl;
    bottleGroup.add(outerBottleMesh);

    // Part 2: Inner flavoured milk volume
    const liquidProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.34, 0.03),
      new THREE.Vector2(0.39, 0.08),
      new THREE.Vector2(0.402, 0.28),
      new THREE.Vector2(0.386, 0.48),
      new THREE.Vector2(0.344, 0.78),
      new THREE.Vector2(0.393, 1.12),
      new THREE.Vector2(0.403, 1.31),
      new THREE.Vector2(0.33, 1.46),
      new THREE.Vector2(0.24, 1.51),
      new THREE.Vector2(0.0, 1.51),
    ];
    const innerLiquidGeo = new THREE.LatheGeometry(liquidProfile, 40);
    const innerLiquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(flavourRef.current.palette.liquidHex),
      roughness: 0.24,
      metalness: 0.03,
      clearcoat: 0.75,
      clearcoatRoughness: 0.14,
    });
    const innerLiquidMesh = new THREE.Mesh(innerLiquidGeo, innerLiquidMat);
    innerLiquidMesh.castShadow = !isSoftwareGl;
    bottleGroup.add(innerLiquidMesh);

    // Part 3: Contoured full-wrap graphic sleeve label (cleanly outside outer PET wall for zero Z-fighting)
    const labelProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.422, 0.12),
      new THREE.Vector2(0.439, 0.26),
      new THREE.Vector2(0.419, 0.48),
      new THREE.Vector2(0.374, 0.78),
      new THREE.Vector2(0.424, 1.12),
      new THREE.Vector2(0.438, 1.29),
    ];
    const labelGeo = new THREE.LatheGeometry(labelProfile, 48);
    let labelTexture = createBottleLabelTexture(flavourRef.current);
    labelTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTexture,
      color: 0xffffff,
      roughness: 0.36,
      metalness: 0.1,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.rotation.y = Math.PI / 2;
    labelMesh.castShadow = !isSoftwareGl;
    bottleGroup.add(labelMesh);

    // Part 4: Iconic Royal-Blue Bottle Cap + Beveled Top Crown
    const capProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.255, 1.62),
      new THREE.Vector2(0.265, 1.63),
      new THREE.Vector2(0.265, 1.84),
      new THREE.Vector2(0.242, 1.885),
      new THREE.Vector2(0.21, 1.895),
      new THREE.Vector2(0.0, 1.895),
    ];
    const capGeo = new THREE.LatheGeometry(capProfile, 40);
    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(flavourRef.current.palette.capHex),
      roughness: 0.42,
      metalness: 0.14,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.castShadow = !isSoftwareGl;
    bottleGroup.add(capMesh);

    // Part 5: Knurled Vertical Cap Grip Ribs (InstancedMesh, 42 ribs)
    const ribCount = 42;
    const ribGeo = new THREE.BoxGeometry(0.012, 0.185, 0.014);
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x0e1f63,
      roughness: 0.5,
      metalness: 0.1,
    });
    const ribInstanced = new THREE.InstancedMesh(ribGeo, ribMat, ribCount);
    for (let i = 0; i < ribCount; i++) {
      const angle = (i / ribCount) * Math.PI * 2;
      _dummy.position.set(Math.cos(angle) * 0.263, 1.735, Math.sin(angle) * 0.263);
      _dummy.rotation.set(0, -angle, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      ribInstanced.setMatrixAt(i, _dummy.matrix);
    }
    ribInstanced.computeBoundingSphere();
    bottleGroup.add(ribInstanced);

    // Part 6: Tamper-Evident Neck Collar Ring
    const neckRingGeo = new THREE.TorusGeometry(0.248, 0.016, 12, 40);
    const neckRingMat = new THREE.MeshStandardMaterial({
      color: 0x10226a,
      roughness: 0.36,
      metalness: 0.22,
    });
    const neckRingMesh = new THREE.Mesh(neckRingGeo, neckRingMat);
    neckRingMesh.rotation.x = Math.PI / 2;
    neckRingMesh.position.y = 1.605;
    bottleGroup.add(neckRingMesh);

    // Part 7: Natural Scattered Chilled Condensation Micro-Droplets (cleanly offset outside sleeve, depthWrite false)
    const dropletCount = isMobile ? 75 : 150;
    const dropletGeo = new THREE.SphereGeometry(0.0085, 10, 8);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f9ff,
      roughness: 0.06,
      metalness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const dropletsMesh = new THREE.InstancedMesh(dropletGeo, dropletMat, dropletCount);
    dropletsMesh.renderOrder = 4;
    for (let i = 0; i < dropletCount; i++) {
      const y = 0.18 + hash01(i * 19.37 + 1.1) * 1.32;
      const angle = hash01(i * 41.13 + 7.9) * Math.PI * 2;
      let r = 0.44;
      if (y > 1.3) {
        r = THREE.MathUtils.lerp(0.436, 0.258, (y - 1.3) / 0.28);
      } else if (y > 0.48 && y < 1.12) {
        const waist = Math.sin(((y - 0.48) / 0.64) * Math.PI);
        r = 0.428 - waist * 0.052;
      }
      const scale = 0.45 + hash01(i * 73.1) * 0.95;
      _dummy.position.set(Math.cos(angle) * (r + 0.006), y, Math.sin(angle) * (r + 0.006));
      _dummy.rotation.set(0, -angle, 0);
      _dummy.scale.set(scale * 0.65, scale * 1.25, scale * 0.85);
      _dummy.updateMatrix();
      dropletsMesh.setMatrixAt(i, _dummy.matrix);
    }
    dropletsMesh.computeBoundingSphere();
    bottleGroup.add(dropletsMesh);

    // Part 8: Twin Organically Tapered Liquid Splash Ribbons (zero open hollow pipe ends)
    const splashGroup = new THREE.Group();
    scene.add(splashGroup);

    const milkCurvePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const angle = t * Math.PI * 2.15 - 0.55;
      const radius = 0.58 + Math.sin(t * Math.PI) * 0.42;
      const y = 0.16 + t * 1.14 + Math.sin(t * Math.PI * 3) * 0.12;
      milkCurvePoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    const milkCurve = new THREE.CatmullRomCurve3(milkCurvePoints);
    const milkRibbonGeo = createTaperedRibbonGeometry(milkCurve, 76, 0.068, 14);
    const milkRibbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(flavourRef.current.palette.splashPrimaryHex),
      roughness: 0.12,
      metalness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const milkRibbonMesh = new THREE.Mesh(milkRibbonGeo, milkRibbonMat);
    milkRibbonMesh.castShadow = !isSoftwareGl;
    splashGroup.add(milkRibbonMesh);

    const flavourCurvePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const angle = t * Math.PI * 1.85 + Math.PI * 0.72;
      const radius = 0.54 + Math.sin(t * Math.PI) * 0.46;
      const y = 0.12 + t * 0.94 + Math.cos(t * Math.PI * 2.5) * 0.11;
      flavourCurvePoints.push(
        new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      );
    }
    const flavourCurve = new THREE.CatmullRomCurve3(flavourCurvePoints);
    const flavourRibbonGeo = createTaperedRibbonGeometry(flavourCurve, 68, 0.056, 14);
    const flavourRibbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(flavourRef.current.palette.splashSecondaryHex),
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const flavourRibbonMesh = new THREE.Mesh(flavourRibbonGeo, flavourRibbonMat);
    flavourRibbonMesh.castShadow = !isSoftwareGl;
    splashGroup.add(flavourRibbonMesh);

    // Part 9: Orbiting Smooth Glossy Liquid Droplets (InstancedMesh)
    const particleCount = isMobile ? 24 : 46;
    const shardGeo = new THREE.SphereGeometry(0.026, 14, 12);
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.06,
      clearcoat: 1.0,
    });
    const shardsMesh = new THREE.InstancedMesh(shardGeo, shardMat, particleCount);
    const shardSeeds = Array.from({ length: particleCount }, (_, idx) => ({
      angle: hash01(idx * 17.3) * Math.PI * 2,
      radius: 0.72 + hash01(idx * 31.7) * 0.72,
      baseY: 0.22 + hash01(idx * 53.9) * 1.38,
      speed: 0.28 + hash01(idx * 11.1) * 0.42,
      scale: 0.45 + hash01(idx * 23.3) * 0.85,
      isPrimary: idx % 2 === 0,
    }));
    const _tint = new THREE.Color();
    const updateShardColors = (flavour: FlavourProfile) => {
      for (let i = 0; i < particleCount; i++) {
        _tint.set(
          shardSeeds[i].isPrimary
            ? flavour.palette.splashPrimaryHex
            : flavour.palette.splashSecondaryHex
        );
        shardsMesh.setColorAt(i, _tint);
      }
      if (shardsMesh.instanceColor) shardsMesh.instanceColor.needsUpdate = true;
    };
    updateShardColors(flavourRef.current);
    shardsMesh.frustumCulled = false;
    scene.add(shardsMesh);

    // OrbitControls with exponential damping on GPU
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...DEFAULT_CAM_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.25;
    controls.maxDistance = 5.8;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.5;
    controls.update();

    const onControlStart = () => {
      transitionActiveRef.current = false;
      setActiveHotspot(null);
    };
    controls.addEventListener('start', onControlStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Frame pacing state (pauses WebGL offscreen to prevent page shimmer)
    let frameId = 0;
    let disposed = false;
    let isRunning = false;
    let isInView = false;
    let lastTimeMs = performance.now();
    let elapsed = 0;

    updateSceneFlavourRef.current = (nextFlavour: FlavourProfile) => {
      scene.background = new THREE.Color(nextFlavour.palette.bgStart);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.set(nextFlavour.palette.bgStart);
      }
      innerLiquidMat.color.set(nextFlavour.palette.liquidHex);
      milkRibbonMat.color.set(nextFlavour.palette.splashPrimaryHex);
      flavourRibbonMat.color.set(nextFlavour.palette.splashSecondaryHex);
      capMat.color.set(nextFlavour.palette.capHex);
      rimLight.color.set(nextFlavour.palette.rimLightHex);
      accentSpot.color.set(nextFlavour.palette.accent);
      updateShardColors(nextFlavour);

      const newLabel = createBottleLabelTexture(nextFlavour);
      newLabel.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      labelMat.map = newLabel;
      labelMat.needsUpdate = true;
      labelTexture.dispose();
      labelTexture = newLabel;

      if (!isRunning && !disposed) {
        renderer.render(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
      if (!isRunning && !disposed) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !isRunning) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function updateFrame(dt: number) {
      elapsed += dt;
      dropletsMesh.visible = condensationRef.current;

      if (!prefersReducedMotion && autoSpinRef.current) {
        bottleGroup.rotation.y += dt * 0.42;
        splashGroup.rotation.y -= dt * 0.24;
        splashGroup.position.y = Math.sin(elapsed * 1.4) * 0.032;
      }

      for (let i = 0; i < particleCount; i++) {
        const seed = shardSeeds[i];
        const a = seed.angle + (prefersReducedMotion ? 0 : elapsed * seed.speed * 0.42);
        const yOff = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.45 + i) * 0.055;
        _dummy.position.set(
          Math.cos(a) * seed.radius,
          seed.baseY + yOff,
          Math.sin(a) * seed.radius
        );
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(seed.scale * 0.85, seed.scale * 1.15, seed.scale * 0.85);
        _dummy.updateMatrix();
        shardsMesh.setMatrixAt(i, _dummy.matrix);
      }
      shardsMesh.instanceMatrix.needsUpdate = true;

      if (transitionActiveRef.current) {
        const damp = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(_camGoalPos, damp);
        controls.target.lerp(_camGoalTarget, damp);
        if (
          camera.position.distanceTo(_camGoalPos) < 0.015 &&
          controls.target.distanceTo(_camGoalTarget) < 0.015
        ) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          transitionActiveRef.current = false;
        }
      }

      controls.update();
    }

    function tick() {
      if (disposed || !isRunning) return;
      const now = performance.now();
      const dt = Math.min((now - lastTimeMs) / 1000, 0.06);
      lastTimeMs = now;
      updateFrame(dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const startLoop = () => {
      if (disposed || isRunning) return;
      isRunning = true;
      lastTimeMs = performance.now();
      tick();
    };

    const stopLoop = () => {
      isRunning = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };

    const syncPlaybackState = () => {
      if (isInView && !document.hidden) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    // Paint initial static frame immediately so canvas is never blank before scroll arrival
    updateFrame(0.016);
    renderer.render(scene, camera);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        syncPlaybackState();
      },
      { rootMargin: '120px 0px', threshold: 0.02 }
    );
    visibilityObserver.observe(container);
    document.addEventListener('visibilitychange', syncPlaybackState);

    return () => {
      disposed = true;
      stopLoop();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPlaybackState);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      outerBottleGeo.dispose();
      outerBottleMat.dispose();
      innerLiquidGeo.dispose();
      innerLiquidMat.dispose();
      labelGeo.dispose();
      labelMat.dispose();
      labelTexture.dispose();
      capGeo.dispose();
      capMat.dispose();
      ribGeo.dispose();
      ribMat.dispose();
      neckRingGeo.dispose();
      neckRingMat.dispose();
      dropletGeo.dispose();
      dropletMat.dispose();
      milkRibbonGeo.dispose();
      milkRibbonMat.dispose();
      flavourRibbonGeo.dispose();
      flavourRibbonMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      plinthRingGeo.dispose();
      plinthRingMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  const focusHotspot = (hotspot: ProductHotspot) => {
    soundEngine.playBottleInteraction();
    setActiveHotspot(hotspot);
    _camGoalPos.set(...hotspot.cameraPreset.position);
    _camGoalTarget.set(...hotspot.cameraPreset.target);
    transitionActiveRef.current = true;
  };

  const resetCamera = () => {
    soundEngine.playSoftTransition();
    setActiveHotspot(null);
    _camGoalPos.set(...DEFAULT_CAM_POS);
    _camGoalTarget.set(...DEFAULT_CAM_TARGET);
    transitionActiveRef.current = true;
  };

  return (
    <section
      id="products"
      aria-label="3D Product Showcase"
      className="scroll-mt-16 relative w-full min-h-[760px] h-[92vh] max-h-[960px] bg-[#130709] border-t border-white/10 overflow-hidden"
    >
      {/* Dedicated isolated WebGL canvas container */}
      <div
        ref={mountRef}
        data-testid="bottle-3d-canvas"
        data-flavour={activeFlavour.id}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {webglLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#130709] text-center p-8">
          <p className="text-xl font-display text-[#F8F3EC]">
            3D Studio paused while graphics context recovers.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-5 py-2.5 text-sm font-medium bg-[#B5121B] text-white rounded-md hover:bg-[#990F17] transition-colors"
          >
            Reload Studio
          </button>
        </div>
      )}

      {/* Top-Left Minimal Spec Title (safely below fixed 64px navbar) */}
      <div className="pointer-events-none absolute top-20 left-5 md:top-24 md:left-12 z-10 max-w-md">
        <p className="text-xs tracking-[0.22em] text-[#D6B278] uppercase font-medium">
          Interactive 3D Studio
        </p>
        <h2 className="mt-1.5 text-3xl md:text-4xl font-display font-semibold text-[#F8F3EC]">
          Sculpted for Chilled Perfection
        </h2>
        <p className="mt-2 text-sm text-[#D8C8BE] leading-relaxed">
          Drag to orbit 360° around the procedural Amul Kool bottle. Inspect condensation, cap
          knurling, and kinetic liquid ribbons across all four flavours.
        </p>
      </div>

      {/* Active Hotspot Detail Readout (safely below fixed 64px navbar) */}
      {activeHotspot && (
        <div
          role="region"
          aria-live="polite"
          className="absolute top-20 right-5 md:top-24 md:right-12 z-10 w-80 max-w-[calc(100vw-2.5rem)] rounded-lg bg-[#160B0C]/95 border border-white/15 p-5 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#D6B278]">{activeHotspot.subtitle}</p>
              <h3 className="mt-1 text-lg font-display font-semibold text-[#F8F3EC]">
                {activeHotspot.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={resetCamera}
              aria-label="Reset camera view"
              className="text-xs text-[#C7B3A6] hover:text-white px-2.5 py-1 rounded border border-white/15 whitespace-nowrap shrink-0"
            >
              Reset View
            </button>
          </div>
          <p className="mt-2.5 text-sm text-[#D8C8BE] leading-relaxed">
            {activeHotspot.description}
          </p>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (solid rgba, NO backdrop-filter over WebGL) */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 w-[min(940px,94vw)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockExpanded((prev) => !prev)}
          aria-expanded={dockExpanded}
          aria-controls="bottle-studio-dock"
          className="mb-1.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#180C0D]/95 border border-white/15 text-xs font-medium text-[#E5D7CE] hover:text-white hover:border-white/30 transition-colors whitespace-nowrap"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              Hide Studio Controls
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              Show Studio Controls
            </>
          )}
        </button>

        {dockExpanded && (
          <div
            id="bottle-studio-dock"
            className="w-full rounded-lg bg-[#160B0C]/95 border border-white/15 px-4 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-3"
          >
            {/* Flavour Selector */}
            <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="3D Bottle Flavour">
              {FLAVOURS.map((f) => {
                const selected = f.id === activeFlavour.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playLiquidSplash();
                      onSelectFlavour(f.id);
                    }}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                      selected
                        ? 'bg-[#B5121B] text-white'
                        : 'bg-white/5 text-[#D8C8BE] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                      style={{ backgroundColor: f.palette.liquidHex }}
                      aria-hidden="true"
                    />
                    {f.name}
                  </button>
                );
              })}
            </div>

            {/* Interactive Hotspots */}
            <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Bottle Inspection Hotspots">
              {PRODUCT_HOTSPOTS.map((spot) => {
                const isActive = activeHotspot?.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => focusHotspot(spot)}
                    className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#D6B278] text-[#140A08]'
                        : 'bg-white/5 text-[#D8C8BE] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    {spot.title}
                  </button>
                );
              })}
            </div>

            {/* Utility Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playBottleInteraction();
                  setShowCondensation((prev) => !prev);
                }}
                aria-pressed={showCondensation}
                className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  showCondensation
                    ? 'bg-white/15 text-white'
                    : 'bg-white/5 text-[#A8968B] hover:text-white'
                }`}
              >
                <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                Condensation
              </button>

              <button
                type="button"
                onClick={() => setAutoSpin((prev) => !prev)}
                aria-pressed={autoSpin}
                className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  autoSpin
                    ? 'bg-white/15 text-white'
                    : 'bg-white/5 text-[#A8968B] hover:text-white'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                Spin
              </button>

              <button
                type="button"
                onClick={resetCamera}
                aria-label="Reset 3D camera"
                className="p-1.5 rounded bg-white/5 text-[#D8C8BE] hover:bg-white/10 hover:text-white transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
