import * as THREE from 'three';
import type { PatternType } from '../types/luminaria';

export interface PatternHole {
  position: THREE.Vector2;
  size: number;
  rotation: number;
  shape: 'circle' | 'square' | 'triangle' | 'hexagon' | 'star';
}

/**
 * Generate pattern holes for different pattern types
 */
export function generatePattern(
  type: PatternType,
  density: number,
  size: number,
  height: number,
  circumference: number
): PatternHole[] {
  switch (type) {
    case 'mandala':
      return generateMandalaPattern(density, size, height, circumference);
    case 'geometric':
      return generateGeometricPattern(density, size, height, circumference);
    case 'artdeco':
      return generateArtDecoPattern(density, size, height, circumference);
    case 'minimalist':
      return generateMinimalistPattern(density, size, height, circumference);
    case 'organic':
      return generateOrganicPattern(density, size, height, circumference);
    case 'islamic':
      return generateIslamicPattern(density, size, height, circumference);
    default:
      return [];
  }
}

function generateMandalaPattern(
  density: number,
  size: number,
  height: number,
  circumference: number
): PatternHole[] {
  const holes: PatternHole[] = [];
  const layers = Math.ceil(density * 8) + 2;
  const baseSize = size * 5;

  for (let layer = 0; layer < layers; layer++) {
    const y = (layer / layers) * height;
    const petalCount = 6 + layer * 2;
    const radius = baseSize * (0.3 + layer * 0.1);

    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      const x = (angle / (Math.PI * 2)) * circumference;

      holes.push({
        position: new THREE.Vector2(x, y),
        size: radius * (0.8 + Math.sin(layer + i) * 0.2),
        rotation: angle,
        shape: layer % 2 === 0 ? 'circle' : 'hexagon',
      });

      // Add smaller accent holes
      if (layer > 0) {
        const accentAngle = angle + Math.PI / petalCount;
        const accentX = (accentAngle / (Math.PI * 2)) * circumference;
        holes.push({
          position: new THREE.Vector2(accentX, y),
          size: radius * 0.4,
          rotation: accentAngle,
          shape: 'circle',
        });
      }
    }
  }

  return holes;
}

function generateGeometricPattern(
  density: number,
  size: number,
  height: number,
  circumference: number
): PatternHole[] {
  const holes: PatternHole[] = [];
  const baseSize = size * 8;
  const rows = Math.ceil(density * 10) + 3;
  const cols = Math.ceil((circumference / baseSize) * density * 2);

  for (let row = 0; row < rows; row++) {
    const y = (row / rows) * height + baseSize / 2;
    const offset = (row % 2) * (baseSize / 2);

    for (let col = 0; col < cols; col++) {
      const x = (col * baseSize + offset) % circumference;

      holes.push({
        position: new THREE.Vector2(x, y),
        size: baseSize * 0.4,
        rotation: Math.PI / 4,
        shape: row % 3 === 0 ? 'square' : row % 3 === 1 ? 'hexagon' : 'triangle',
      });
    }
  }

  return holes;
}

function generateArtDecoPattern(
  density: number,
  size: number,
  height: number,
  circumference: number
): PatternHole[] {
  const holes: PatternHole[] = [];
  const baseSize = size * 10;
  const verticalSections = Math.ceil(density * 6) + 2;

  for (let section = 0; section < verticalSections; section++) {
    const y = (section / verticalSections) * height + baseSize / 2;
    const fanCount = 8 + section;

    for (let fan = 0; fan < fanCount; fan++) {
      const angle = (fan / fanCount) * Math.PI * 2;
      const x = (angle / (Math.PI * 2)) * circumference;

      // Vertical lines
      holes.push({
        position: new THREE.Vector2(x, y),
        size: baseSize * 0.3,
        rotation: 0,
        shape: 'square',
      });

      // Fan arcs (simulated with circles)
      for (let arc = 0; arc < 3; arc++) {
        const arcY = y + arc * baseSize * 0.3;
        if (arcY < height) {
          holes.push({
            position: new THREE.Vector2(x, arcY),
            size: baseSize * 0.15,
            rotation: 0,
            shape: 'circle',
          });
        }
      }
    }
  }

  return holes;
}

function generateMinimalistPattern(
  density: number,
  size: number,
  height: number,
  circumference: number
): PatternHole[] {
  const holes: PatternHole[] = [];
  const baseSize = size * 15;
  const count = Math.ceil(density * 8) + 3;

  // Vertical slits
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const x = (angle / (Math.PI * 2)) * circumference;

    for (let segment = 0; segment < 5; segment++) {
      const y = (segment / 5) * height + height * 0.1;
      holes.push({
        position: new THREE.Vector2(x, y),
        size: baseSize * 0.6,
        rotation: Math.PI / 2,
        shape: 'square',
      });
    }
  }

  return holes;
}

function generateOrganicPattern(
  density: number,
  size: number,
  height: number,
  circumference: number
): PatternHole[] {
  const holes: PatternHole[] = [];
  const baseSize = size * 6;
  const count = Math.ceil(density * 40) + 10;

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const angle = t * Math.PI * 8 + Math.sin(t * Math.PI * 4) * 0.5;
    const x = ((angle % (Math.PI * 2)) / (Math.PI * 2)) * circumference;
    const y = t * height;

    const variation = Math.sin(t * Math.PI * 6) * 0.5 + 0.5;

    holes.push({
      position: new THREE.Vector2(x, y),
      size: baseSize * (0.5 + variation * 0.5),
      rotation: angle,
      shape: i % 3 === 0 ? 'circle' : 'hexagon',
    });
  }

  return holes;
}

function generateIslamicPattern(
  density: number,
  size: number,
  height: number,
  circumference: number
): PatternHole[] {
  const holes: PatternHole[] = [];
  const baseSize = size * 8;
  const rows = Math.ceil(density * 8) + 3;
  const cols = Math.ceil((circumference / baseSize) * density * 2);

  for (let row = 0; row < rows; row++) {
    const y = (row / rows) * height + baseSize / 2;

    for (let col = 0; col < cols; col++) {
      const x = (col * baseSize) % circumference;

      // Central star
      holes.push({
        position: new THREE.Vector2(x, y),
        size: baseSize * 0.4,
        rotation: 0,
        shape: 'star',
      });

      // Surrounding pattern
      for (let i = 0; i < 4; i++) {
        const offsetX = (x + (i % 2) * baseSize * 0.5) % circumference;
        const offsetY = y + Math.floor(i / 2) * baseSize * 0.5;

        if (offsetY < height) {
          holes.push({
            position: new THREE.Vector2(offsetX, offsetY),
            size: baseSize * 0.15,
            rotation: Math.PI / 4,
            shape: 'hexagon',
          });
        }
      }
    }
  }

  return holes;
}
