import * as THREE from 'three';
import type { LuminariaParams } from '../types/luminaria';
import { generatePattern } from './patternGenerator';
import type { PatternHole } from './patternGenerator';
import { CSG } from 'three-csg-ts';

/**
 * Generate a complete luminaria 3D model
 */
export function generateLuminaria(params: LuminariaParams): THREE.BufferGeometry {
  // Create base shape
  const baseShape = createBaseShape(params);

  // Generate pattern holes
  const pattern = generatePattern(
    params.patternType,
    params.patternDensity,
    params.patternSize,
    params.height,
    calculateCircumference(params)
  );

  // Apply pattern to shape
  const withPattern = applyPattern(baseShape, pattern, params);

  // Add base and top if needed
  const final = addBaseAndTop(withPattern, params);

  // Ensure proper normals
  final.computeVertexNormals();

  return final;
}

/**
 * Create the base shape based on type
 */
function createBaseShape(params: LuminariaParams): THREE.Mesh {
  const radius = params.diameter / 2;
  const segments = getSideCount(params);

  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    params.height,
    segments,
    1,
    true // Open ended
  );

  // Create shell by extruding
  const outerMesh = new THREE.Mesh(geometry);
  const innerGeometry = new THREE.CylinderGeometry(
    radius - params.wallThickness,
    radius - params.wallThickness,
    params.height + 1,
    segments,
    1,
    true
  );
  const innerMesh = new THREE.Mesh(innerGeometry);

  // Boolean subtraction to create hollow shell
  const shellMesh = CSG.subtract(outerMesh, innerMesh);

  return shellMesh;
}

/**
 * Apply pattern holes to the shape
 */
function applyPattern(
  baseMesh: THREE.Mesh,
  pattern: PatternHole[],
  params: LuminariaParams
): THREE.BufferGeometry {
  let currentMesh = baseMesh;
  const radius = params.diameter / 2;
  const circumference = calculateCircumference(params);

  pattern.forEach((hole, index) => {
    // Only apply a subset of holes to avoid performance issues
    // In production, you might want to optimize this differently
    if (index % Math.max(1, Math.floor(pattern.length / 100)) !== 0) {
      return; // Skip some holes for performance
    }

    const holeShape = createHoleShape(hole, params.wallThickness * 2);

    // Calculate position on cylinder
    const angle = (hole.position.x / circumference) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = hole.position.y - params.height / 2;

    holeShape.position.set(x, y, z);
    holeShape.lookAt(0, y, 0);

    try {
      currentMesh = CSG.subtract(currentMesh, holeShape);
    } catch (e) {
      console.warn('Failed to apply hole:', e);
    }
  });

  return currentMesh.geometry;
}

/**
 * Create a hole shape
 */
function createHoleShape(hole: PatternHole, depth: number): THREE.Mesh {
  let geometry: THREE.BufferGeometry;

  switch (hole.shape) {
    case 'circle':
      geometry = new THREE.CylinderGeometry(hole.size / 2, hole.size / 2, depth, 16);
      break;
    case 'square':
      geometry = new THREE.BoxGeometry(hole.size, hole.size, depth);
      break;
    case 'triangle':
      geometry = new THREE.CylinderGeometry(hole.size / 2, hole.size / 2, depth, 3);
      break;
    case 'hexagon':
      geometry = new THREE.CylinderGeometry(hole.size / 2, hole.size / 2, depth, 6);
      break;
    case 'star':
      geometry = createStarGeometry(hole.size, depth);
      break;
    default:
      geometry = new THREE.CylinderGeometry(hole.size / 2, hole.size / 2, depth, 16);
  }

  const mesh = new THREE.Mesh(geometry);
  mesh.rotation.z = hole.rotation;
  return mesh;
}

/**
 * Create a star geometry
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

  return new THREE.ExtrudeGeometry(shape, extrudeSettings);
}

/**
 * Add base and top to the luminaria
 */
function addBaseAndTop(geometry: THREE.BufferGeometry, params: LuminariaParams): THREE.BufferGeometry {
  const meshes: THREE.Mesh[] = [new THREE.Mesh(geometry)];
  const radius = params.diameter / 2;
  const segments = getSideCount(params);

  // Add base
  if (params.hasBase) {
    const baseGeometry = new THREE.CylinderGeometry(
      radius,
      radius,
      params.baseThickness,
      segments
    );
    const baseMesh = new THREE.Mesh(baseGeometry);
    baseMesh.position.y = -params.height / 2 - params.baseThickness / 2;
    meshes.push(baseMesh);
  }

  // Add top
  if (params.hasTop) {
    const topGeometry = new THREE.CylinderGeometry(
      params.topOpeningDiameter / 2,
      radius,
      params.baseThickness,
      segments
    );
    const topMesh = new THREE.Mesh(topGeometry);
    topMesh.position.y = params.height / 2 + params.baseThickness / 2;
    meshes.push(topMesh);
  }

  // Merge all geometries
  if (meshes.length === 1) {
    return geometry;
  }

  const geometries = meshes.map(mesh => {
    const geo = mesh.geometry.clone();
    geo.applyMatrix4(mesh.matrix);
    return geo;
  });

  // Use BufferGeometryUtils to merge (we'll implement a simple version)
  return mergeGeometries(geometries);
}

/**
 * Simple geometry merger
 */
function mergeGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = new THREE.BufferGeometry();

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
      positions.set(pos.array as Float32Array, offset);
      offset += pos.array.length;
    }
  });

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

/**
 * Calculate circumference
 */
function calculateCircumference(params: LuminariaParams): number {
  return Math.PI * params.diameter;
}
