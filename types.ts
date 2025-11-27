export enum ParticleShape {
  GALAXY = 'Galaxy',
  SATURN = 'Saturn',
  HEART = 'Heart',
  FLOWER = 'Flower',
  FIREWORKS = 'Fireworks',
  SPHERE = 'Sphere'
}

export interface HandData {
  isOpen: boolean;
  openness: number; // 0.0 to 1.0
  isDetected: boolean;
}

export interface ParticleConfig {
  count: number;
  color: string;
  size: number;
}