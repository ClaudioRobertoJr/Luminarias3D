export type LuminariaShape =
  | 'cylindrical'
  | 'hexagonal'
  | 'octagonal'
  | 'square'
  | 'triangular'
  | 'dodecagonal';

export type PatternType =
  | 'mandala'
  | 'geometric'
  | 'artdeco'
  | 'minimalist'
  | 'organic'
  | 'islamic';

export type LightingType =
  | 'candle'
  | 'e27-socket'
  | 'e14-socket'
  | 'led-strip'
  | 'tea-light';

export interface LuminariaParams {
  // Dimensions (in mm)
  height: number;
  diameter: number;
  wallThickness: number;
  baseThickness: number;

  // Shape
  shape: LuminariaShape;
  sides?: number; // For custom polygons

  // Pattern
  patternType: PatternType;
  patternDensity: number; // 0-1
  patternSize: number; // multiplier

  // Lighting
  lightingType: LightingType;

  // Structure
  hasBase: boolean;
  hasTop: boolean;
  topOpeningDiameter: number;
}

export interface MaterialInfo {
  estimatedWeight: number; // in grams
  estimatedPrintTime: number; // in minutes
  estimatedFilament: number; // in meters
  recommendedMaterial: string;
  infillPercentage: number;
  layerHeight: number;
  supportNeeded: boolean;
}

export interface LightingComponent {
  type: LightingType;
  name: string;
  description: string;
  requiredSpace: {
    diameter: number;
    height: number;
  };
  powerRequirements?: string;
  whereToBuy: string;
  averagePrice: string;
}

export interface LuminariaPreset {
  name: string;
  description: string;
  thumbnail?: string;
  params: LuminariaParams;
}
