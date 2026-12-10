import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type OtterMood = 'idle' | 'greet' | 'happy' | 'sad' | 'celebrate';

interface OtterMascot3DProps {
  mood?: OtterMood;
  className?: string;
  height?: number;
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

export const OtterMascot3D: React.FC<OtterMascot3DProps> = ({
  mood = 'idle',
  className = '',
  height = 280,
  interactive = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<OtterMood>(mood);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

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
    const camera = new THREE.PerspectiveCamera(36, width / h, 0.1, 50);
    camera.position.set(0, 1.35, 4.35);
    camera.lookAt(0, 0.85, 0);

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

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Balanced warm key + cool hemisphere fill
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

    // Materials (varied roughness >= 0.25 across adjacent parts)
    const furMat = new THREE.MeshStandardMaterial({
      color: 0x8b5a3c,
      roughness: 0.78,
      metalness: 0.02,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xf7e7ce,
      roughness: 0.86,
      metalness: 0.0,
    });
    const darkMat = new THREE.MeshPhysicalMaterial({
      color: 0x161210,
      roughness: 0.14,
      clearcoat: 0.9,
      metalness: 0.05,
    });
    const noseMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a1d17,
      roughness: 0.28,
      clearcoat: 0.6,
    });
    const earInnerMat = new THREE.MeshStandardMaterial({
      color: 0xe6a89c,
      roughness: 0.8,
    });
    const scarfMat = new THREE.MeshStandardMaterial({
      color: 0x1e88e5,
      roughness: 0.55,
      metalness: 0.05,
    });
    const scarfBadgeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.3,
      metalness: 0.25,
    });
    const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Contact shadow plane
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 2.1),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    // Composite Otter Group (bottom-center pivot at y = 0)
    const otterRoot = new THREE.Group();
    scene.add(otterRoot);

    const bodyGroup = new THREE.Group();
    otterRoot.add(bodyGroup);

    // Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), furMat);
    torso.scale.set(1, 1.18, 0.9);
    torso.position.y = 0.72;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Cream Belly Patch
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.49, 28, 20), creamMat);
    belly.scale.set(0.92, 1.12, 0.62);
    belly.position.set(0, 0.7, 0.27);
    bodyGroup.add(belly);

    // Scarf & Golden Star Pin
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 16, 32), scarfMat);
    scarf.rotation.x = Math.PI / 2 + 0.08;
    scarf.position.set(0, 1.16, 0.03);
    bodyGroup.add(scarf);

    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.06), scarfMat);
    scarfTail.position.set(0.22, 0.98, 0.48);
    scarfTail.rotation.z = -0.22;
    bodyGroup.add(scarfTail);

    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16), scarfBadgeMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0.22, 1.07, 0.52);
    bodyGroup.add(badge);

    // Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.5, 0.04);
    bodyGroup.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 24), furMat);
    head.scale.set(1.08, 0.94, 0.98);
    head.castShadow = true;
    headGroup.add(head);

    // Cream cheeks & muzzle
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), creamMat);
    muzzle.scale.set(1.22, 0.85, 0.8);
    muzzle.position.set(0, -0.1, 0.38);
    headGroup.add(muzzle);

    // Nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), noseMat);
    nose.scale.set(1.2, 0.85, 0.85);
    nose.position.set(0, -0.02, 0.56);
    headGroup.add(nose);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.14, 16, 12);
    const earInnerGeo = new THREE.SphereGeometry(0.085, 14, 10);
    const earL = new THREE.Group();
    earL.position.set(-0.43, 0.32, -0.02);
    const earLOuter = new THREE.Mesh(earGeo, furMat);
    const earLInner = new THREE.Mesh(earInnerGeo, earInnerMat);
    earLInner.position.set(0, 0, 0.07);
    earL.add(earLOuter, earLInner);
    headGroup.add(earL);

    const earR = new THREE.Group();
    earR.position.set(0.43, 0.32, -0.02);
    const earROuter = new THREE.Mesh(earGeo, furMat);
    const earRInner = new THREE.Mesh(earInnerGeo, earInnerMat);
    earRInner.position.set(0, 0, 0.07);
    earR.add(earROuter, earRInner);
    headGroup.add(earR);

    // Expressive Eyes
    const eyeGeo = new THREE.SphereGeometry(0.085, 18, 14);
    const catchGeo = new THREE.SphereGeometry(0.026, 10, 8);

    const eyeL = new THREE.Group();
    eyeL.position.set(-0.2, 0.08, 0.44);
    const eyeLBall = new THREE.Mesh(eyeGeo, darkMat);
    const eyeLCatch = new THREE.Mesh(catchGeo, highlightMat);
    eyeLCatch.position.set(0.03, 0.03, 0.07);
    eyeL.add(eyeLBall, eyeLCatch);
    headGroup.add(eyeL);

    const eyeR = new THREE.Group();
    eyeR.position.set(0.2, 0.08, 0.44);
    const eyeRBall = new THREE.Mesh(eyeGeo, darkMat);
    const eyeRCatch = new THREE.Mesh(catchGeo, highlightMat);
    eyeRCatch.position.set(0.03, 0.03, 0.07);
    eyeR.add(eyeRBall, eyeRCatch);
    headGroup.add(eyeR);

    // Eyebrows for mood expression
    const browGeo = new THREE.CapsuleGeometry(0.025, 0.1, 6, 8);
    const browL = new THREE.Mesh(browGeo, darkMat);
    browL.rotation.z = Math.PI / 2;
    browL.position.set(-0.21, 0.21, 0.46);
    headGroup.add(browL);

    const browR = new THREE.Mesh(browGeo, darkMat);
    browR.rotation.z = Math.PI / 2;
    browR.position.set(0.21, 0.21, 0.46);
    headGroup.add(browR);

    // Arms (pivoted at shoulders)
    const armGeo = new THREE.CapsuleGeometry(0.14, 0.34, 8, 14);
    const armLGroup = new THREE.Group();
    armLGroup.position.set(-0.56, 1.0, 0.08);
    const armLMesh = new THREE.Mesh(armGeo, furMat);
    armLMesh.position.set(-0.08, -0.18, 0.05);
    armLMesh.rotation.z = -0.35;
    armLGroup.add(armLMesh);
    bodyGroup.add(armLGroup);

    const armRGroup = new THREE.Group();
    armRGroup.position.set(0.56, 1.0, 0.08);
    const armRMesh = new THREE.Mesh(armGeo, furMat);
    armRMesh.position.set(0.08, -0.18, 0.05);
    armRMesh.rotation.z = 0.35;
    armRGroup.add(armRMesh);
    bodyGroup.add(armRGroup);

    // Feet
    const footGeo = new THREE.SphereGeometry(0.17, 16, 12);
    const footL = new THREE.Mesh(footGeo, furMat);
    footL.scale.set(1.1, 0.55, 1.45);
    footL.position.set(-0.28, 0.1, 0.24);
    bodyGroup.add(footL);

    const footR = new THREE.Mesh(footGeo, furMat);
    footR.scale.set(1.1, 0.55, 1.45);
    footR.position.set(0.28, 0.1, 0.24);
    bodyGroup.add(footR);

    // Tail
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.32, -0.45);
    const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 16), furMat);
    tailMesh.rotation.x = -Math.PI / 2.3;
    tailMesh.position.set(0, -0.05, -0.28);
    tailGroup.add(tailMesh);
    bodyGroup.add(tailGroup);

    // Pointer hover tilt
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

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl?.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (gl && sync) {
        gl.flush();
        const poll = () => {
          if (disposed) {
            gl.deleteSync(sync);
            return;
          }
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const currentMood = moodRef.current;

      // Target poses per mood
      let targetBodyY = Math.sin(t * 2.2) * 0.03;
      let targetBodyRotY = pointerX * 0.25;
      let targetHeadRotX = pointerY * 0.14;
      let targetHeadRotZ = Math.sin(t * 1.4) * 0.04;
      let targetArmLRotZ = 0.05;
      let targetArmRRotZ = -0.05;
      let targetBrowLRotZ = Math.PI / 2;
      let targetBrowRRotZ = Math.PI / 2;
      let targetEyeScaleY = 1;

      if (currentMood === 'greet') {
        targetArmRRotZ = 2.1 + Math.sin(t * 6.5) * 0.42;
        targetHeadRotZ = 0.12;
        targetBodyY = Math.abs(Math.sin(t * 3.0)) * 0.06;
      } else if (currentMood === 'happy') {
        targetBodyY = Math.abs(Math.sin(t * 5.2)) * 0.16;
        targetArmLRotZ = -1.9 + Math.sin(t * 7) * 0.22;
        targetArmRRotZ = 1.9 - Math.sin(t * 7) * 0.22;
        targetBrowLRotZ = Math.PI / 2 + 0.15;
        targetBrowRRotZ = Math.PI / 2 - 0.15;
      } else if (currentMood === 'sad') {
        targetBodyY = -0.04;
        targetHeadRotX = 0.22;
        targetHeadRotZ = Math.sin(t * 2.5) * 0.08;
        targetArmLRotZ = 0.22;
        targetArmRRotZ = -0.22;
        targetBrowLRotZ = Math.PI / 2 - 0.28;
        targetBrowRRotZ = Math.PI / 2 + 0.28;
        targetEyeScaleY = 0.72;
      } else if (currentMood === 'celebrate') {
        targetBodyY = Math.abs(Math.sin(t * 6.2)) * 0.24;
        targetBodyRotY = Math.sin(t * 3.2) * 0.55;
        targetArmLRotZ = -2.35 + Math.sin(t * 9) * 0.35;
        targetArmRRotZ = 2.35 - Math.sin(t * 9) * 0.35;
        targetBrowLRotZ = Math.PI / 2 + 0.2;
        targetBrowRRotZ = Math.PI / 2 - 0.2;
      }

      // Blink periodically in idle/greet
      const blinkCycle = t % 4.2;
      if (blinkCycle > 4.05 && currentMood !== 'sad') {
        targetEyeScaleY = 0.15;
      }

      const lambda = 8;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, targetBodyY, lambda, dt);
      otterRoot.rotation.y = THREE.MathUtils.damp(otterRoot.rotation.y, targetBodyRotY, lambda, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, targetHeadRotX, lambda, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, targetHeadRotZ, lambda, dt);
      armLGroup.rotation.z = THREE.MathUtils.damp(armLGroup.rotation.z, targetArmLRotZ, lambda, dt);
      armRGroup.rotation.z = THREE.MathUtils.damp(armRGroup.rotation.z, targetArmRRotZ, lambda, dt);
      browL.rotation.z = THREE.MathUtils.damp(browL.rotation.z, targetBrowLRotZ, lambda, dt);
      browR.rotation.z = THREE.MathUtils.damp(browR.rotation.z, targetBrowRRotZ, lambda, dt);
      eyeL.scale.y = THREE.MathUtils.damp(eyeL.scale.y, targetEyeScaleY, 16, dt);
      eyeR.scale.y = THREE.MathUtils.damp(eyeR.scale.y, targetEyeScaleY, 16, dt);
      tailGroup.rotation.y = Math.sin(t * 3.5) * 0.22;

      const shadowScale = 1 - Math.max(0, bodyGroup.position.y) * 0.9;
      shadowPlane.scale.set(shadowScale, shadowScale, 1);

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 300;
      const nh = container.clientHeight || height;
      camera.aspect = w / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(w, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [height, interactive]);

  return (
    <div
      ref={mountRef}
      style={{ height: `${height}px` }}
      className={`w-full relative select-none ${className}`}
      aria-label="Maskot berang-berang 3D ISYARA"
    />
  );
};
