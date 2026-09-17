# Full-Stack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

## Goal

Set up a complete full-stack development environment for Vivella Prospect using hybrid approach: Docker containerized backend and database, native development for frontend and Python AI modules, with comprehensive error fixing and launch workflow.

## Architecture

This project migrates all components to a consistent development environment. The hybrid approach containerizes the NestJS backend and PostgreSQL database with Docker for reliability, while the React Native/Expo frontend runs natively on the developer's machine for fast iteration. Python AI modules also run natively but integrate with the backend via FastAPI endpoints. All error fixing and dependency resolution is handled systematically.

The system architecture flows as: Native Expo frontend → HTTP REST API → Dockerized NestJS backend → PostgreSQL → Python AI services (via HTTP calls if needed).

## Tech Stack

- **Frontend**: React Native/Expo (TypeScript, nativewind, Expo Router)
- **Backend**: NestJS (TypeScript, Prisma ORM)
- **Database**: PostgreSQL (Docker, Prisma ORM)
- **Python AI**: FastAPI, Python native modules
- **Containerization**: Docker, Docker Compose
- **Testing**: Jest, unit tests per component

## Spec

`docs/superpowers/specs/2026-07-03-full-stack-migration-design.md`

---

## Global Constraints

- Docker must be installed and running
- Node.js v20+ required (from Dockerfile)
- PostgreSQL connection via env variable DATABASE_URL
- TypeScript strict mode enabled
- Python 3.11+ recommended
- API ports: PostgreSQL 5432, NestJS 3000, Python AI 8000, Expo 8081

---

# Implementation Plan

## Phase 1: Docker & Database Setup

### Task 1.1: Add PostgreSQL service to docker-compose.yml

**Files:**
- Modify: `docker-compose.yml` (add postgres service)
- Create: `.env` (database configuration)

**Interfaces:**
- Consumes: None
- Produces: PostgreSQL container running on port 5432

**Steps:**
- [ ] **Step 1**: Add PostgreSQL service to docker-compose.yml
```yaml
postgres:
  image: postgres:15-alpine
  environment:
    POSTGRES_USER: vivella
    POSTGRES_PASSWORD: password
    POSTGRES_DB: vivella_prospect
  ports:
    - "5432:5432"
  volumes:
    - postgres_data:/var/lib/postgresql/data
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U vivella -d vivella_prospect"]
    interval: 5s
    timeout: 5s
    retries: 5
```
- [ ] **Step 2**: Add postgres volume at bottom of docker-compose.yml
```yaml
volumes:
  postgres_data: {}
```
- [ ] **Step 3**: Create `.env` file
```
DATABASE_URL=postgresql://vivella:password@localhost:5432/vivella_prospect
```

**Verification:** `docker compose up -d postgres` should start a healthy PostgreSQL container.

---

### Task 1.2: Generate Prisma client

**Files:**
- Run: `prisma generate` command

**Interfaces:**
- Consumes: Prisma schema at `backend/prisma/schema.prisma`
- Produces: Prisma Client in `backend/node_modules/.prisma/client`

**Steps:**
- [ ] **Step 1**: Run `cd backend && npm install` (install Prisma dependencies)
- [ ] **Step 2**: Run `npx prisma generate` to generate the Prisma client
- [ ] **Step 3**: Verify client generated at `backend/node_modules/.prisma/client`

**Verification:** TypeScript should recognize `prisma` imports from the generated client.

---

### Task 1.3: Run Prisma migration dev

**Files:**
- Run: `prisma migrate dev` command

**Interfaces:**
- Consumes: Prisma schema, migration name
- Produces: Applied migrations in PostgreSQL database

**Steps:**
- [ ] **Step 1**: Ensure PostgreSQL is running (`docker compose up -d postgres`)
- [ ] **Step 2**: Run `npx prisma migrate dev --name init` to create initial migration
- [ ] **Step 3**: Verify tables created in PostgreSQL

**Verification:** `prisma migrate status` shows migrations applied.

---

## Phase 2: Backend (NestJS) Containerization

### Task 2.1: Create NestJS backend Dockerfile

**Files:**
- Create: `backend/Dockerfile`

**Interfaces:**
- Consumes: NestJS backend code, Prisma client
- Produces: Containerized NestJS API server on port 3000

**Steps:**
- [ ] **Step 1**: Create `backend/Dockerfile` based on Node.js 20 Alpine
```dockerfile
FROM node:20-alpine AS base

# Create app directory
WORKDIR /app

# Install bash, git, and prisma
RUN apk add --no-cache bash git prisma

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev)
RUN npm ci

# Copy source files
COPY . .

# Expose API port
EXPOSE 3000

# Start NestJS API server
CMD ["npm", "run", "start:docker"]
```
- [ ] **Step 2**: Add `start:docker` script to backend package.json
- [ ] **Step 3**: Verify Dockerfile builds successfully

**Verification:** `docker build -t vivella-backend .` completes without errors.

---

### Task 2.2: Add backend service to docker-compose.yml

**Files:**
- Modify: `docker-compose.yml` (add backend service after postgres)

**Interfaces:**
- Consumes: Built backend container, PostgreSQL database
- Produces: NestJS API at http://localhost:3000

**Steps:**
- [ ] **Step 1**: Add backend service to docker-compose.yml
```yaml
backend:
  build: ./backend
  ports:
    - "3000:3000"
  environment:
    - DATABASE_URL=${DATABASE_URL}
    - JWT_SECRET=${JWT_SECRET}
    - JWT_EXPIRES_IN=${JWT_EXPIRES_IN}
  depends_on:
    postgres:
      condition: service_healthy
```

**Verification:** `docker compose up -d backend` starts the backend container that connects to PostgreSQL.

---

### Task 2.3: Fix NestJS backend TypeScript errors

**Files:**
- Modify: Various `backend/src/**/*.ts` files

**Interfaces:**
- Consumes: TypeScript compilation
- Produces: Zero TypeScript errors (`tsc --noEmit` passes)

**Steps:**
- [ ] **Step 1**: Run `cd backend && npx tsc --noEmit` to check for errors
- [ ] **Step 2**: Fix any type errors found
- [ ] **Step 3**: Common fixes: missing type imports, interface mismatches, optional chaining

**Verification:** `npx tsc --noEmit` exits with code 0.

---

### Task 2.4: Create NestJS backend tests

**Files:**
- Create: `backend/src/**/*.spec.ts` or `backend/tests/**/*.spec.ts`

**Interfaces:**
- Consumes: NestJS services, Prisma client
- Produces: Test suite passing

**Steps:**
- [ ] **Step 1**: Run `cd backend && npm test` to check existing tests
- [ ] **Step 2**: Create test files for key services (EstimatesService, CrmService)
- [ ] **Step 3**: Run `npm test` to verify all tests pass

**Verification:** All Jest tests pass.

---

## Phase 3: Frontend (React Native/Expo)

### Task 3.1: Install Node.js modules and fix dependencies

**Files:**
- Run: `npm install` at project root

**Interfaces:**
- Consumes: package.json, package-lock.json
- Produces: All node_modules installed, no missing dependencies

**Steps:**
- [ ] **Step 1**: Run `npm install` at project root
- [ ] **Step 2**: Fix any peer dependency conflicts
- [ ] **Step 3**: Run `npm run lint` to check for lint errors
- [ ] **Step 3**: Run `npm run test` to verify existing tests pass

**Verification:** `npm install` completes, `npm run lint` passes, `npm run test` passes.

---

### Task 3.2: Configure API endpoint environment variable

**Files:**
- Modify: `.env` or create API configuration in app

**Interfaces:**
- Consumes: API base URL
- Produces: Frontend connects to backend at http://localhost:3000

**Steps:**
- [ ] **Step 1**: Create `.env` file at project root with:
```
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```
  (10.0.2.2 is Docker's gateway to host machine from emulator/simulator)
- [ ] **Step 2**: Update any API service files to use the environment variable
- [ ] **Step 3**: Verify API configuration is correct

**Verification:** Frontend can make API calls to the backend.

---

### Task 3.3: TypeScript compilation check

**Files:**
- Run: `npx tsc --noEmit` command

**Interfaces:**
- Consumes: TypeScript source files
- Produces: Zero type errors

**Steps:**
- [ ] **Step 1**: Run `npx tsc --noEmit` at project root
- [ ] **Step 2**: Fix any type errors
- [ ] **Step 3**: Verify strict mode compliance

**Verification:** `npx tsc --noEmit` exits with code 0.

---

## Phase 4: Python AI Modules Integration

### Task 4.1: Create requirements.txt for Python modules

**Files:**
- Create: `requirements.txt`

**Interfaces:**
- Consumes: Python modules in `src/ai/`
- Produces: Installable Python dependencies

**Steps:**
- [ ] **Step 1**: Analyze each Python file for dependencies:
  - `will_parser.py` - likely needs lxml, pdf processing
  - `genealogy_gnn.py` - likely needs PyTorch, PyG, networkx
  - `strain_sensor_snn.py` - likely needs NumPy, SciPy
  - `survival_risk.py` - likely needs scikit-learn, NumPy
- [ ] **Step 2**: Create `requirements.txt` with all dependencies
- [ ] **Step 3**: Run `pip install -r requirements.txt` to verify installation

**Verification:** All Python modules import successfully.

---

### Task 4.2: Set up Python FastAPI integration endpoints

**Files:**
- Create: `src/ai/fastapi_server.py` or integrate into existing structure

**Interfaces:**
- Consumes: Python AI module functions
- Produces: FastAPI endpoints accessible at http://localhost:8000

**Steps:**
- [ ] **Step 1**: Create FastAPI server that imports and exposes AI module functions
- [ ] **Step 2**: Add endpoints for each AI module
- [ ] **Step 3**: Test endpoints with `curl` or browser

**Verification:** FastAPI server starts and endpoints respond.

---

### Task 4.3: Install Python modules and verify

**Files:**
- Run: `pip install -r requirements.txt`

**Interfaces:**
- Consumes: requirements.txt
- Produces: All Python dependencies installed

**Steps:**
- [ ] **Step 1**: Run `pip install -r requirements.txt`
- [ ] **Step 2**: Import each Python module: `import will_parser`, etc.
- [ ] **Step 3**: Verify no import errors

**Verification:** All Python modules import successfully without errors.

---

## Phase 5: Error Fixing & Verification

### Task 5.1: Comprehensive dependency fixing

**Files:**
- Fix: Various dependency issues across stack

**Interfaces:**
- Consumes: Existing project dependencies
- Produces: Clean dependency tree with no conflicts

**Steps:**
- [ ] **Step 1**: Run `npm audit` to check for security vulnerabilities
- [ ] **Step 2**: Fix any audit issues
- [ ] **Step 3**: Run `pip check` to check for Python dependency conflicts
- [ ] **Step 4**: Fix any Python conflicts

**Verification:** `npm audit` clean, `pip check` clean.

---

### Task 5.2: Backend health check

**Files:**
- Test: Backend API endpoints

**Interfaces:**
- Consumes: Running NestJS backend
- Produces: Health check passes

**Steps:**
- [ ] **Step 1**: Ensure backend is running (`docker compose up -d backend`)
- [ ] **Step 2**: Test health endpoint with `curl http://localhost:3000/health`
- [ ] **Step 3**: Test API connectivity with `curl http://localhost:3000/integrations`

**Verification:** Backend responds to health and API requests.

---

### Task 5.3: Frontend integration test

**Files:**
- Test: Frontend connects to backend

**Interfaces:**
- Consumes: Running Expo frontend, backend API
- Produces: Frontend loads and connects successfully

**Steps:**
- [ ] **Step 1**: Start Expo frontend (`npm start` or `npx expo start --web`)
- [ ] **Step 2**: Verify the app loads in browser at http://localhost:8081
- [ ] **Step 3**: Test API calls from frontend to backend

**Verification:** Frontend loads and can make API calls.

---

### Task 5.4: Python AI module endpoints test

**Files:**
- Test: Python FastAPI endpoints

**Interfaces:**
- Consumes: Running Python FastAPI server
- Produces: AI module endpoints respond

**Steps:**
- [ ] **Step 1**: Start Python FastAPI server
- [ ] **Step 2**: Test endpoints with `curl http://localhost:8000/docs`
- [ ] **Step 3**: Verify each AI module function is accessible

**Verification:** FastAPI docs accessible, all AI module endpoints respond.

---

### Task 5.5: End-to-end verification

**Files:**
- Comprehensive test of full stack

**Interfaces:**
- Consumes: All services running
- Produces: All components working together

**Steps:**
- [ ] **Step 1**: Ensure all services are running (Docker compose, npm start, Python)
- [ ] **Step 2**: Run full verification:
  - Frontend loads at http://localhost:8081
  - Backend API at http://localhost:3000
  - Database connectivity
  - Python AI module endpoints
- [ ] **Step 3**: Document any remaining issues

**Verification:** All components of the full stack are operational.

---

## Launch Workflow (Final Step)

### Complete Launch Sequence

```bash
# Step 1: Start database
docker compose up -d postgres

# Step 2: Wait for database to be healthy, then start backend
docker compose up -d backend

# Step 3: Install Node.js modules (if not already installed)
npm install

# Step 4: Install Python modules
pip install -r requirements.txt

# Step 5: Apply database migrations
cd backend && npx prisma migrate dev --name init

# Step 6: Type-check TypeScript
npx tsc --noEmit

# Step 7: Start Expo frontend
npm start

# Step 8: Verify all services
# - Frontend: http://localhost:8081
# - Backend API: http://localhost:3000
# - Database: port 5432
# - Python AI: http://localhost:8000
```

### Post-Launch Verification Checklist

- [ ] All components start successfully
- [ ] Database migrations applied
- [ ] Frontend loads and connects to backend
- [ ] Backend responds to API requests
- [ ] Python AI modules importable and endpoints respond
- [ ] End-to-end tests pass
- [ ] Health checks pass
- [ ] No TypeScript compilation errors
- [ ] No dependency conflicts

### Cancel/Delivery Notes

If any step fails:
1. Check Docker logs with `docker compose logs <service>`
2. Check TypeScript errors with `npx tsc --noEmit`
3. Check Python imports with `python -c "import <module>"`
4. Review the design spec at `docs/superpowers/specs/2026-07-03-full-stack-migration-design.md`
5. Re-run the failed step after fixing the issue

---

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-07-03-full-stack-implementation-plan.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**

If Subagent-Driven chosen:
- **REQUIRED SUB-SKILL:** Use superpowers:subagent-driven-development
- Fresh subagent per task + two-stage review

If Inline Execution chosen:
- **REQUIRED SUB-SKILL:** Use superpowers:executing-plans
- Batch execution with checkpoints for review