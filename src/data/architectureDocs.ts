/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const awsArchitectureSpec = `## AWS Production Cloud Infrastructure

An enterprise-ready, highly available, and scalable microservices ecosystem.

\`\`\`
                     [ Users / Browsers ]
                             │ (HTTPS)
                             ▼
                   [ AWS Route 53 (DNS) ]
                             │
                             ▼
              [ AWS CloudFront (CDN Edge) ]
               /                         \\
  (Static React Assets)            (GraphQL/REST Proxy API)
             /                             \\
     [ Amazon S3 Bucket ]            [ AWS Application Load Balancer ]
                                                 │
                             ┌───────────────────┴───────────────────┐
                             ▼ (Port 3000)                           ▼
                    [ ECS Fargate (AZ - A) ]                [ ECS Fargate (AZ - B) ]
                     ├─ Docker Express Container             ├─ Docker Express Container
                    [ CloudWatch Custom Logs ]              [ CloudWatch Custom Logs ]
                             └───────────────────┬───────────────────┘
                                                 │
                                                 ▼
                                     [ RDS Multi-AZ Postgres ]
                                       (Primary <─── Replicas)
                                                 │
                                                 ▼
                                       [ ElastiCache Redis ]
                                        (API Rate Limiting)
\`\`\``;

export const databaseSchemaSpec = `## Scalable Database Schema (PostgreSQL)

Standard enterprise database schemas featuring constraints, automatic indexing, and scale partitions.

\`\`\`sql
-- Users Table with Roles and Tiering
CREATE TABLE users (
  id VARCHAR(64) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(128),
  role VARCHAR(32) DEFAULT 'user' CHECK (role IN ('user', 'premium', 'moderator', 'admin')),
  tier VARCHAR(32) DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'enterprise')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Sessions Table for Auth tokens
CREATE TABLE sessions (
  id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(512) UNIQUE NOT NULL,
  device_info TEXT,
  ip_address VARCHAR(45),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Organization Workspaces (Team collaboration)
CREATE TABLE organizations (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  owner_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Organization Memberships (RBAC mappings)
CREATE TABLE organization_members (
  org_id VARCHAR(64) REFERENCES organizations(id) ON DELETE CASCADE,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(32) DEFAULT 'member' CHECK (role IN ('member', 'editor', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (org_id, user_id)
);

-- Chat Conversations Meta Node
CREATE TABLE chat_sessions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  org_id VARCHAR(64) REFERENCES organizations(id) ON DELETE SET NULL,
  title VARCHAR(255) DEFAULT 'New AI Dialogue',
  model VARCHAR(64) DEFAULT 'gemini-3.5-flash',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Chat Messages Data Stream
CREATE TABLE chat_messages (
  id VARCHAR(64) PRIMARY KEY,
  session_id VARCHAR(64) REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(32) CHECK (role IN ('user', 'model', 'system')),
  content TEXT NOT NULL,
  tokens_count INT DEFAULT 0,
  response_ms INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Automation Workflows Tracker
CREATE TABLE workflows (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  org_id VARCHAR(64) REFERENCES organizations(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(32) DEFAULT 'idle' CHECK (status IN ('idle', 'running', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Sequential Nodes comprising Workflows
CREATE TABLE workflow_steps (
  id VARCHAR(64) PRIMARY KEY,
  workflow_id VARCHAR(64) REFERENCES workflows(id) ON DELETE CASCADE,
  step_order INT NOT NULL,
  name VARCHAR(128) NOT NULL,
  type VARCHAR(32) DEFAULT 'prompt',
  prompt_template TEXT NOT NULL,
  output_result TEXT,
  status VARCHAR(32) DEFAULT 'idle' CHECK (status IN ('idle', 'running', 'completed', 'failed')),
  duration_ms INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Custom System Prompt Library
CREATE TABLE prompt_templates (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(128) NOT NULL,
  prompt TEXT NOT NULL,
  category VARCHAR(64) NOT NULL,
  is_favorite BOOLEAN DEFAULT FALSE,
  is_custom BOOLEAN DEFAULT TRUE,
  tags VARCHAR(64)[]
);

-- Telemetry Audit & Logs
CREATE TABLE api_usage (
  id BIGSERIAL PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  service_name VARCHAR(64) NOT NULL,
  tokens_used INT NOT NULL,
  cost_usd NUMERIC(10, 6) NOT NULL,
  status_code INT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- High-performance Indexings for Queries Optimizations
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX idx_workflow_steps_parent ON workflow_steps(workflow_id);
CREATE INDEX idx_api_usage_user ON api_usage(user_id);
\`\`\``;

export const cicdWorkflowSpec = `## CI/CD Pipeline (GitHub Actions)

A comprehensive workflow to verify, containerize, and deploy automatically to Cloud Run.

\`\`\`yaml
name: WorkForge Production Deployment

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

env:
  PROJECT_ID: \${{ secrets.GCP_PROJECT }}
  SERVICE_NAME: workforge-saas
  REGION: us-east1

jobs:
  validate-and-test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code Repository
        uses: actions/checkout@v4

      - name: Setup Node Node.js Environment
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install Node Modules
        run: npm ci

      - name: Run ESLint Checks
        run: npm run lint

      - name: Execute Automated Unit Tests
        run: npm test

      - name: Compile and Verify Bundles
        run: npm run build

  docker-build-deploy:
    needs: validate-and-test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Authenticate to Google Cloud
        uses: google-github-actions/auth@v2
        with:
          credentials_json: \${{ secrets.GCP_SA_KEY }}

      - name: Deploy to Cloud Run
        uses: google-github-actions/deploy-cloudrun@v2
        with:
          service: \${{ env.SERVICE_NAME }}
          region: \${{ env.REGION }}
          source: .
          env_vars: |
            NODE_ENV=production
            GEMINI_API_KEY=\${{ secrets.GEMINI_API_KEY }}
\`\`\``;

export const saasMonetizationStrategy = `## SaaS Monetization & Growth Blueprints

Leveraging an API-driven consumption model aligned with product packaging vectors.

### 1. Subscription Tier Packages
*   **Free Tier (Seed)**: 
    *   Price: $0 / month
    *   Quota: 50,000 monthly tokens (~100 queries)
    *   Features: General chat, single automated workspace, default standard templates.
*   **Pro Tier (Growth)**:
    *   Price: $39 / month
    *   Quota: 2,000,000 monthly tokens (~4,000 queries)
    *   Features: Unlimited custom pipelines, advanced analytical tables with export, priority team collaboration, PDF parsing.
*   **Enterprise Tier (Dedicated)**:
    *   Price: $189+ / month or custom billing
    *   Quota: Unlimited / direct BYOK integration
    *   Features: Multi-region SLA availability (99.99%), full admin role-based privileges (RBAC auditing), tailored system memory, custom webhooks support.

### 2. Operational Profit Analysis & Margin Projections
We track metrics regarding token calculations to secure software margins:
- Gemini 3.5 Flash cost: **$0.075 / 1M input tokens**, **$0.30 / 1M output tokens**.
- Assumed hybrid average token weight per transaction: ~1,500 tokens.
- Fully loaded model expense: **$0.00030 per user query**.
- At $39/mo with 4,000 inquiries, Pro users consume ~$1.20 of model resource, securing **96.9% gross software margin**.
- Additional overhead (AWS Lambda host, Route53, RDS operations) totals ~$0.15 monthly per active seat.

### 3. Vertical Growth Expansion Strategies
1.  **Chained App Integrations**: Expand API triggers to sync outputs securely into Slack channels, Jira boards, or Google Sheets.
2.  **Autonomous Cron Workflows**: Allow setting schedules (e.g. "Run customer audit report every morning at 9am").
3.  **Local Context Embedding**: Use Vector DB (such as pgvector) to index company knowledge archives.`;
