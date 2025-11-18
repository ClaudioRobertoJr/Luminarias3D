import type { LuminariaParams, LuminariaShape, PatternType, LightingType } from '../types/luminaria';
import './ControlPanel.css';

interface ControlPanelProps {
  params: LuminariaParams;
  onChange: (params: LuminariaParams) => void;
}

export default function ControlPanel({ params, onChange }: ControlPanelProps) {
  const updateParam = <K extends keyof LuminariaParams>(
    key: K,
    value: LuminariaParams[K]
  ) => {
    onChange({ ...params, [key]: value });
  };

  return (
    <div className="control-panel">
      <h2>Parâmetros da Luminária</h2>

      <section className="control-section">
        <h3>Dimensões (mm)</h3>

        <div className="control-group">
          <label>
            Altura: {params.height}mm
            <input
              type="range"
              min="80"
              max="400"
              step="10"
              value={params.height}
              onChange={(e) => updateParam('height', Number(e.target.value))}
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            Diâmetro: {params.diameter}mm
            <input
              type="range"
              min="60"
              max="200"
              step="5"
              value={params.diameter}
              onChange={(e) => updateParam('diameter', Number(e.target.value))}
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            Espessura da Parede: {params.wallThickness}mm
            <input
              type="range"
              min="1.2"
              max="4"
              step="0.2"
              value={params.wallThickness}
              onChange={(e) => updateParam('wallThickness', Number(e.target.value))}
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            Espessura da Base: {params.baseThickness}mm
            <input
              type="range"
              min="2"
              max="8"
              step="0.5"
              value={params.baseThickness}
              onChange={(e) => updateParam('baseThickness', Number(e.target.value))}
            />
          </label>
        </div>
      </section>

      <section className="control-section">
        <h3>Forma</h3>

        <div className="control-group">
          <label>
            Tipo de Forma:
            <select
              value={params.shape}
              onChange={(e) => updateParam('shape', e.target.value as LuminariaShape)}
            >
              <option value="cylindrical">Cilíndrica</option>
              <option value="hexagonal">Hexagonal</option>
              <option value="octagonal">Octagonal</option>
              <option value="square">Quadrada</option>
              <option value="triangular">Triangular</option>
              <option value="dodecagonal">Dodecagonal (12 lados)</option>
            </select>
          </label>
        </div>
      </section>

      <section className="control-section">
        <h3>Padrão Decorativo</h3>

        <div className="control-group">
          <label>
            Tipo de Padrão:
            <select
              value={params.patternType}
              onChange={(e) => updateParam('patternType', e.target.value as PatternType)}
            >
              <option value="mandala">Mandala</option>
              <option value="geometric">Geométrico</option>
              <option value="artdeco">Art Deco</option>
              <option value="minimalist">Minimalista</option>
              <option value="organic">Orgânico</option>
              <option value="islamic">Islâmico</option>
            </select>
          </label>
        </div>

        <div className="control-group">
          <label>
            Densidade do Padrão: {(params.patternDensity * 100).toFixed(0)}%
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={params.patternDensity}
              onChange={(e) => updateParam('patternDensity', Number(e.target.value))}
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            Tamanho do Padrão: {params.patternSize.toFixed(1)}x
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={params.patternSize}
              onChange={(e) => updateParam('patternSize', Number(e.target.value))}
            />
          </label>
        </div>
      </section>

      <section className="control-section">
        <h3>Iluminação</h3>

        <div className="control-group">
          <label>
            Tipo de Luz:
            <select
              value={params.lightingType}
              onChange={(e) => updateParam('lightingType', e.target.value as LightingType)}
            >
              <option value="candle">Vela Tradicional</option>
              <option value="tea-light">Vela Rechaud</option>
              <option value="e27-socket">Soquete E27</option>
              <option value="e14-socket">Soquete E14</option>
              <option value="led-strip">Fita LED</option>
            </select>
          </label>
        </div>
      </section>

      <section className="control-section">
        <h3>Estrutura</h3>

        <div className="control-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={params.hasBase}
              onChange={(e) => updateParam('hasBase', e.target.checked)}
            />
            Incluir Base
          </label>
        </div>

        <div className="control-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={params.hasTop}
              onChange={(e) => updateParam('hasTop', e.target.checked)}
            />
            Incluir Tampa Superior
          </label>
        </div>

        {params.hasTop && (
          <div className="control-group">
            <label>
              Abertura Superior: {params.topOpeningDiameter}mm
              <input
                type="range"
                min="20"
                max={params.diameter - 10}
                step="5"
                value={params.topOpeningDiameter}
                onChange={(e) => updateParam('topOpeningDiameter', Number(e.target.value))}
              />
            </label>
          </div>
        )}
      </section>
    </div>
  );
}
