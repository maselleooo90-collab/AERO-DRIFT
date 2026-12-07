import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ShoeTheme } from '@/src/data/shoes';

interface ThreeHeroBackdropProps {
  theme: ShoeTheme;
  shoeIndex: number;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}

const _targetPrimary = new THREE.Color();
const _targetAccent = new THREE.Color();
const _targetHighlight = new THREE.Color();
const _dummy = new THREE.Object3D();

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

export function ThreeHeroBackdrop({
  theme,
  shoeIndex,
  mouseRef,
}: ThreeHeroBackdropProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<ShoeTheme>(theme);
  const pulseRef = useRef(0);

  useEffect(() => {
    themeRef.current = theme;
    pulseRef.current = 1;
  }, [theme, shoeIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Warm key + cool hemisphere + rim light
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3b2416, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc7d2fe, 1.5);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // Composite hero sculptural 3D gyro-torsion halo
    const rig = new THREE.Group();
    scene.add(rig);

    const primaryMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(themeRef.current.esp),
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });

    const accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(themeRef.current.gold),
      metalness: 0.88,
      roughness: 0.18,
      anisotropy: 0.7,
    });

    const tipMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(themeRef.current.tip),
      metalness: 0.45,
      roughness: 0.28,
      clearcoat: 0.8,
    });

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      primaryMat,
      accentMat,
      tipMat,
    ];

    // Outer beveled carbon ring
    const outerGeo = new THREE.TorusGeometry(2.55, 0.055, 20, 120);
    const outerRing = new THREE.Mesh(outerGeo, primaryMat);
    outerRing.rotation.x = Math.PI * 0.16;
    outerRing.rotation.y = -Math.PI * 0.08;
    rig.add(outerRing);
    disposables.push(outerGeo);

    // Inner metallic propulsion ring
    const innerGeo = new THREE.TorusGeometry(2.08, 0.028, 16, 100);
    const innerRing = new THREE.Mesh(innerGeo, accentMat);
    innerRing.rotation.x = -Math.PI * 0.18;
    innerRing.rotation.y = Math.PI * 0.12;
    rig.add(innerRing);
    disposables.push(innerGeo);

    // 6 sculpted aerodynamic fins via ExtrudeGeometry with bevels
    const finShape = new THREE.Shape();
    finShape.moveTo(-0.08, -0.02);
    finShape.lineTo(0.14, -0.02);
    finShape.quadraticCurveTo(0.2, 0.04, 0.08, 0.12);
    finShape.lineTo(-0.08, 0.06);
    finShape.closePath();

    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    finGeo.center();
    disposables.push(finGeo);

    const finGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const fin = new THREE.Mesh(finGeo, i % 2 === 0 ? accentMat : tipMat);
      fin.position.set(Math.cos(ang) * 2.55, Math.sin(ang) * 2.55, 0);
      fin.rotation.z = ang + Math.PI / 2;
      finGroup.add(fin);
    }
    outerRing.add(finGroup);

    // Orbiting Plushfoam nitrogen micro-capsules (InstancedMesh)
    const beadCount = 36;
    const beadGeo = new THREE.IcosahedronGeometry(0.055, 1);
    const beadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.15,
    });
    const beads = new THREE.InstancedMesh(beadGeo, beadMat, beadCount);
    const beadMeta: Array<{ r: number; speed: number; phase: number; yAmp: number; scale: number }> = [];
    for (let i = 0; i < beadCount; i++) {
      const r = 2.15 + (i % 5) * 0.32;
      const speed = (0.14 + (i % 7) * 0.03) * (i % 2 === 0 ? 1 : -1);
      const phase = (i / beadCount) * Math.PI * 2;
      const yAmp = 0.28 + (i % 4) * 0.14;
      const scale = 0.65 + (i % 5) * 0.22;
      beadMeta.push({ r, speed, phase, yAmp, scale });
      beads.setColorAt(i, new THREE.Color(i % 2 === 0 ? themeRef.current.gold : themeRef.current.tip));
    }
    beads.computeBoundingSphere();
    beads.frustumCulled = false;
    rig.add(beads);
    disposables.push(beadGeo, beadMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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
    let elapsed = 0;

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
      if (!reducedMotion) {
        elapsed += dt;
      }

      const t = themeRef.current;
      _targetPrimary.set(t.esp);
      _targetAccent.set(t.gold);
      _targetHighlight.set(t.tip);

      const lerpAlpha = 1 - Math.exp(-3.2 * dt);
      primaryMat.color.lerp(_targetPrimary, lerpAlpha);
      accentMat.color.lerp(_targetAccent, lerpAlpha);
      tipMat.color.lerp(_targetHighlight, lerpAlpha);

      pulseRef.current = THREE.MathUtils.damp(pulseRef.current, 0, 3.8, dt);
      const pulseScale = 1 + pulseRef.current * 0.075;
      rig.scale.setScalar(pulseScale);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      rig.rotation.y = THREE.MathUtils.damp(rig.rotation.y, mx * 0.28 + pulseRef.current * 0.4, 4, dt);
      rig.rotation.x = THREE.MathUtils.damp(rig.rotation.x, -my * 0.18, 4, dt);

      outerRing.rotation.z = elapsed * 0.18;
      innerRing.rotation.z = -elapsed * 0.25;

      for (let i = 0; i < beadCount; i++) {
        const b = beadMeta[i];
        const a = b.phase + elapsed * b.speed;
        _dummy.position.set(
          Math.cos(a) * b.r,
          Math.sin(a * 1.4) * b.yAmp,
          Math.sin(a) * (b.r * 0.42) - 0.5,
        );
        _dummy.rotation.set(a, a * 0.7, 0);
        _dummy.scale.setScalar(b.scale * (1 + pulseRef.current * 0.3));
        _dummy.updateMatrix();
        beads.setMatrixAt(i, _dummy.matrix);
      }
      beads.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (reducedMotion) return;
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
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mouseRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1]"
    />
  );
}
