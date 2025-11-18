import { useState, useEffect } from 'react';
import * as THREE from 'three';
import Viewer3D from './components/Viewer3D';
import ControlPanel from './components/ControlPanel';
import InfoPanel from './components/InfoPanel';
import PresetSelector from './components/PresetSelector';
import type { LuminariaParams, MaterialInfo } from './types/luminaria';
import { generateSimpleLuminaria } from './generators/simpleLuminariaGenerator';
import { calculateMaterialInfo } from './utils/materialCalculator';
import { exportToSTL } from './utils/stlExporter';
import { getRecommendedLighting } from './data/lightingComponents';
import './App.css';

const defaultParams: LuminariaParams = {
  height: 200,
  diameter: 120,
  wallThickness: 2,
  baseThickness: 3,
  shape: 'cylindrical',
  patternType: 'mandala',
  patternDensity: 0.6,
  patternSize: 1.0,
  lightingType: 'e27-socket',
  hasBase: true,
  hasTop: true,
  topOpeningDiameter: 40,
};

function App() {
  const [params, setParams] = useState<LuminariaParams>(defaultParams);
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [materialInfo, setMaterialInfo] = useState<MaterialInfo | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate geometry when parameters change
  useEffect(() => {
    const generateGeometry = async () => {
      setIsGenerating(true);
      try {
        // Use setTimeout to avoid blocking UI
        await new Promise((resolve) => setTimeout(resolve, 0));

        const newGeometry = generateSimpleLuminaria(params);
        setGeometry(newGeometry);

        const matInfo = calculateMaterialInfo(newGeometry, params);
        setMaterialInfo(matInfo);
      } catch (error) {
        console.error('Error generating luminaria:', error);
      } finally {
        setIsGenerating(false);
      }
    };

    generateGeometry();
  }, [params]);

  const handleExportSTL = () => {
    if (geometry) {
      const filename = `luminaria_${params.shape}_${params.patternType}_${Date.now()}.stl`;
      exportToSTL(geometry, filename);
    }
  };

  const recommendedLighting = getRecommendedLighting(params.diameter, params.height);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Gerador de Luminárias 3D</h1>
        <p>Crie luminárias personalizadas para impressão 3D</p>
      </header>

      <div className="app-content">
        <aside className="sidebar left">
          <ControlPanel params={params} onChange={setParams} />
          <div className="divider" />
          <PresetSelector onSelectPreset={setParams} />
        </aside>

        <main className="viewer-container">
          {isGenerating && (
            <div className="loading-overlay">
              <div className="loading-spinner" />
              <p>Gerando modelo 3D...</p>
            </div>
          )}
          <Viewer3D geometry={geometry} />
        </main>

        <aside className="sidebar right">
          <InfoPanel
            materialInfo={materialInfo}
            lightingComponents={recommendedLighting}
            onExportSTL={handleExportSTL}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
