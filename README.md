# 🛍️ E-Commerce Frontend

A modern, scalable, and responsive **Single Page Application (SPA)** built with **React 18**, **Vite**, and **Tailwind CSS**. This frontend integrates with a serverless AWS backend to deliver a complete e-commerce experience — product browsing, shopping cart management, secure checkout, order tracking, and a full administrator portal — served globally via **Amazon CloudFront**.

The repository ships with a fully automated **DevSecOps CI/CD pipeline** (GitHub Actions) that enforces unit testing, code quality gates (SonarCloud), dependency vulnerability scanning (Snyk), and zero-downtime production deployments to S3 + CloudFront on every merge to `main`.

---

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Component Overview](#component-overview)
- [Authentication & Authorization](#authentication--authorization)
- [Backend Integration](#backend-integration)
- [Environment Variables](#environment-variables)
- [Getting Started — Local Development](#getting-started--local-development)
- [Production Build & Preview](#production-build--preview)
- [DevSecOps & CI/CD Pipeline](#devsecops--cicd-pipeline)
  - [Pipeline Overview](#pipeline-overview)
  - [Automated Testing](#automated-testing)
  - [Code Quality — SonarCloud](#code-quality--sonarcloud)
  - [Security Scanning — Snyk](#security-scanning--snyk)
  - [Continuous Deployment to AWS](#continuous-deployment-to-aws)
  - [GitHub Actions Secrets Configuration](#github-actions-secrets-configuration)
  - [Running Checks Locally](#running-checks-locally)
- [Deployment — Manual](#deployment--manual)
- [Security](#security)
- [Future Enhancements](#future-enhancements)
- [Author](#author)

---

## Features

### Customer Portal

- **Product Browsing** — Paginated product catalog with category display and live pricing
- **Search & Filter** — Real-time keyword search powered by the backend Search Service
- **Shopping Cart** — Add, update quantity, and remove items with live stock validation
- **Secure Checkout** — Payment modal with order confirmation and total calculation
- **Order History** — View all past orders with status tracking (`PENDING_PAYMENT → PAID → SHIPPED → COMPLETED`)
- **Account Management** — View and manage account info linked to Cognito identity
- **Responsive UI** — Mobile-first layout adapts across all screen sizes

### Administrator Portal

- **Secure Admin Dashboard** — Role-based access control; admin routes protected by Cognito group claims
- **Add / Edit Products** — Full product form with field validation (SKU, name, price, category, brand, description)
- **Inventory Management** — View and restock inventory levels per product
- **Image Upload Validation** — Client-side file type and size validation before upload to S3

---

## Architecture

### Frontend Delivery

```
User Browser
      │  HTTPS request
      ▼
Amazon CloudFront (CDN)
      │  Serves cached static assets globally (edge locations)
      │  Custom error pages → index.html  (SPA routing support)
      ▼
Amazon S3 (Static Hosting)
      │  Stores the Vite production build (dist/)
      ▼
React SPA (in browser)
      │  All routing handled client-side (React Router)
      │
      ├── Public routes:   /  /products  /search  /login  /register
      └── Protected routes: /cart  /checkout  /orders  /account  /admin/*
```

### Frontend → Backend Integration

```
React SPA  (src/services/api.js — centralised Axios client)
      │
      │  Authorization: Bearer <Cognito JWT>
      ▼
AWS API Gateway  (HTTP API, $default stage)
      │
      ├──► Product Service Lambda    →  products_abd (DynamoDB)
      ├──► Inventory Service Lambda  →  inventory_abd
      ├──► Cart Service Lambda       →  cart_abd
      ├──► Payment Service Lambda    →  Payments (DynamoDB)
      ├──► Order Service Lambda      →  orders_abd
      └──► Search Service Lambda     →  searchindex_abd
```

### DevSecOps Pipeline

```
Developer pushes code
      │
      ▼
GitHub Actions (.github/workflows/frontend.yml)
      │
      ├── GATE 1: Vitest unit tests + coverage report
      ├── GATE 2: SonarCloud quality gate (coverage %, smells, duplication)
      ├── GATE 3: Snyk vulnerability scan (blocks HIGH/CRITICAL CVEs)
      └── GATE 4: Deploy → S3 upload + CloudFront cache invalidation
                  (main branch only, zero-downtime)
```

---

## Tech Stack

### Application

| Category | Technology |
|---|---|
| **UI Framework** | React 18 |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS |
| **Routing** | React Router v6 |
| **HTTP Client** | Axios (`src/services/api.js`) |
| **Authentication** | Amazon Cognito (JWT — `IdToken`, `AccessToken`, `RefreshToken`) |

### AWS Infrastructure

| Service | Role |
|---|---|
| **Amazon CloudFront** | Global CDN; edge caching, HTTPS termination, SPA routing |
| **Amazon S3** | Static asset hosting for the production build (`dist/`) |
| **AWS API Gateway** | Single entry point for all REST backend calls |
| **AWS Lambda** | Serverless compute for each backend microservice |
| **Amazon DynamoDB** | Backend data store (accessed via Lambda, not directly) |
| **Amazon Cognito** | User Pool — sign-up, sign-in, JWT issuance, RBAC |

### DevSecOps

| Category | Technology |
|---|---|
| **CI/CD** | GitHub Actions (`.github/workflows/frontend.yml`) |
| **Unit Testing** | Vitest + React Testing Library |
| **Code Quality** | SonarCloud (`SonarSource/sonarqube-scan-action`) |
| **Security Scanning** | Snyk CLI (`snyk test`, `snyk monitor`) |
| **Deployment** | AWS CLI (`aws s3 sync` + `aws cloudfront create-invalidation`) |

---

## Project Structure

```
ecommerce-frontend/
├── .github/
│   └── workflows/
│       └── frontend.yml          # CI/CD pipeline: test → scan → deploy
│
├── sonar-project.properties      # SonarCloud project configuration
│
├── public/
│   └── favicon.ico
│
├── src/
│   ├── main.jsx                  # React app entry point
│   ├── App.jsx                   # Root component; route definitions
│   │
│   ├── components/               # Reusable UI components
│   │   ├── ProductList.jsx       # Product catalog grid
│   │   ├── SearchBar.jsx         # Real-time search input
│   │   ├── ShoppingCart.jsx      # Cart sidebar / drawer
│   │   ├── PaymentModal.jsx      # Checkout & payment confirmation modal
│   │   ├── AuthPage.jsx          # Sign-in / sign-up forms (Cognito)
│   │   ├── MyOrders.jsx          # Order history list with status badges
│   │   ├── OrderSuccess.jsx      # Post-checkout confirmation screen
│   │   ├── AccountInfo.jsx       # User profile and account details
│   │   └── AdminDashboard.jsx    # Admin portal: products + inventory management
│   │
│   ├── services/
│   │   └── api.js                # Centralised Axios client; injects JWT into every request
│   │
│   ├── hooks/                    # Custom React hooks (auth state, cart state)
│   ├── context/                  # React Context providers (auth, cart)
│   └── assets/                   # Static images and icons
│
├── tests/                        # Vitest unit tests
│   ├── components/
│   │   ├── ProductList.test.jsx
│   │   ├── ShoppingCart.test.jsx
│   │   └── AuthPage.test.jsx
│   └── services/
│       └── api.test.js
│
├── index.html
├── vite.config.js                # Vite config; coverage thresholds via vitest
├── tailwind.config.js
├── sonar-project.properties
├── package.json
└── .env.example                  # Template for required environment variables
```

---

## Component Overview

| Component | Route | Auth Required | Role |
|---|---|---|---|
| `AuthPage` | `/login`, `/register` | No | Cognito sign-in / sign-up forms |
| `ProductList` | `/` | No | Product catalog grid with search bar |
| `SearchBar` | (embedded) | No | Calls Search Service; updates product list |
| `ShoppingCart` | `/cart` | ✅ Customer | Cart items, quantities, totals |
| `PaymentModal` | `/checkout` | ✅ Customer | Order confirmation and payment initiation |
| `OrderSuccess` | `/orders/success` | ✅ Customer | Post-payment confirmation screen |
| `MyOrders` | `/orders` | ✅ Customer | Order history with status tracking |
| `AccountInfo` | `/account` | ✅ Customer | Profile details from Cognito identity |
| `AdminDashboard` | `/admin` | ✅ Admin only | Product CRUD + inventory restock |

---

## Authentication & Authorization

Authentication is handled entirely through **Amazon Cognito**. The frontend never stores passwords — it exchanges credentials for three tokens from the Cognito User Pool:

| Token | Stored In | Purpose |
|---|---|---|
| `IdToken` | Memory / localStorage | Contains user claims (`sub`, `email`, custom group) |
| `AccessToken` | Memory / localStorage | Passed as `Authorization: Bearer` on every API call |
| `RefreshToken` | localStorage | Silently refreshes expired sessions |

### Role-Based Access Control (RBAC)

Cognito User Pool Groups map to frontend route guards:

| Group | Access |
|---|---|
| `customers` | All customer routes (`/cart`, `/orders`, `/account`, `/checkout`) |
| `admins` | All customer routes **plus** `/admin/*` |

The `AdminDashboard` component checks the decoded JWT's `cognito:groups` claim on mount. If the claim is absent or the group is not `admins`, the user is redirected to `/`.

### Auth Flow

```
User submits login form
      │
      ▼
Cognito User Pool (sign-in API)
      │  Returns: IdToken, AccessToken, RefreshToken
      ▼
AuthPage stores tokens → React Context (auth state updated)
      │
      ▼
api.js Axios interceptor injects:
  Authorization: Bearer <AccessToken>   on every outbound request
      │
      ▼
API Gateway Cognito JWT Authorizer validates signature + expiry
      │
      ▼
Lambda handler receives request
```

---

## Backend Integration

All HTTP calls to the backend are centralised in `src/services/api.js`, which wraps Axios with:
- Base URL set from `VITE_API_GATEWAY_URL`
- Automatic `Authorization: Bearer <token>` injection via an Axios request interceptor
- Centralised error handling (401 → redirect to login, 5xx → toast notification)

| Component | Backend Service Called | Endpoint Pattern |
|---|---|---|
| `ProductList` | Product Service | `GET /api/v1/products` |
| `SearchBar` | Search Service | `GET /api/v1/search?q=<term>` |
| `ShoppingCart` | Cart Service | `GET/POST/PATCH/DELETE /api/v1/cart` |
| `PaymentModal` | Payment + Order Service | `POST /api/v1/orders`, `POST /api/v1/payments/initiate` |
| `MyOrders` | Order Service | `GET /api/v1/orders/user/{user_id}` |
| `AdminDashboard` | Product + Inventory Service | `POST/PATCH/DELETE /api/v1/products`, `POST /api/v1/inventory/restock` |

---

## Environment Variables

Create a `.env` file in the project root (never commit this file):

```env
# AWS API Gateway base URL (from your API Gateway console)
VITE_API_GATEWAY_URL=https://<api-id>.execute-api.<region>.amazonaws.com

# Amazon Cognito User Pool configuration
VITE_COGNITO_USER_POOL_ID=<region>_xxxxxxxxx
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_COGNITO_REGION=ap-south-1
```

> All Vite environment variables must be prefixed with `VITE_` to be accessible in the browser bundle. Never expose secret keys or backend credentials here — these values are bundled into the client and are publicly visible.

Copy the template to get started:
```bash
cp .env.example .env
# Then fill in your values
```

---

## Getting Started — Local Development

### Prerequisites

- Node.js 18+
- npm 9+ (or yarn / pnpm)
- An `.env` file populated with valid AWS credentials (see above)

### Setup

```bash
# 1. Clone the repository
git clone <repository-url>
cd ecommerce-frontend

# 2. Install dependencies
npm install

# 3. Copy and fill in environment variables
cp .env.example .env

# 4. Start the development server
npm run dev
```

Open **http://localhost:5173** in your browser. Vite provides Hot Module Replacement (HMR) — changes are reflected instantly without a full page reload.

---

## Production Build & Preview

```bash
# Build optimised production bundle into dist/
npm run build

# Preview the production build locally before deploying
npm run preview
# Opens at http://localhost:4173
```

Vite produces a content-hashed, tree-shaken bundle in `dist/`. All assets are minified and ready for S3 upload.

---

## DevSecOps & CI/CD Pipeline

### Pipeline Overview

Every push or pull request triggers a fully automated pipeline via GitHub Actions (`.github/workflows/frontend.yml`). Four sequential gates must all pass before any code is deployed to production:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      GitHub Actions — Frontend Pipeline                     │
│                                                                             │
│  git push / PR opened                                                       │
│      │                                                                      │
│      ▼                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  GATE 1 — Unit Tests                                                  │  │
│  │  npx vitest run --coverage                                            │  │
│  │  Generates: coverage/lcov.info  (consumed by SonarCloud)             │  │
│  │  ✅ All tests pass → continue   ❌ Any failure → block PR             │  │
│  └──────────────────────────────────┬───────────────────────────────────┘  │
│                                     │                                       │
│                                     ▼                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  GATE 2 — Code Quality (SonarCloud)                                   │  │
│  │  SonarSource/sonarqube-scan-action + sonar-project.properties        │  │
│  │  Checks: coverage %, code smells, duplications, complexity           │  │
│  │  ✅ Quality Gate PASSED → continue   ❌ Gate FAILED → block PR        │  │
│  └──────────────────────────────────┬───────────────────────────────────┘  │
│                                     │                                       │
│                                     ▼                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  GATE 3 — Security Scanning (Snyk)                                    │  │
│  │  snyk test --severity-threshold=high   (blocks HIGH/CRITICAL CVEs)   │  │
│  │  snyk monitor                          (tracks deps in Snyk UI)      │  │
│  │  ✅ No HIGH+ vulns → continue   ❌ HIGH vuln found → block PR         │  │
│  └──────────────────────────────────┬───────────────────────────────────┘  │
│                                     │                                       │
│                                     ▼  (main branch merges only)           │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  GATE 4 — Deploy to Production                                        │  │
│  │  npm run build                                                        │  │
│  │  aws s3 sync dist/ s3://<bucket> --delete                            │  │
│  │  aws cloudfront create-invalidation --paths "/*"                     │  │
│  │  Zero-downtime: CloudFront serves old version until invalidation     │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Automated Testing

Tests are written with **Vitest** and **React Testing Library**. Coverage is generated in LCOV format for SonarCloud ingestion.

**Workflow step:**
```yaml
- name: Run Unit Tests with Coverage
  run: npx vitest run --coverage --reporter=verbose
```

**Run locally:**
```bash
# Run all tests once
npm run test

# Run with coverage report
npx vitest run --coverage

# Run in watch mode during development
npx vitest
```

Coverage output lands in `coverage/lcov.info` and `coverage/index.html` (viewable in browser).

---

### Code Quality — SonarCloud

SonarCloud performs static analysis using the configuration in `sonar-project.properties`.

**`sonar-project.properties`:**
```properties
sonar.projectKey=your-org_ecommerce-frontend
sonar.organization=your-org
sonar.sources=src
sonar.tests=tests
sonar.javascript.lcov.reportPaths=coverage/lcov.info
sonar.sourceEncoding=UTF-8
```

**Workflow step:**
```yaml
- name: SonarCloud Scan
  uses: SonarSource/sonarqube-scan-action@master
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    SONAR_TOKEN:  ${{ secrets.SONAR_TOKEN }}
```

SonarCloud Quality Gate enforces:
- Code coverage percentage (configurable threshold, e.g., ≥ 80%)
- New bugs and vulnerabilities introduced
- Duplicated line percentage
- Maintainability and reliability ratings

A failed Quality Gate blocks the PR from merging. View results at `https://sonarcloud.io/project/overview?id=<your-project-key>`.

---

### Security Scanning — Snyk

Snyk scans all npm dependencies (`package.json` / `package-lock.json`) for known CVEs.

| Command | Purpose | Gate behaviour |
|---|---|---|
| `snyk test --severity-threshold=high` | Scans for HIGH and CRITICAL CVEs | Blocks PR if any found |
| `snyk monitor` | Sends dependency snapshot to Snyk UI | Non-blocking; always runs |

**Workflow steps:**
```yaml
- name: Install Snyk CLI
  run: npm install -g snyk

- name: Snyk Security Test (Gate)
  run: snyk test --severity-threshold=high
  env:
    SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}

- name: Snyk Monitor (Track Dependencies)
  run: snyk monitor
  env:
    SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
```

**Run Snyk locally:**
```bash
# Install Snyk CLI globally
npm install -g snyk

# Authenticate (one-time browser flow)
snyk auth

# Test for HIGH / CRITICAL vulnerabilities
snyk test --severity-threshold=high

# Send current dependency snapshot to Snyk dashboard
snyk monitor
```

View ongoing dependency health at `https://app.snyk.io/org/<your-org>/projects`.

---

### Continuous Deployment to AWS

On a successful merge to `main`, the pipeline builds the app and deploys it to S3 + CloudFront with zero downtime.

**Workflow step:**
```yaml
- name: Configure AWS Credentials
  uses: aws-actions/configure-aws-credentials@v2
  with:
    aws-access-key-id:     ${{ secrets.AWS_ACCESS_KEY_ID }}
    aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
    aws-region:            ap-south-1

- name: Build Production Bundle
  run: npm run build

- name: Deploy to S3
  run: |
    aws s3 sync dist/ s3://${{ secrets.S3_BUCKET_NAME }} \
      --delete \
      --cache-control "public, max-age=31536000, immutable"

- name: Invalidate CloudFront Cache
  run: |
    aws cloudfront create-invalidation \
      --distribution-id ${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }} \
      --paths "/*"
```

**How zero-downtime works:** `aws s3 sync` uploads new assets atomically with content-hashed filenames. CloudFront continues serving the previous version from edge caches until the invalidation propagates (typically < 60 seconds). Users are never served a partially deployed state.

---

### GitHub Actions Secrets Configuration

Navigate to **Repository → Settings → Secrets and variables → Actions → New repository secret** and add each of the following:

| Secret | Description | Where to get it |
|---|---|---|
| `AWS_ACCESS_KEY_ID` | IAM user access key for S3 and CloudFront operations | AWS Console → IAM → Users → Security credentials |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret key | Same — shown only once on creation |
| `S3_BUCKET_NAME` | Name of the S3 bucket hosting the frontend build | AWS Console → S3 |
| `CLOUDFRONT_DISTRIBUTION_ID` | CloudFront distribution ID for cache invalidation | AWS Console → CloudFront |
| `SONAR_TOKEN` | SonarCloud authentication token | SonarCloud → My Account → Security → Generate Token |
| `SNYK_TOKEN` | Snyk API authentication token | Snyk Dashboard → Account Settings → API Token |

**Minimum IAM permissions required:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::<your-bucket-name>",
        "arn:aws:s3:::<your-bucket-name>/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::<account-id>:distribution/<distribution-id>"
    }
  ]
}
```

> Never commit secrets, `.env` files, or AWS credentials to source control. Rotate IAM keys periodically and apply the principle of least privilege.

---

### Running Checks Locally

Run the full pipeline sequence locally before pushing to catch issues early:

```bash
# 1. Install dependencies (includes dev/test tooling)
npm install

# 2. Run unit tests with coverage
npx vitest run --coverage

# 3. Install and authenticate Snyk (one-time)
npm install -g snyk
snyk auth

# 4. Run Snyk vulnerability scan
snyk test --severity-threshold=high
snyk monitor

# 5. Build production bundle (validates build integrity)
npm run build

# 6. Preview the production build locally
npm run preview
```

---

## Deployment — Manual

If you need to deploy without CI/CD (e.g., for initial setup):

```bash
# 1. Build the production bundle
npm run build

# 2. Upload dist/ to S3 (--delete removes old files no longer in dist/)
aws s3 sync dist/ s3://<your-bucket-name> \
  --delete \
  --cache-control "public, max-age=31536000, immutable"

# 3. Invalidate CloudFront edge cache so users get the new version
aws cloudfront create-invalidation \
  --distribution-id <your-distribution-id> \
  --paths "/*"
```

### CloudFront Configuration Checklist

| Setting | Value |
|---|---|
| **Origin domain** | Your S3 bucket website endpoint |
| **Default root object** | `index.html` |
| **Custom error pages** | `403 → /index.html (200)` and `404 → /index.html (200)` |
| **HTTPS** | Redirect HTTP → HTTPS |
| **Cache policy** | CachingOptimized for static assets |

> The custom error page rules for `403` and `404` are **required** for React Router's client-side routing to work correctly. Without them, direct URL navigation (e.g., `/orders`) returns an S3 403 instead of loading the SPA.

---

## Security

| Measure | Implementation |
|---|---|
| **Authentication** | Amazon Cognito User Pool — no passwords stored client-side |
| **Authorization** | JWT (`AccessToken`) injected on every API request; validated by API Gateway |
| **RBAC** | `cognito:groups` claim gates admin routes at the component level |
| **HTTPS** | Enforced end-to-end by CloudFront; HTTP redirected to HTTPS |
| **Token Storage** | Tokens stored in memory where possible; `RefreshToken` in `localStorage` with no sensitive scopes |
| **Image Upload Validation** | Client-side file type (allowlist) and size limit checks before any S3 upload |
| **No Secret Exposure** | All `VITE_*` env vars are non-secret configuration only; no private keys in the frontend bundle |
| **Dependency Scanning** | Snyk scans `package.json` on every CI run; HIGH/CRITICAL CVEs block deployment |

---

## Future Enhancements

- **Wishlist** — Save products for later, persisted to a user-specific DynamoDB record
- **Product Reviews & Ratings** — Customer review submission and aggregate star display
- **Coupons & Discount Codes** — Promo code input at checkout validated against a backend rules engine
- **PWA Support** — Service worker + offline mode + install prompt for mobile users
- **Docker** — Dockerfile for containerised local development environment
- **E2E Testing** — Playwright or Cypress end-to-end test suite added to the CI pipeline
- **Internationalisation (i18n)** — Multi-language support via `react-i18next`
- **Accessibility Audit** — WCAG 2.1 AA compliance pass with automated axe-core checks in CI

---

## License

For educational and enterprise learning purposes.

---

## Author

**Syed Abdul Rahman**  
Project Intern, IDP Education