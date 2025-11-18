# Gerador de Luminárias 3D

Sistema completo para geração de luminárias 3D personalizadas para impressão 3D. Crie abajures elegantes com formas geométricas e padrões decorativos vazados.

## 🎨 Características

### Formas Geométricas
- **Cilíndrica**: Design clássico circular
- **Hexagonal**: Forma de 6 lados
- **Octagonal**: Forma de 8 lados
- **Quadrada**: Perfil quadrado
- **Triangular**: Design triangular
- **Dodecagonal**: Forma de 12 lados

### Padrões Decorativos
- **Mandala**: Padrões circulares inspirados em mandalas tradicionais
- **Geométrico**: Formas geométricas precisas e modernas
- **Art Deco**: Estilo inspirado nos anos 20
- **Minimalista**: Linhas limpas e simples
- **Orgânico**: Padrões fluidos e naturais
- **Islâmico**: Inspirado na arte islâmica tradicional

### Funcionalidades

✅ **Visualização 3D em Tempo Real**
- Preview interativo do modelo
- Rotação, zoom e pan
- Atualização instantânea ao modificar parâmetros

✅ **Parâmetros Totalmente Customizáveis**
- Altura (80-400mm)
- Diâmetro (60-200mm)
- Espessura da parede (1.2-4mm)
- Espessura da base (2-8mm)
- Densidade e tamanho do padrão
- Opções de base e tampa

✅ **Cálculo Automático de Material**
- Peso estimado do filamento
- Comprimento de filamento necessário
- Tempo estimado de impressão
- Recomendações de material (PLA/PETG)
- Configurações de impressão

✅ **Componentes de Iluminação**
- **Vela Tradicional**: Para ambiente romântico
- **Vela Rechaud (Tea Light)**: Compacta e segura
- **Soquete E27**: Para lâmpadas LED padrão
- **Soquete E14**: Para lâmpadas LED menores
- **Fita LED**: Iluminação moderna e personalizável

Cada componente inclui:
- Espaço necessário
- Requisitos de energia
- Onde comprar
- Preço médio estimado

✅ **Exportação para STL**
- Formato binário otimizado
- Compatível com todos os principais slicers
- Nome de arquivo automático com configurações

✅ **10 Presets Elegantes**
- Mandala Clássica
- Hexagonal Minimalista
- Art Deco Elegante
- Orgânico Natural
- Geométrico Moderno
- Islâmico Clássico
- Vela Romântica
- Compacto de Mesa
- Alto Elegante
- Quadrado Moderno

## 🚀 Começando

### Instalação

```bash
# Clone o repositório
git clone https://github.com/ClaudioRobertoJr/Luminarias3D.git
cd Luminarias3D

# Instale as dependências
npm install

# Execute o projeto em modo de desenvolvimento
npm run dev
```

### Build para Produção

```bash
npm run build
```

### Preview da Build

```bash
npm run preview
```

## 💡 Como Usar

### 1. Escolha um Preset ou Comece do Zero
- Selecione um dos 10 modelos pré-definidos no painel esquerdo
- Ou customize todos os parâmetros manualmente

### 2. Ajuste os Parâmetros
- **Dimensões**: Altura, diâmetro e espessuras
- **Forma**: Escolha entre cilíndrica, hexagonal, octagonal, etc.
- **Padrão**: Selecione o estilo e ajuste densidade/tamanho
- **Iluminação**: Escolha o tipo de luz que será usada
- **Estrutura**: Ative/desative base e tampa superior

### 3. Visualize em Tempo Real
- O modelo 3D é atualizado automaticamente
- Use o mouse para rotacionar, zoom e explorar
- Verifique os detalhes do padrão

### 4. Revise as Informações
No painel direito você encontra:
- Peso estimado do material
- Tempo de impressão
- Filamento necessário
- Dicas de impressão
- Componentes de iluminação recomendados
- Guia de pós-processamento

### 5. Exporte para Impressão
- Clique em "Baixar STL para Impressão 3D"
- Abra o arquivo no seu slicer favorito (Cura, PrusaSlicer, etc.)
- Configure e envie para a impressora!

## 🖨️ Dicas de Impressão

### Configurações Recomendadas

**Material**: PLA ou PETG
- PLA: Mais fácil de imprimir, ótimo acabamento
- PETG: Mais resistente ao calor (recomendado para lâmpadas)

**Configurações**:
- **Altura da Camada**: 0.12-0.2mm (depende da densidade do padrão)
- **Preenchimento**: 15-20%
- **Temperatura do Bico**:
  - PLA: 200-220°C
  - PETG: 230-250°C
- **Temperatura da Mesa**:
  - PLA: 60°C
  - PETG: 80°C
- **Velocidade**: 40-60mm/s para melhor qualidade
- **Suporte**: Pode ser necessário para algumas configurações
- **Brim/Raft**: Recomendado para melhor aderência

### Pós-Processamento

1. **Acabamento**:
   - Lixe com lixa 220-400 para suavizar camadas
   - Aplique primer se for pintar
   - Pinte com tinta acrílica ou spray
   - Finalize com verniz fosco ou brilhante

2. **Montagem**:
   - Instale o componente de iluminação escolhido
   - Certifique-se de que tudo está fixo e seguro
   - Adicione um difusor de papel vegetal se desejar luz mais suave

### ⚠️ Segurança

- PLA é seguro, mas mantenha distância de chamas diretas
- Não deixe velas acesas sem supervisão
- Use lâmpadas LED de baixa potência (máx 9W)
- Certifique-se de ventilação adequada
- Não use lâmpadas incandescentes (muito calor)

## 🛠️ Tecnologias Utilizadas

- **React 18**: Framework UI
- **TypeScript**: Tipagem estática
- **Vite**: Build tool e dev server
- **Three.js**: Renderização 3D
- **React Three Fiber**: React renderer para Three.js
- **React Three Drei**: Helpers para R3F
- **Three-CSG-TS**: Operações booleanas 3D

## 📁 Estrutura do Projeto

```
Luminarias3D/
├── src/
│   ├── components/          # Componentes React
│   │   ├── Viewer3D.tsx    # Visualizador 3D
│   │   ├── ControlPanel.tsx # Painel de controles
│   │   ├── InfoPanel.tsx    # Painel de informações
│   │   └── PresetSelector.tsx # Seletor de presets
│   ├── generators/          # Geradores de geometrias
│   │   ├── luminariaGenerator.ts
│   │   ├── simpleLuminariaGenerator.ts
│   │   └── patternGenerator.ts
│   ├── utils/              # Utilitários
│   │   ├── stlExporter.ts  # Exportador STL
│   │   └── materialCalculator.ts
│   ├── data/               # Dados estáticos
│   │   ├── presets.ts      # Presets de luminárias
│   │   └── lightingComponents.ts
│   ├── types/              # Definições TypeScript
│   │   └── luminaria.ts
│   ├── App.tsx             # Componente principal
│   └── main.tsx            # Entry point
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 Roadmap

### Futuras Melhorias
- [ ] Implementação completa de padrões vazados com CSG
- [ ] Mais formas geométricas personalizadas
- [ ] Suporte para texturas e relevos
- [ ] Galeria de modelos da comunidade
- [ ] Compartilhamento de designs
- [ ] Exportação para outros formatos (OBJ, GLTF)
- [ ] Modo escuro/claro
- [ ] Internacionalização (EN, ES)
- [ ] Tutorial interativo

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:
- Reportar bugs
- Sugerir novas features
- Enviar pull requests
- Compartilhar seus designs

## 📄 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.

## 👤 Autor

**Cláudio Roberto Jr**
- GitHub: [@ClaudioRobertoJr](https://github.com/ClaudioRobertoJr)

## 🌟 Suporte

Se você gostou do projeto, considere dar uma ⭐️ no GitHub!

---

**Desenvolvido com ❤️ para makers e entusiastas de impressão 3D**
