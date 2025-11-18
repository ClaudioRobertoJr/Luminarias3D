import type { LightingComponent } from '../types/luminaria';

export const lightingComponents: Record<string, LightingComponent> = {
  candle: {
    type: 'candle',
    name: 'Vela Tradicional',
    description: 'Vela comum para ambiente romântico e aconchegante',
    requiredSpace: {
      diameter: 25,
      height: 100,
    },
    whereToBuy: 'Mercado, supermercado, lojas de decoração',
    averagePrice: 'R$ 5-15',
  },
  'tea-light': {
    type: 'tea-light',
    name: 'Vela Rechaud (Tea Light)',
    description: 'Vela pequena em formato de disco, queima por 3-4 horas',
    requiredSpace: {
      diameter: 40,
      height: 20,
    },
    whereToBuy: 'IKEA, lojas de decoração, mercados',
    averagePrice: 'R$ 2-5 (pacote com 10)',
  },
  'e27-socket': {
    type: 'e27-socket',
    name: 'Soquete E27',
    description: 'Bocal padrão para lâmpadas LED E27. Use lâmpadas de 3-9W para iluminação adequada',
    requiredSpace: {
      diameter: 50,
      height: 70,
    },
    powerRequirements: 'Lâmpada LED E27 3-9W (127V ou 220V)',
    whereToBuy: 'Lojas de materiais elétricos, Leroy Merlin, Amazon',
    averagePrice: 'R$ 8-20 (soquete) + R$ 15-40 (lâmpada LED)',
  },
  'e14-socket': {
    type: 'e14-socket',
    name: 'Soquete E14',
    description: 'Bocal menor (vela) para lâmpadas LED E14. Ideal para abajures menores',
    requiredSpace: {
      diameter: 35,
      height: 60,
    },
    powerRequirements: 'Lâmpada LED E14 3-7W (127V ou 220V)',
    whereToBuy: 'Lojas de materiais elétricos, Leroy Merlin, Amazon',
    averagePrice: 'R$ 6-15 (soquete) + R$ 12-35 (lâmpada LED)',
  },
  'led-strip': {
    type: 'led-strip',
    name: 'Fita LED',
    description: 'Fita LED flexível, instalada na parte interna. Requer fonte 12V',
    requiredSpace: {
      diameter: 10,
      height: 5,
    },
    powerRequirements: 'Fonte 12V 2A + controlador (opcional)',
    whereToBuy: 'Lojas de eletrônicos, Amazon, AliExpress',
    averagePrice: 'R$ 25-80 (fita 5m) + R$ 20-50 (fonte)',
  },
};

/**
 * Get recommended lighting component based on luminaria parameters
 */
export function getRecommendedLighting(diameter: number, _height: number): LightingComponent[] {
  const recommendations: LightingComponent[] = [];

  // Small luminarias (< 100mm diameter)
  if (diameter < 100) {
    recommendations.push(lightingComponents['tea-light']);
    recommendations.push(lightingComponents['e14-socket']);
  }
  // Medium luminarias (100-150mm)
  else if (diameter < 150) {
    recommendations.push(lightingComponents['tea-light']);
    recommendations.push(lightingComponents['candle']);
    recommendations.push(lightingComponents['e14-socket']);
    recommendations.push(lightingComponents['led-strip']);
  }
  // Large luminarias (> 150mm)
  else {
    recommendations.push(lightingComponents['e27-socket']);
    recommendations.push(lightingComponents['candle']);
    recommendations.push(lightingComponents['led-strip']);
  }

  return recommendations;
}
