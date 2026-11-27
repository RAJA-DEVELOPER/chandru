import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PHOTOS, MEMORIES } from '../lib/data';
import { fullscreenVert, lensFrag } from './shaders';

const ASPECTS = [899 / 1599, 899 / 1599, 899 / 1599, 720 / 1600];
const FOCUS_DESKTOP = [
  new THREE.Vector2(0.5, 0.58),
  new THREE.Vector2(0.5, 0.6),
  new THREE.Vector2(0.5, 0.62),
  new THREE.Vector2(0.5, 0.58),
];
const FOCUS_MOBILE = [
  new THREE.Vector2(0.5, 0.54),
  new THREE.Vector2(0.5, 0.55),
  new THREE.Vector2(0.5, 0.56),
  new THREE.Vector2(0.5, 0.54),
];

function LensPlane({ index, mouse, hold, reduced, mobile }) {
  const material = useRef(null);
  const textures = useLoader(THREE.TextureLoader, PHOTOS);
  const previous = useRef(index);
  const { size, gl } = useThree();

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

  useEffect(() => {
    const mat = material.current;
    if (!mat) return;
    const u = mat.uniforms;
    if (previous.current !== index) {
      u.uTexA.value = textures[previous.current];
      u.uTexB.value = textures[index];
      u.uModeA.value = MEMORIES[previous.current].mode;
      u.uModeB.value = MEMORIES[index].mode;
      u.uRotA.value = MEMORIES[previous.current].rotate;
      u.uRotB.value = MEMORIES[index].rotate;
      u.uAspectA.value = ASPECTS[previous.current];
      u.uAspectB.value = ASPECTS[index];
      const focus = mobile ? FOCUS_MOBILE : FOCUS_DESKTOP;
      u.uFocusA.value.copy(focus[previous.current]);
      u.uFocusB.value.copy(focus[index]);
      u.uMix.value = 0;
      previous.current = index;
    }
  }, [index, textures, mobile]);

  useFrame(({ clock }, delta) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uReduce.value = reduced ? 1 : 0;
    u.uMouse.value.lerp(new THREE.Vector2(mouse.current.x, mouse.current.y), 0.12);
    u.uHold.value += ((hold.current ? 1 : 0) - u.uHold.value) * 0.1;
    u.uMix.value = Math.min(1, u.uMix.value + delta * 1.5);
    u.uPlaneAspect.value = size.width / Math.max(size.height, 1);
  });

  const first = Math.min(index, textures.length - 1);
  const focus = mobile ? FOCUS_MOBILE : FOCUS_DESKTOP;
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={fullscreenVert}
        fragmentShader={lensFrag}
        depthTest={false}
        depthWrite={false}
        uniforms={{
          uTexA: { value: textures[first] },
          uTexB: { value: textures[first] },
          uMix: { value: 1 },
          uModeA: { value: MEMORIES[first].mode },
          uModeB: { value: MEMORIES[first].mode },
          uRotA: { value: MEMORIES[first].rotate },
          uRotB: { value: MEMORIES[first].rotate },
          uAspectA: { value: ASPECTS[first] },
          uAspectB: { value: ASPECTS[first] },
          uFocusA: { value: focus[first].clone() },
          uFocusB: { value: focus[first].clone() },
          uPlaneAspect: { value: 0.6 },
          uTime: { value: 0 },
          uHold: { value: 0 },
          uReduce: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        }}
      />
    </mesh>
  );
}

export default function MemoryLens({ index, mouse, hold, reduced, mobile, active }) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      frameloop={active && !reduced ? 'always' : 'demand'}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <React.Suspense fallback={null}>
        <LensPlane index={index} mouse={mouse} hold={hold} reduced={reduced} mobile={mobile} />
      </React.Suspense>
    </Canvas>
  );
}
