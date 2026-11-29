# ⚡ TaskFlow

**A full-stack Flask task management platform with a JWT-secured REST API, role-based access control, and a server-rendered dashboard.**

![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=flat&logo=flask&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-ORM-D71F00?style=flat)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Production-4169E1?style=flat&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=flat&logo=jsonwebtokens)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

---

## Overview

TaskFlow is a Trello/Jira-style project and task manager built to demonstrate production backend patterns rather than a minimal CRUD demo. It ships **two parallel interfaces to the same data**: a server-rendered web app for humans, and a versioned JSON REST API for programmatic access — each with its own authentication strategy, because they solve different problems.

| | Web UI | REST API |
|---|---|---|
| **Auth** | Session cookies (Flask-Login) | Stateless JWT (24h expiry) |
| **Consumer** | Browser | Mobile apps, scripts, third-party integrations |
| **Use case** | Human navigation, forms | Automation, external tooling |

## Features

- 🔐 Dual authentication — session-based for the web app, JWT for the API
- 👥 Role-based access control — Admins see all projects, Users see only their own
- 📋 Full CRUD for Projects and Tasks, with status (`todo` / `in_progress` / `done`) and priority (`low` / `medium` / `high`)
- ⏰ Deadline tracking with automatic overdue detection
- 📊 Live dashboard with task statistics and per-project progress bars
- 🔍 Filterable task views by status and priority
- 🗃️ Database-agnostic — SQLite for local dev, PostgreSQL in production, zero code changes

## Architecture

```
┌─────────────┐         ┌──────────────────────┐         ┌──────────────┐
│   Browser   │────────▶│   Flask Blueprints    │────────▶│  SQLAlchemy  │
│  (Jinja2)   │ session │   auth / tasks / api  │   ORM   │     ORM      │
└─────────────┘ cookie  └──────────────────────┘         └──────┬───────┘
                                   ▲                              │
┌─────────────┐                   │ JWT Bearer                   ▼
│ External API│───────────────────┘                      ┌──────────────┐
│   Client    │                                            │  PostgreSQL  │
└─────────────┘                                            │  (or SQLite) │
                                                             └──────────────┘
```

**Application factory pattern** (`app/__init__.py`) creates the Flask app and registers three blueprints, keeping concerns isolated:
- `routes/auth.py` — registration, login, logout
- `routes/tasks.py` — server-rendered dashboard, project & task views
- `routes/api.py` — JWT-protected REST endpoints (`/api/v1/*`)

## Tech Stack

**Backend:** Python · Flask · Flask-SQLAlchemy · Flask-Login · Flask-Migrate · PyJWT
**Database:** PostgreSQL (production) · SQLite (development)
**Frontend:** Jinja2 templates · vanilla CSS (no framework)
**Deployment:** Gunicorn · Railway / Render

## Project Structure

```
taskflow/
├── app/
│   ├── __init__.py            # Application factory
│   ├── models/
│   │   ├── user.py            # User (role: admin/user), password hashing
│   │   ├── project.py         # Project, owns many Tasks
│   │   └── task.py            # Task (status, priority, deadline, is_overdue())
│   ├── routes/
│   │   ├── auth.py            # Register / Login / Logout
│   │   ├── tasks.py           # Web UI: dashboard, project & task CRUD
│   │   └── api.py             # REST API v1: JWT-protected JSON endpoints
│   ├── templates/             # Jinja2 views
│   └── static/css/            # Stylesheet
├── config.py                  # Env-driven config (dev/prod)
├── run.py                     # Entry point + Flask CLI commands
├── requirements.txt
├── Procfile                   # gunicorn start command (Railway/Render)
├── runtime.txt                # Python version pin
└── TESTING.md                 # Manual QA checklist
```

## Getting Started

### Prerequisites
- Python 3.11+
- pip

### Local Setup

```bash
git clone https://github.com/waqarwali/taskflow-sqe.git
cd taskflow-sqe

python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env            # then edit SECRET_KEY / JWT_SECRET_KEY

flask init-db
flask seed-db                   # creates demo admin + user accounts

flask run
```

Visit `http://127.0.0.1:5000`. Seeded credentials are printed to the console after `flask seed-db`.

➡️ See [`TESTING.md`](./TESTING.md) for a full manual QA walkthrough of both the web UI and the REST API.

## REST API Reference

Base path: `/api/v1`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/token` | — | Exchange email + password for a JWT |
| `GET` | `/projects` | JWT | List projects (own, or all if admin) |
| `POST` | `/projects` | JWT | Create a project |
| `GET` | `/projects/:id` | JWT | Get project with its tasks |
| `DELETE` | `/projects/:id` | JWT | Delete a project |
| `POST` | `/projects/:id/tasks` | JWT | Create a task under a project |
| `PATCH` | `/tasks/:id` | JWT | Update task fields |
| `DELETE` | `/tasks/:id` | JWT | Delete a task |
| `GET` | `/tasks/stats` | JWT | Summary stats for the caller's tasks |
| `GET` | `/admin/users` | JWT + Admin | List all users |

<details>
<summary><strong>Example: full curl workflow</strong></summary>

```bash
# Authenticate
curl -X POST http://localhost:5000/api/v1/auth/token \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@taskflow.com","password":"admin123"}'

# Create a project
curl -X POST http://localhost:5000/api/v1/projects \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Launch Campaign","description":"Q3 marketing push"}'

# Add a task
curl -X POST http://localhost:5000/api/v1/projects/1/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Draft landing page copy","priority":"high","deadline":"2026-07-15"}'
```
</details>

## Deployment

Deploy-ready out of the box — includes `Procfile`, `runtime.txt`, and environment-driven config that auto-switches between SQLite and PostgreSQL.

➡️ **Full step-by-step instructions:** [`DEPLOYMENT.md`](./DEPLOYMENT.md)

Quick reference:

```bash
# Railway (via CLI, after railway login && railway init)
railway up
railway run flask init-db
railway run flask seed-db

# Render — set in dashboard:
# Build:  pip install -r requirements.txt
# Start:  gunicorn run:app
```

## License

MIT — free to use, modify, and learn from.

---

## Software Quality Engineering and Testing

This project was evaluated as part of a Software Quality Engineering assignment using manual testing, white-box testing, browser automation, API testing, and performance testing.

### Testing Summary

| Testing Activity | Test Cases / Samples | Result |
|---|---:|---|
| Black-box testing | 12 test cases | 11 passed, 1 failed |
| White-box testing | 6 test cases | 6 passed |
| Combined black-box and white-box | 18 test cases | 17 passed, 1 failed |
| Selenium automation | 4 automated scripts | All passed |
| Postman API testing | 5 collection requests, including negative authentication testing | Executed |
| JMeter (5 users) | 50 samples | 0% errors |
| JMeter (20 users) | 200 samples | 0% errors |

### Black-box and White-box Testing

Black-box testing covered equivalence partitioning, boundary value analysis, decision table testing, state transition testing, scenario-based testing, and error guessing.

White-box testing was performed on the `get_token()` function in the REST API. Six independent paths were tested.

### Defect Identified

**DEF-01: Duplicate project names are accepted**

- Severity: Medium
- Priority: Medium
- Status: Open
- Actual result: The application accepts a project name that already exists.
- Expected result: Duplicate project names should be rejected.

### Automated and API Testing

Selenium WebDriver with JavaScript was used to automate four browser test scripts covering login, invalid login, project creation, and task creation.

Postman was used to test the REST API through POST, GET, PATCH, and DELETE requests. Testing included a negative authentication scenario.

### Performance Testing

Apache JMeter was used to evaluate the application under two load configurations:

- 5 virtual users: 50 samples, average response time 3.46 ms, 0% errors.
- 20 virtual users: 200 samples, average response time 3.79 ms, 0% errors.

These results represent local testing against the Flask development server and should not be interpreted as production capacity measurements.

### Testing Deliverables

- `whitebox_tests.py` — White-box test script.
- `selenium_tests/` — Selenium automation scripts and execution results.
- `postman_collection.json` — Postman API testing collection.
- `jmeter/TaskFlow_Load_Test.jmx` — JMeter test plan.
- `jmeter/results_5_users.jtl` — Results for 5 virtual users.
- `jmeter/results_20_users.jtl` — Results for 20 virtual users.
- `jmeter/jmeter_results_summary.md` — Performance analysis.
- `test_execution_and_defect_report.docx` — Test execution and defect report.

---

## Running the SQE Tests

### White-box Tests

Start the Flask application, then run:

```powershell
python whitebox_tests.py
```

This executes six test cases against the JWT authentication endpoint.

### Selenium Browser Tests

Start the Flask application in one terminal. In another terminal:

```powershell
cd selenium_tests
npm install
npm test
```

Four browser tests are executed: valid login, invalid login, project creation, and task creation.

### JMeter Performance Tests

Open Apache JMeter and load `jmeter/TaskFlow_Load_Test.jmx`.

The test plan supports 5 users by default and can be configured for 20 users. See `jmeter/jmeter_results_summary.md` for execution details and results.

### Postman API Tests

Import `postman_collection.json` into Postman.

Run the authentication request first, followed by the protected requests. The collection includes project operations, task updates, and negative authentication testing.
