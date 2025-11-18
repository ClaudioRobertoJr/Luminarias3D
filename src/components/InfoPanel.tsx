import type { MaterialInfo, LightingComponent } from '../types/luminaria';
import './InfoPanel.css';

interface InfoPanelProps {
  materialInfo: MaterialInfo | null;
  lightingComponents: LightingComponent[];
  onExportSTL: () => void;
}

export default function InfoPanel({
  materialInfo,
  lightingComponents,
  onExportSTL,
}: InfoPanelProps) {
  return (
    <div className="info-panel">
      <h2>Informações de Impressão</h2>

      {materialInfo && (
        <section className="info-section">
          <h3>Material Estimado</h3>

          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Peso:</span>
              <span className="info-value">{materialInfo.estimatedWeight}g</span>
            </div>

            <div className="info-item">
              <span className="info-label">Filamento:</span>
              <span className="info-value">{materialInfo.estimatedFilament}m</span>
            </div>

            <div className="info-item">
              <span className="info-label">Tempo Estimado:</span>
              <span className="info-value">
                {Math.floor(materialInfo.estimatedPrintTime / 60)}h{' '}
                {materialInfo.estimatedPrintTime % 60}min
              </span>
            </div>

            <div className="info-item">
              <span className="info-label">Material Recomendado:</span>
              <span className="info-value">{materialInfo.recommendedMaterial}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Preenchimento:</span>
              <span className="info-value">{materialInfo.infillPercentage}%</span>
            </div>

            <div className="info-item">
              <span className="info-label">Altura da Camada:</span>
              <span className="info-value">{materialInfo.layerHeight}mm</span>
            </div>

            <div className="info-item full-width">
              <span className="info-label">Suporte Necessário:</span>
              <span className={`info-value ${materialInfo.supportNeeded ? 'warning' : 'success'}`}>
                {materialInfo.supportNeeded ? 'Sim' : 'Não'}
              </span>
            </div>
          </div>

          <div className="print-tips">
            <h4>Dicas de Impressão:</h4>
            <ul>
              <li>Use brim ou raft para melhor aderência à mesa</li>
              <li>Temperatura do bico: 200-220°C (PLA) ou 230-250°C (PETG)</li>
              <li>Temperatura da mesa: 60°C (PLA) ou 80°C (PETG)</li>
              <li>Velocidade recomendada: 40-60mm/s para qualidade</li>
              {materialInfo.supportNeeded && (
                <li className="warning">Configure suportes em árvore para facilitar remoção</li>
              )}
            </ul>
          </div>
        </section>
      )}

      <section className="info-section">
        <h3>Componentes de Iluminação</h3>

        {lightingComponents.map((component) => (
          <div key={component.type} className="lighting-component">
            <h4>{component.name}</h4>
            <p className="component-description">{component.description}</p>

            <div className="component-details">
              <div className="detail-item">
                <strong>Espaço Necessário:</strong>
                <br />
                Ø{component.requiredSpace.diameter}mm × {component.requiredSpace.height}mm altura
              </div>

              {component.powerRequirements && (
                <div className="detail-item">
                  <strong>Requisitos:</strong>
                  <br />
                  {component.powerRequirements}
                </div>
              )}

              <div className="detail-item">
                <strong>Onde Comprar:</strong>
                <br />
                {component.whereToBuy}
              </div>

              <div className="detail-item">
                <strong>Preço Médio:</strong>
                <br />
                {component.averagePrice}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="info-section">
        <h3>Exportar Modelo</h3>

        <button className="export-button" onClick={onExportSTL}>
          Baixar STL para Impressão 3D
        </button>

        <div className="export-info">
          <p>
            O arquivo STL será exportado no formato binário, compatível com todos os
            principais softwares de fatiamento (Cura, PrusaSlicer, Simplify3D, etc.).
          </p>
        </div>
      </section>

      <section className="info-section">
        <h3>Pós-Processamento</h3>

        <div className="post-processing">
          <h4>Acabamento Recomendado:</h4>
          <ul>
            <li>Lixe suavemente com lixa 220-400 para suavizar camadas</li>
            <li>Aplique primer para melhor acabamento da tinta</li>
            <li>Pinte com tinta acrílica ou spray</li>
            <li>Finalize com verniz fosco ou brilhante</li>
          </ul>

          <h4>Segurança:</h4>
          <ul>
            <li>PLA é seguro, mas mantenha distância de chamas diretas</li>
            <li>Não deixe velas acesas sem supervisão</li>
            <li>Use lâmpadas LED de baixa potência (máx 9W)</li>
            <li>Certifique-se de ventilação adequada</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
