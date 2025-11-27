import { ParticleShape } from '../types';
import * as THREE from 'three';

const random = (min: number, max: number) => Math.random() * (max - min) + min;

export const generateParticles = (shape: ParticleShape, count: number): Float32Array => {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    let x = 0, y = 0, z = 0;

    switch (shape) {
      case ParticleShape.SPHERE: {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        const r = 4;
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
        break;
      }
      
      case ParticleShape.GALAXY: {
        // Spiral galaxy
        const branches = 3;
        const radius = Math.random() * 8;
        const spinAngle = radius * 0.8;
        const branchAngle = (i % branches) / branches * Math.PI * 2;
        
        const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5 * radius;
        const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5 * radius;
        const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5 * radius;

        x = Math.cos(branchAngle + spinAngle) * radius + randomX;
        y = randomY * 0.5;
        z = Math.sin(branchAngle + spinAngle) * radius + randomZ;
        break;
      }

      case ParticleShape.SATURN: {
        // 70% ring, 30% planet
        if (i < count * 0.3) {
          // Planet
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random() * 2 - 1);
          const r = 2.5;
          x = r * Math.sin(phi) * Math.cos(theta);
          y = r * Math.sin(phi) * Math.sin(theta);
          z = r * Math.cos(phi);
        } else {
          // Ring
          const innerR = 3.5;
          const outerR = 7;
          const r = Math.sqrt(Math.random() * (outerR*outerR - innerR*innerR) + innerR*innerR);
          const theta = Math.random() * Math.PI * 2;
          x = r * Math.cos(theta);
          y = (Math.random() - 0.5) * 0.2;
          z = r * Math.sin(theta);
          
          // Tilt
          const tilt = Math.PI / 6;
          const yt = y * Math.cos(tilt) - z * Math.sin(tilt);
          const zt = y * Math.sin(tilt) + z * Math.cos(tilt);
          y = yt;
          z = zt;
        }
        break;
      }

      case ParticleShape.HEART: {
        // 3D Heart parametric
        // x = 16sin^3(t)
        // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
        // Scale down to fit view
        const t = Math.random() * Math.PI * 2;
        const r = Math.random(); // volume filler
        
        // Base heart curve
        let hx = 16 * Math.pow(Math.sin(t), 3);
        let hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        // Add thickness
        const thickness = 2;
        const zOff = (Math.random() - 0.5) * thickness * r;
        
        // Scale down
        const scale = 0.25;
        x = hx * scale;
        y = hy * scale;
        z = zOff;
        
        // Random scatter inside
        x *= Math.sqrt(r);
        y *= Math.sqrt(r);
        break;
      }

      case ParticleShape.FLOWER: {
        // Rose curve-ish structure
        const k = 4; // petals
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI; // latitude
        
        // Rose radius in 2D
        const rBase = Math.abs(Math.cos(k * theta)) * 4 + 1;
        
        x = rBase * Math.cos(theta) * Math.cos(phi);
        y = rBase * Math.sin(phi);
        z = rBase * Math.sin(theta) * Math.cos(phi);
        break;
      }

      case ParticleShape.FIREWORKS: {
        // Explosion with trails
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        
        // Random radius with bias towards outer shell
        const r = Math.pow(Math.random(), 1/3) * 6;
        
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
        break;
      }
    }

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
  }

  return positions;
};