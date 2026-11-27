import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { fullscreenVert, heroFrag } from './shaders';

function HeroPlane({ pointer, glitch, reduced }) {
  const material = useRef(null);
  const { size } = useThree();
  const target = useRef(new THREE.Vector2(0.5, 0.5));
  useFrame(({ clock }, delta) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uRes.value.set(size.width, size.height);
    target.current.set(pointer.current.px, 1 - pointer.current.py);
    u.uMouse.value.lerp(target.current, 0.07);
    u.uGlitch.value += (glitch.current - u.uGlitch.value) * 0.12;
    glitch.current = Math.max(0, glitch.current - delta * 1.4);
    u.uReduce.value = reduced ? 1 : 0;
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={fullscreenVert}
        fragmentShader={heroFrag}
        uniforms={{
          uRes: { value: new THREE.Vector2(1, 1) },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uTime: { value: 0 },
          uGlitch: { value: 0 },
          uReduce: { value: 0 },
        }}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function HeroBackdrop({ pointer, glitch, reduced, mobile, visible }) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.2 : 1.5]}
      frameloop={visible && !reduced ? 'always' : 'demand'}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <HeroPlane pointer={pointer} glitch={glitch} reduced={reduced} />
    </Canvas>
  );
}
