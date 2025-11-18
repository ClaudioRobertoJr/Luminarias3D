import * as THREE from 'three';
import type { LuminariaParams } from '../types/luminaria';
// import { generatePattern } from './patternGenerator'; // TODO: Will be used for pattern cutouts

/**
 * Generate a luminaria using a simpler, more efficient approach
 * This version creates the geometry directly without CSG operations
 */
export function generateSimpleLuminaria(params: LuminariaParams): THREE.BufferGeometry {
  const group = new THREE.Group();

  // Create the main shell
  const shell = createShell(params);
  group.add(shell);

  // Add base
  if (params.hasBase) {
    const base = createBase(params);
    group.add(base);
  }

  // Add top
  if (params.hasTop) {
    const top = createTop(params);
    group.add(top);
  }

  // Merge all geometries
  const mergedGeometry = mergeGroupGeometries(group);
  mergedGeometry.computeVertexNormals();

  return mergedGeometry;
}

/**
 * Create the main shell with pattern cutouts
 */
function createShell(params: LuminariaParams): THREE.Mesh {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);
  const heightSegments = Math.ceil(params.height / 10);

  // TODO: Pattern generation will be implemented in future version
  // const pattern = generatePattern(...);

  // Note: Custom geometry generation would go here
  // For now, we use a simpler approach with cylinders

  // Create a simpler approach: use cylinder with reduced opacity where patterns are
  const outerGeometry = new THREE.CylinderGeometry(
    radius,
    radius,
    params.height,
    segments,
    heightSegments,
    true
  );

  const innerGeometry = new THREE.CylinderGeometry(
    radius - params.wallThickness,
    radius - params.wallThickness,
    params.height,
    segments,
    heightSegments,
    true
  );

  // Merge outer and inner (inverted) to create shell
  const shell = createDoubleSidedShell(outerGeometry, innerGeometry);

  return new THREE.Mesh(shell);
}

/**
 * Create a double-sided shell
 */
function createDoubleSidedShell(
  outer: THREE.BufferGeometry,
  inner: THREE.BufferGeometry
): THREE.BufferGeometry {
  const outerPos = outer.getAttribute('position');
  const innerPos = inner.getAttribute('position');

  const totalVertices = outerPos.count + innerPos.count;
  const positions = new Float32Array(totalVertices * 3);

  // Copy outer vertices
  positions.set(outerPos.array as Float32Array, 0);

  // Copy inner vertices (with inverted normals)
  const innerArray = innerPos.array as Float32Array;
  positions.set(innerArray, outerPos.count * 3);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  return geometry;
}

/**
 * Check if a position is within a pattern hole
 * TODO: Implement pattern cutout logic in future version
 */
/*
function isInPattern(
  angle: number,
  y: number,
  pattern: Array<{ position: THREE.Vector2; size: number }>,
  circumference: number,
  _radius: number
): boolean {
  const x = (angle / (Math.PI * 2)) * circumference;

  for (const hole of pattern) {
    const dx = Math.abs(x - hole.position.x);
    const dy = Math.abs(y - hole.position.y);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < hole.size / 2) {
      return true;
    }
  }

  return false;
}
*/

/**
 * Create base disc
 */
function createBase(params: LuminariaParams): THREE.Mesh {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);

  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    params.baseThickness,
    segments
  );

  const mesh = new THREE.Mesh(geometry);
  mesh.position.y = -params.height / 2 - params.baseThickness / 2;

  return mesh;
}

/**
 * Create top disc with opening
 */
function createTop(params: LuminariaParams): THREE.Mesh {
  const radius = params.diameter / 2;

  // Create ring shape
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0, Math.PI * 2, false);

  const holePath = new THREE.Path();
  holePath.absarc(0, 0, params.topOpeningDiameter / 2, 0, Math.PI * 2, true);
  shape.holes.push(holePath);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: params.baseThickness,
    bevelEnabled: false,
  });

  const mesh = new THREE.Mesh(geometry);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.y = params.height / 2;

  return mesh;
}

/**
 * Merge all geometries in a group
 */
function mergeGroupGeometries(group: THREE.Group): THREE.BufferGeometry {
  const geometries: THREE.BufferGeometry[] = [];

  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const geo = child.geometry.clone();
      child.updateMatrix();
      geo.applyMatrix4(child.matrix);
      geometries.push(geo);
    }
  });

  if (geometries.length === 0) {
    return new THREE.BufferGeometry();
  }

  if (geometries.length === 1) {
    return geometries[0];
  }

  // Merge geometries
  let totalVertices = 0;
  geometries.forEach(geo => {
    const pos = geo.getAttribute('position');
    if (pos) totalVertices += pos.count;
  });

  const positions = new Float32Array(totalVertices * 3);
  let offset = 0;

  geometries.forEach(geo => {
    const pos = geo.getAttribute('position');
    if (pos) {
      const arr = pos.array as Float32Array;
      positions.set(arr, offset);
      offset += arr.length;
    }
  });

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  return merged;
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
