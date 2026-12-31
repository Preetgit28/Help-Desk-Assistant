# Help Desk Assistant — Deployment Runbook

## 1. Project Overview

The Help Desk Assistant is a ticket management application consisting of three services:

- **Frontend:** Next.js with TypeScript
- **Backend:** FastAPI with Python
- **Database:** PostgreSQL

Docker Compose manages all three services.

## 2. Prerequisites

Before deploying the application, ensure the following are installed:

- Git
- Docker
- Docker Compose

## 3. Clone the Repository

Clone the project from GitHub:

```bash
git clone https://github.com/Preetgit28/Help-Desk-Assistant.git
cd Help-Desk-Assistant
```

## 4. Environment Configuration

Create a `.env` file in the project root.

Configure the following variables:

```env
POSTGRES_PASSWORD=your_strong_database_password
JWT_SECRET_KEY=your_secure_random_secret
```

The application also uses:

| Variable | Purpose |
|---|---|
| POSTGRES_PASSWORD | PostgreSQL database password |
| JWT_SECRET_KEY | Secret key for authentication tokens |
| DATABASE_URL | Backend database connection URL |
| NEXT_PUBLIC_API_URL | Frontend API address |

The database URL is configured in Docker Compose.

### Security Guidelines

- Never commit `.env` files to GitHub.
- Use strong and unique passwords.
- Never expose JWT secret keys.
- Use separate credentials for development and production.
- Restrict access to production environment variables.

## 5. Start the Application

Build and start all services:

```bash
docker compose up -d --build
```

Check the running containers:

```bash
docker compose ps
```

Expected services:

- helpdesk-frontend
- helpdesk-backend
- helpdesk-db

## 6. Database Migrations

After starting the database and backend, apply database migrations:

```bash
docker compose exec backend alembic upgrade head
```

This creates or updates the database tables.

## 7. Application URLs

For local development:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Backend Health | http://localhost:8000/health |

## 8. Application Management

### Start services

```bash
docker compose up -d
```

### Stop services

```bash
docker compose down
```

This stops containers but preserves database volume data.

### Restart services

```bash
docker compose restart
```

### Rebuild after code changes

```bash
docker compose up -d --build
```

### Check service status

```bash
docker compose ps
```

### Check backend health

```bash
curl http://localhost:8000/health
```

## 9. Logs and Troubleshooting

### View all service logs

```bash
docker compose logs
```

### View backend logs

```bash
docker compose logs backend
```

### View frontend logs

```bash
docker compose logs frontend
```

### View database logs

```bash
docker compose logs db
```

### Follow live backend logs

```bash
docker compose logs -f backend
```

### Check container health

```bash
docker inspect --format='{{.State.Health.Status}}' helpdesk-backend
```

If a service is not working:

1. Check its logs.
2. Check whether the container is running.
3. Verify environment variables.
4. Verify database connectivity.
5. Restart or rebuild the affected service if necessary.

## 10. Deployment Rollback

If a new application version causes problems:

1. Identify the last known working Git commit or release.
2. Check out that version in a separate working directory or deployment environment.
3. Rebuild the application using the previous version.
4. Restart the services.
5. Verify application functionality.

Example:

```bash
git log --oneline -10
```

After identifying the previous working commit:

```bash
git checkout <previous-commit-id>
docker compose up -d --build
```

Replace `<previous-commit-id>` with the actual commit ID.

**Important:** Database migrations may change the database structure. Do not automatically downgrade migrations during rollback. Check compatibility and restore a verified database backup if necessary.

## 11. Database Backup

Create a database backup:

```bash
docker compose exec -T db pg_dump -U dev -d help_desk_assistant > backup.sql
```

The command creates a `backup.sql` file in the current directory.

Store backups securely and separately from the running database.

For production, schedule regular backups and protect them from unauthorized access.

## 12. Database Restoration

Before restoring, verify that the backup file is valid and belongs to the correct application version.

To restore a backup:

```bash
cat backup.sql | docker compose exec -T db psql -U dev -d help_desk_assistant
```

**Warning:** Restore into an appropriately prepared database. Restoring over an existing database can cause conflicts or duplicate data. For a full recovery, use a fresh database and verify the restored application before switching users to it.

## 13. Data Protection

- Keep database backups in a secure location.
- Regularly verify that backups can be restored.
- Never store database passwords in source code.
- Restrict access to database credentials.
- Do not remove Docker database volumes without a verified backup.

## 14. Production Deployment Checklist

Before making the application publicly available:

- [ ] Configure production environment variables.
- [ ] Use a production PostgreSQL database.
- [ ] Configure secure database credentials.
- [ ] Deploy the frontend and backend.
- [ ] Configure HTTPS.
- [ ] Configure production API URLs.
- [ ] Apply database migrations.
- [ ] Create the initial administrator account securely.
- [ ] Verify customer registration and login.
- [ ] Verify agent ticket assignment.
- [ ] Verify administrator permissions.
- [ ] Verify health checks.
- [ ] Configure database backups.
- [ ] Test database restoration.
- [ ] Verify application logs.

## 15. Maintenance

Regular maintenance activities include:

- Monitoring application health.
- Reviewing backend and frontend logs.
- Checking database availability.
- Applying security updates.
- Reviewing user permissions.
- Testing database backups.
- Monitoring application performance.

---

**Project:** Help Desk Assistant

**Backend:** FastAPI

**Frontend:** Next.js

**Database:** PostgreSQL

**Container Management:** Docker Compose