# CloudOps Hub

A full-stack project management app, built to practise a complete DevOps lifecycle: tests, CI, security scanning, Docker, and deployment on AWS.

[![CI](https://github.com/shindeakanksha/CloudOps-Hub/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/shindeakanksha/CloudOps-Hub/actions/workflows/ci.yml)
[![Security](https://github.com/shindeakanksha/CloudOps-Hub/actions/workflows/security.yml/badge.svg?branch=develop)](https://github.com/shindeakanksha/CloudOps-Hub/actions/workflows/security.yml)

![Dashboard](docs/images/dashboard.png)

## What it does

- Register and log in with JWT authentication.
- Three roles: admin, project manager and member, with permissions enforced by the API.
- Create projects, add members, and manage tasks with status and priority.
- A dashboard with task counts by status and priority.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Django REST Framework, SimpleJWT, Gunicorn |
| Database | PostgreSQL 16 |
| Containers | Docker (multi-stage, non-root), Docker Compose |
| Web server | Nginx (reverse proxy) |
| CI | GitHub Actions: Ruff, pytest, build checks |
| Security | Trivy, Bandit, pip-audit, npm audit, Dependabot |
| Cloud | AWS (VPC, EC2, security groups) |

## Architecture

```mermaid
flowchart LR
  U[Browser] --> N[Nginx :80]
  N -->|/api and /admin| B[Django + Gunicorn]
  N -->|/| F[React app]
  N -->|/static| S[(Static files)]
  B --> D[(PostgreSQL)]
```

## CI/CD and security

Every pull request into `develop` or `main` must pass six checks before it can be merged:

| Workflow | Checks |
|---|---|
| CI | Backend (lint, Django checks, migrations, 34 tests), Frontend (lint, build), Docker build |
| Security | Python security (Bandit, pip-audit), Frontend dependencies (npm audit), Image scan (Trivy) |

![CI checks](docs/images/ci-checks.png)

Other practices used in this project:

- Git flow with feature branches, conventional commits and protected branches (pull request required).
- Docker images run as a non-root user, use health checks, and the backend image has no pip.
- Weekly scheduled security scan and Dependabot updates for Python, npm, Docker and GitHub Actions.
- Secrets are never committed: `.env` files are ignored and the server has its own generated secrets.

## Run it locally

You need Docker and Docker Compose.

```bash
git clone https://github.com/shindeakanksha/CloudOps-Hub.git
cd CloudOps-Hub/docker
cp .env.example .env
```

Edit `.env` and set `DB_PASSWORD` and `SECRET_KEY` to your own values. Then:

```bash
docker compose up -d --build
```

Open http://localhost:8080. The health check is at `/api/health/`.

## Project structure

```text
backend/    Django REST API, tests, Dockerfile
frontend/   React app, Nginx config, Dockerfile
nginx/      Edge Nginx reverse proxy config
docker/     Docker Compose stack and .env.example
docs/       Requirements and images
.github/    CI and security workflows, Dependabot
```

## Roadmap

- [x] CI with tests, linting and security scans
- [x] Docker and Docker Compose stack
- [x] Manual deployment on AWS EC2
- [ ] Infrastructure as code with Terraform
- [ ] Automated deployment from GitHub Actions (OIDC, ECR, health checks)
- [ ] Monitoring and alerts: Prometheus, Grafana, Loki
- [ ] Kubernetes with Helm and Argo CD
## Author

Akanksha Shinde