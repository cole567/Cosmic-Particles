import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleShape } from '../types';
import { generateParticles } from '../utils/shapes';

interface ParticlesProps {
  shape: ParticleShape;
  color: string;
  count: number;
  interactionValue: number; // 0 (contracted) to 1 (expanded)
  isHandDetected: boolean;
}

const Particles: React.FC<ParticlesProps> = ({ shape, color, count, interactionValue, isHandDetected }) => {
  const meshRef = useRef<THREE.Points>(null);
  
  // Current positions of particles
  const [positions, setPositions] = useState<Float32Array>(() => generateParticles(shape, count));
  
  // Target positions for morphing
  const targetPositionsRef = useRef<Float32Array>(positions);
  const currentShapeRef = useRef<ParticleShape>(shape);
  
  // Animation state
  const morphProgress = useRef(1); // 0 to 1
  
  // Update target when shape prop changes
  useEffect(() => {
    if (currentShapeRef.current !== shape) {
      targetPositionsRef.current = generateParticles(shape, count);
      currentShapeRef.current = shape;
      morphProgress.current = 0; // Start morph
    }
  }, [shape, count]);

  // Create geometry once
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]); // Re-create if count changes, though we keep it constant mostly

  // Update loop
  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // 1. Handle Morphing (CPU side lerp for simplicity and full control)
    if (morphProgress.current < 1) {
      morphProgress.current += delta * 1.5; // Morph speed
      if (morphProgress.current > 1) morphProgress.current = 1;

      const posAttribute = meshRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const currentArr = posAttribute.array as Float32Array;
      const targetArr = targetPositionsRef.current;
      
      // Easing function for smoother morph
      const t = morphProgress.current;
      const ease = t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

      // We actually need to lerp from the "Start" state. 
      // But to save memory/complexity, we can just move towards target incrementally.
      // A simple exponential approach: move 10% towards target per frame?
      // No, let's just do a direct lerp. 
      // Wait, we lost the 'start' positions if we modify the array directly. 
      // It's okay, we can just drift towards target.
      
      for (let i = 0; i < count * 3; i++) {
        // Simple proportional seek: move 5% of the distance each frame + minimum speed
        // This creates a natural "swarming" arrival effect
        const diff = targetArr[i] - currentArr[i];
        currentArr[i] += diff * 0.1; 
      }
      
      posAttribute.needsUpdate = true;
    }

    // 2. Handle Rotation (Auto-spin)
    meshRef.current.rotation.y += delta * 0.05;
    meshRef.current.rotation.z += delta * 0.01;

    // 3. Handle Hand Interaction (Scale/Spread)
    // We update the material scale/size, or we can physically expand points in vertex shader?
    // Let's use uniform based scaling in the shader material for performance.
    
    // Smooth interaction value
    const targetScale = isHandDetected 
      ? 1 + interactionValue * 2.0 // Expand up to 3x
      : 1.0; // Default breathing

    // We can't easily animate 'scale' prop on Points without affecting particle size artifacting sometimes.
    // Let's manually expand positions in Vertex Shader or update scale prop.
    // Updating scale prop is easiest.
    
    // Smooth interpolation for scale
    const currentScale = meshRef.current.scale.x;
    const newScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 3);
    meshRef.current.scale.setScalar(newScale);

    // Dynamic color lerp could go here too
  });

  // Re-sync positions to geometry if we swapped geometry (shouldn't happen with useMemo unless count changes)
  useEffect(() => {
     if(meshRef.current) {
        meshRef.current.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
     }
  }, [positions]);

  return (
    <points ref={meshRef}>
      <bufferGeometry attach="geometry">
        <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        attach="material"
        size={0.15}
        color={color}
        transparent
        opacity={0.8}
        sizeAttenuation={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default Particles;