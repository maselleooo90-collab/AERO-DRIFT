import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, EyeOff, RotateCcw, Layers, Sparkles } from 'lucide-react';
import type { ShoeModel } from '@/src/data/shoes';
import { Button } from '@/src/components/ui/button';
import { Slider } from '@/src/components/ui/slider';
import { Badge } from '@/src/components/ui/badge';

type CameraPreset = 'profile' | 'sole' | 'heel' | 'top';

const PRESETS: Record<CameraPreset, { label: string; pos: [number, number, number]; target: [number, number, number] }> = {
  profile: { label: 'Profile', pos: [0.35, 1.05, 4.4], target: [0, 0.25, 0] },
  sole: { label: 'Carbon Sole', pos: [1.8, -1.35, 3.6], target: [0, -0.2, 0] },
  heel: { label: 'Heel Cage', pos: [-3.4, 1.35, 2.3], target: [-0.4, 0.3, 0] },
  top: { label: '3D Knit', pos: [0.2, 3.8, 1.7], target: [0, 0.1, 0] },
};

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createKnitTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e5e5e5';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 16) {
      const offset = (y / 16) % 2 === 0 ? 0 : 8;
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.arc((x + offset) % 256, y + 6, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc((x + offset + 4) % 256, y + 12, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCarbonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = (x + y) % 32 === 0 ? '#2f2f37' : '#222228';
      ctx.fillRect(x, y, 8, 8);
      ctx.fillRect(x + 8, y + 8, 8, 8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _cUpper = new THREE.Color();
const _cAccent = new THREE.Color();
const _cEsp = new THREE.Color();
const _cTip = new THREE.Color();
const _cLace = new THREE.Color();
const _camGoal = new THREE.Vector3();
const _tgtGoal = new THREE.Vector3();

export function ThreeShoeLab({ shoe }: { shoe: ShoeModel }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [exploded, setExploded] = useState(0);
  const [preset, setPreset] = useState<CameraPreset>('profile');
  const [dockOpen, setDockOpen] = useState(true);
  const [autoSpin, setAutoSpin] = useState(true);

  const explodedRef = useRef(exploded);
  const presetRef = useRef<CameraPreset>(preset);
  const presetDirtyRef = useRef(false);
  const autoSpinRef = useRef(autoSpin);
  const shoeRef = useRef(shoe);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    shoeRef.current = shoe;
  }, [shoe]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  const selectPreset = (p: CameraPreset) => {
    setPreset(p);
    presetRef.current = p;
    presetDirtyRef.current = true;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 900;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(...PRESETS.profile.pos);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-point studio lighting + warm/cool contrast
    const hemi = new THREE.HemisphereLight(0xf0f9ff, 0x3b2416, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5ea, 2.1);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.4);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 7.2;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.target.set(...PRESETS.profile.target);

    controls.addEventListener('start', () => {
      presetDirtyRef.current = false;
      setAutoSpin(false);
    });

    // Procedural PBR textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const knitTex = createKnitTexture();
    knitTex.anisotropy = maxAniso;
    const carbonTex = createCarbonTexture();
    carbonTex.anisotropy = maxAniso;
    const shadowTex = createContactShadowTexture();

    // PBR Materials
    const outsoleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(shoeRef.current.theme.esp),
      roughness: 0.88,
      metalness: 0.05,
    });
    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: carbonTex,
      roughness: 0.24,
      metalness: 0.65,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
    });
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xfaf7f2,
      roughness: 0.62,
      metalness: 0.02,
    });
    const upperMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(shoeRef.current.theme.bgA),
      map: knitTex,
      roughness: 0.78,
      metalness: 0.04,
      sheen: 0.85,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(shoeRef.current.theme.glow),
    });
    const heelCageMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(shoeRef.current.theme.tip),
      roughness: 0.26,
      metalness: 0.35,
      clearcoat: 0.75,
    });
    const strutMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(shoeRef.current.theme.gold),
      roughness: 0.2,
      metalness: 0.88,
      anisotropy: 0.75,
    });
    const laceMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(shoeRef.current.theme.pale),
      roughness: 0.72,
      metalness: 0.05,
    });
    const insoleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(shoeRef.current.theme.burnt),
      roughness: 0.68,
      metalness: 0.05,
    });

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      knitTex,
      carbonTex,
      shadowTex,
      outsoleMat,
      carbonMat,
      foamMat,
      upperMat,
      heelCageMat,
      strutMat,
      laceMat,
      insoleMat,
    ];

    // Composite 10-part Sneaker Group
    const shoeGroup = new THREE.Group();
    scene.add(shoeGroup);

    // 1. Ground contact shadow
    const shadowPlaneGeo = new THREE.PlaneGeometry(4.4, 2.2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.66;
    scene.add(shadowPlane);
    disposables.push(shadowPlaneGeo, shadowPlaneMat);

    // 2. Outsole Traction Layer + Waffle Lugs
    const outsoleGroup = new THREE.Group();
    const soleShape = new THREE.Shape();
    soleShape.moveTo(-1.32, -0.02);
    soleShape.quadraticCurveTo(-0.35, -0.06, 0.55, -0.03);
    soleShape.quadraticCurveTo(1.28, 0.02, 1.48, 0.14);
    soleShape.lineTo(1.42, 0.22);
    soleShape.quadraticCurveTo(0.85, 0.09, -0.25, 0.08);
    soleShape.lineTo(-1.35, 0.12);
    soleShape.closePath();

    const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.88,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    soleGeo.center();
    const soleMesh = new THREE.Mesh(soleGeo, outsoleMat);
    soleMesh.castShadow = true;
    soleMesh.receiveShadow = true;
    outsoleGroup.add(soleMesh);

    const lugGeo = new THREE.BoxGeometry(0.14, 0.045, 0.28);
    for (let i = -5; i <= 5; i++) {
      for (let row = -1; row <= 1; row += 2) {
        const lug = new THREE.Mesh(lugGeo, outsoleMat);
        lug.position.set(i * 0.23, -0.14, row * 0.24);
        outsoleGroup.add(lug);
      }
    }
    outsoleGroup.position.y = -0.44;
    shoeGroup.add(outsoleGroup);
    disposables.push(soleGeo, lugGeo);

    // 3. Carbon Propulsion Shank Plate
    const carbonGroup = new THREE.Group();
    const plateShape = new THREE.Shape();
    plateShape.moveTo(-1.12, 0.02);
    plateShape.quadraticCurveTo(-0.1, 0.16, 0.72, 0.06);
    plateShape.lineTo(1.22, 0.14);
    plateShape.lineTo(1.18, 0.2);
    plateShape.quadraticCurveTo(0.1, 0.14, -1.08, 0.08);
    plateShape.closePath();

    const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.64,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    plateGeo.center();
    const plateMesh = new THREE.Mesh(plateGeo, carbonMat);
    plateMesh.castShadow = true;
    carbonGroup.add(plateMesh);
    carbonGroup.position.y = -0.28;
    shoeGroup.add(carbonGroup);
    disposables.push(plateGeo);

    // 4. Sculpted Plushfoam Midsole
    const midsoleGroup = new THREE.Group();
    const midShape = new THREE.Shape();
    midShape.moveTo(-1.42, 0.0);
    midShape.quadraticCurveTo(-0.4, -0.05, 0.55, -0.02);
    midShape.quadraticCurveTo(1.32, 0.04, 1.54, 0.22);
    midShape.quadraticCurveTo(1.48, 0.36, 0.85, 0.34);
    midShape.quadraticCurveTo(-0.1, 0.32, -0.68, 0.42);
    midShape.quadraticCurveTo(-1.24, 0.48, -1.46, 0.32);
    midShape.closePath();

    const midGeo = new THREE.ExtrudeGeometry(midShape, {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 4,
    });
    midGeo.center();
    const midMesh = new THREE.Mesh(midGeo, foamMat);
    midMesh.castShadow = true;
    midMesh.receiveShadow = true;
    midsoleGroup.add(midMesh);
    midsoleGroup.position.y = -0.08;
    shoeGroup.add(midsoleGroup);
    disposables.push(midGeo);

    // 5. Anatomical Plushfoam Insole
    const insoleGroup = new THREE.Group();
    const insoleGeo = new THREE.BoxGeometry(2.45, 0.06, 0.72);
    const insoleMesh = new THREE.Mesh(insoleGeo, insoleMat);
    insoleGroup.add(insoleMesh);
    insoleGroup.position.set(0.02, 0.12, 0);
    shoeGroup.add(insoleGroup);
    disposables.push(insoleGeo);

    // 6. Engineered 3D Knit Upper
    const upperGroup = new THREE.Group();
    const upShape = new THREE.Shape();
    upShape.moveTo(-1.32, 0.0);
    upShape.lineTo(1.36, 0.0);
    upShape.quadraticCurveTo(1.42, 0.34, 0.82, 0.46);
    upShape.quadraticCurveTo(0.22, 0.62, -0.25, 0.88);
    upShape.quadraticCurveTo(-0.56, 0.74, -0.84, 0.76);
    upShape.quadraticCurveTo(-1.12, 0.88, -1.28, 0.92);
    upShape.quadraticCurveTo(-1.42, 0.56, -1.32, 0.0);
    upShape.closePath();

    const upGeo = new THREE.ExtrudeGeometry(upShape, {
      depth: 0.76,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.07,
      bevelSegments: 5,
    });
    upGeo.center();
    const upMesh = new THREE.Mesh(upGeo, upperMat);
    upMesh.castShadow = true;
    upMesh.receiveShadow = true;
    upperGroup.add(upMesh);
    upperGroup.position.set(-0.02, 0.46, 0);
    shoeGroup.add(upperGroup);
    disposables.push(upGeo);

    // 7. Side Metallic Aerodynamic Speed Struts (Quarter detail)
    const strutGroup = new THREE.Group();
    const strutCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 0.25, 0.49),
      new THREE.Vector3(-0.25, 0.32, 0.5),
      new THREE.Vector3(0.45, 0.2, 0.47),
      new THREE.Vector3(0.95, 0.14, 0.42),
    ]);
    const strutCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 0.25, -0.49),
      new THREE.Vector3(-0.25, 0.32, -0.5),
      new THREE.Vector3(0.45, 0.2, -0.47),
      new THREE.Vector3(0.95, 0.14, -0.42),
    ]);
    const strutGeoL = new THREE.TubeGeometry(strutCurveL, 32, 0.032, 10, false);
    const strutGeoR = new THREE.TubeGeometry(strutCurveR, 32, 0.032, 10, false);
    strutGroup.add(new THREE.Mesh(strutGeoL, strutMat));
    strutGroup.add(new THREE.Mesh(strutGeoR, strutMat));
    strutGroup.position.y = 0.22;
    shoeGroup.add(strutGroup);
    disposables.push(strutGeoL, strutGeoR);

    // 8. Molded TPU Heel Counter Cage
    const heelGroup = new THREE.Group();
    const heelCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.88, 0.18, 0.48),
      new THREE.Vector3(-1.38, 0.28, 0.38),
      new THREE.Vector3(-1.5, 0.36, 0),
      new THREE.Vector3(-1.38, 0.28, -0.38),
      new THREE.Vector3(-0.88, 0.18, -0.48),
    ]);
    const heelGeo = new THREE.TubeGeometry(heelCurve, 36, 0.072, 12, false);
    const heelMesh = new THREE.Mesh(heelGeo, heelCageMat);
    heelMesh.castShadow = true;
    heelGroup.add(heelMesh);
    heelGroup.position.y = 0.25;
    shoeGroup.add(heelGroup);
    disposables.push(heelGeo);

    // 9. Padded Tongue + Recycled Lace System (4 crossed tubes + metallic aglets)
    const laceGroup = new THREE.Group();
    const tongueGeo = new THREE.BoxGeometry(0.68, 0.12, 0.56);
    const tongueMesh = new THREE.Mesh(tongueGeo, upperMat);
    tongueMesh.rotation.z = -0.52;
    tongueMesh.position.set(0.05, 0.72, 0);
    laceGroup.add(tongueMesh);
    disposables.push(tongueGeo);

    const agletGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.08, 10);
    disposables.push(agletGeo);

    for (let i = 0; i < 4; i++) {
      const xBase = -0.15 + i * 0.2;
      const yBase = 0.84 - i * 0.11;
      const c1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xBase, yBase, 0.28),
        new THREE.Vector3(xBase + 0.09, yBase + 0.05, 0),
        new THREE.Vector3(xBase + 0.16, yBase - 0.08, -0.28),
      ]);
      const c2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xBase, yBase, -0.28),
        new THREE.Vector3(xBase + 0.09, yBase + 0.05, 0),
        new THREE.Vector3(xBase + 0.16, yBase - 0.08, 0.28),
      ]);
      const g1 = new THREE.TubeGeometry(c1, 18, 0.02, 8, false);
      const g2 = new THREE.TubeGeometry(c2, 18, 0.02, 8, false);
      laceGroup.add(new THREE.Mesh(g1, laceMat));
      laceGroup.add(new THREE.Mesh(g2, laceMat));
      disposables.push(g1, g2);

      const agletL = new THREE.Mesh(agletGeo, strutMat);
      agletL.position.set(xBase, yBase + 0.02, 0.31);
      agletL.rotation.x = Math.PI / 2;
      laceGroup.add(agletL);

      const agletR = new THREE.Mesh(agletGeo, strutMat);
      agletR.position.set(xBase, yBase + 0.02, -0.31);
      agletR.rotation.x = Math.PI / 2;
      laceGroup.add(agletR);
    }
    shoeGroup.add(laceGroup);

    // Store rest Y offsets for Exploded View animation
    const parts = [
      { group: outsoleGroup, baseY: -0.44, explodeY: -0.62 },
      { group: carbonGroup, baseY: -0.28, explodeY: -0.34 },
      { group: midsoleGroup, baseY: -0.08, explodeY: -0.08 },
      { group: insoleGroup, baseY: 0.12, explodeY: 0.24 },
      { group: upperGroup, baseY: 0.46, explodeY: 0.52 },
      { group: strutGroup, baseY: 0.22, explodeY: 0.62 },
      { group: heelGroup, baseY: 0.25, explodeY: 0.68 },
      { group: laceGroup, baseY: 0, explodeY: 0.92 },
    ];

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let frameId = 0;
    let lastTime = performance.now();
    let currentExplode = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Smoothly damp material colors to current theme
      const th = shoeRef.current.theme;
      _cUpper.set(th.bgA);
      _cAccent.set(th.gold);
      _cEsp.set(th.esp);
      _cTip.set(th.tip);
      _cLace.set(th.pale);

      const colorAlpha = 1 - Math.exp(-4.5 * dt);
      upperMat.color.lerp(_cUpper, colorAlpha);
      upperMat.sheenColor.lerp(_cLace, colorAlpha);
      outsoleMat.color.lerp(_cEsp, colorAlpha);
      heelCageMat.color.lerp(_cTip, colorAlpha);
      strutMat.color.lerp(_cAccent, colorAlpha);
      laceMat.color.lerp(_cLace, colorAlpha);
      insoleMat.color.lerp(_cTip, colorAlpha);

      // Exploded view damping
      currentExplode = THREE.MathUtils.damp(currentExplode, explodedRef.current, 6.5, dt);
      for (const p of parts) {
        p.group.position.y = p.baseY + p.explodeY * currentExplode;
      }
      shadowPlaneMat.opacity = 0.55 - currentExplode * 0.22;

      // Auto rotate gently when enabled
      if (autoSpinRef.current && !reducedMotion && !presetDirtyRef.current) {
        shoeGroup.rotation.y += dt * 0.32;
      }

      // Smoothly transition camera preset until arrival
      if (presetDirtyRef.current) {
        const pr = PRESETS[presetRef.current];
        _camGoal.set(...pr.pos);
        _tgtGoal.set(...pr.target);
        const camAlpha = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(_camGoal, camAlpha);
        controls.target.lerp(_tgtGoal, camAlpha);
        if (camera.position.distanceTo(_camGoal) < 0.025) {
          camera.position.copy(_camGoal);
          controls.target.copy(_tgtGoal);
          presetDirtyRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] md:h-[620px] rounded-[28px] md:rounded-[32px] border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--glow)_70%,transparent),color-mix(in_srgb,var(--bgA)_45%,transparent)_75%)] shadow-[0_24px_60px_color-mix(in_srgb,var(--sh)_18%,transparent)] overflow-hidden">
      {/* Top minimal spec header */}
      <div className="pointer-events-none absolute top-4 md:top-5 left-4 md:left-6 right-4 md:right-6 z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Badge variant="default">3D LAB · PBR</Badge>
          <span className="font-mono-tech text-[11px] md:text-xs font-bold uppercase tracking-widest text-[var(--sub)]">
            {shoe.num} · {shoe.model} ({shoe.name})
          </span>
        </div>
        <span className="hidden sm:inline-block font-mono-tech text-xs font-semibold text-[var(--sub)]">
          Drag to orbit 360° · Scroll to zoom
        </span>
      </div>

      {/* Isolated WebGL canvas mount */}
      <div
        ref={mountRef}
        data-no-smooth-scroll="true"
        data-cursor="DRAG 3D"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Collapsible Bottom Control Dock (no backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(860px,94%)]">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--esp)] px-4 py-1.5 text-[11px] font-bold tracking-wider uppercase text-[var(--gold)] shadow-md cursor-pointer hover:brightness-110"
        >
          {dockOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : 'Show Studio Controls'}</span>
        </button>

        {dockOpen && (
          <div className="w-full rounded-2xl bg-[color-mix(in_srgb,var(--bgB)_94%,white)] border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] px-4 py-3.5 shadow-[0_14px_34px_color-mix(in_srgb,var(--sh)_20%,transparent)] flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Exploded slider */}
            <div className="flex items-center gap-3 w-full lg:w-[270px]">
              <Layers className="w-4 h-4 text-[var(--ink)] shrink-0" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)] whitespace-nowrap">
                Explode
              </span>
              <Slider
                value={exploded}
                onChange={setExploded}
                ariaLabel="Exploded sneaker anatomy slider"
              />
              <span className="font-mono-tech text-xs font-bold w-9 text-right text-[var(--sub)]">
                {Math.round(exploded * 100)}%
              </span>
            </div>

            {/* Camera presets */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {(Object.keys(PRESETS) as CameraPreset[]).map((key) => (
                <Button
                  key={key}
                  size="sm"
                  variant={preset === key ? 'default' : 'secondary'}
                  onClick={() => selectPreset(key)}
                >
                  {PRESETS[key].label}
                </Button>
              ))}
            </div>

            {/* Spin & Reset */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant={autoSpin ? 'default' : 'outline'}
                onClick={() => setAutoSpin((s) => !s)}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{autoSpin ? 'Spin On' : 'Spin Off'}</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setExploded(0);
                  selectPreset('profile');
                  setAutoSpin(true);
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
