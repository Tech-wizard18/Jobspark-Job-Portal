# JobSpark - Job Portal System

## Tech Stack
- **Backend**: Java 17 + Spring Boot 3.2 + Spring Security (JWT) + JPA
- **Frontend**: React JS (JavaScript)
- **Database**: MySQL (TiDB Cloud Serverless in production, MySQL-compatible)
- **Deployment**: Docker multi-stage build, single service on Render (backend serves the built frontend)

## Live Demo
🔗 https://jobspark-job-portal-61i8.onrender.com

> Hosted on Render's free tier — the app spins down after 15 minutes of inactivity, so the first request after idling may take 30-60 seconds to respond.

## Unique Feature: Smart Match Score 🎯
When a job seeker views or applies to a job, they see a **% match score** based on their profile skills vs the job's required skills. This helps seekers prioritize applications and helps employers see the best-fit candidates at a glance.

## Roles
| Role | Access |
|------|--------|
| **Admin** | Manage all users, jobs, platform stats |
| **Employer** | Post/edit jobs, view & manage applications |
| **Job Seeker** | Browse jobs, see match score, apply, track applications |

## Local Development

### Prerequisites
- Java 17+
- Maven
- MySQL 8+
- Node.js 18+

### Database
Create a MySQL database (auto-created on first run):
```sql
CREATE DATABASE job_portal_db;
```
Update credentials in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=your_password
```

### Run Backend
```bash
cd job-portal/backend
mvn spring-boot:run
```
Backend runs on http://localhost:8080

### Run Frontend
```bash
cd job-portal/frontend
npm start
```
Frontend runs on http://localhost:3000

## Deployment

The app is deployed as a **single Docker service**: a multi-stage build compiles the React frontend, embeds the static output into the Spring Boot jar (`src/main/resources/static`), and runs everything from one Spring Boot process — so the frontend and API share one origin and one URL.

Build stages (see root `Dockerfile`):
1. **Frontend build** — `npm ci && npm run build`, with `REACT_APP_API_URL=/api` baked in
2. **Backend build** — Maven packages the jar with the frontend's build output included as static resources
3. **Runtime** — a slim JRE image runs the final jar

### Required environment variables (production)
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | JDBC URL to the MySQL-compatible database (TiDB Cloud) |
| `DATABASE_USERNAME` | Database username |
| `DATABASE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key used to sign JWTs |
| `FRONTEND_URL` | Allowed CORS origin (same as the deployed URL) |

## Default Admin Account
```
Email: admin@jobspark.com
Password: admin123
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register (role: JOB_SEEKER or EMPLOYER)
- `POST /api/auth/login` — Login

### Jobs (Public)
- `GET /api/jobs` — List active jobs
- `GET /api/jobs/{id}` — Job detail
- `GET /api/jobs/search?keyword=` — Search
- `GET /api/jobs/filter?location=&jobType=&industry=` — Filter

### Job Seeker
- `GET /api/seeker/profile` — Get profile
- `PUT /api/seeker/profile` — Update profile
- `POST /api/seeker/applications` — Apply to job
- `GET /api/seeker/applications` — My applications
- `GET /api/seeker/match-score/{jobId}` — Get match score

### Employer
- `POST /api/employer/jobs` — Post job
- `GET /api/employer/jobs` — My jobs
- `PUT /api/employer/jobs/{id}` — Update job
- `DELETE /api/employer/jobs/{id}` — Delete job
- `GET /api/employer/jobs/{jobId}/applications` — View applications
- `PUT /api/employer/applications/{id}/status` — Update application status

### Admin
- `GET /api/admin/stats` — Platform stats
- `GET /api/admin/users` — All users
- `PUT /api/admin/users/{id}/toggle-active` — Activate/deactivate user
- `GET /api/admin/jobs` — All jobs
- `DELETE /api/admin/jobs/{id}` — Delete job
