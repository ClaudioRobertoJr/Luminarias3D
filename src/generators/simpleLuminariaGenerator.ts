import * as THREE from 'three';
import type { LuminariaParams } from '../types/luminaria';
import { generatePattern } from './patternGenerator';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Generate a luminaria with elegant design and proper geometry
 */
export function generateSimpleLuminaria(params: LuminariaParams): THREE.BufferGeometry {
  const geometries: THREE.BufferGeometry[] = [];

  // Create the main shell with pattern cutouts
  const shell = createShellWithPatterns(params);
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

  // Convert all geometries to non-indexed for consistent merging
  const nonIndexedGeometries = geometries.map(geo => {
    if (geo.index) {
      // Has index, convert to non-indexed
      return geo.toNonIndexed();
    }
    // Already non-indexed, return as is
    return geo;
  });

  // Merge all geometries
  const merged = BufferGeometryUtils.mergeGeometries(nonIndexedGeometries, false);

  if (!merged) {
    return nonIndexedGeometries[0] || new THREE.BufferGeometry();
  }

  merged.computeVertexNormals();
  return merged;
}

/**
 * Create shell with decorative pattern cutouts
 */
function createShellWithPatterns(params: LuminariaParams): THREE.BufferGeometry {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);
  const heightSegments = Math.max(Math.ceil(params.height / 5), 20);

  // Generate pattern
  const pattern = generatePattern(
    params.patternType,
    params.patternDensity,
    params.patternSize,
    params.height,
    Math.PI * params.diameter
  );

  // Create the shell geometry with cutouts
  const shellGeometry = createPerforatedCylinder(
    radius,
    params.wallThickness,
    params.height,
    segments,
    heightSegments,
    pattern,
    params
  );

  return shellGeometry;
}

/**
 * Create a perforated cylinder with elegant pattern holes
 */
function createPerforatedCylinder(
  radius: number,
  wallThickness: number,
  height: number,
  segments: number,
  heightSegments: number,
  pattern: Array<{ position: THREE.Vector2; size: number; shape: string }>,
  params: LuminariaParams
): THREE.BufferGeometry {
  const innerRadius = radius - wallThickness;

  // Limit pattern holes for performance
  const maxHoles = Math.min(pattern.length, Math.floor(100 * params.patternDensity));
  const activePattern = pattern.slice(0, maxHoles);

  // Use standard cylinder geometry for better performance and reliability
  const outerCylinder = new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    segments,
    heightSegments,
    true
  );

  const innerCylinder = new THREE.CylinderGeometry(
    innerRadius,
    innerRadius,
    height,
    segments,
    heightSegments,
    true
  );

  // Flip inner cylinder normals
  innerCylinder.scale(-1, 1, -1);

  // Create top and bottom rings
  const topRing = createRing(innerRadius, radius, segments, height / 2);
  const bottomRing = createRing(innerRadius, radius, segments, -height / 2);

  // Merge the basic shell
  const shellParts = [outerCylinder, innerCylinder, topRing, bottomRing];

  // Add pattern cutout visual elements
  for (const hole of activePattern) {
    const cutoutElement = createPatternCutout(hole, params, radius);
    if (cutoutElement) {
      shellParts.push(cutoutElement);
    }
  }

  // Convert all parts to non-indexed for consistent merging
  const nonIndexedParts = shellParts.map(geo => {
    if (geo.index) {
      // Has index, convert to non-indexed
      return geo.toNonIndexed();
    }
    // Already non-indexed, return as is
    return geo;
  });

  const merged = BufferGeometryUtils.mergeGeometries(nonIndexedParts, false);
  return merged || outerCylinder;
}

/**
 * Check if position is in pattern area
 * NOTE: Currently unused but kept for future CSG implementation
 */
/*
function isInPatternArea(
  angle: number,
  y: number,
  pattern: Array<{ position: THREE.Vector2; size: number }>,
  params: LuminariaParams,
  _radius: number
): boolean {
  const circumference = Math.PI * params.diameter;
  const x = (angle / (Math.PI * 2)) * circumference;

  for (const hole of pattern) {
    const dx = Math.min(
      Math.abs(x - hole.position.x),
      circumference - Math.abs(x - hole.position.x)
    );
    const dy = Math.abs(y - hole.position.y);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < hole.size * 0.6) {
      return true;
    }
  }

  return false;
}
*/

/**
 * Create decorative pattern cutout element
 */
function createPatternCutout(
  hole: { position: THREE.Vector2; size: number; shape: string },
  params: LuminariaParams,
  radius: number
): THREE.BufferGeometry | null {
  if (hole.size < 1) return null;

  const circumference = Math.PI * params.diameter;
  const angle = (hole.position.x / circumference) * Math.PI * 2;

  // Create a more elegant cutout representation
  const cutoutSize = Math.min(hole.size * 0.7, params.wallThickness * 3);

  // Create a thin ring or decorative element based on pattern type
  let geometry: THREE.BufferGeometry;

  switch (hole.shape) {
    case 'circle':
      // Create a torus (ring) for elegant circular patterns
      geometry = new THREE.TorusGeometry(cutoutSize * 0.4, cutoutSize * 0.1, 8, 16);
      geometry.rotateY(Math.PI / 2);
      break;

    case 'square':
    case 'hexagon':
      // Create a small decorative ring
      geometry = new THREE.RingGeometry(cutoutSize * 0.3, cutoutSize * 0.5, 6);
      geometry.rotateY(Math.PI / 2);
      break;

    case 'star':
      // Create a star-shaped cutout
      geometry = new THREE.TorusGeometry(cutoutSize * 0.4, cutoutSize * 0.08, 6, 5);
      geometry.rotateY(Math.PI / 2);
      break;

    default:
      geometry = new THREE.RingGeometry(cutoutSize * 0.3, cutoutSize * 0.4, 12);
      geometry.rotateY(Math.PI / 2);
  }

  // Position on cylinder surface
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const y = hole.position.y - params.height / 2;

  geometry.translate(x, y, z);

  // Rotate to face outward
  geometry.lookAt(new THREE.Vector3(x * 2, y, z * 2));

  return geometry;
}

/**
 * Create a ring geometry (washer shape)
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
