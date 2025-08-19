# Mathematical Open Problems Knowledge Graph - Project Guide

## Project Overview
This project aims to create a comprehensive, AI-powered knowledge graph of mathematical open problems, enabling researchers to visualize connections, collaborate on solutions, and accelerate mathematical discovery through advanced AI integration.

## Key Documentation References

### Core Project Documents
- **[Project Requirements](./docs/PROJECT_REQUIREMENTS.md)** - Complete feature specifications and design principles
- **[Technical Architecture](./docs/TECHNICAL_ARCHITECTURE.md)** - System design and technology stack
- **[AI Integration Strategy](./docs/AI_INTEGRATION_STRATEGY.md)** - LEAN and DeepSeek R1 integration plan
- **[Database Architecture](./docs/DATABASE_ARCHITECTURE.md)** - GCP PostgreSQL + Neo4j hybrid design
- **[API Architecture](./docs/API_ARCHITECTURE.md)** - RESTful API design and SSO integration
- **[TODO List](./docs/TODO.md)** - Comprehensive project roadmap and task tracking

## Project Goals
- **Primary**: Use AI, visualization, and collaboration to help mathematicians explore mathematical problems more effectively
- **Secondary**: Accelerate mathematical discovery through connection identification, reduce research duplication, and make mathematical knowledge more accessible

## Technology Stack Summary

### Frontend
- React + TypeScript for UI
- D3.js + Cytoscape.js for graph visualization
- MathJax for LaTeX rendering
- Material-UI for consistent interface

### Backend
- Node.js with Express/Fastify
- GCP PostgreSQL for transactional data
- Neo4j for relationship modeling
- Redis for caching

### AI Integration
- **OpenAI GPT-OSS-120B**: Primary model for optimal intelligence/cost ratio
- **DeepSeek R1**: Specialized mathematical reasoning and bulk processing ($0.14/M tokens)
- **LEAN Proof Assistant**: Formal verification with Mathlib (210,000+ theorems)

### Infrastructure
- Docker + Kubernetes
- Google Cloud Platform
- GitHub Actions CI/CD
- Prometheus + Grafana monitoring

## Key Features

### >� Mathematician-Friendly
- Full LaTeX support with MathJax
- Intuitive academic interface
- Mathematical accessibility standards

### > AI-Powered Intelligence
- Extract findings from arXiv papers automatically
- Detect problem relationships using DeepSeek R1
- Suggest hidden connections between distant fields
- Formal verification through LEAN integration

### <� Interactive Visualization
- Drag-and-drop graph manipulation
- Color-coded mathematical fields
- Multi-level zoom capabilities
- Real-time collaborative editing

### =e Collaboration Tools
- SSO with Google, ORCID, academic institutions
- Discussion threads and annotations
- Version control for mathematical content
- Community editing and moderation

## Database Design

### PostgreSQL Tables
- `users` - Authentication and profiles
- `problems` - Open problems with LaTeX descriptions
- `papers` - arXiv and journal papers
- `math_fields` - Mathematical classification (MSC codes)
- `problem_paper_relations` - Relationships between problems and papers

### Neo4j Graph
- Problem nodes with field and difficulty properties
- Relationship edges (solves, contributes, depends, similar)
- AI-discovered connections with confidence scores

## API Design Principles
- **OpenAPI 3.0** specification
- **RESTful** endpoints with consistent patterns
- **Rate limiting** by user role (public: 100/hour, researcher: 1000/hour)
- **Version management** with backward compatibility
- **Real-time updates** via WebSockets

## Development Workflow

### Phase 1: Foundation (Current)
- [x] Requirements and architecture documentation
- [ ] GitHub repository setup
- [ ] Development environment configuration

### Phase 2: Core Infrastructure
- [ ] Database setup (PostgreSQL + Neo4j)
- [ ] Authentication system with SSO
- [ ] Basic API endpoints

### Phase 3: AI Integration
- [ ] DeepSeek R1 paper analysis
- [ ] LEAN formalization tools
- [ ] Relationship discovery algorithms

### Phase 4: Frontend Development
- [ ] Knowledge graph visualization
- [ ] LaTeX editor and viewer
- [ ] Collaborative features

## Cost Estimates (Monthly)
- **Database**: ~$320 (PostgreSQL + Neo4j)
- **AI Services**: Variable based on usage (~$100-500)
- **Infrastructure**: ~$200 (GCP compute, storage, networking)
- **Total**: ~$620-1020 for medium scale

## Success Metrics
- Active mathematician users
- Problems formalized in LEAN
- AI-discovered connections validated by community
- Papers citing platform insights
- Cross-domain collaborations formed

## Getting Started

### For Contributors
1. Read the [Project Requirements](./docs/PROJECT_REQUIREMENTS.md)
2. Review [Technical Architecture](./docs/TECHNICAL_ARCHITECTURE.md)
3. Check [TODO List](./docs/TODO.md) for current tasks
4. Set up development environment (instructions coming)

### For Researchers
1. The platform will support academic SSO
2. Full LaTeX mathematical notation support
3. API access for programmatic integration
4. Export capabilities for research workflows

## Academic Integration
- **ORCID**: Identity verification for researchers
- **arXiv**: Automatic monitoring of new mathematical papers
- **MathOverflow/MathExchange**: Content integration and cross-referencing
- **Institutional SSO**: Support for university authentication systems

## Ethical Considerations
- Open source to ensure accessibility
- Proper attribution for mathematical contributions
- Privacy controls for ongoing research
- Academic integrity in problem attribution
- Transparent AI reasoning processes

---

This project represents the first comprehensive platform combining interactive knowledge graphs, AI-powered analysis, formal verification, and real-time collaboration specifically designed for mathematical research. The goal is to create an indispensable tool for the global mathematics community to explore, solve, and understand the deep connections between mathematical problems.

**Contact**: For questions about the project architecture or contributing, see the documentation in the `/docs` directory.