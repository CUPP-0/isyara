import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AlertCircle, CheckCircle2, Pause, Play, RotateCcw, Video } from 'lucide-react';

interface SignAvatar3DProps {
  gesturePreset?: string | null;
  isValidated?: boolean;
  validatorName?: string | null;
  assetUrl?: string | null;
  videoUrl?: string | null;
  word?: string;
  gestureGuide?: string;
  height?: number;
}

interface PoseTarget {
  rShoulderX: number;
  rShoulderZ: number;
  rElbowX: number;
  rWristZ: number;
  lShoulderX: number;
  lShoulderZ: number;
  lElbowX: number;
  rThumbCurl: number;
  rIndexCurl: number;
  rMiddleCurl: number;
  rRingCurl: number;
  rPinkyCurl: number;
  headTiltX: number;
  headTiltY: number;
  browLift: number;
}

const NEUTRAL_POSE: PoseTarget = {
  rShoulderX: 0.15,
  rShoulderZ: -0.18,
  rElbowX: -0.4,
  rWristZ: 0,
  lShoulderX: 0.15,
  lShoulderZ: 0.18,
  lElbowX: -0.4,
  rThumbCurl: 0.1,
  rIndexCurl: 0.1,
  rMiddleCurl: 0.1,
  rRingCurl: 0.1,
  rPinkyCurl: 0.1,
  headTiltX: 0,
  headTiltY: 0,
  browLift: 0,
};

function computeValidatedPose(preset: string, phase: number): PoseTarget {
  const wave = Math.sin(phase * Math.PI * 2);
  const pulse = (Math.sin(phase * Math.PI * 2 - Math.PI / 2) + 1) / 2;

  switch (preset) {
    case 'halo':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.95,
        rShoulderZ: -0.85,
        rElbowX: -1.45,
        rWristZ: wave * 0.38,
        headTiltY: 0.08,
        browLift: 0.02,
      };
    case 'terima_kasih':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.95 - pulse * 0.25,
        rShoulderZ: -0.15,
        rElbowX: -1.65 + pulse * 0.85,
        headTiltX: pulse * 0.14,
        browLift: 0.015,
      };
    case 'maaf':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.65,
        rShoulderZ: 0.28 + Math.cos(phase * Math.PI * 2) * 0.12,
        rElbowX: -1.55 + Math.sin(phase * Math.PI * 2) * 0.12,
        rThumbCurl: 0.8,
        rIndexCurl: 1.4,
        rMiddleCurl: 1.4,
        rRingCurl: 1.4,
        rPinkyCurl: 1.4,
        headTiltX: 0.1,
      };
    case 'nama_saya':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.65,
        rShoulderZ: 0.25,
        rElbowX: -1.45 + pulse * 0.18,
        lShoulderX: -0.55,
        lShoulderZ: -0.22,
        lElbowX: -1.35,
        rThumbCurl: 0.9,
        rIndexCurl: 0.05,
        rMiddleCurl: 0.05,
        rRingCurl: 1.35,
        rPinkyCurl: 1.35,
      };
    case 'angka_satu':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.8,
        rShoulderZ: -0.32,
        rElbowX: -1.45,
        rThumbCurl: 0.9,
        rIndexCurl: 0.02,
        rMiddleCurl: 1.45,
        rRingCurl: 1.45,
        rPinkyCurl: 1.45,
      };
    case 'angka_lima':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.82,
        rShoulderZ: -0.35,
        rElbowX: -1.45,
        rThumbCurl: 0,
        rIndexCurl: 0,
        rMiddleCurl: 0,
        rRingCurl: 0,
        rPinkyCurl: 0,
      };
    case 'ibu':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -1.05,
        rShoulderZ: -0.1,
        rElbowX: -1.78 + pulse * 0.12,
        rThumbCurl: 0,
        headTiltY: -0.06,
      };
    case 'ayah':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -1.42,
        rShoulderZ: -0.2,
        rElbowX: -1.8 + pulse * 0.12,
        rThumbCurl: 0,
        headTiltY: -0.06,
      };
    case 'makan':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.92,
        rShoulderZ: -0.08,
        rElbowX: -1.6 + Math.sin(phase * Math.PI * 4) * 0.2,
        rThumbCurl: 0.7,
        rIndexCurl: 0.8,
        rMiddleCurl: 0.8,
        rRingCurl: 0.8,
        rPinkyCurl: 0.8,
      };
    case 'minum':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.85,
        rShoulderZ: -0.18,
        rElbowX: -1.55,
        rWristZ: pulse * 0.48,
        rThumbCurl: 0.5,
        rIndexCurl: 0.65,
        rMiddleCurl: 0.65,
        rRingCurl: 0.65,
        rPinkyCurl: 0.65,
        headTiltX: -0.12 * pulse,
      };
    case 'rumah':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -1.08,
        rShoulderZ: 0.12,
        rElbowX: -1.42,
        lShoulderX: -1.08,
        lShoulderZ: -0.12,
        lElbowX: -1.42,
      };
    case 'senang':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.65 - pulse * 0.2,
        rShoulderZ: 0.18,
        rElbowX: -1.55,
        lShoulderX: -0.65 - (1 - pulse) * 0.2,
        lShoulderZ: -0.18,
        lElbowX: -1.55,
        browLift: 0.03,
      };
    case 'tolong':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.75 - pulse * 0.22,
        rShoulderZ: 0.14,
        rElbowX: -1.35,
        lShoulderX: -0.68 - pulse * 0.22,
        lShoulderZ: -0.14,
        lElbowX: -1.3,
        rThumbCurl: 0,
        rIndexCurl: 1.35,
        rMiddleCurl: 1.35,
        rRingCurl: 1.35,
        rPinkyCurl: 1.35,
      };
    case 'apa_kabar':
      return {
        ...NEUTRAL_POSE,
        rShoulderX: -0.72,
        rShoulderZ: -0.35 + wave * 0.12,
        rElbowX: -1.25,
        lShoulderX: -0.72,
        lShoulderZ: 0.35 - wave * 0.12,
        lElbowX: -1.25,
        headTiltX: -0.06,
        browLift: 0.045,
      };
    default:
      return NEUTRAL_POSE;
  }
}

export const SignAvatar3D: React.FC<SignAvatar3DProps> = ({
  gesturePreset,
  isValidated = false,
  validatorName,
  assetUrl,
  videoUrl,
  word,
  gestureGuide,
  height = 310,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 0.75 | 1>(1);
  const [viewMode, setViewMode] = useState<'3d' | 'video'>(videoUrl ? 'video' : '3d');

  useEffect(() => {
    setViewMode(videoUrl ? 'video' : '3d');
  }, [videoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || viewMode !== 'video' || !videoUrl) return;
    video.playbackRate = speed;
    video.defaultPlaybackRate = speed;
    video.muted = true;
    const playVideo = () => {
      video.playbackRate = speed;
      void video.play().catch(() => {
        // Autoplay may be blocked by browser settings; muted playback is enabled.
      });
    };
    if (video.readyState >= 2) playVideo();
    else video.addEventListener('canplay', playVideo, { once: true });
    return () => video.removeEventListener('canplay', playVideo);
  }, [videoUrl, viewMode, speed]);

  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const phaseRef = useRef(0);
  const resetCameraFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    phaseRef.current = 0;
  }, [gesturePreset]);

  const isGif = Boolean(videoUrl) && /\.gif(?:$|\?)/i.test(videoUrl || '');
  const hasUploaded3DModel = Boolean(assetUrl) && /\.(glb|gltf)(?:$|\?)/i.test(assetUrl || '');
  const hasValidDemonstration =
    Boolean(isValidated) && Boolean(gesturePreset) && gesturePreset !== 'unvalidated';
  const canRender3D = hasUploaded3DModel || hasValidDemonstration;

  useEffect(() => {
    if (!canRender3D || viewMode !== '3d') return;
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

    const width = container.clientWidth || 440;
    const h = container.clientHeight || height;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f6fe);

    const camera = new THREE.PerspectiveCamera(34, width / h, 0.1, 50);
    const defaultCamPos = new THREE.Vector3(0, 1.55, 3.05);
    const defaultTarget = new THREE.Vector3(0, 1.25, 0);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, h);
    renderer.shadowMap.enabled = !isSoftwareGl;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.minDistance = 1.8;
    controls.maxDistance = 4.6;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.update();

    resetCameraFnRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xeef6ff, 0xe2e8f0, 0.95));
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(2.5, 4.5, 3.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fillLight.position.set(-2.5, 2.0, 2.0);
    scene.add(fillLight);

    // Stage floor ring
    const floorDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.04, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2ecfb, roughness: 0.8 }),
    );
    floorDisc.position.y = -0.02;
    scene.add(floorDisc);

    // Build Procedural Human BISINDO Demonstrator
    const avatarRoot = new THREE.Group();
    scene.add(avatarRoot);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb190, roughness: 0.68 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1565c0, roughness: 0.62 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
    const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.15, clearcoat: 0.8 });

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.72, 24), shirtMat);
    torso.position.y = 0.95;
    avatarRoot.add(torso);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 12, 24), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.31;
    avatarRoot.add(collar);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 16), skinMat);
    neck.position.y = 1.36;
    avatarRoot.add(neck);

    // Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.58, 0);
    avatarRoot.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), skinMat);
    head.scale.set(0.95, 1.08, 0.96);
    headGroup.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.228, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 0.02, -0.02);
    headGroup.add(hair);

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), eyeMat);
    eyeL.position.set(-0.072, 0.02, 0.195);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), eyeMat);
    eyeR.position.set(0.072, 0.02, 0.195);
    headGroup.add(eyeL, eyeR);

    const browL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.015, 0.02), hairMat);
    browL.position.set(-0.072, 0.075, 0.198);
    const browR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.015, 0.02), hairMat);
    browR.position.set(0.072, 0.075, 0.198);
    headGroup.add(browL, browR);

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 8, 16, Math.PI), hairMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.06, 0.195);
    headGroup.add(smile);

    // Helper to build articulated arm + 5-finger hand
    const buildArm = (side: 'left' | 'right') => {
      const sign = side === 'right' ? 1 : -1;
      const shoulder = new THREE.Group();
      shoulder.position.set(sign * 0.34, 1.24, 0);
      avatarRoot.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 8, 12), shirtMat);
      upperArm.position.set(0, -0.15, 0);
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.32, 0);
      shoulder.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 8, 12), skinMat);
      forearm.position.set(0, -0.14, 0);
      elbow.add(forearm);

      const wrist = new THREE.Group();
      wrist.position.set(0, -0.29, 0);
      elbow.add(wrist);

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.11, 0.036), skinMat);
      palm.position.set(0, -0.055, 0);
      wrist.add(palm);

      const makeFinger = (x: number, y: number, len: number, isThumb = false) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, 0);
        const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, len, 6, 8), skinMat);
        seg.position.set(0, -len / 2 - 0.01, 0);
        pivot.add(seg);
        if (isThumb) {
          pivot.rotation.z = sign * -0.55;
        }
        wrist.add(pivot);
        return pivot;
      };

      const thumb = makeFinger(sign * -0.052, -0.03, 0.05, true);
      const index = makeFinger(sign * -0.032, -0.11, 0.07);
      const middle = makeFinger(sign * -0.008, -0.11, 0.078);
      const ring = makeFinger(sign * 0.016, -0.11, 0.07);
      const pinky = makeFinger(sign * 0.038, -0.11, 0.055);

      return { shoulder, elbow, wrist, thumb, index, middle, ring, pinky };
    };

    const rightArm = buildArm('right');
    const leftArm = buildArm('left');

    // Optional uploaded GLB model override
    let mixer: THREE.AnimationMixer | null = null;
    if (assetUrl && (assetUrl.endsWith('.glb') || assetUrl.endsWith('.gltf'))) {
      const loader = new GLTFLoader();
      loader.load(
        assetUrl,
        (gltf) => {
          avatarRoot.visible = false;
          scene.add(gltf.scene);
          if (gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(gltf.scene);
            mixer.clipAction(gltf.animations[0]).play();
          }
        },
        undefined,
        () => {
          // Keep procedural validated avatar if GLB fails
          avatarRoot.visible = true;
        },
      );
    }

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

      if (isPlayingRef.current && !prefersReducedMotion) {
        phaseRef.current = (phaseRef.current + (dt * speedRef.current) / 2.4) % 1;
      }

      if (mixer && isPlayingRef.current) {
        mixer.update(dt * speedRef.current);
      }

      const pose = hasValidDemonstration ? computeValidatedPose(gesturePreset || 'halo', phaseRef.current) : NEUTRAL_POSE;
      const damp = 10;

      rightArm.shoulder.rotation.x = THREE.MathUtils.damp(rightArm.shoulder.rotation.x, pose.rShoulderX, damp, dt);
      rightArm.shoulder.rotation.z = THREE.MathUtils.damp(rightArm.shoulder.rotation.z, pose.rShoulderZ, damp, dt);
      rightArm.elbow.rotation.x = THREE.MathUtils.damp(rightArm.elbow.rotation.x, pose.rElbowX, damp, dt);
      rightArm.wrist.rotation.z = THREE.MathUtils.damp(rightArm.wrist.rotation.z, pose.rWristZ, damp, dt);

      leftArm.shoulder.rotation.x = THREE.MathUtils.damp(leftArm.shoulder.rotation.x, pose.lShoulderX, damp, dt);
      leftArm.shoulder.rotation.z = THREE.MathUtils.damp(leftArm.shoulder.rotation.z, pose.lShoulderZ, damp, dt);
      leftArm.elbow.rotation.x = THREE.MathUtils.damp(leftArm.elbow.rotation.x, pose.lElbowX, damp, dt);

      rightArm.thumb.rotation.x = THREE.MathUtils.damp(rightArm.thumb.rotation.x, -pose.rThumbCurl, damp, dt);
      rightArm.index.rotation.x = THREE.MathUtils.damp(rightArm.index.rotation.x, -pose.rIndexCurl, damp, dt);
      rightArm.middle.rotation.x = THREE.MathUtils.damp(rightArm.middle.rotation.x, -pose.rMiddleCurl, damp, dt);
      rightArm.ring.rotation.x = THREE.MathUtils.damp(rightArm.ring.rotation.x, -pose.rRingCurl, damp, dt);
      rightArm.pinky.rotation.x = THREE.MathUtils.damp(rightArm.pinky.rotation.x, -pose.rPinkyCurl, damp, dt);

      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, pose.headTiltX, damp, dt);
      headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, pose.headTiltY, damp, dt);
      browL.position.y = THREE.MathUtils.damp(browL.position.y, 0.075 + pose.browLift, damp, dt);
      browR.position.y = THREE.MathUtils.damp(browR.position.y, 0.075 + pose.browLift, damp, dt);

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 440;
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
      controls.dispose();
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [canRender3D, hasValidDemonstration, gesturePreset, assetUrl, viewMode, height]);

  if (!canRender3D && !(videoUrl && viewMode === 'video')) {
    return (
      <div
        style={{ minHeight: `${height}px` }}
        className="w-full rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FBFF] p-6 flex flex-col items-center justify-center text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mb-3">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h4 className="font-display font-bold text-lg text-[#0F2342]">
          Demonstrasi 3D Belum Divalidasi{word ? ` · ${word}` : ''}
        </h4>
        <p className="mt-1.5 max-w-md text-sm text-[#475569] leading-relaxed">
          Aset animasi BISINDO untuk kosakata ini sedang menunggu validasi penutur Tuli dan pengajar BISINDO. ISYARA tidak menampilkan gerakan acak agar kosakata tetap akurat.
        </p>
        {gestureGuide && (
          <p className="mt-3 text-xs text-[#64748B] max-w-md">
            Catatan sementara: {gestureGuide}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-[#DCE8F8] bg-[#F1F6FE] overflow-hidden">
      {/* Top Attribution Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-white border-b border-[#E2ECF9] text-xs">
        <div className="flex items-center gap-2 text-[#0F2342] font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>{viewMode === 'video' ? 'Video Demonstrasi BISINDO' : 'Demonstrasi BISINDO Tervalidasi'}</span>
          {validatorName && (
            <>
              <span aria-hidden="true" className="text-[#94A3B8]">·</span>
              <span className="text-[#475569] font-normal">{validatorName}</span>
            </>
          )}
        </div>
        {videoUrl && canRender3D && (
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === '3d' ? 'video' : '3d'))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#DCE8F8] text-[#1E88E5] font-semibold hover:bg-[#F8FBFF] whitespace-nowrap shrink-0"
          >
            <Video className="w-3.5 h-3.5" />
            {viewMode === '3d' ? 'Lihat Video Penutur' : 'Lihat Avatar 3D'}
          </button>
        )}
      </div>

      {/* Stage */}
      {viewMode === 'video' && videoUrl ? (
        <div style={{ height: `${height}px` }} className="w-full bg-[#0F2342] flex items-center justify-center">
          {isGif ? (
            <img
              src={videoUrl}
              alt={`Demonstrasi BISINDO ${word || ''}`}
              className="h-full w-full object-contain pointer-events-none"
            />
          ) : (
            <video
              ref={videoRef}
              src={videoUrl}
              autoPlay
              muted
              loop
              playsInline
              controls={false}
              disablePictureInPicture
              preload="auto"
              className="h-full w-full object-contain pointer-events-none"
            />
          )}
        </div>
      ) : (
        <div
          ref={mountRef}
          style={{ height: `${height}px` }}
          className="w-full relative cursor-grab active:cursor-grabbing"
          aria-label={`Demonstrasi 3D BISINDO untuk ${word || 'kosakata'}`}
        />
      )}

      {viewMode === 'video' && videoUrl && !isGif && (
        <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border-t border-[#E2ECF9]">
          <span className="mr-1 text-xs font-semibold text-[#475569]">Kecepatan</span>
          <div className="flex items-center gap-1 bg-[#F1F6FE] p-1 rounded-xl">
            {([0.5, 0.75, 1, 1.25, 1.5, 2] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeed(spd)}
                aria-pressed={speed === spd}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors whitespace-nowrap ${
                  speed === spd
                    ? 'bg-white text-[#1E88E5] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F2342]'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Control Dock (Solid surface, no backdrop-blur over WebGL) */}
      {viewMode === '3d' && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white border-t border-[#E2ECF9]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E88E5] text-white text-xs font-bold hover:bg-[#1565C0] transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Jeda' : 'Putar'}
            </button>
            <button
              type="button"
              onClick={() => {
                phaseRef.current = 0;
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DCE8F8] bg-white text-[#0F2342] text-xs font-semibold hover:bg-[#F8FBFF] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulangi
            </button>
            <button
              type="button"
              onClick={() => resetCameraFnRef.current?.()}
              className="px-2.5 py-1.5 rounded-xl text-xs font-medium text-[#475569] hover:text-[#0F2342] hover:bg-[#F1F6FE] transition-colors whitespace-nowrap shrink-0"
            >
              Reset Sudut
            </button>
          </div>

          <div className="flex items-center gap-1 bg-[#F1F6FE] p-1 rounded-xl">
            {([0.5, 0.75, 1] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeed(spd)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  speed === spd
                    ? 'bg-white text-[#1E88E5] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F2342]'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      )}

      {gestureGuide && (
        <div className="px-4 py-2.5 bg-[#F8FBFF] border-t border-[#E2ECF9] text-xs text-[#334155] leading-relaxed">
          <span className="font-bold text-[#0F2342]">Panduan Gerakan: </span>
          {gestureGuide}
        </div>
      )}
    </div>
  );
};
