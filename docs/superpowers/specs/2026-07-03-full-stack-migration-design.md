# Full-Stack Migration Design

## Overview

Migrate all components and set up a full-stack development environment for Vivella Prospect using hybrid approach: Docker for backend and database, native development for frontend and Python AI modules.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Native Development)          │
│  React Native/Expo (app/ directory, TypeScript)            │
│  - Runs on machine via Expo (native dev)                   │
│  - No Docker needed                                        │
└───────────────────────────────────────────────────────────┘
                            │
                            │ HTTP REST API
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    BACKEND (Containerized)                 │
│  NestJS (backend/ directory, TypeScript)                   │
│  - Runs in Docker container                                │
│  - Connects to PostgreSQL                                  │
│  - Exposes REST API                                        │
└───────────────────────────────────────────────────────────┘
                            │
                            │ SQL Connection
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    DATABASE (Containerized)                │
│  PostgreSQL (Docker image)                                 │
│  - Prisma ORM migrations                                 │
│  - Persistent data volume                                  │
└───────────────────────────────────────────────────────────┘
                            │
                            │ Python Client / Service
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    PYTHON AI MODULES (Native Development) │
│  src/ai/ Python files                                     │
│  - Run natively on machine                                 │
│  - Expose REST endpoints via FastAPI                       │
└───────────────────────────────────────────────────────────┘
```

## Components

### 1. Database Setup (Prisma + PostgreSQL)

**PostgreSQL in Docker**
- Containerized PostgreSQL using Docker Compose
- Persistent data volume for development data
- Health checks to ensure database is ready

**Prisma ORM**
- Database schema management via Prisma
- Migration workflow: `prisma migrate dev` (dev), `prisma migrate deploy` (prod)
- Environment variable-based configuration

**Database URL:** `DATABASE_URL` in Docker Compose, `.env` for local dev

### 2. Backend (NestJS) Containerization

**Dockerfile**
- Containerized NestJS backend
- Health checks for readiness
- Environment variables for configuration
- Port mapping for API access

**Services Containerized:**
- NestJS API server
- Prisma client
- Integrations (JobNimbus, CRM)

### 3. Frontend (React Native/Expo) Native Development

**Native Development:**
- Expo CLI for app running
- TypeScript compilation for type safety
- Expo Router for navigation
- Environment variables for API endpoints

### 4. Python AI Modules Integration

**Native Python Environment:**
- requirements.txt for Python dependencies
- FastAPI for REST API endpoints
- Integration with NestJS backend via HTTP calls
- Graceful degradation if Python services unavailable

**Python Modules:**
- `will_parser.py` - Will parsing
- `genealogy_gnn.py` - Genealogy graph neural network
- `strain_sensor_snn.py` - Strain sensor spiking neural network
- `survival_risk.py` - Survival risk analysis

### 5. Error Fixing Strategy

**Dependencies:**
- `npm install` for Node.js modules
- `pip install` for Python modules
- `prisma generate` for Prisma client

**TypeScript Compilation:**
- `tsc --noEmit` to check errors
- Fix type issues

**Database:**
- Prisma migration validation
- Connection testing

**Runtime:**
- Backend health check
- Frontend build check

### 6. Launch Workflow

**Step-by-step launch:**
1. `docker compose up -d postgres` - Start database
2. `docker compose up -d backend` - Start backend
3. `npm install` - Install Node.js modules
4. `pip install -r requirements.txt` - Install Python modules
5. `prisma migrate dev` - Apply database migrations
6. `npx tsc --noEmit` - Type-check TypeScript
7. `npm start` - Start Expo frontend
8. Health checks confirm all services ready

## Testing and Verification

**Before launch:**
1. Run `npm test` - Unit tests
2. Run `npm run lint` - Linting
3. Run `tsc --noEmit` - Type checking
4. Run `prisma migrate dev` - Database migration
5. Run backend health check
6. Verify Python services are importable

**After launch:**
1. Verify frontend loads
2. Verify backend responds to API requests
3. Verify database connection
4. Verify Python AI module endpoints

## Error Handling

**Docker:**
- Container health checks
- Graceful shutdown
- Proper logging

**Frontend:**
- TypeScript compilation errors
- Expo dependency conflicts
- API endpoint configuration issues

**Backend:**
- Prisma connection errors
- NestJS startup failures
- Integration adapter errors

**Python:**
- Python environment setup
- Dependency resolution
- API connection failures
- Model loading errors

## Dependencies

**Node.js:**
- React Native/Expo
- NestJS backend
- Prisma ORM

**Python:**
- FastAPI
- AI/ML libraries (from src/ai/)

**Docker:**
- PostgreSQL image
- NestJS backend image

## Success Criteria

- [ ] All components start successfully
- [ ] Database migrations applied
- [ ] Frontend loads and connects to backend
- [ ] Backend responds to API requests
- [ ] Python AI modules importable (Python import) and FastAPI endpoints respond
- [ ] End-to-end tests pass
- [ ] Health checks pass
- [ ] No TypeScript compilation errors
- [ ] No dependency conflicts

## Port Configuration

**PostgreSQL:** Port 5432 (default Docker mapping)
**NestJS Backend:** Port 3000 (API server)
**Python AI Services:** Port 8000 (FastAPI endpoints)
**Expo Frontend:** Port 8081 (Expo dev server)