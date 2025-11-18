import { luminariaPresets } from '../data/presets';
import type { LuminariaParams } from '../types/luminaria';
import './PresetSelector.css';

interface PresetSelectorProps {
  onSelectPreset: (params: LuminariaParams) => void;
}

export default function PresetSelector({ onSelectPreset }: PresetSelectorProps) {
  return (
    <div className="preset-selector">
      <h3>Modelos Pré-definidos</h3>
      <p className="preset-description">
        Selecione um modelo para começar ou personalize do zero
      </p>

      <div className="preset-grid">
        {luminariaPresets.map((preset) => (
          <button
            key={preset.name}
            className="preset-card"
            onClick={() => onSelectPreset(preset.params)}
          >
            <div className="preset-icon">
              {getPresetIcon(preset.params.shape)}
            </div>
            <div className="preset-info">
              <h4>{preset.name}</h4>
              <p>{preset.description}</p>
              <div className="preset-specs">
                <span>{preset.params.height}mm</span>
                <span>·</span>
                <span>Ø{preset.params.diameter}mm</span>
                <span>·</span>
                <span>{preset.params.patternType}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function getPresetIcon(shape: string): string {
  const icons: Record<string, string> = {
    cylindrical: '○',
    hexagonal: '⬡',
    octagonal: '⬢',
    square: '◻',
    triangular: '△',
    dodecagonal: '⬢',
  };
  return icons[shape] || '○';
}
