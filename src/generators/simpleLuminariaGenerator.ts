import * as THREE from 'three';
import type { LuminariaParams } from '../types/luminaria';
import { generatePattern } from './patternGenerator';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CSG } from 'three-csg-ts';

/**
 * Generate a luminaria with REAL cutout holes for light to pass through
 */
export function generateSimpleLuminaria(params: LuminariaParams): THREE.BufferGeometry {
  const geometries: THREE.BufferGeometry[] = [];

  // Create the main shell with REAL pattern cutouts
  const shell = createShellWithRealCutouts(params);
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
      return geo.toNonIndexed();
    }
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
 * Create shell with REAL pattern cutouts using CSG
 */
function createShellWithRealCutouts(params: LuminariaParams): THREE.BufferGeometry {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);
  const innerRadius = radius - params.wallThickness;

  // Generate pattern holes
  const pattern = generatePattern(
    params.patternType,
    params.patternDensity,
    params.patternSize,
    params.height,
    Math.PI * params.diameter
  );

  // Create outer cylinder
  const outerCylinder = new THREE.CylinderGeometry(
    radius,
    radius,
    params.height,
    segments,
    1,
    true
  );

  // Create inner cylinder to hollow it out
  const innerCylinder = new THREE.CylinderGeometry(
    innerRadius,
    innerRadius,
    params.height + 1,
    segments,
    1,
    true
  );

  // Boolean subtraction to create hollow shell
  let shellMesh = CSG.subtract(
    new THREE.Mesh(outerCylinder),
    new THREE.Mesh(innerCylinder)
  );

  // Add top and bottom rings to close the shell
  const topRing = createRing(innerRadius, radius, segments, params.height / 2);
  const bottomRing = createRing(innerRadius, radius, segments, -params.height / 2);

  // Merge shell with rings
  const shellWithRings = BufferGeometryUtils.mergeGeometries(
    [shellMesh.geometry, topRing, bottomRing].map(geo => {
      if (geo.index) return geo.toNonIndexed();
      return geo;
    }),
    false
  );

  if (!shellWithRings) return outerCylinder;

  // Now apply pattern cutouts using CSG
  const finalShell = applyRealPatternCutouts(
    new THREE.Mesh(shellWithRings),
    pattern,
    params
  );

  return finalShell.geometry;
}

/**
 * Apply REAL pattern cutouts using CSG boolean operations
 */
function applyRealPatternCutouts(
  shellMesh: THREE.Mesh,
  pattern: Array<{ position: THREE.Vector2; size: number; shape: string }>,
  params: LuminariaParams
): THREE.Mesh {
  const radius = params.diameter / 2;
  const circumference = Math.PI * params.diameter;

  // Limit pattern holes based on density
  const maxHoles = Math.min(pattern.length, Math.floor(80 * params.patternDensity));
  const activePattern = pattern.slice(0, maxHoles);

  let currentMesh = shellMesh;

  // Apply each hole as a boolean subtraction
  for (let i = 0; i < activePattern.length; i++) {
    const hole = activePattern[i];

    // Skip holes that are too small
    if (hole.size < 3) continue;

    // Create hole geometry
    const holeGeometry = createHoleGeometry(hole, params.wallThickness * 1.5);

    // Position hole on cylinder surface
    const angle = (hole.position.x / circumference) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = hole.position.y - params.height / 2;

    const holeMesh = new THREE.Mesh(holeGeometry);
    holeMesh.position.set(x, y, z);
    holeMesh.lookAt(new THREE.Vector3(0, y, 0));

    // Subtract hole from shell using CSG
    try {
      currentMesh = CSG.subtract(currentMesh, holeMesh);
    } catch (error) {
      console.warn(`Failed to apply hole ${i}:`, error);
      // Continue with other holes even if one fails
    }

    // Update progress every 10 holes to avoid blocking
    if (i % 10 === 0 && i > 0) {
      // Small delay to keep UI responsive
    }
  }

  return currentMesh;
}

/**
 * Create hole geometry for pattern cutouts
 */
function createHoleGeometry(
  hole: { size: number; shape: string },
  depth: number
): THREE.BufferGeometry {
  const holeSize = hole.size;

  switch (hole.shape) {
    case 'circle':
      return new THREE.CylinderGeometry(
        holeSize / 2,
        holeSize / 2,
        depth,
        16
      );

    case 'square':
      return new THREE.BoxGeometry(holeSize, holeSize, depth);

    case 'triangle':
      return new THREE.CylinderGeometry(
        holeSize / 2,
        holeSize / 2,
        depth,
        3
      );

    case 'hexagon':
      return new THREE.CylinderGeometry(
        holeSize / 2,
        holeSize / 2,
        depth,
        6
      );

    case 'star':
      return createStarGeometry(holeSize, depth);

    default:
      return new THREE.CylinderGeometry(
        holeSize / 2,
        holeSize / 2,
        depth,
        12
      );
  }
}

/**
 * Create star geometry
 */
function createStarGeometry(size: number, depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const outerRadius = size / 2;
  const innerRadius = size / 4;
  const points = 5;

  for (let i = 0; i < points * 2; i++) {
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();

  const extrudeSettings = {
    depth: depth,
    bevelEnabled: false,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.rotateX(Math.PI / 2);
  geometry.rotateZ(Math.PI / 2);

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
      return 32; // Reduced for better CSG performance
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
      return params.sides || 32;
  }
}
