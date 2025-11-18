import type { MaterialInfo, LuminariaParams } from '../types/luminaria';
import * as THREE from 'three';

/**
 * Calculate material requirements for 3D printing
 */
export function calculateMaterialInfo(
  geometry: THREE.BufferGeometry,
  params: LuminariaParams
): MaterialInfo {
  // Calculate volume
  const volume = calculateVolume(geometry);

  // PLA density: approximately 1.24 g/cm³
  const plaDensity = 1.24;

  // Infill percentage based on wall thickness
  const infillPercentage = params.wallThickness < 2 ? 15 : 20;

  // Adjust volume for infill
  const adjustedVolume = volume * (infillPercentage / 100);

  // Convert mm³ to cm³
  const volumeCm3 = adjustedVolume / 1000;

  // Estimate weight (in grams)
  const estimatedWeight = volumeCm3 * plaDensity;

  // Filament diameter: 1.75mm (standard)
  const filamentDiameter = 1.75;
  const filamentRadius = filamentDiameter / 2;
  const filamentAreaMm2 = Math.PI * filamentRadius * filamentRadius;

  // Calculate filament length in meters
  const estimatedFilament = (adjustedVolume / filamentAreaMm2) / 1000;

  // Estimate print time (rough calculation)
  // Assume 50mm³/s print speed for quality prints
  const printSpeedMm3PerSec = 50;
  const estimatedPrintTime = (volume / printSpeedMm3PerSec) / 60; // in minutes

  // Layer height based on detail level
  const layerHeight = params.patternDensity > 0.7 ? 0.12 : 0.2;

  // Support needed for overhangs
  const supportNeeded = params.patternDensity > 0.5 && params.hasTop;

  return {
    estimatedWeight: Math.round(estimatedWeight * 10) / 10,
    estimatedPrintTime: Math.round(estimatedPrintTime),
    estimatedFilament: Math.round(estimatedFilament * 10) / 10,
    recommendedMaterial: 'PLA ou PETG',
    infillPercentage,
    layerHeight,
    supportNeeded,
  };
}

/**
 * Calculate approximate volume of geometry
 */
function calculateVolume(geometry: THREE.BufferGeometry): number {
  const position = geometry.getAttribute('position');
  if (!position) return 0;

  let volume = 0;
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const p3 = new THREE.Vector3();

  // Calculate signed volume using divergence theorem
  for (let i = 0; i < position.count; i += 3) {
    p1.fromBufferAttribute(position, i);
    p2.fromBufferAttribute(position, i + 1);
    p3.fromBufferAttribute(position, i + 2);

    const v321 = p3.x * p2.y * p1.z;
    const v231 = p2.x * p3.y * p1.z;
    const v312 = p3.x * p1.y * p2.z;
    const v132 = p1.x * p3.y * p2.z;
    const v213 = p2.x * p1.y * p3.z;
    const v123 = p1.x * p2.y * p3.z;

    volume += (-v321 + v231 + v312 - v132 - v213 + v123);
  }

  return Math.abs(volume / 6);
}
