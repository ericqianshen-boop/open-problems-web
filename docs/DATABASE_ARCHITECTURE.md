# Database Architecture: GCP PostgreSQL + Graph Database Hybrid

## Database Strategy Overview

### Primary Database: Google Cloud PostgreSQL
**Recommended**: Google Cloud SQL for PostgreSQL with high availability configuration

### Why GCP PostgreSQL?

#### Cost-Effectiveness
- **Predictable Pricing**: Fixed monthly costs with clear scaling options
- **Automatic Optimization**: Built-in performance insights and recommendations
- **Efficient Storage**: Automatic storage increases only when needed
- **Regional Pricing**: Cost optimization through geographic placement

#### High Reliability & Low Maintenance
- **99.95% SLA**: Guaranteed uptime with automatic failover
- **Automated Backups**: Point-in-time recovery up to 35 days
- **Automatic Updates**: Managed security patches and version updates
- **Read Replicas**: Automatic scaling for read-heavy workloads
- **Zero-Downtime Maintenance**: Rolling updates without service interruption

#### Integration Benefits
- **Native GCP Integration**: Seamless with Cloud Run, Cloud Functions, GKE
- **IAM Integration**: Fine-grained access control with Google Identity
- **VPC Integration**: Secure private connectivity
- **Monitoring**: Built-in Cloud Monitoring and logging
- **API Ecosystem**: Easy integration with other Google services

#### Open Standards & Portability
- **Standard PostgreSQL**: No vendor lock-in, standard SQL
- **pg_dump/pg_restore**: Easy migration and backup
- **Extensions Support**: PostGIS, pg_trgm, btree_gin for advanced features
- **JDBC/ODBC**: Standard database connectors

## Hybrid Database Architecture

### PostgreSQL for Transactional Data
```sql
-- Users and Authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    institution VARCHAR(255),
    orcid VARCHAR(19),
    google_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- Mathematical Fields
CREATE TABLE math_fields (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL, -- MSC codes
    parent_id UUID REFERENCES math_fields(id),
    description TEXT,
    color_hex VARCHAR(7) -- For visualization
);

-- Open Problems
CREATE TABLE problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL, -- LaTeX formatted
    status problem_status DEFAULT 'open',
    difficulty INTEGER CHECK (difficulty >= 1 AND difficulty <= 10),
    first_stated DATE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    tags TEXT[],
    mathlib_refs TEXT[],
    lean_formalization TEXT,
    verification_status verification_status DEFAULT 'unverified'
);

-- Papers from arXiv and other sources
CREATE TABLE papers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    arxiv_id VARCHAR(20) UNIQUE,
    title VARCHAR(1000) NOT NULL,
    authors TEXT[] NOT NULL,
    abstract TEXT NOT NULL,
    published_date DATE,
    updated_date DATE,
    primary_field UUID REFERENCES math_fields(id),
    msc_codes VARCHAR(10)[],
    doi VARCHAR(255),
    journal VARCHAR(255),
    ai_analysis JSONB, -- DeepSeek R1 analysis results
    processed_at TIMESTAMP DEFAULT NOW()
);

-- Problem-Paper relationships
CREATE TABLE problem_paper_relations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID REFERENCES problems(id),
    paper_id UUID REFERENCES papers(id),
    relation_type relation_type NOT NULL,
    confidence DECIMAL(3,2) CHECK (confidence >= 0 AND confidence <= 1),
    discovered_by discovery_method NOT NULL,
    discovered_at TIMESTAMP DEFAULT NOW(),
    verified_by UUID REFERENCES users(id),
    notes TEXT
);

-- Collaboration and comments
CREATE TABLE problem_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID REFERENCES problems(id),
    user_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    parent_id UUID REFERENCES problem_comments(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Custom types
CREATE TYPE problem_status AS ENUM ('open', 'solved', 'partially_solved', 'disproven');
CREATE TYPE verification_status AS ENUM ('unverified', 'verified', 'failed', 'in_progress');
CREATE TYPE relation_type AS ENUM ('solves', 'contributes', 'creates', 'references', 'generalizes');
CREATE TYPE discovery_method AS ENUM ('ai', 'user', 'automated');
```

### Graph Database for Complex Relationships
**Recommended**: Neo4j Aura (managed service) for relationship modeling

```cypher
// Problem nodes
CREATE (p:Problem {
    id: "uuid",
    title: "Problem Title",
    field: ["topology", "analysis"],
    difficulty: 8,
    status: "open"
})

// Relationship modeling
CREATE (p1:Problem)-[:DEPENDS_ON {strength: 0.8, type: "proof_technique"}]->(p2:Problem)
CREATE (p:Problem)-[:SOLVED_BY {date: "2025-01-20"}]->(paper:Paper)
CREATE (concept1:Concept)-[:GENERALIZES]->(concept2:Concept)

// AI-discovered relationships
CREATE (p1:Problem)-[:AI_CONNECTION {
    model: "deepseek-r1",
    confidence: 0.85,
    reasoning: "Both problems use similar topological methods",
    discovered_at: timestamp()
}]->(p2:Problem)
```

## SSO and Authentication Architecture

### Google Cloud Identity Integration
```yaml
# OAuth 2.0 Configuration
google_oauth:
  client_id: "${GOOGLE_CLIENT_ID}"
  client_secret: "${GOOGLE_CLIENT_SECRET}"
  redirect_uri: "${BASE_URL}/auth/google/callback"
  scopes:
    - "openid"
    - "email"
    - "profile"

# Academic SSO Support
academic_sso:
  saml_providers:
    - name: "InCommon Federation"
      metadata_url: "https://md.incommon.org/InCommon/InCommon-metadata.xml"
    - name: "eduGAIN"
      metadata_url: "https://md.incommon.org/InCommon/InCommon-metadata.xml"
  
# ORCID Integration
orcid:
  client_id: "${ORCID_CLIENT_ID}"
  client_secret: "${ORCID_CLIENT_SECRET}"
  sandbox: false
```

### API-First Architecture
```typescript
// Authentication middleware
interface AuthContext {
  user: User;
  permissions: Permission[];
  institution?: Institution;
  apiKey?: string;
}

// API versioning
interface APIVersion {
  version: 'v1' | 'v2';
  deprecated?: boolean;
  sunset_date?: Date;
}

// Rate limiting by user type
interface RateLimit {
  academic: 10000; // requests per hour
  public: 1000;
  premium: 50000;
}
```

## Database Performance Optimization

### PostgreSQL Configuration
```sql
-- Indexing strategy
CREATE INDEX CONCURRENTLY idx_problems_field ON problems USING GIN (tags);
CREATE INDEX CONCURRENTLY idx_papers_arxiv ON papers (arxiv_id);
CREATE INDEX CONCURRENTLY idx_papers_date ON papers (published_date DESC);
CREATE INDEX CONCURRENTLY idx_problems_search ON problems USING GIN (to_tsvector('english', title || ' ' || description));

-- Partitioning for papers (by year)
CREATE TABLE papers_y2024 PARTITION OF papers FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
CREATE TABLE papers_y2025 PARTITION OF papers FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

-- Connection pooling
-- PgBouncer configuration for connection management
```

### Neo4j Optimization
```cypher
// Index creation for fast lookups
CREATE INDEX problem_id IF NOT EXISTS FOR (p:Problem) ON (p.id);
CREATE INDEX paper_arxiv IF NOT EXISTS FOR (p:Paper) ON (p.arxiv_id);
CREATE FULLTEXT INDEX problem_search IF NOT EXISTS FOR (p:Problem) ON EACH [p.title, p.description];

// Constraint creation
CREATE CONSTRAINT problem_id_unique IF NOT EXISTS FOR (p:Problem) REQUIRE p.id IS UNIQUE;
```

## Backup and Disaster Recovery

### PostgreSQL Backup Strategy
- **Automated Daily Backups**: 35-day retention with point-in-time recovery
- **Cross-Region Replication**: Disaster recovery replica in different region
- **Export Procedures**: Regular exports for data portability

### Neo4j Backup Strategy
- **Continuous Backup**: Neo4j Aura automatic backups
- **Graph Exports**: Regular APOC exports for data migration
- **Relationship Validation**: Automated consistency checks

## Cost Estimation (Monthly)

### PostgreSQL (Medium Scale)
- **Cloud SQL Instance**: db-n1-standard-2 (2 vCPU, 7.5GB RAM) ~$150/month
- **Storage**: 100GB SSD ~$20/month
- **Backup Storage**: ~$10/month
- **Read Replicas**: 1 replica ~$75/month
- **Total**: ~$255/month

### Neo4j Aura
- **Professional Plan**: ~$65/month for moderate graph size
- **Enterprise**: Scales with data size and query complexity

### Total Database Costs: ~$320/month for medium scale

## Migration and Scaling Strategy

### Phase 1: Single Region
- Single PostgreSQL instance with read replica
- Single Neo4j Aura instance
- Basic monitoring and alerting

### Phase 2: Multi-Region
- Cross-region read replicas
- Regional Neo4j clusters
- Advanced monitoring and performance optimization

### Phase 3: Global Scale
- Sharding strategy for very large datasets
- CDN integration for static content
- Advanced caching layers (Redis)