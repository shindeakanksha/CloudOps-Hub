# CloudOps Hub: Project Requirements

## 1. Problem Statement

Small software teams often track projects, tasks and deployment work in
separate tools. This makes it hard to see project progress, who is
responsible for what, and which tasks are blocked.

CloudOps Hub is a single web application where a team can manage projects,
assign tasks, and see progress on a dashboard.

## 2. Project Objectives

- Build a full-stack web application with a React frontend and a Django REST API.
- Store data in a PostgreSQL database.
- Follow a real team workflow: branches, pull requests and code review.
- Automate testing and delivery with a CI/CD pipeline.
- Run the application in Docker containers on AWS.
- Create the AWS infrastructure with Terraform.
- Monitor the running application with Prometheus, Grafana and Loki.

## 3. Scope

### In scope

- User registration and login (JWT authentication)
- Projects: create, view, update and delete
- Tasks: create, assign, set priority and status, set due date
- Dashboard with project and task statistics
- Role-based access (Admin, Project Manager, Member)

### Out of scope (for the first version)

- Mobile application
- Payment or billing features
- Real-time chat
- Email notifications

## 4. User Roles

| Role | What they can do |
|---|---|
| Admin | Manage all users, projects and tasks |
| Project Manager | Create projects, add members, assign tasks |
| Member | View assigned projects and update their own tasks |