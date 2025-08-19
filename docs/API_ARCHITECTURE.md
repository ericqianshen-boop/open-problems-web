# API-First Architecture & SSO Integration

## API Design Philosophy

### API-First Principles
- **Design Before Implementation**: API specifications defined before coding
- **Consistent Interface**: Uniform patterns across all endpoints
- **Version Management**: Backward compatibility and graceful deprecation
- **Documentation-Driven**: Auto-generated docs from OpenAPI specs
- **Developer Experience**: Easy integration for researchers and institutions

## Authentication & Authorization

### Single Sign-On (SSO) Strategy

#### Primary SSO Providers
```yaml
sso_providers:
  google_workspace:
    type: "OAuth 2.0"
    scopes: ["openid", "email", "profile"]
    domains: ["*"] # Any Google account
    
  academic_institutions:
    type: "SAML 2.0"
    federations:
      - "InCommon Federation" # US universities
      - "eduGAIN" # European universities
      - "CAF" # Canadian universities
      - "AAF" # Australian universities
    
  orcid:
    type: "OAuth 2.0"
    scopes: ["openid"]
    purpose: "Academic identity verification"
    
  microsoft_365:
    type: "OAuth 2.0 / SAML 2.0"
    domains: ["*.edu", "*.ac.*", "*.edu.*"]
```

#### Authentication Flow
```typescript
interface AuthenticationFlow {
  // Step 1: Provider selection
  initiateAuth(provider: SSOProvider): Promise<AuthURL>;
  
  // Step 2: Callback handling
  handleCallback(code: string, state: string): Promise<AuthResult>;
  
  // Step 3: User provisioning
  provisionUser(profile: SSOProfile): Promise<User>;
  
  // Step 4: Token management
  generateTokens(user: User): Promise<TokenPair>;
}

interface User {
  id: string;
  email: string;
  name: string;
  institution?: string;
  orcid?: string;
  roles: Role[];
  preferences: UserPreferences;
}

interface TokenPair {
  accessToken: string; // 1 hour expiry
  refreshToken: string; // 30 days expiry
  apiKey?: string; // Long-lived for programmatic access
}
```

### Role-Based Access Control (RBAC)
```typescript
enum Role {
  PUBLIC = 'public',           // Anonymous users
  RESEARCHER = 'researcher',   // Verified mathematicians
  MODERATOR = 'moderator',     // Content moderation
  ADMIN = 'admin',            // System administration
  API_USER = 'api_user'       // Programmatic access
}

interface Permission {
  resource: string;
  action: 'read' | 'write' | 'delete' | 'moderate';
  conditions?: Condition[];
}

const rolePermissions: Record<Role, Permission[]> = {
  [Role.PUBLIC]: [
    { resource: 'problems', action: 'read' },
    { resource: 'papers', action: 'read' },
    { resource: 'comments', action: 'read' }
  ],
  [Role.RESEARCHER]: [
    ...rolePermissions[Role.PUBLIC],
    { resource: 'problems', action: 'write' },
    { resource: 'comments', action: 'write' },
    { resource: 'relationships', action: 'write' }
  ],
  [Role.MODERATOR]: [
    ...rolePermissions[Role.RESEARCHER],
    { resource: 'comments', action: 'moderate' },
    { resource: 'problems', action: 'moderate' }
  ]
};
```

## API Specification

### RESTful API Design
```yaml
openapi: 3.0.3
info:
  title: Math Open Problems API
  version: 1.0.0
  description: API for mathematical open problems knowledge graph

servers:
  - url: https://api.mathproblems.org/v1
    description: Production server
  - url: https://staging-api.mathproblems.org/v1
    description: Staging server

paths:
  /auth/sso/{provider}:
    get:
      summary: Initiate SSO authentication
      parameters:
        - name: provider
          in: path
          required: true
          schema:
            type: string
            enum: [google, orcid, saml]
      responses:
        '302':
          description: Redirect to SSO provider
          
  /problems:
    get:
      summary: List mathematical problems
      parameters:
        - name: field
          in: query
          schema:
            type: array
            items:
              type: string
        - name: status
          in: query
          schema:
            type: string
            enum: [open, solved, partially_solved]
        - name: difficulty
          in: query
          schema:
            type: integer
            minimum: 1
            maximum: 10
        - name: search
          in: query
          schema:
            type: string
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
            maximum: 100
      responses:
        '200':
          description: List of problems
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ProblemList'
                
    post:
      summary: Create new problem
      security:
        - Bearer: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateProblem'
      responses:
        '201':
          description: Problem created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Problem'
                
  /problems/{id}:
    get:
      summary: Get problem details
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Problem details
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ProblemDetail'
                
  /problems/{id}/relationships:
    get:
      summary: Get problem relationships
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
        - name: depth
          in: query
          schema:
            type: integer
            default: 1
            maximum: 3
      responses:
        '200':
          description: Problem relationships graph
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/RelationshipGraph'
                
  /papers:
    get:
      summary: List papers
      parameters:
        - name: arxiv_id
          in: query
          schema:
            type: string
        - name: field
          in: query
          schema:
            type: array
            items:
              type: string
        - name: date_from
          in: query
          schema:
            type: string
            format: date
        - name: date_to
          in: query
          schema:
            type: string
            format: date
      responses:
        '200':
          description: List of papers
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PaperList'
                
  /search:
    post:
      summary: Advanced AI-powered search
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                query:
                  type: string
                  description: Natural language search query
                filters:
                  type: object
                  properties:
                    fields:
                      type: array
                      items:
                        type: string
                    difficulty_range:
                      type: object
                      properties:
                        min: {type: integer}
                        max: {type: integer}
                    date_range:
                      type: object
                      properties:
                        from: {type: string, format: date}
                        to: {type: string, format: date}
                ai_features:
                  type: object
                  properties:
                    find_connections: {type: boolean, default: true}
                    suggest_applications: {type: boolean, default: false}
                    reasoning_depth: {type: integer, default: 1, maximum: 3}
      responses:
        '200':
          description: Search results with AI insights
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AISearchResults'

components:
  securitySchemes:
    Bearer:
      type: http
      scheme: bearer
      bearerFormat: JWT
    ApiKey:
      type: apiKey
      in: header
      name: X-API-Key
      
  schemas:
    Problem:
      type: object
      properties:
        id: {type: string, format: uuid}
        title: {type: string}
        description: {type: string, description: "LaTeX formatted"}
        status: {type: string, enum: [open, solved, partially_solved]}
        difficulty: {type: integer, minimum: 1, maximum: 10}
        fields: {type: array, items: {type: string}}
        tags: {type: array, items: {type: string}}
        created_at: {type: string, format: date-time}
        updated_at: {type: string, format: date-time}
        
    ProblemDetail:
      allOf:
        - $ref: '#/components/schemas/Problem'
        - type: object
          properties:
            relationships:
              type: array
              items:
                $ref: '#/components/schemas/Relationship'
            papers:
              type: array
              items:
                $ref: '#/components/schemas/Paper'
            lean_formalization:
              type: string
              nullable: true
            comments:
              type: array
              items:
                $ref: '#/components/schemas/Comment'
                
    AISearchResults:
      type: object
      properties:
        problems:
          type: array
          items:
            $ref: '#/components/schemas/Problem'
        papers:
          type: array
          items:
            $ref: '#/components/schemas/Paper'
        ai_insights:
          type: object
          properties:
            connections_found:
              type: array
              items:
                type: object
                properties:
                  from_id: {type: string}
                  to_id: {type: string}
                  reasoning: {type: string}
                  confidence: {type: number}
            suggested_applications:
              type: array
              items:
                type: object
                properties:
                  problem_id: {type: string}
                  application_area: {type: string}
                  reasoning: {type: string}
            reasoning_trace:
              type: string
              description: "DeepSeek R1 chain-of-thought reasoning"
```

## Rate Limiting & Quotas

### Tiered Access Levels
```typescript
interface RateLimit {
  requests_per_hour: number;
  requests_per_day: number;
  concurrent_requests: number;
  ai_queries_per_day: number;
}

const rateLimits: Record<Role, RateLimit> = {
  [Role.PUBLIC]: {
    requests_per_hour: 100,
    requests_per_day: 1000,
    concurrent_requests: 5,
    ai_queries_per_day: 10
  },
  [Role.RESEARCHER]: {
    requests_per_hour: 1000,
    requests_per_day: 10000,
    concurrent_requests: 20,
    ai_queries_per_day: 100
  },
  [Role.API_USER]: {
    requests_per_hour: 5000,
    requests_per_day: 50000,
    concurrent_requests: 50,
    ai_queries_per_day: 500
  }
};
```

## API Client Libraries

### Python Client
```python
from mathproblems import MathProblemsAPI

# Initialize client
client = MathProblemsAPI(
    api_key="your_api_key",
    base_url="https://api.mathproblems.org/v1"
)

# Search problems
problems = client.problems.search(
    query="Riemann hypothesis",
    fields=["number_theory"],
    difficulty_range=(8, 10)
)

# AI-powered search
results = client.search.ai_search(
    query="Problems related to prime distribution",
    find_connections=True,
    reasoning_depth=2
)

# Get problem relationships
graph = client.problems.get_relationships(
    problem_id="123e4567-e89b-12d3-a456-426614174000",
    depth=2
)
```

### JavaScript/TypeScript Client
```typescript
import { MathProblemsAPI } from '@mathproblems/api-client';

const client = new MathProblemsAPI({
  apiKey: process.env.MATH_PROBLEMS_API_KEY,
  baseURL: 'https://api.mathproblems.org/v1'
});

// Real-time updates
const subscription = client.problems.subscribe(
  { fields: ['topology'] },
  (update) => {
    console.log('New problem:', update);
  }
);
```

### R Client
```r
library(mathproblems)

# Connect to API
client <- math_problems_connect(api_key = Sys.getenv("MATH_PROBLEMS_API_KEY"))

# Search and analyze
problems <- search_problems(client, 
                           query = "knot theory", 
                           fields = c("topology"))

# Export to data frame for analysis
df <- problems_to_dataframe(problems)
```

## Webhook Integration

### Event-Driven Architecture
```typescript
interface WebhookEvent {
  id: string;
  type: EventType;
  timestamp: Date;
  data: any;
  retry_count: number;
}

enum EventType {
  PROBLEM_CREATED = 'problem.created',
  PROBLEM_SOLVED = 'problem.solved',
  PAPER_ANALYZED = 'paper.analyzed',
  RELATIONSHIP_DISCOVERED = 'relationship.discovered',
  USER_MENTIONED = 'user.mentioned'
}

// Webhook registration
interface WebhookConfig {
  url: string;
  events: EventType[];
  secret: string;
  retry_policy: RetryPolicy;
}
```

## API Monitoring & Analytics

### Performance Metrics
- Request latency (p50, p95, p99)
- Error rates by endpoint
- Authentication success rates
- Rate limit violations
- AI query processing times

### Usage Analytics
- API key usage patterns
- Popular search queries
- Geographic distribution of requests
- Institution-level usage statistics

### Cost Tracking
- DeepSeek R1 API costs per query
- Database query costs
- Bandwidth usage
- Storage costs per user/institution