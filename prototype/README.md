# Prototype Development

## Purpose
Quick experimentation and validation of core UI/UX concepts before full development.

## Prototypes

### 1. Interactive Graph with LaTeX (`graph-latex-demo/`)
- **Goal**: Test drag-and-drop mathematical problem graph
- **Tech**: HTML5, D3.js, MathJax
- **Features**: Clickable nodes, LaTeX rendering, basic relationships

### 2. LaTeX Editor (`latex-editor-demo/`)
- **Goal**: Test mathematical content editing experience  
- **Tech**: CodeMirror, MathJax live preview
- **Features**: Real-time LaTeX rendering, mathematician-friendly interface

### 3. Problem Card UI (`problem-cards-demo/`)
- **Goal**: Test problem display and interaction patterns
- **Tech**: HTML/CSS/JS
- **Features**: Card layouts, status indicators, field tags

### 4. Collaborative Editing (`collab-demo/`)
- **Goal**: Test real-time collaboration concepts
- **Tech**: Socket.io, simple operational transformation
- **Features**: Live cursors, concurrent editing, conflict resolution

## Getting Started

Each prototype is self-contained with:
- `index.html` - Main demo page
- `style.css` - Styling
- `script.js` - Interactive logic  
- `README.md` - Specific prototype documentation

## Testing Approach
1. **Rapid iteration** - Quick changes and immediate feedback
2. **User testing** - Get mathematician feedback early
3. **Concept validation** - Prove core interactions work
4. **Technical feasibility** - Test performance with mathematical content

## Feedback Integration
- Document learnings in each prototype's README
- Iterate based on mathematician user testing
- Feed insights back into main architecture design