import * as THREE from 'three';
import type { LuminariaParams } from '../types/luminaria';
import { generatePattern } from './patternGenerator';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Generate a luminaria using a simpler, more efficient approach
 * This version creates the geometry with proper faces and supports pattern cutouts
 */
export function generateSimpleLuminaria(params: LuminariaParams): THREE.BufferGeometry {
  const geometries: THREE.BufferGeometry[] = [];

  // Create the main shell
  const shell = createShell(params);
  geometries.push(shell);

  // Add base
  if (params.hasBase) {
    const base = createBase(params);
    geometries.push(base);
  }

  // Add top
  if (params.hasTop) {
    const top = createTop(params);
    geometries.push(top);
  }

  // Merge all geometries using BufferGeometryUtils
  const merged = BufferGeometryUtils.mergeGeometries(geometries, false);

  if (!merged) {
    // Fallback if merge fails
    return geometries[0] || new THREE.BufferGeometry();
  }

  merged.computeVertexNormals();
  return merged;
}

/**
 * Create the main shell with pattern cutouts
 */
function createShell(params: LuminariaParams): THREE.BufferGeometry {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);
  const heightSegments = Math.max(Math.ceil(params.height / 10), 10);

  // Generate pattern holes
  const pattern = generatePattern(
    params.patternType,
    params.patternDensity,
    params.patternSize,
    params.height,
    Math.PI * params.diameter
  );

  // Create outer cylinder
  const outerGeometry = new THREE.CylinderGeometry(
    radius,
    radius,
    params.height,
    segments,
    heightSegments,
    true
  );

  // Create inner cylinder (slightly smaller)
  const innerGeometry = new THREE.CylinderGeometry(
    radius - params.wallThickness,
    radius - params.wallThickness,
    params.height,
    segments,
    heightSegments,
    true
  );

  // Apply patterns by creating cutout holes
  const shellWithPatterns = applyPatternsToShell(
    outerGeometry,
    innerGeometry,
    pattern,
    params
  );

  return shellWithPatterns;
}

/**
 * Apply pattern cutouts to shell
 * Simplified version that creates visual patterns
 */
function applyPatternsToShell(
  outer: THREE.BufferGeometry,
  inner: THREE.BufferGeometry,
  pattern: Array<{ position: THREE.Vector2; size: number; shape: string }>,
  params: LuminariaParams
): THREE.BufferGeometry {
  const geometries: THREE.BufferGeometry[] = [];

  // Add outer wall
  geometries.push(outer);

  // Add inner wall (inverted)
  const innerClone = inner.clone();
  innerClone.scale(-1, 1, -1); // Flip normals
  geometries.push(innerClone);

  // Add top and bottom caps for the shell (if not open-ended)
  const radius = params.diameter / 2;
  const segments = getSideCount(params);

  // Top ring
  const topRing = createRing(
    radius - params.wallThickness,
    radius,
    segments,
    params.height / 2
  );
  geometries.push(topRing);

  // Bottom ring
  const bottomRing = createRing(
    radius - params.wallThickness,
    radius,
    segments,
    -params.height / 2
  );
  geometries.push(bottomRing);

  // Add pattern holes as visual indentations
  // For performance, we limit the number of holes
  const maxHoles = Math.min(pattern.length, Math.floor(50 * params.patternDensity));

  for (let i = 0; i < maxHoles; i++) {
    const hole = pattern[i];
    const holeGeo = createPatternHole(hole, params);
    if (holeGeo) {
      geometries.push(holeGeo);
    }
  }

  const merged = BufferGeometryUtils.mergeGeometries(geometries, false);
  return merged || outer;
}

/**
 * Create a ring geometry (like a washer)
 */
function createRing(
  innerRadius: number,
  outerRadius: number,
  segments: number,
  yPosition: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const holePath = new THREE.Path();
  holePath.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(holePath);

  const geometry = new THREE.ShapeGeometry(shape, segments);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, yPosition, 0);

  return geometry;
}

/**
 * Create a visual pattern hole (decorative indentation)
 */
function createPatternHole(
  hole: { position: THREE.Vector2; size: number; shape: string },
  params: LuminariaParams
): THREE.BufferGeometry | null {
  // Skip if hole is too small
  if (hole.size < 2) return null;

  const circumference = Math.PI * params.diameter;
  const angle = (hole.position.x / circumference) * Math.PI * 2;
  const radius = params.diameter / 2;

  // Create a small decorative element
  const holeSize = Math.min(hole.size * 0.8, params.wallThickness * 2);
  let holeGeometry: THREE.BufferGeometry;

  switch (hole.shape) {
    case 'circle':
      holeGeometry = new THREE.SphereGeometry(holeSize / 2, 8, 8);
      break;
    case 'square':
      holeGeometry = new THREE.BoxGeometry(holeSize, holeSize, holeSize);
      break;
    case 'hexagon':
      holeGeometry = new THREE.CylinderGeometry(holeSize / 2, holeSize / 2, holeSize * 0.5, 6);
      break;
    default:
      holeGeometry = new THREE.SphereGeometry(holeSize / 2, 8, 8);
  }

  // Position on cylinder surface
  const x = Math.cos(angle) * (radius - params.wallThickness / 2);
  const z = Math.sin(angle) * (radius - params.wallThickness / 2);
  const y = hole.position.y - params.height / 2;

  holeGeometry.translate(x, y, z);

  return holeGeometry;
}

/**
 * Create base disc
 */
function createBase(params: LuminariaParams): THREE.BufferGeometry {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);

  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    params.baseThickness,
    segments
  );

  geometry.translate(0, -params.height / 2 - params.baseThickness / 2, 0);

  return geometry;
}

/**
 * Create top disc with opening
 */
function createTop(params: LuminariaParams): THREE.BufferGeometry {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);

  // Create ring shape
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0, Math.PI * 2, false);

  const holePath = new THREE.Path();
  holePath.absarc(0, 0, params.topOpeningDiameter / 2, 0, Math.PI * 2, true);
  shape.holes.push(holePath);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: params.baseThickness,
    bevelEnabled: false,
    curveSegments: segments,
  });

  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, params.height / 2, 0);

  return geometry;
}

/**
 * Get number of sides based on shape type
 */
function getSideCount(params: LuminariaParams): number {
  switch (params.shape) {
    case 'cylindrical':
      return 64;
    case 'triangular':
      return 3;
    case 'square':
      return 4;
    case 'hexagonal':
      return 6;
    case 'octagonal':
      return 8;
    case 'dodecagonal':
      return 12;
    default:
      return params.sides || 64;
  }
}
