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
| Infrastructure | Terraform, AWS (EC2, VPC, ECR, S3, IAM, SSM) |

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
infra/      Terraform code for the AWS infrastructure
scripts/    Deploy script (health check and rollback)
```
## Infrastructure and deployment

The AWS infrastructure is written as code with **Terraform** (`infra/`) and the app is deployed automatically by **GitHub Actions**. There are no long-lived AWS keys anywhere: GitHub signs in with OIDC, and the server uses an IAM role.

```mermaid
flowchart LR
    Dev[Developer] -->|Pull Request| CI[CI and security checks]
    CI -->|merge to develop| Pub[Publish images]
    Pub -->|tag = commit ID| ECR[(Amazon ECR)]
    Pub --> Dep[Deploy job]
    Dep -->|SSM command| EC2[EC2 server]
    ECR -->|pull image| EC2
    EC2 --> HC{Healthy?}
    HC -->|yes| Live[Live]
    HC -->|no| RB[Automatic rollback]
```

**What Terraform manages:** VPC, public subnet, internet gateway and route table, security group, EC2 server (encrypted disk, IMDSv2), ECR repositories (immutable tags, scan on push, lifecycle policy), IAM roles, the GitHub OIDC provider, and remote state in a private, versioned, encrypted S3 bucket with locking. A Terraform check (`fmt` and `validate`) runs in CI.

**How a deploy works**

1. A pull request passes CI and security scans, then is merged into `develop`.
2. GitHub Actions builds the backend and frontend images and pushes them to ECR, tagged with the Git commit ID.
3. The deploy job sends a command to the server through AWS Systems Manager (no SSH key, no open SSH port for CI).
4. The server runs `scripts/deploy.sh`: it pulls the new images, starts them, and waits for the API, database and website to be healthy.
5. If the new version is not healthy, the script **rolls back automatically** to the previous version and the job fails.

![Automatic rollback after a broken release](docs/images/rollback.png)

**Manual rollback:** Actions → Deploy → Run workflow → enter an older commit ID.

## Roadmap

- [x] CI with tests, linting and security scans
- [x] Docker and Docker Compose stack
- [x] Manual deployment on AWS EC2
- [x] Infrastructure as code with Terraform
- [x] Automated deployment from GitHub Actions (OIDC, ECR, health checks)
- [ ] Monitoring and alerts: Prometheus, Grafana, Loki
- [ ] Kubernetes with Helm and Argo CD
## Author

Akanksha Shinde