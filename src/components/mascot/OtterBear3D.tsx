import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export type BearMood = 'point' | 'idle' | 'happy' | 'celebrate' | 'sad';

interface Props {
  mood?: BearMood;
  height?: number;
  className?: string;
  autoRotate?: boolean;
  interactive?: boolean;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(15, 35, 66, 0.32)');
    grad.addColorStop(0.6, 'rgba(15, 35, 66, 0.12)');
    grad.addColorStop(1, 'rgba(15, 35, 66, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const OtterBear3D: React.FC<Props> = ({
  mood = 'point',
  height = 360,
  className = '',
  autoRotate = true,
  interactive = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<BearMood>(mood);
  const autoRef = useRef<boolean>(autoRotate);

  useEffect(() => { moodRef.current = mood; }, [mood]);
  useEffect(() => { autoRef.current = autoRotate; }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 300;
    const h = container.clientHeight || height;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / h, 0.1, 50);
    camera.position.set(0, 1.2, 6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, h);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // ===== IBL via RoomEnvironment (kunci visual bagus) =====
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // ===== LIGHTS =====
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0xfef3c7, 0.9);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(3, 5, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.75);
    rimLight.position.set(-3.5, 2.5, -2.5);
    scene.add(rimLight);

    // ===== MATERIALS (physical untuk glossy parts) =====
    const furMat = new THREE.MeshStandardMaterial({ color: 0xc98a5e, roughness: 0.78, metalness: 0.02 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.86, metalness: 0.0 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf7c6c9, roughness: 0.8 });
    const darkMat = new THREE.MeshPhysicalMaterial({ color: 0x161210, roughness: 0.14, clearcoat: 0.9, metalness: 0.05 });
    const noseMat = new THREE.MeshPhysicalMaterial({ color: 0x4a342a, roughness: 0.28, clearcoat: 0.6 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0x4aa8f0, roughness: 0.55, metalness: 0.05 });
    const emblemMat = new THREE.MeshStandardMaterial({ color: 0xf5d442, roughness: 0.3, metalness: 0.25 });
    const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // ===== CONTACT SHADOW =====
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 2.1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    // ===== ROOT =====
    const root = new THREE.Group();
    root.position.set(0, -0.2, 0);
    scene.add(root);

    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // Badan + perut
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), furMat);
    body.scale.set(1, 1.05, 0.85);
    body.castShadow = true;
    bodyGroup.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 40), creamMat);
    belly.scale.set(1, 1.25, 0.55);
    belly.position.set(0, -0.08, 0.5);
    bodyGroup.add(belly);

    // ===== KEPALA (group) =====
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.5, 0.05);
    bodyGroup.add(headGroup);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.8, 48, 48), furMat);
    headMesh.scale.set(1.08, 0.94, 0.98);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Telinga (group outer + inner)
    const earGeo = new THREE.SphereGeometry(0.2, 24, 24);
    const earInnerGeo = new THREE.SphereGeometry(0.1, 20, 20);
    [-0.52, 0.52].forEach((x) => {
      const ear = new THREE.Group();
      ear.position.set(x, 0.55, 0);
      const outer = new THREE.Mesh(earGeo, furMat);
      const inner = new THREE.Mesh(earInnerGeo, pinkMat);
      inner.position.set(0, 0, 0.13);
      ear.add(outer, inner);
      headGroup.add(ear);
    });

    // Moncong
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 32), creamMat);
    muzzle.scale.set(1, 0.8, 0.7);
    muzzle.position.set(0.05, -0.18, 0.55);
    headGroup.add(muzzle);

    // Hidung
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), noseMat);
    nose.scale.set(1.1, 0.85, 0.8);
    nose.position.set(0.12, -0.05, 0.78);
    headGroup.add(nose);

    // Mata (glossy + highlight)
    const eyeGeo = new THREE.SphereGeometry(0.11, 24, 24);
    const catchGeo = new THREE.SphereGeometry(0.035, 16, 16);
    const eyeL = new THREE.Group();
    eyeL.position.set(-0.26, 0.12, 0.62);
    const eyeLBall = new THREE.Mesh(eyeGeo, darkMat);
    const eyeLCatch = new THREE.Mesh(catchGeo, highlightMat);
    eyeLCatch.position.set(-0.03, 0.04, 0.09);
    eyeL.add(eyeLBall, eyeLCatch);
    headGroup.add(eyeL);

    const eyeR = new THREE.Group();
    eyeR.position.set(0.26, 0.12, 0.62);
    const eyeRBall = new THREE.Mesh(eyeGeo, darkMat);
    const eyeRCatch = new THREE.Mesh(catchGeo, highlightMat);
    eyeRCatch.position.set(-0.03, 0.04, 0.09);
    eyeR.add(eyeRBall, eyeRCatch);
    headGroup.add(eyeR);

    // Alis
    const browGeo = new THREE.CapsuleGeometry(0.025, 0.1, 6, 8);
    const browL = new THREE.Mesh(browGeo, darkMat);
    browL.position.set(-0.26, 0.32, 0.62);
    browL.rotation.z = 0.35;
    headGroup.add(browL);
    const browR = new THREE.Mesh(browGeo, darkMat);
    browR.position.set(0.26, 0.32, 0.62);
    browR.rotation.z = -0.35;
    headGroup.add(browR);

    // ===== SYAL =====
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.13, 20, 48), scarfMat);
    scarf.rotation.x = Math.PI / 2 + 0.08;
    scarf.position.set(0, 0.95, 0.05);
    bodyGroup.add(scarf);

    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.07), scarfMat);
    scarfTail.position.set(0.18, 0.55, 0.5);
    scarfTail.rotation.set(0.2, 0, 0.3);
    bodyGroup.add(scarfTail);

    const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), emblemMat);
    emblem.position.set(0.2, 0.82, 0.56);
    bodyGroup.add(emblem);

    // ===== LENGAN KANAN (menunjuk) =====
    const armRGroup = new THREE.Group();
    armRGroup.position.set(0.55, 0.6, 0.25);
    armRGroup.rotation.set(0, -0.4, -1.15);
    const armRMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.8, 8, 16), furMat);
    armRMesh.position.set(0, 0.5, 0);
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.32, 6, 12), furMat);
    finger.position.set(0, 1.05, 0);
    armRGroup.add(armRMesh, finger);
    bodyGroup.add(armRGroup);

    // ===== LENGAN KIRI (mengepal) =====
    const armLGroup = new THREE.Group();
    armLGroup.position.set(-0.45, 0.6, 0.35);
    armLGroup.rotation.set(0, 0, 0.6);
    const armLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.4, 8, 16), furMat);
    armLMesh.position.set(0, 0.25, 0);
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 24), furMat);
    fist.position.set(0, 0.55, 0.05);
    armLGroup.add(armLMesh, fist);
    bodyGroup.add(armLGroup);

    // ===== KAKI =====
    const footGeo = new THREE.SphereGeometry(0.28, 24, 24);
    [-0.38, 0.38].forEach((x) => {
      const foot = new THREE.Mesh(footGeo, furMat);
      foot.scale.set(1, 0.6, 1.1);
      foot.position.set(x, -0.95, 0.15);
      bodyGroup.add(foot);
    });

    // ===== EKOR =====
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.32, -0.45);
    const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 16), furMat);
    tailMesh.rotation.x = -Math.PI / 2.3;
    tailMesh.position.set(0, -0.05, -0.28);
    tailGroup.add(tailMesh);
    bodyGroup.add(tailGroup);

    // ===== ORBIT CONTROLS =====
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = autoRef.current;
    controls.autoRotateSpeed = 0.8;
    controls.minPolarAngle = Math.PI / 3;
    controls.maxPolarAngle = Math.PI / 1.7;
    controls.target.set(0, 0.8, 0);
    controls.update();

    // ===== POINTER TRACKING (head tilt) =====
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    const clock = new THREE.Clock();
    let raf = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl?.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (gl && sync) {
        gl.flush();
        const poll = () => {
          if (disposed) { gl.deleteSync(sync); return; }
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) { raf = window.setTimeout(poll, 5); }
          else { gl.deleteSync(sync); raf = window.setTimeout(cb, 80); }
        };
        raf = window.setTimeout(poll, 5);
      } else {
        raf = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const m = moodRef.current;
      controls.autoRotate = autoRef.current;

      // napas + ayunan
      const targetBodyY = Math.sin(t * 1.6) * 0.04;
      const targetBodyRotY = pointerX * 0.18;
      const targetHeadRotX = pointerY * 0.12;

      // pose per mood
      let armRz = -1.15, armLz = 0.6, headZ = 0, eyeY = 1;
      if (m === 'idle') {
        armRz = -0.3; armLz = 0.3;
        headZ = Math.sin(t * 1.4) * 0.05;
      } else if (m === 'happy') {
        armRz = -2.2 + Math.sin(t * 7) * 0.2;
        armLz = 2.2 - Math.sin(t * 7) * 0.2;
      } else if (m === 'celebrate') {
        armRz = -2.5 + Math.sin(t * 9) * 0.3;
        armLz = 2.5 - Math.sin(t * 9) * 0.3;
      } else if (m === 'sad') {
        armRz = -0.1; armLz = 0.2;
        headZ = -0.2; eyeY = 0.7;
      } else {
        armRz = -1.15 + Math.sin(t * 2.4) * 0.06; // point wiggle
      }

      const blink = t % 4.2 > 4.05 && m !== 'sad' ? 0.15 : eyeY;

      const lambda = 8;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, targetBodyY, lambda, dt);
      root.rotation.y = THREE.MathUtils.damp(root.rotation.y, targetBodyRotY, lambda, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, targetHeadRotX, lambda, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, headZ, lambda, dt);
      armRGroup.rotation.z = THREE.MathUtils.damp(armRGroup.rotation.z, armRz, lambda, dt);
      armLGroup.rotation.z = THREE.MathUtils.damp(armLGroup.rotation.z, armLz, lambda, dt);
      eyeL.scale.y = THREE.MathUtils.damp(eyeL.scale.y, blink, 16, dt);
      eyeR.scale.y = THREE.MathUtils.damp(eyeR.scale.y, blink, 16, dt);
      tailGroup.rotation.y = Math.sin(t * 3.5) * 0.22;

      const shadowScale = 1 - Math.max(0, bodyGroup.position.y) * 0.9;
      shadowPlane.scale.set(shadowScale, shadowScale, 1);

      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else raf = requestAnimationFrame(tick);
    };
    tick();

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 300;
      const nh = container.clientHeight || height;
      camera.aspect = w / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(w, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(raf);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          const mm = mesh.material as THREE.Material | THREE.Material[];
          Array.isArray(mm) ? mm.forEach((x) => x.dispose()) : mm?.dispose();
        }
      });
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [height, interactive]);

  return (
    <div
      ref={mountRef}
      style={{ height: `${height}px` }}
      className={`w-full relative select-none cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Maskot berang-berang 3D — seret untuk memutar"
    />
  );
};