import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PHOTOS } from '../lib/data';
import { glowFrag, portalFrag, worldVert } from './shaders';

function CameraRig({ pointer, progress, reduced }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, -3));
  useFrame(({ clock }) => {
    const p = progress.current;
    const t = clock.elapsedTime;
    const drift = reduced ? 0 : Math.sin(t * 0.16) * 0.18;
    const goal = new THREE.Vector3(
      pointer.current.x * 0.7 + Math.sin(p * 5.4) * 0.55 + drift,
      pointer.current.y * 0.45 + Math.cos(p * 3.6) * 0.35,
      7.4 - p * 12.6
    );
    camera.position.lerp(goal, reduced ? 1 : 0.045);
    target.current.lerp(new THREE.Vector3(Math.sin(p * 4) * 0.3, Math.cos(p * 2.6) * 0.3, -3.2 - p * 4.5), 0.04);
    camera.lookAt(target.current);
  });
  return null;
}

function Stars({ count }) {
  const ref = useRef(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 11;
      arr[i * 3 + 2] = -Math.random() * 16 - 6;
    }
    return arr;
  }, [count]);
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.z += delta * 0.012; });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.022} color="#ffe6c9" transparent opacity={0.3} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function Frame({ position, rotation = 0, scale = 1, glow = '#a98cf5' }) {
  return (
    <group position={position} rotation={[0, 0, rotation]} scale={scale}>
      {[[-1.5, 0], [1.5, 0]].map(([x], i) => (
        <mesh key={`v${i}`} position={[x, 0, 0]}>
          <boxGeometry args={[0.12, 3.2, 0.12]} />
          <meshStandardMaterial color="#3a3348" metalness={0.75} roughness={0.32} emissive={glow} emissiveIntensity={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[3.12, 0.12, 0.12]} />
        <meshStandardMaterial color="#282333" metalness={0.92} roughness={0.24} emissive={glow} emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0, -1.6, 0]}>
        <boxGeometry args={[3.12, 0.045, 0.045]} />
          <meshBasicMaterial color={glow} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function Stairs() {
  const ref = useRef(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.position.y = Math.sin(clock.elapsedTime * 0.4) * 0.12; });
  const steps = useMemo(() => Array.from({ length: 13 }, (_, i) => ({
    x: i * 0.38 - 2.3,
    y: i * 0.28 - 1.6,
    z: i * 0.5 - 1.5,
  })), []);
  return (
    <group ref={ref} rotation={[0.1, -0.4, 0.09]}>
      {steps.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]} rotation={[0, i * 0.06, 0.03]}>
          <boxGeometry args={[1.05, 0.07, 0.62]} />
          <meshStandardMaterial
            color="#453b56"
            metalness={0.7}
            roughness={0.36}
            emissive={i % 3 === 0 ? '#a76bdf' : '#3d2258'}
            emissiveIntensity={i % 3 === 0 ? 0.75 : 0.32}
          />
        </mesh>
      ))}
    </group>
  );
}

function Portal({ reduced }) {
  const mat = useRef(null);
  useFrame(({ clock }) => {
    if (mat.current) {
      mat.current.uniforms.uTime.value = clock.elapsedTime;
      mat.current.uniforms.uHover.value = 0.25 + Math.sin(clock.elapsedTime * 0.8) * 0.15;
      mat.current.uniforms.uReduce.value = reduced ? 1 : 0;
    }
  });
  return (
    <group position={[0, 0.2, -8.5]} rotation={[0, 0, -0.12]}>
      <mesh>
        <torusGeometry args={[1.75, 0.045, 12, 90]} />
        <meshBasicMaterial color="#d7b8ff" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <torusGeometry args={[1.95, 0.012, 8, 90]} />
        <meshBasicMaterial color="#f2a3c4" transparent opacity={0.6} toneMapped={false} />
      </mesh>
      <mesh>
        <planeGeometry args={[3.5, 3.5]} />
        <shaderMaterial
          ref={mat}
        vertexShader={worldVert}
        fragmentShader={portalFrag}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          uniforms={{ uTime: { value: 0 }, uHover: { value: 0 }, uReduce: { value: 0 } }}
        />
      </mesh>
    </group>
  );
}

function Monogram() {
  return (
    <group position={[0, 0.2, -5.5]} rotation={[0.1, 0, 0]}>
      {[
        { pos: [-0.42, 0, 0], rot: 0, len: 1.7 },
        { pos: [0.22, 0.46, 0], rot: -0.85, len: 1.25 },
        { pos: [0.22, -0.46, 0], rot: 0.85, len: 1.25 },
      ].map((b, i) => (
        <mesh key={i} position={b.pos} rotation={[0, 0, b.rot]}>
          <boxGeometry args={[0.055, b.len, 0.055]} />
          <meshBasicMaterial color={i === 0 ? '#e8ddff' : '#b899ed'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Glow({ position, color = '#e6b8ff', size = 1.4 }) {
  const ref = useRef(null);
  const { camera } = useThree();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.lookAt(camera.position);
    ref.current.material.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh ref={ref} position={position}>
      <planeGeometry args={[size, size]} />
      <shaderMaterial
        vertexShader={worldVert}
        fragmentShader={glowFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uColor: { value: new THREE.Color(color) }, uTime: { value: 0 } }}
      />
    </mesh>
  );
}

function EchoOrb({ onCollect, found }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y += 0.008;
    ref.current.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.22;
    const s = hover ? 1.35 : 1;
    ref.current.scale.lerp(new THREE.Vector3(s, s, s), 0.12);
  });
  return (
    <group position={[2.5, 0.7, -3.5]}>
      <mesh
        ref={ref}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.classList.add('hot-3d'); }}
        onPointerOut={() => { setHover(false); document.body.classList.remove('hot-3d'); }}
        onClick={(e) => { e.stopPropagation(); onCollect(); }}
      >
        <icosahedronGeometry args={[0.22, 1]} />
        <meshBasicMaterial color={found ? '#b6f7d0' : '#fff0fb'} wireframe toneMapped={false} />
      </mesh>
      <Glow position={[0, 0, 0]} color={found ? '#9deec5' : '#e7a6ff'} size={1.1} />
      <pointLight color={found ? '#8ff0c0' : '#d99bff'} intensity={hover ? 3 : 1.4} distance={5} />
    </group>
  );
}

function PhotoShards({ onMemory, mobile, reduced, progress }) {
  const textures = useLoader(THREE.TextureLoader, PHOTOS);
  const group = useRef(null);
  const { gl } = useThree();

  useEffect(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = gl.capabilities.getMaxAnisotropy();
      t.needsUpdate = true;
    });
  }, [textures, gl]);

  const items = useMemo(() => {
    const desktop = [
      [-3, 1, -1.8, -0.2],
      [3, -0.6, -3.2, 0.18],
      [-2.4, -1.3, -4.6, 0.12],
      [2.4, 1.3, -5.6, -0.16],
    ];
    const mobilePlaces = [
      [-0.62, 0.72, -2.2, -0.08],
      [0.62, 0.28, -3.1, 0.08],
      [-0.5, -0.65, -4.1, 0.06],
      [0.55, -1.05, -5, -0.06],
    ];
    return (mobile ? mobilePlaces : desktop).map((p, i) => ({ p, i }));
  }, [mobile]);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const p = reduced ? 1 : progress.current;
    group.current.rotation.y = reduced ? 0 : Math.sin(clock.elapsedTime * 0.12) * 0.06;
    group.current.children.forEach((child, i) => {
      const raw = Math.min(1, Math.max(0, (p - i * 0.055) / 0.52));
      const t = 1 - Math.pow(1 - raw, 3);
      const [x, y, z, rotation] = items[i].p;
      const centerY = 0.12 + i * 0.015;
      const centerZ = -2.8 - i * 0.035;
      const idleY = reduced ? 0 : Math.sin(clock.elapsedTime * 0.7 + i) * 0.035 * t;
      child.position.set(x * t, centerY + (y - centerY) * t + idleY, centerZ + (z - centerZ) * t);
      child.rotation.z = rotation * t;
      child.rotation.y = reduced ? 0 : Math.sin(clock.elapsedTime * 0.12 + i) * 0.05 * t;
      const startScale = mobile ? 0.62 : 0.55;
      const endScale = mobile ? 0.9 : 1;
      child.scale.setScalar(startScale + (endScale - startScale) * t);
      const reveal = Math.min(1, raw * 3.2);
      if (child.children[0]?.material) child.children[0].material.opacity = reveal;
      if (child.children[1]?.material) child.children[1].material.opacity = reveal * 0.28;
    });
  });
  return (
    <group ref={group}>
      {items.map(({ i }) => (
        <group key={i} position={[0, 0.12, -2.8]}>
          <mesh
            onPointerOver={(e) => { e.stopPropagation(); document.body.classList.add('hot-3d'); }}
            onPointerOut={() => document.body.classList.remove('hot-3d')}
            onClick={(e) => { e.stopPropagation(); onMemory(i); }}
          >
            <planeGeometry args={[1.05, 3]} />
            <meshBasicMaterial map={textures[i]} side={THREE.DoubleSide} toneMapped={false} transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, -0.015]}>
            <planeGeometry args={[1.19, 3.14]} />
            <meshBasicMaterial color={i % 2 ? '#f2a3c4' : '#b899ed'} wireframe transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Scene({ pointer, progress, onOrb, onMemory, found, mobile, reduced }) {
  const count = mobile ? 30 : 80;
  return (
    <>
      <color attach="background" args={['#07050b']} />
      <fog attach="fog" args={['#07050b', 16, 46]} />
      <ambientLight intensity={0.8} color="#a992d4" />
      <pointLight position={[-4, 3, 2]} intensity={12} color="#8c5cff" distance={18} />
      <pointLight position={[4, -2, 1]} intensity={10} color="#ff6ca8" distance={16} />
      <pointLight position={[0, 4, -6]} intensity={8} color="#dcd0ff" distance={20} />
      <CameraRig pointer={pointer} progress={progress} reduced={reduced} />
      <Stars count={count} />
      <Frame position={[0, 0, 2]} scale={1.25} />
      <Frame position={[0.6, 0.25, -1.6]} scale={1.1} rotation={0.24} glow="#f2a3c4" />
      <Frame position={[-0.4, -0.2, -5.2]} scale={1.35} rotation={-0.18} />
      <Frame position={[1.2, 0.6, -9.8]} scale={1.5} rotation={0.32} glow="#e9c8ff" />
      <Frame position={[-1.8, -0.8, -13]} scale={1.7} rotation={-0.42} />
      <Stairs />
      <Portal reduced={reduced} />
      <Monogram />
      <PhotoShards onMemory={onMemory} mobile={mobile} reduced={reduced} progress={progress} />
      <EchoOrb onCollect={onOrb} found={found} />
    </>
  );
}

export default function ImpossibleRoom({ pointer, progress, onOrb, onMemory, found, mobile, reduced, active }) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.2 : 1.55]}
      frameloop={active && !reduced ? 'always' : 'demand'}
      camera={{ position: [0, 0, 7.4], fov: 58, near: 0.1, far: 60 }}
      gl={{ antialias: !mobile, powerPreference: 'high-performance' }}
      onPointerMissed={() => document.body.classList.remove('hot-3d')}
    >
      <React.Suspense fallback={null}>
        <Scene
          pointer={pointer}
          progress={progress}
          onOrb={onOrb}
          onMemory={onMemory}
          found={found}
          mobile={mobile}
          reduced={reduced}
        />
      </React.Suspense>
    </Canvas>
  );
}
