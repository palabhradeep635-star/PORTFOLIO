import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Wrapped2DFallbackBackdrop } from '../../fallback/WebGLFallback';

export type Wrapped3DMode =
  | 'opening-2026'
  | 'stats-monolith'
  | 'academic-tiers'
  | 'builder-assembly'
  | 'innovation-rotor'
  | 'credentials-emblem'
  | 'iterations-gyro'
  | 'toolkit-constellation'
  | 'finale-2027';

export type WebGLFallbackReason = 'unsupported' | 'context-lost' | 'init-failed';

export interface Wrapped3DStageProps {
  /** Active chapter index (0..8) driving the continuous 3D camera & sculpture spline */
  activeChapterIndex?: number;
  /** Optional explicit mode override when embedded or toggled */
  mode?: Wrapped3DMode;
  /** Selected platform index (0..3) in Scene 02 */
  activePlatformIndex?: number;
  /** Progress (0..1) of the 2026 -> 2027 sculptural digit transformation */
  morphTo2027Progress?: number;
  reducedMotion?: boolean;
  onFallbackChange?: (active: boolean, reason?: WebGLFallbackReason) => void;
  className?: string;
}

const CHAPTER_TO_MODE: Wrapped3DMode[] = [
  'opening-2026',
  'stats-monolith',
  'academic-tiers',
  'builder-assembly',
  'innovation-rotor',
  'credentials-emblem',
  'iterations-gyro',
  'toolkit-constellation',
  'finale-2027'
];

/**
 * Creates a procedural extruded 3D sculptural digit ('2', '0', '6', '7')
 * with deep architectural bevels (ManvsMachine / BUCK sculptural typography style).
 */
function createExtrudedDigitGeometry(digit: '2' | '0' | '6' | '7'): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();

  if (digit === '0') {
    shape.moveTo(-0.56, -0.88);
    shape.lineTo(0.56, -0.88);
    shape.lineTo(0.56, 0.88);
    shape.lineTo(-0.56, 0.88);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.21, -0.52);
    hole.lineTo(0.21, -0.52);
    hole.lineTo(0.21, 0.52);
    hole.lineTo(-0.21, 0.52);
    hole.closePath();
    shape.holes.push(hole);
  } else if (digit === '2') {
    shape.moveTo(-0.56, 0.88);
    shape.lineTo(0.56, 0.88);
    shape.lineTo(0.56, -0.06);
    shape.lineTo(-0.18, -0.06);
    shape.lineTo(-0.18, -0.52);
    shape.lineTo(0.56, -0.52);
    shape.lineTo(0.56, -0.88);
    shape.lineTo(-0.56, -0.88);
    shape.lineTo(-0.56, 0.24);
    shape.lineTo(0.18, 0.24);
    shape.lineTo(0.18, 0.52);
    shape.lineTo(-0.56, 0.52);
    shape.closePath();
  } else if (digit === '6') {
    shape.moveTo(-0.56, 0.88);
    shape.lineTo(0.56, 0.88);
    shape.lineTo(0.56, 0.52);
    shape.lineTo(-0.18, 0.52);
    shape.lineTo(-0.18, 0.16);
    shape.lineTo(0.56, 0.16);
    shape.lineTo(0.56, -0.88);
    shape.lineTo(-0.56, -0.88);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.18, -0.52);
    hole.lineTo(0.21, -0.52);
    hole.lineTo(0.21, -0.15);
    hole.lineTo(-0.18, -0.15);
    hole.closePath();
    shape.holes.push(hole);
  } else {
    // '7'
    shape.moveTo(-0.56, 0.88);
    shape.lineTo(0.56, 0.88);
    shape.lineTo(0.56, 0.45);
    shape.lineTo(0.06, -0.88);
    shape.lineTo(-0.34, -0.88);
    shape.lineTo(0.16, 0.52);
    shape.lineTo(-0.56, 0.52);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.055,
    bevelSegments: 4
  });
  geo.center();
  return geo;
}

export const Wrapped3DStage: React.FC<Wrapped3DStageProps> = ({
  activeChapterIndex = 0,
  mode,
  activePlatformIndex = 0,
  morphTo2027Progress = 0,
  reducedMotion = false,
  onFallbackChange,
  className = ''
}) => {
  const resolvedMode: Wrapped3DMode =
    mode || CHAPTER_TO_MODE[Math.max(0, Math.min(8, activeChapterIndex))] || 'opening-2026';

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const onFallbackChangeRef = useRef(onFallbackChange);
  onFallbackChangeRef.current = onFallbackChange;

  const stateRef = useRef({
    mode: resolvedMode,
    activeChapterIndex,
    activePlatformIndex,
    morphTo2027Progress,
    reducedMotion,
    pointerX: 0,
    pointerY: 0,
    scrollNorm: 0
  });

  const triggerRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current.mode = resolvedMode;
    stateRef.current.activeChapterIndex = activeChapterIndex;
    stateRef.current.activePlatformIndex = activePlatformIndex;
    stateRef.current.morphTo2027Progress = morphTo2027Progress;
    stateRef.current.reducedMotion = reducedMotion;
    triggerRenderRef.current?.();
  }, [resolvedMode, activeChapterIndex, activePlatformIndex, morphTo2027Progress, reducedMotion]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglSupported(false);
        onFallbackChangeRef.current?.(true, 'unsupported');
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglSupported(false);
      onFallbackChangeRef.current?.(true, 'unsupported');
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglSupported(false);
      onFallbackChangeRef.current?.(true, 'init-failed');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl && !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(1, container.clientWidth);
    const initH = Math.max(1, container.clientHeight);
    renderer.setSize(initW, initH);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envMap = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envMap;
    pmremGenerator.dispose();

    // Studio Lighting (Tendril / ManvsMachine sculptural specular highlights)
    const hemiLight = new THREE.HemisphereLight(0xf4eddb, 0x2020b8, 0.85);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 2.0);
    keyLight.position.set(5.5, 7.5, 6.5);
    if (!isSoftwareGl && !isMobile) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      const d = 5.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff6937, 1.35);
    rimLight.position.set(-6.5, 3.5, -4.5);
    scene.add(rimLight);

    const limeFillLight = new THREE.DirectionalLight(0xd9f94c, 0.8);
    limeFillLight.position.set(0, -5, 4);
    scene.add(limeFillLight);

    // PBR Materials Library
    const matLimeSatin = new THREE.MeshStandardMaterial({
      color: 0xd9f94c,
      roughness: 0.2,
      metalness: 0.22
    });
    const matVermilionMatte = new THREE.MeshStandardMaterial({
      color: 0xff6937,
      roughness: 0.42,
      metalness: 0.15
    });
    const matCobaltAnisotropic = new THREE.MeshPhysicalMaterial({
      color: 0x2020b8,
      roughness: 0.22,
      metalness: 0.78,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18
    });
    const matCreamCeramic = new THREE.MeshStandardMaterial({
      color: 0xf4eddb,
      roughness: 0.3,
      metalness: 0.1
    });
    const matInkMachined = new THREE.MeshStandardMaterial({
      color: 0x171717,
      roughness: 0.42,
      metalness: 0.68
    });

    // Root Sculptural World Group
    const rootSculpture = new THREE.Group();
    scene.add(rootSculpture);

    // 1. Monumental Extruded 3D Digits '2', '0', '2', '6' + '7'
    const geo2 = createExtrudedDigitGeometry('2');
    const geo0 = createExtrudedDigitGeometry('0');
    const geo6 = createExtrudedDigitGeometry('6');
    const geo7 = createExtrudedDigitGeometry('7');

    const digitsGroup = new THREE.Group();
    rootSculpture.add(digitsGroup);

    const digitMeshes: THREE.Mesh[] = [];
    const digitConfigs = [
      { geo: geo2, x: -2.2, mat: matCreamCeramic },
      { geo: geo0, x: -0.74, mat: matLimeSatin },
      { geo: geo2, x: 0.74, mat: matCreamCeramic },
      { geo: geo6, x: 2.2, mat: matVermilionMatte }
    ];

    digitConfigs.forEach((cfg) => {
      const mesh = new THREE.Mesh(cfg.geo, cfg.mat);
      mesh.position.set(cfg.x, 0.18, 0);
      mesh.castShadow = !isSoftwareGl && !isMobile;
      mesh.receiveShadow = !isSoftwareGl && !isMobile;
      digitsGroup.add(mesh);
      digitMeshes.push(mesh);
    });

    const digit7Mesh = new THREE.Mesh(geo7, matLimeSatin);
    digit7Mesh.position.set(2.2, 0.18, -1.5);
    digit7Mesh.scale.setScalar(0.001);
    digitsGroup.add(digit7Mesh);

    // 2. Studio Dumbar DEMO 2025 Inspired Kinetic Ribbon Knot & Distorted Orbital Rings
    const ribbonKnotGeo = new THREE.TorusKnotGeometry(2.65, 0.065, 96, 16, 2, 3);
    const ribbonKnotMesh = new THREE.Mesh(ribbonKnotGeo, matCobaltAnisotropic);
    ribbonKnotMesh.position.set(0, 0.1, -0.9);
    rootSculpture.add(ribbonKnotMesh);

    const outerRingGeo = new THREE.TorusGeometry(3.45, 0.05, 18, 84);
    const outerRingMesh = new THREE.Mesh(outerRingGeo, matLimeSatin);
    outerRingMesh.rotation.x = Math.PI * 0.36;
    rootSculpture.add(outerRingMesh);

    const innerRingGeo = new THREE.TorusGeometry(2.75, 0.04, 16, 72);
    const innerRingMesh = new THREE.Mesh(innerRingGeo, matVermilionMatte);
    innerRingMesh.rotation.y = Math.PI * 0.28;
    rootSculpture.add(innerRingMesh);

    // 3. Sculptural Totems (Octahedron, Hexagonal Prism, Stepped Plinth, Icosahedron)
    const octaGeo = new THREE.OctahedronGeometry(0.58, 0);
    const octaMesh = new THREE.Mesh(octaGeo, matLimeSatin);
    octaMesh.position.set(-3.1, 1.4, -0.5);
    rootSculpture.add(octaMesh);

    const prismGeo = new THREE.CylinderGeometry(0.48, 0.48, 1.05, 6);
    const prismMesh = new THREE.Mesh(prismGeo, matCobaltAnisotropic);
    prismMesh.position.set(3.1, -1.15, 0.45);
    rootSculpture.add(prismMesh);

    const icosaGeo = new THREE.IcosahedronGeometry(0.5, 0);
    const icosaMesh = new THREE.Mesh(icosaGeo, matVermilionMatte);
    icosaMesh.position.set(2.7, 1.55, -0.7);
    rootSculpture.add(icosaMesh);

    const plinthGeo = new THREE.BoxGeometry(5.8, 0.16, 1.4);
    const plinthMesh = new THREE.Mesh(plinthGeo, matInkMachined);
    plinthMesh.position.set(0, -1.08, 0);
    plinthMesh.receiveShadow = !isSoftwareGl && !isMobile;
    rootSculpture.add(plinthMesh);

    // 4. Soft Contact Shadow Plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const shadowPlaneGeo = new THREE.PlaneGeometry(7.8, 3.4);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.18, 0);
    rootSculpture.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let isVisibleInViewport = true;
    let renderBusy = false;
    let renderDirty = false;
    const clock = new THREE.Clock();

    const currentCamPos = new THREE.Vector3(0, 0.25, 7.4);
    const targetCamPos = new THREE.Vector3(0, 0.25, 7.4);
    let currentGroupRotY = 0;
    let currentGroupRotX = 0;
    let currentGroupPosY = 0;
    let currentMorph = 0;
    let currentDigitSpread = 1;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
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
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function stepAndRender() {
      const dt = Math.min(clock.getDelta(), 0.1);
      const {
        mode: activeMode,
        activePlatformIndex: pIdx,
        morphTo2027Progress: targetMorph,
        reducedMotion: isReduced,
        pointerX,
        pointerY,
        scrollNorm
      } = stateRef.current;

      // Continuous 9-Chapter Camera & Sculpture Spline Choreography (Tabasco / Lusion / Igloo style)
      let targetRotY = pointerX * 0.32 + scrollNorm * 0.45;
      let targetRotX = pointerY * 0.18;
      let targetPosY = 0;
      let targetSpread = 1.0;

      switch (activeMode) {
        case 'opening-2026':
          targetCamPos.set(0, 0.22, 7.2);
          targetSpread = 1.0;
          break;
        case 'stats-monolith':
          targetCamPos.set(0.55, 0.35, 6.6);
          targetRotY += (pIdx - 1.5) * 0.34;
          targetSpread = 1.08;
          break;
        case 'academic-tiers':
          targetCamPos.set(-0.85, 0.75, 7.5);
          targetRotX += 0.22;
          targetRotY -= 0.38;
          targetSpread = 1.18;
          break;
        case 'builder-assembly':
          targetCamPos.set(0.9, -0.25, 8.1);
          targetRotY += 0.52;
          targetRotX -= 0.16;
          targetSpread = 1.32;
          break;
        case 'innovation-rotor':
          targetCamPos.set(-0.4, 0.15, 6.4);
          targetRotY -= 0.65;
          targetRotX += 0.28;
          targetSpread = 1.15;
          break;
        case 'credentials-emblem':
          targetCamPos.set(0.35, 0.5, 7.0);
          targetRotY += 0.25;
          targetSpread = 1.05;
          break;
        case 'iterations-gyro':
          targetCamPos.set(-0.6, -0.35, 6.8);
          targetRotY -= 0.45;
          targetRotX -= 0.22;
          targetSpread = 1.24;
          break;
        case 'toolkit-constellation':
          targetCamPos.set(0, 0.6, 8.4);
          targetRotY += 0.75;
          targetSpread = 1.38;
          break;
        case 'finale-2027':
        default:
          targetCamPos.set(0, 0.18, 6.7);
          targetPosY = 0.05;
          targetSpread = 1.0;
          break;
      }

      const lambda = isReduced ? 40 : 6.2;
      currentCamPos.x = THREE.MathUtils.damp(currentCamPos.x, targetCamPos.x, lambda, dt);
      currentCamPos.y = THREE.MathUtils.damp(currentCamPos.y, targetCamPos.y, lambda, dt);
      currentCamPos.z = THREE.MathUtils.damp(currentCamPos.z, targetCamPos.z, lambda, dt);
      camera.position.copy(currentCamPos);
      camera.lookAt(0, 0, 0);

      currentGroupRotY = THREE.MathUtils.damp(currentGroupRotY, targetRotY, lambda, dt);
      currentGroupRotX = THREE.MathUtils.damp(currentGroupRotX, targetRotX, lambda, dt);
      currentGroupPosY = THREE.MathUtils.damp(currentGroupPosY, targetPosY, lambda, dt);
      currentDigitSpread = THREE.MathUtils.damp(currentDigitSpread, targetSpread, lambda, dt);

      rootSculpture.rotation.y = currentGroupRotY;
      rootSculpture.rotation.x = currentGroupRotX;
      rootSculpture.position.y = currentGroupPosY;

      // Exploded / assembled digit spacing along X & Z based on chapter depth
      const basePositions = [-2.2, -0.74, 0.74, 2.2];
      digitMeshes.forEach((m, i) => {
        m.position.x = basePositions[i] * currentDigitSpread;
        m.position.z = (i % 2 === 0 ? 1 : -1) * (currentDigitSpread - 1) * 0.9;
      });

      // Finale 2026 -> 2027 sculptural swap on the 4th digit ('6' -> '7')
      const desiredMorph =
        activeMode === 'finale-2027' ? Math.max(0.88, targetMorph) : targetMorph;
      currentMorph = THREE.MathUtils.damp(currentMorph, desiredMorph, lambda, dt);

      const digit6Mesh = digitMeshes[3];
      if (digit6Mesh) {
        const s6 = Math.max(0.001, 1 - currentMorph);
        digit6Mesh.scale.set(s6, s6, s6);
        digit6Mesh.rotation.x = currentMorph * Math.PI * 0.55;
        digit6Mesh.position.y = 0.18 + currentMorph * 0.85;
      }

      const s7 = Math.max(0.001, currentMorph);
      digit7Mesh.scale.set(s7, s7, s7);
      digit7Mesh.position.x = 2.2 * currentDigitSpread;
      digit7Mesh.position.z = (1 - currentMorph) * -1.4;
      digit7Mesh.rotation.x = (1 - currentMorph) * -Math.PI * 0.55;

      // Kinetic ribbon & rings choreography
      ribbonKnotMesh.rotation.z = currentGroupRotY * 0.85 + currentMorph * 0.9;
      ribbonKnotMesh.rotation.x = currentGroupRotX * 0.7;
      outerRingMesh.rotation.z = currentGroupRotY * 0.65 + currentMorph * 0.85;
      innerRingMesh.rotation.x = currentGroupRotX * 0.9 - currentMorph * 0.65;
      octaMesh.rotation.y = currentGroupRotY * 1.6 + pIdx * 0.65;
      prismMesh.rotation.x = currentGroupRotX * 1.5 + pIdx * 0.55;
      icosaMesh.rotation.z = currentGroupRotY * 1.4 - pIdx * 0.45;

      renderer.render(scene, camera);

      const stillSettling =
        Math.abs(currentCamPos.x - targetCamPos.x) > 0.003 ||
        Math.abs(currentCamPos.y - targetCamPos.y) > 0.003 ||
        Math.abs(currentCamPos.z - targetCamPos.z) > 0.003 ||
        Math.abs(currentGroupRotY - targetRotY) > 0.003 ||
        Math.abs(currentGroupRotX - targetRotX) > 0.003 ||
        Math.abs(currentDigitSpread - targetSpread) > 0.003 ||
        Math.abs(currentMorph - desiredMorph) > 0.003;

      return stillSettling;
    }

    function requestRender() {
      if (!isVisibleInViewport || document.hidden) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        const needsMoreFrames = stepAndRender();
        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    triggerRenderRef.current = requestRender;
    requestRender();

    const handlePointerMove = (e: PointerEvent) => {
      if (stateRef.current.reducedMotion) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      stateRef.current.pointerX = (e.clientX / w - 0.5) * 2;
      stateRef.current.pointerY = (e.clientY / h - 0.5) * 2;
      requestRender();
    };

    const handleScroll = () => {
      if (stateRef.current.reducedMotion) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      stateRef.current.scrollNorm = (window.scrollY / maxScroll - 0.5) * 2;
      requestRender();
    };

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    const handleVisibility = () => {
      if (!document.hidden && isVisibleInViewport) {
        clock.getDelta();
        requestRender();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisibleInViewport = entry.isIntersecting;
          if (isVisibleInViewport) {
            clock.getDelta();
            requestRender();
          }
        });
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      setWebglSupported(false);
      onFallbackChangeRef.current?.(true, 'context-lost');
    };

    const handleContextRestored = () => {
      setWebglSupported(true);
      onFallbackChangeRef.current?.(false);
      clock.getDelta();
      requestRender();
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      triggerRenderRef.current = null;
      io.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost, false);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored, false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);

      geo2.dispose();
      geo0.dispose();
      geo6.dispose();
      geo7.dispose();
      ribbonKnotGeo.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      octaGeo.dispose();
      prismGeo.dispose();
      icosaGeo.dispose();
      plinthGeo.dispose();
      shadowPlaneGeo.dispose();

      matLimeSatin.dispose();
      matVermilionMatte.dispose();
      matCobaltAnisotropic.dispose();
      matCreamCeramic.dispose();
      matInkMachined.dispose();
      shadowPlaneMat.dispose();
      shadowTex.dispose();
      envMap.dispose();

      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglSupported) {
    const show2027 = resolvedMode === 'finale-2027' || morphTo2027Progress > 0.5;
    return (
      <Wrapped2DFallbackBackdrop
        activeChapterIndex={activeChapterIndex}
        show2027={show2027}
        className={className}
      />
    );
  }

  return (
    <div
      ref={canvasMountRef}
      className={`w-full h-full relative select-none ${className}`}
      aria-label="Interactive 3D Sculptural Year Monument"
    />
  );
};
