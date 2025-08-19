// Mathematical Problems Graph Prototype
class MathProblemsGraph {
    constructor() {
        this.svg = d3.select('#graph');
        this.width = 800;
        this.height = 600;
        this.nodes = [];
        this.links = [];
        this.selectedNode = null;
        this.selectedLink = null;
        this.nextId = 1;
        
        this.initializeGraph();
        this.initializeSampleData();
        this.setupEventListeners();
    }
    
    initializeGraph() {
        // Set up SVG dimensions
        this.svg.attr('viewBox', `0 0 ${this.width} ${this.height}`);
        
        // Create groups for different elements
        this.linkGroup = this.svg.append('g').attr('class', 'links');
        this.nodeGroup = this.svg.append('g').attr('class', 'nodes');
        this.labelGroup = this.svg.append('g').attr('class', 'labels');
        
        // Initialize force simulation
        this.simulation = d3.forceSimulation()
            .force('link', d3.forceLink().id(d => d.id).distance(100))
            .force('charge', d3.forceManyBody().strength(-300))
            .force('center', d3.forceCenter(this.width / 2, this.height / 2))
            .force('collision', d3.forceCollide().radius(30))
            .on('tick', () => this.ticked());
        
        // Add zoom and pan
        const zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
                this.nodeGroup.attr('transform', event.transform);
                this.linkGroup.attr('transform', event.transform);
                this.labelGroup.attr('transform', event.transform);
            });
        
        this.svg.call(zoom);
    }
    
    initializeSampleData() {
        // Sample mathematical problems
        this.nodes = [
            {
                id: 1,
                title: "Riemann Hypothesis",
                description: "All non-trivial zeros of the Riemann zeta function $\\zeta(s)$ have real part $\\frac{1}{2}$",
                field: "number_theory",
                status: "open",
                difficulty: 10,
                x: 200,
                y: 150
            },
            {
                id: 2,
                title: "Poincaré Conjecture",
                description: "Every simply connected, closed 3-manifold is homeomorphic to the 3-sphere $S^3$",
                field: "topology",
                status: "solved",
                difficulty: 10,
                x: 400,
                y: 200
            },
            {
                id: 3,
                title: "Hodge Conjecture",
                description: "For projective algebraic varieties, Hodge classes are algebraic cycles",
                field: "algebra",
                status: "open",
                difficulty: 9,
                x: 300,
                y: 350
            },
            {
                id: 4,
                title: "Twin Prime Conjecture",
                description: "There are infinitely many pairs of primes $(p, p+2)$",
                field: "number_theory",
                status: "open",
                difficulty: 8,
                x: 500,
                y: 100
            },
            {
                id: 5,
                title: "Navier-Stokes Existence",
                description: "Solutions to the Navier-Stokes equations exist and are smooth for all time",
                field: "analysis",
                status: "open",
                difficulty: 9,
                x: 600,
                y: 300
            }
        ];
        
        // Sample connections
        this.links = [
            { source: 1, target: 4, type: "similar", strength: 0.8, description: "Both involve prime numbers" },
            { source: 2, target: 3, type: "contributes", strength: 0.6, description: "Topology methods in algebraic geometry" },
            { source: 3, target: 5, type: "depends", strength: 0.4, description: "Differential geometry connections" }
        ];
        
        this.nextId = 6;
        this.updateGraph();
    }
    
    setupEventListeners() {
        console.log('Setting up event listeners...'); // Debug log
        
        // Control buttons
        const addNodeBtn = document.getElementById('add-node');
        const addConnectionBtn = document.getElementById('add-connection');
        const resetLayoutBtn = document.getElementById('reset-layout');
        
        if (addNodeBtn) {
            addNodeBtn.addEventListener('click', () => {
                console.log('Add node button clicked');
                this.showAddNodeModal();
            });
            console.log('Add node button listener attached');
        } else {
            console.error('Add node button not found');
        }
        
        if (addConnectionBtn) {
            addConnectionBtn.addEventListener('click', () => {
                console.log('Add connection button clicked');
                this.addRandomConnection();
            });
            console.log('Add connection button listener attached');
        } else {
            console.error('Add connection button not found');
        }
        
        if (resetLayoutBtn) {
            resetLayoutBtn.addEventListener('click', () => {
                console.log('Reset layout button clicked');
                this.resetLayout();
            });
            console.log('Reset layout button listener attached');
        } else {
            console.error('Reset layout button not found');
        }
        
        // Field filters
        document.querySelectorAll('.field-filters input').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.updateVisibility());
        });
        
        // Modal controls
        const closeBtn = document.querySelector('.close');
        const cancelBtn = document.getElementById('cancel');
        const formElement = document.getElementById('problem-form');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideModal());
            console.log('Close button listener attached');
        } else {
            console.error('Close button not found');
        }
        
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.hideModal());
            console.log('Cancel button listener attached');
        } else {
            console.error('Cancel button not found');
        }
        
        if (formElement) {
            formElement.addEventListener('submit', (e) => this.handleFormSubmit(e));
            console.log('Form submit listener attached');
        } else {
            console.error('Problem form not found');
        }
        
        // Difficulty slider
        document.getElementById('difficulty').addEventListener('input', (e) => {
            document.getElementById('difficulty-value').textContent = e.target.value;
        });
    }
    
    updateGraph() {
        this.updateLinks();
        this.updateNodes();
        this.updateLabels();
        this.simulation.nodes(this.nodes);
        this.simulation.force('link').links(this.links);
        this.simulation.alpha(1).restart();
    }
    
    updateLinks() {
        const links = this.linkGroup.selectAll('.link')
            .data(this.links, d => `${d.source.id || d.source}-${d.target.id || d.target}`);
        
        links.exit().remove();
        
        const linkEnter = links.enter().append('line')
            .attr('class', d => `link ${d.type}`)
            .on('click', (event, d) => this.selectLink(d))
            .on('mouseover', (event, d) => this.showTooltip(event, this.getLinkTooltip(d)))
            .on('mouseout', () => this.hideTooltip());
        
        links.merge(linkEnter);
    }
    
    updateNodes() {
        const nodes = this.nodeGroup.selectAll('.node')
            .data(this.nodes, d => d.id);
        
        nodes.exit().remove();
        
        const nodeEnter = nodes.enter().append('circle')
            .attr('class', d => `node ${d.field} ${d.status}`)
            .attr('r', d => 15 + d.difficulty)
            .on('click', (event, d) => this.selectNode(d))
            .on('dblclick', (event, d) => this.editNode(d))
            .on('mouseover', (event, d) => this.showTooltip(event, this.getNodeTooltip(d)))
            .on('mouseout', () => this.hideTooltip())
            .call(this.createDragBehavior());
        
        nodes.merge(nodeEnter);
    }
    
    updateLabels() {
        const labels = this.labelGroup.selectAll('.node-label')
            .data(this.nodes, d => d.id);
        
        labels.exit().remove();
        
        const labelEnter = labels.enter().append('text')
            .attr('class', 'node-label')
            .text(d => this.truncateTitle(d.title))
            .attr('dy', d => 20 + d.difficulty + 5);
        
        labels.merge(labelEnter);
    }
    
    createDragBehavior() {
        return d3.drag()
            .on('start', (event, d) => {
                if (!event.active) this.simulation.alphaTarget(0.3).restart();
                d.fx = d.x;
                d.fy = d.y;
            })
            .on('drag', (event, d) => {
                d.fx = event.x;
                d.fy = event.y;
            })
            .on('end', (event, d) => {
                if (!event.active) this.simulation.alphaTarget(0);
                d.fx = null;
                d.fy = null;
            });
    }
    
    selectNode(node) {
        // Clear previous selections
        this.nodeGroup.selectAll('.node').classed('selected', false);
        this.linkGroup.selectAll('.link').classed('selected', false);
        
        // Select new node
        this.selectedNode = node;
        this.selectedLink = null;
        this.nodeGroup.selectAll('.node').filter(d => d.id === node.id).classed('selected', true);
        
        // Update sidebar
        this.showNodeDetails(node);
    }
    
    selectLink(link) {
        // Clear previous selections
        this.nodeGroup.selectAll('.node').classed('selected', false);
        this.linkGroup.selectAll('.link').classed('selected', false);
        
        // Select new link
        this.selectedLink = link;
        this.selectedNode = null;
        this.linkGroup.selectAll('.link').filter(d => d === link).classed('selected', true);
        
        // Update sidebar
        this.showLinkDetails(link);
    }
    
    showNodeDetails(node) {
        document.getElementById('node-details').classList.remove('hidden');
        document.getElementById('connection-details').classList.add('hidden');
        
        document.getElementById('problem-title').innerHTML = `<h4>${node.title}</h4>`;
        document.getElementById('problem-description').innerHTML = 
            `<div class="latex-content">${node.description}</div>`;
        document.getElementById('problem-status').innerHTML = 
            `<span class="status-indicator status-${node.status}">Status: ${node.status.replace('_', ' ')}</span>`;
        document.getElementById('problem-difficulty').innerHTML = 
            `<span class="difficulty-indicator difficulty-${node.difficulty}">Difficulty: ${node.difficulty}/10</span>`;
        
        // Show connections
        const connections = this.links.filter(l => 
            l.source.id === node.id || l.target.id === node.id
        );
        const connectionsHtml = connections.map(link => {
            const other = link.source.id === node.id ? link.target : link.source;
            return `<div>${link.type}: ${other.title}</div>`;
        }).join('');
        document.getElementById('problem-connections').innerHTML = 
            `<strong>Connections:</strong><br>${connectionsHtml || 'None'}`;
        
        // Re-render MathJax
        MathJax.typesetPromise();
    }
    
    showLinkDetails(link) {
        document.getElementById('connection-details').classList.remove('hidden');
        document.getElementById('node-details').classList.add('hidden');
        
        document.getElementById('connection-type').innerHTML = `<strong>Type:</strong> ${link.type}`;
        document.getElementById('connection-strength').innerHTML = `<strong>Strength:</strong> ${link.strength}`;
        document.getElementById('connection-description').innerHTML = `<strong>Description:</strong> ${link.description}`;
    }
    
    getNodeTooltip(node) {
        return `<strong>${node.title}</strong><br>
                Field: ${node.field.replace('_', ' ')}<br>
                Status: ${node.status.replace('_', ' ')}<br>
                Difficulty: ${node.difficulty}/10`;
    }
    
    getLinkTooltip(link) {
        const source = typeof link.source === 'object' ? link.source.title : 'Unknown';
        const target = typeof link.target === 'object' ? link.target.title : 'Unknown';
        return `<strong>${link.type}</strong><br>
                ${source} → ${target}<br>
                Strength: ${link.strength}`;
    }
    
    showTooltip(event, content) {
        const tooltip = d3.select('body').append('div')
            .attr('class', 'tooltip')
            .style('left', (event.pageX + 10) + 'px')
            .style('top', (event.pageY - 10) + 'px')
            .html(content);
    }
    
    hideTooltip() {
        d3.selectAll('.tooltip').remove();
    }
    
    truncateTitle(title) {
        return title.length > 20 ? title.substring(0, 20) + '...' : title;
    }
    
    showAddNodeModal() {
        this.selectedNode = null; // Clear selected node for new creation
        document.getElementById('edit-modal').classList.remove('hidden');
        document.getElementById('problem-form').reset();
        document.getElementById('difficulty-value').textContent = '5';
    }
    
    hideModal() {
        document.getElementById('edit-modal').classList.add('hidden');
    }
    
    editNode(node) {
        this.selectedNode = node;
        document.getElementById('edit-modal').classList.remove('hidden');
        
        // Populate form
        document.getElementById('title').value = node.title;
        document.getElementById('description').value = node.description;
        document.getElementById('field').value = node.field;
        document.getElementById('status').value = node.status;
        document.getElementById('difficulty').value = node.difficulty;
        document.getElementById('difficulty-value').textContent = node.difficulty;
    }
    
    handleFormSubmit(event) {
        event.preventDefault();
        
        const formData = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            field: document.getElementById('field').value,
            status: document.getElementById('status').value,
            difficulty: parseInt(document.getElementById('difficulty').value)
        };
        
        console.log('Form submitted with data:', formData); // Debug log
        
        if (this.selectedNode && this.selectedNode.id) {
            // Edit existing node
            console.log('Editing existing node:', this.selectedNode.id);
            Object.assign(this.selectedNode, formData);
        } else {
            // Add new node
            const newNode = {
                id: this.nextId++,
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                ...formData
            };
            console.log('Adding new node:', newNode);
            this.nodes.push(newNode);
        }
        
        this.updateGraph();
        this.hideModal();
        this.selectedNode = null;
    }
    
    addRandomConnection() {
        console.log('Add connection button clicked'); // Debug log
        
        if (this.nodes.length < 2) {
            alert('Need at least 2 nodes to create a connection');
            return;
        }
        
        const types = ['solves', 'contributes', 'depends', 'similar'];
        const source = this.nodes[Math.floor(Math.random() * this.nodes.length)];
        let target = this.nodes[Math.floor(Math.random() * this.nodes.length)];
        
        // Ensure source and target are different
        while (target.id === source.id) {
            target = this.nodes[Math.floor(Math.random() * this.nodes.length)];
        }
        
        // Check if connection already exists
        const exists = this.links.some(link => 
            (link.source.id === source.id && link.target.id === target.id) ||
            (link.source.id === target.id && link.target.id === source.id)
        );
        
        if (!exists) {
            const newLink = {
                source: source.id,
                target: target.id,
                type: types[Math.floor(Math.random() * types.length)],
                strength: Math.random(),
                description: `Connection between ${source.title} and ${target.title}`
            };
            console.log('Adding new connection:', newLink);
            this.links.push(newLink);
            this.updateGraph();
        } else {
            console.log('Connection already exists between', source.title, 'and', target.title);
            alert('Connection already exists between these nodes');
        }
    }
    
    resetLayout() {
        this.nodes.forEach(node => {
            node.fx = null;
            node.fy = null;
        });
        this.simulation.alpha(1).restart();
    }
    
    updateVisibility() {
        const checkedFields = Array.from(document.querySelectorAll('.field-filters input:checked'))
            .map(input => input.value);
        
        this.nodeGroup.selectAll('.node')
            .style('display', d => checkedFields.includes(d.field) ? 'block' : 'none');
        
        this.labelGroup.selectAll('.node-label')
            .style('display', d => checkedFields.includes(d.field) ? 'block' : 'none');
        
        // Hide links if either node is hidden
        this.linkGroup.selectAll('.link')
            .style('display', d => {
                const sourceVisible = checkedFields.includes(d.source.field);
                const targetVisible = checkedFields.includes(d.target.field);
                return sourceVisible && targetVisible ? 'block' : 'none';
            });
    }
    
    // Simulation tick update function
    ticked() {
        this.linkGroup.selectAll('.link')
            .attr('x1', d => d.source.x)
            .attr('y1', d => d.source.y)
            .attr('x2', d => d.target.x)
            .attr('y2', d => d.target.y);
        
        this.nodeGroup.selectAll('.node')
            .attr('cx', d => d.x)
            .attr('cy', d => d.y);
        
        this.labelGroup.selectAll('.node-label')
            .attr('x', d => d.x)
            .attr('y', d => d.y);
    }
}

// Global variable to store the graph instance
let graphInstance = null;

// Initialize the graph when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Initialize immediately, don't wait for MathJax
    graphInstance = new MathProblemsGraph();
    
    // Render MathJax after initialization
    if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise();
    }
});